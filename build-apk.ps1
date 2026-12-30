$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$toolsRoot = Join-Path $root 'android-tools'
$jdkDir = Join-Path $toolsRoot 'jdk17'
$sdkDir = Join-Path $toolsRoot 'sdk'
$btDir = Join-Path $sdkDir 'build-tools\34.0.0'
$androidJar = Join-Path $sdkDir 'platforms\android-34\android.jar'

$aapt2 = Join-Path $btDir 'aapt2.exe'
$d8 = Join-Path $btDir 'd8.bat'
$zipalign = Join-Path $btDir 'zipalign.exe'
$apksigner = Join-Path $btDir 'apksigner.bat'
$javac = Join-Path $jdkDir 'bin\javac.exe'
$keytool = Join-Path $jdkDir 'bin\keytool.exe'

$env:JAVA_HOME = $jdkDir
$env:PATH = "$jdkDir\bin;$btDir;$env:PATH"

foreach ($req in @($aapt2, $d8, $zipalign, $apksigner, $javac, $keytool, $androidJar)) {
    if (-not (Test-Path $req)) { throw "Missing required build tool: $req" }
}

$projMain = Join-Path $root 'android-apk\app\src\main'
$wwwDir = Join-Path $projMain 'assets\www'

# 1. Sync latest web app files into assets/www
New-Item -ItemType Directory -Path "$wwwDir\icons" -Force | Out-Null
foreach ($f in @('index.html', 'styles.css', 'app.js', 'dictionary-data.js', 'vocab-5000.js', 'vocab-3000.js', 'manifest.json')) {
    Copy-Item (Join-Path $root $f) (Join-Path $wwwDir $f) -Force
}
Copy-Item (Join-Path $root 'icons\*') (Join-Path $wwwDir 'icons\') -Force

# 2. Prepare clean temp build directory
$buildDir = Join-Path $root 'android-apk\build-cli'
if (Test-Path $buildDir) { Remove-Item $buildDir -Recurse -Force }
$resFlat = Join-Path $buildDir 'res_flat'
$genJava = Join-Path $buildDir 'gen'
$objDir = Join-Path $buildDir 'obj'
$dexDir = Join-Path $buildDir 'dex'
foreach ($d in @($resFlat, $genJava, $objDir, $dexDir)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }

# Create manifest copy with explicit package attribute for aapt2 link
$manifestSrc = [System.IO.File]::ReadAllText((Join-Path $projMain 'AndroidManifest.xml'), [System.Text.Encoding]::UTF8)
if ($manifestSrc -notmatch 'package=') {
    $manifestSrc = $manifestSrc -replace '<manifest\s+', '<manifest package="com.agx.dictionary" '
}
$manifestTmp = Join-Path $buildDir 'AndroidManifest.xml'
[System.IO.File]::WriteAllText($manifestTmp, $manifestSrc, (New-Object System.Text.UTF8Encoding($false)))

# 3. Compile Android resources with aapt2
Write-Output "[1/6] Compiling Android resources..."
$resZip = Join-Path $buildDir 'resources.zip'
& $aapt2 compile --dir (Join-Path $projMain 'res') -o $resZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

# 4. Link resources and manifest into unsigned APK + generate R.java
Write-Output "[2/6] Linking resources and manifest..."
$unsignedApk = Join-Path $buildDir 'unsigned.apk'
& $aapt2 link `
    -o $unsignedApk `
    -I $androidJar `
    --manifest $manifestTmp `
    --java $genJava `
    --min-sdk-version 23 `
    --target-sdk-version 34 `
    --version-code 29 `
    --version-name "3.1.0" `
    --auto-add-overlay `
    $resZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

# 5. Compile Java sources (R.java + MainActivity.java)
Write-Output "[3/6] Compiling MainActivity.java (with native Locale.UK British TTS bridge)..."
$javaFiles = @(
    (Join-Path $genJava 'com\agx\dictionary\R.java'),
    (Join-Path $projMain 'java\com\agx\dictionary\MainActivity.java')
)
& $javac -source 1.8 -target 1.8 -encoding UTF-8 -classpath $androidJar -d $objDir $javaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

# 6. Convert .class files to classes.dex with d8
Write-Output "[4/6] Building classes.dex with d8..."
$classFiles = @(Get-ChildItem $objDir -Recurse -Filter '*.class' | Select-Object -ExpandProperty FullName)
& $d8 --min-api 23 --lib $androidJar --output $dexDir @classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

# 7. Inject classes.dex AND assets/www/* (with clean forward slashes for Android Linux AssetManager!)
Write-Output "[5/6] Packaging classes.dex, offline dictionary assets, and aligning APK..."
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$assetsRoot = Join-Path $projMain 'assets'
$zip = [System.IO.Compression.ZipFile]::Open($unsignedApk, [System.IO.Compression.ZipArchiveMode]::Update)
try {
    $existing = $zip.GetEntry('classes.dex')
    if ($existing) { $existing.Delete() }
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, (Join-Path $dexDir 'classes.dex'), 'classes.dex', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null

    foreach ($assetFile in (Get-ChildItem $assetsRoot -Recurse -File)) {
        $rel = $assetFile.FullName.Substring($assetsRoot.Length + 1).Replace('\', '/')
        $entryName = "assets/$rel"
        $old = $zip.GetEntry($entryName)
        if ($old) { $old.Delete() }
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $assetFile.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally {
    $zip.Dispose()
}

$alignedApk = Join-Path $buildDir 'aligned.apk'
& $zipalign -f -p 4 $unsignedApk $alignedApk
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

# 8. Generate signing keystore (if not present) and sign APK
Write-Output "[6/6] Signing AGX-English-Myanmar-Dictionary.apk..."
$keystore = Join-Path $toolsRoot 'agx-app.keystore'
if (-not (Test-Path $keystore)) {
    & $keytool -genkeypair -v `
        -keystore $keystore `
        -alias agxdict `
        -keyalg RSA -keysize 2048 -validity 10000 `
        -storepass agxdict2026 -keypass agxdict2026 `
        -dname "CN=AGX Dictionary, OU=Mobile, O=AGX, L=Yangon, C=MM" 2>&1 | Out-Null
}

$finalApk = Join-Path $root 'AGX-English-Myanmar-Dictionary.apk'
if (Test-Path $finalApk) { Remove-Item $finalApk -Force }
& $apksigner sign --ks $keystore --ks-key-alias agxdict --ks-pass pass:agxdict2026 --key-pass pass:agxdict2026 --out $finalApk $alignedApk
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

& $apksigner verify --verbose $finalApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

$apkInfo = Get-Item $finalApk
Write-Output ""
Write-Output "SUCCESS! Built & verified: $($apkInfo.FullName) ($([math]::Round($apkInfo.Length / 1MB, 2)) MB)"
