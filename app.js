/* ==========================================================================
   AGX English- Myanmar Dictionary — Core Application Logic
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    SAVED: 'agx_dict_saved_v1',
    HISTORY: 'agx_dict_history_v1',
    SETTINGS: 'agx_dict_settings_v1',
    NOTES: 'agx_dict_notes_v1'
  };

  const DEFAULT_SETTINGS = {
    theme: 'light',
    fontSize: 'medium',
    displayMode: 'both',      // both | my-first | en-only | my-only
    voiceAccent: 'uk',        // uk | us
    voiceGender: 'female',    // female | male
    voiceURI: '',             // optional browser voice override
    speechRate: 0.85,
    speechPitch: 1.0,
    autoSpeak: false,
    showCrossRef: true,
    onlineFallback: true
  };

  const POS_MYANMAR = {
    n: 'နာမ်',
    v: 'ကြိယာ',
    vb: 'ကြိယာ',
    adj: 'နာမဝိသေသန',
    adv: 'ကြိယာဝိသေသန',
    prep: 'ဝိဘတ်',
    conj: 'သမ္ဗန္ဓ',
    pron: 'နာမ်စား',
    det: 'သတ်မှတ်စကားလုံး',
    aux: 'အကူကြိယာ',
    interj: 'အာမေဍိတ်',
    abbr: 'အတိုကောက်',
    prefix: 'ရှေ့ဆက်',
    suffix: 'နောက်ဆက်',
    pl: 'အများကိန်း'
  };

  const FEATURED_WORDS = [
    'accent', 'adjective', 'adverb', 'bilingualism', 'clause',
    'collocation', 'communicative competence', 'fluency', 'grammar',
    'idiom', 'intonation', 'metaphor', 'morphology', 'phoneme',
    'pragmatics', 'pronunciation', 'semantics', 'syntax', 'tense', 'vocabulary'
  ];

  // Complete 8 Parts of Speech (ဝါစင်္ဂ ၈ မျိုး) with Definitions & Grammatical Functions
  const EIGHT_PARTS_OF_SPEECH = [
    {
      key: 'noun',
      name: 'Noun',
      my: 'နာမ်',
      aliases: ['n', 'noun', 'pl'],
      defEn: 'A word that names a person, place, thing, quality, or idea (e.g. student, teacher, school, book, freedom).',
      defMy: 'လူ၊ နေရာ၊ အရာဝတ္ထု၊ အရည်အသွေး သို့မဟုတ် အတွေးအခေါ်တစ်ခုခု၏ အမည်ကို ခေါ်ဝေါ်သော စကားလုံးဖြစ်သည်။',
      functions: [
        { role: 'Subject', roleMy: 'ကတ္တား', desc: 'Acts as the main person or thing performing the action in a sentence. (ဝါကျတွင် အဓိကလုပ်ဆောင်သူ ကတ္တားအဖြစ် တာဝန်ထမ်းဆောင်သည်)', ex: 'A student studies every day.' },
        { role: 'Object', roleMy: 'ကံပုဒ်', desc: 'Receives the action of a transitive verb. (ကြိယာ၏ ပြုလုပ်မှုကို ခံရသော ကံပုဒ်အဖြစ် အသုံးပြုသည်)', ex: 'The teacher praised the student.' },
        { role: 'Complement', roleMy: 'ဖြည့်စွက်ပုဒ်', desc: 'Identifies or describes the subject after linking verbs (am, is, are, become). (linking verb နောက်တွင် ကတ္တားကို ရှင်းပြပေးသည်)', ex: 'I am a student.' },
        { role: 'Object of Preposition', roleMy: 'ဝိဘတ်နောက်လိုက်', desc: 'Follows a preposition such as in, on, for, with, to. (ဝိဘတ်စကားလုံးများ၏ နောက်တွင် လိုက်ပါအသုံးပြုသည်)', ex: 'This book is for the student.' }
      ]
    },
    {
      key: 'pronoun',
      name: 'Pronoun',
      my: 'နာမ်စား',
      aliases: ['pron', 'pronoun'],
      defEn: 'A word used in place of a noun to avoid repeating it (e.g. I, you, he, she, it, we, they, who, this).',
      defMy: 'နာမ်စကားလုံးကို ထပ်ခါတလဲလဲ မသုံးရန် နာမ်အစား အစားထိုးအသုံးပြုသော စကားလုံးဖြစ်သည်။',
      functions: [
        { role: 'Subject Pronoun', roleMy: 'ကတ္တားနာမ်စား', desc: 'Replaces the subject noun (I, he, she, they). (ကတ္တားနေရာတွင် နာမ်အစား သုံးသည်)', ex: 'She goes to school early.' },
        { role: 'Object Pronoun', roleMy: 'ကံပုဒ်နာမ်စား', desc: 'Replaces the object noun (me, him, her, them). (ကံပုဒ်နေရာတွင် နာမ်အစား သုံးသည်)', ex: 'The teacher helped him.' },
        { role: 'Possessive & Reflexive', roleMy: 'ပိုင်ဆိုင်မှုနှင့် ပြန်ညွှန်းနာမ်စား', desc: 'Shows ownership or refers back to the subject (mine, myself). (ပိုင်ဆိုင်မှု သို့မဟုတ် ကတ္တားကို ပြန်ညွှန်းသည်)', ex: 'He taught himself English.' }
      ]
    },
    {
      key: 'verb',
      name: 'Verb',
      my: 'ကြိယာ',
      aliases: ['v', 'vb', 'verb', 'aux'],
      defEn: 'A word that expresses an action, occurrence, or state of being (e.g. learn, study, speak, write, be).',
      defMy: 'လုပ်ဆောင်မှု၊ ဖြစ်ပျက်မှု သို့မဟုတ် အခြေအနေတစ်ခုခုကို ဖော်ပြသော စကားလုံးဖြစ်သည်။',
      functions: [
        { role: 'Main Action', roleMy: 'အဓိကလုပ်ဆောင်ချက်', desc: 'Tells what the subject does. (ကတ္တားက ဘာလုပ်သည်ကို ဖော်ပြသည်)', ex: 'Students study English every day.' },
        { role: 'Tense & Time Marker', roleMy: 'ကာလပြ ကြိယာ', desc: 'Changes form to show present, past, or future time. (ပစ္စုပ္ပန်၊ အတိတ်၊ အနာဂတ် ကာလကို ဖော်ပြသည်)', ex: 'She learned new words yesterday.' },
        { role: 'Linking / Auxiliary', roleMy: 'ဆက်စပ်ကြိယာနှင့် အကူကြိယာ', desc: 'Connects subject to complement or helps form questions/negatives. (မေးခွန်း၊ အငြင်းနှင့် ကတ္တားချိတ်ဆက်ရာတွင် သုံးသည်)', ex: 'They are studying hard.' }
      ]
    },
    {
      key: 'adjective',
      name: 'Adjective',
      my: 'နာမဝိသေသန',
      aliases: ['adj', 'adjective', 'det'],
      defEn: 'A word that describes, modifies, or gives more information about a noun or pronoun (e.g. good, clear, bright, tall).',
      defMy: 'နာမ် သို့မဟုတ် နာမ်စား၏ အရည်အသွေး၊ ပုံသဏ္ဌာန်၊ အရေအတွက်ကို အထူးပြုဖော်ပြသော စကားလုံးဖြစ်သည်။',
      functions: [
        { role: 'Attributive Modifier', roleMy: 'နာမ်ရှေ့ အထူးပြု', desc: 'Placed directly before a noun to describe it. (နာမ်၏ ရှေ့တွင်ထား၍ အထူးပြုဖော်ပြသည်)', ex: 'A good student respects teachers.' },
        { role: 'Predicative Complement', roleMy: 'ကြိယာနောက် အထူးပြု', desc: 'Follows a linking verb (is, seems, feels) to describe the subject. (linking verb နောက်တွင် ကတ္တားကို အထူးပြုသည်)', ex: 'The lesson is clear and useful.' },
        { role: 'Comparison', roleMy: 'နှိုင်းယှဉ်ဖော်ပြချက်', desc: 'Compares qualities using comparative (-er / more) and superlative (-est / most). (အဆင့်အတန်း နှိုင်းယှဉ်ရာတွင် သုံးသည်)', ex: 'Practice makes your English better.' }
      ]
    },
    {
      key: 'adverb',
      name: 'Adverb',
      my: 'ကြိယာဝိသေသန',
      aliases: ['adv', 'adverb'],
      defEn: 'A word that modifies a verb, an adjective, or another adverb — telling how, when, where, or how often (e.g. clearly, always, quickly).',
      defMy: 'ကြိယာ၊ နာမဝိသေသန သို့မဟုတ် အခြားကြိယာဝိသေသနကို မည်သို့၊ မည်သည့်အချိန်၊ မည်သည့်နေရာ၌ ဖြစ်ကြောင်း အထူးပြုသော စကားလုံးဖြစ်သည်။',
      functions: [
        { role: 'Manner (How)', roleMy: 'ပြုမူပုံ အထူးပြု', desc: 'Explains how an action happens. (လုပ်ဆောင်ပုံကို ရှင်းပြသည်)', ex: 'The teacher explains clearly.' },
        { role: 'Time & Frequency (When)', roleMy: 'အချိန်နှင့် အကြိမ်ရေ', desc: 'Shows when or how often something happens. (အချိန်နှင့် မကြာခဏဖြစ်မှုကို ဖော်ပြသည်)', ex: 'She always reviews her notes.' },
        { role: 'Degree (How much)', roleMy: 'အတိုင်းအတာ အထူးပြု', desc: 'Strengthens or softens an adjective or adverb. (နာမဝိသေသန၏ အတိုင်းအတာကို မြှင့်/လျှော့ပေးသည်)', ex: 'This dictionary is very helpful.' }
      ]
    },
    {
      key: 'preposition',
      name: 'Preposition',
      my: 'ဝိဘတ်',
      aliases: ['prep', 'preposition'],
      defEn: 'A word placed before a noun or pronoun to show place, time, direction, or relationship (e.g. in, on, at, to, for, with).',
      defMy: 'နာမ် သို့မဟုတ် နာမ်စားရှေ့တွင်ထား၍ နေရာ၊ အချိန်၊ ဦးတည်ရာနှင့် ဆက်နွှယ်မှုကို ဖော်ပြသော စကားလုံးဖြစ်သည်။',
      functions: [
        { role: 'Place & Position', roleMy: 'နေရာပြ ဝိဘတ်', desc: 'Shows where something is located (in, on, under, at). (တည်နေရာကို ညွှန်ပြသည်)', ex: 'The book is on the desk.' },
        { role: 'Time & Direction', roleMy: 'အချိန်နှင့် ဦးတည်ရာပြ', desc: 'Indicates when or toward where movement occurs (at, before, to, into). (အချိန်နှင့် သွားရာလမ်းကြောင်းကို ပြသည်)', ex: 'A student goes to school at nine.' }
      ]
    },
    {
      key: 'conjunction',
      name: 'Conjunction',
      my: 'သမ္ဗန္ဓ',
      aliases: ['conj', 'conjunction'],
      defEn: 'A word that joins words, phrases, or clauses together (e.g. and, but, or, because, although, if).',
      defMy: 'စကားလုံးများ၊ စကားစုများ သို့မဟုတ် ဝါကျကဏ္ဍများကို တစ်ခုနှင့်တစ်ခု ချိတ်ဆက်ပေးသော စကားလုံးဖြစ်သည်။',
      functions: [
        { role: 'Coordinating Link', roleMy: 'အဆင့်တူ ချိတ်ဆက်ခြင်း', desc: 'Connects equal words or independent clauses (and, but, or, so). (အဆင့်တူ စကားလုံး/ဝါကျများကို ဆက်သည်)', ex: 'Read carefully and practise daily.' },
        { role: 'Subordinating Link', roleMy: 'အကြောင်းအကျိုး ချိတ်ဆက်ခြင်း', desc: 'Links a dependent clause to show reason, condition, or contrast (because, if, although). (အကြောင်းရင်း၊ အခြေအနေတို့ကို ချိတ်ဆက်သည်)', ex: 'She succeeded because she studied hard.' }
      ]
    },
    {
      key: 'interjection',
      name: 'Interjection',
      my: 'အာမေဍိတ်',
      aliases: ['interj', 'interjection'],
      defEn: 'A short word or exclamation used to express sudden emotion, greeting, or reaction (e.g. Hello!, Oh!, Wow!, Bravo!).',
      defMy: 'ရုတ်တရက် ခံစားချက်၊ အံ့ဩမှု၊ ဝမ်းသာမှု သို့မဟုတ် နှုတ်ဆက်မှုကို ဖော်ပြသော စကားလုံးဖြစ်သည်။',
      functions: [
        { role: 'Emotion & Reaction', roleMy: 'ခံစားချက်ဖော်ပြခြင်း', desc: 'Expresses surprise, joy, or feeling independently of grammar. (အံ့ဩမှု၊ ဝမ်းသာမှု စသည့် ခံစားချက်ကို ချက်ချင်းဖော်ပြသည်)', ex: 'Wow! Your pronunciation is very clear.' },
        { role: 'Greeting & Attention', roleMy: 'နှုတ်ဆက်ခြင်း', desc: 'Opens a conversation politely or gets attention. (စကားစတင်နှုတ်ဆက်ရာတွင် အသုံးပြုသည်)', ex: 'Hello! Welcome to class.' }
      ]
    }
  ];

  function detectEntryPosKeys(entry) {
    const found = new Set();
    const sources = [];
    if (entry.pos) sources.push(entry.pos);
    if (Array.isArray(entry.allPos)) sources.push(...entry.allPos);
    const joined = sources.join(' ').toLowerCase();
    const tokens = joined.split(/[^a-z]+/).filter(Boolean);
    EIGHT_PARTS_OF_SPEECH.forEach((p) => {
      if (tokens.some((t) => p.aliases.includes(t))) {
        found.add(p.key);
      }
    });
    if (found.size === 0) found.add('noun');
    return Array.from(found);
  }

  // Curated Original AGX Bilingual Explanations (English + Myanmar + Full English Example Sentences)
  const CURATED_MYANMAR_PROFILES = {
    student: {
      posShort: 'n',
      ipa: "/ˈstjuːdənt/ (UK) · /ˈstuːdənt/ (US)",
      shortMy: 'ကျောင်းသား/သူ',
      senses: [
        {
          en: 'A person who is formally studying at a school, college, or university.',
          my: 'စာသင်ကျောင်း၊ ကောလိပ် သို့မဟုတ် တက္ကသိုလ်တစ်ခုခုတွင် ပညာသင်ယူနေသော ကျောင်းသား၊ ကျောင်းသူကို ဆိုလိုသည်။',
          example: 'She is a university student studying medicine in Yangon.',
          exampleMy: 'သူမသည် ရန်ကုန်မြို့တွင် ဆေးပညာသင်ယူနေသော တက္ကသိုလ်ကျောင်းသူတစ်ဦး ဖြစ်သည်။',
          phrases: 'a college student · an English student · a university student'
        },
        {
          en: 'Someone who attends a training course to learn a specific skill or profession.',
          my: 'အထူးပြုသင်တန်းတစ်ခု သို့မဟုတ် အသက်မွေးဝမ်းကျောင်းပညာရပ်တစ်ခုကို စနစ်တကျ တက်ရောက်သင်ယူနေသူကိုလည်း ခေါ်ဆိုနိုင်သည်။',
          example: 'He is a music student who practises the guitar every evening.',
          exampleMy: 'သူသည် ညနေတိုင်း ဂစ်တာလေ့ကျင့်နေသော ဂီတသင်တန်းသားတစ်ဦး ဖြစ်သည်။',
          phrases: 'a music student · a computer science student · an art student'
        },
        {
          en: 'A person who takes a deep, continuous interest in studying a particular subject.',
          my: 'ဘာသာရပ်တစ်ခုခု သို့မဟုတ် ဗဟုသုတနယ်ပယ်တစ်ခုကို စိတ်ဝင်တစား နက်နက်နဲနဲ လေ့လာဆည်းပူးနေသူ။',
          example: 'My grandfather has always been a lifelong student of history and languages.',
          exampleMy: 'ကျွန်တော့်အဘိုးသည် သမိုင်းနှင့် ဘာသာစကားများကို တစ်သက်တာ လေ့လာဆည်းပူးနေသူ ဖြစ်သည်။',
          phrases: 'a dedicated student of science · a lifelong student of languages'
        }
      ],
      expandedMy: [
        '၁။ စာသင်ကျောင်း၊ ကောလိပ် သို့မဟုတ် တက္ကသိုလ်တစ်ခုခုတွင် ပညာသင်ယူနေသော ကျောင်းသား၊ ကျောင်းသူကို ဆိုလိုသည်။',
        '၂။ အထူးပြုသင်တန်းတစ်ခု သို့မဟုတ် အသက်မွေးဝမ်းကျောင်းပညာရပ်တစ်ခုကို စနစ်တကျ တက်ရောက်သင်ယူနေသူ။',
        '၃။ ဘာသာရပ်တစ်ခုခုကို စိတ်ဝင်တစား နက်နက်နဲနဲ လေ့လာဆည်းပူးနေသူ။'
      ].join('\n'),
      synonyms: ['learner', 'pupil', 'scholar', 'undergraduate', 'trainee', 'classmate', 'disciple', 'apprentice'],
      sentences: [
        { en: 'I am a student.', my: 'ကျွန်တော်/ကျွန်မသည် ကျောင်းသား/သူတစ်ဦး ဖြစ်ပါသည်။' },
        { en: 'A student goes to school every day.', my: 'ကျောင်းသား/သူတစ်ဦးသည် နေ့စဉ် ကျောင်းတက်သည်။' },
        { en: 'A student studies different subjects.', my: 'ကျောင်းသား/သူတစ်ဦးသည် ဘာသာရပ်အမျိုးမျိုးကို လေ့လာသင်ယူသည်။' },
        { en: 'A good student respects teachers.', my: 'ကျောင်းသား/သူကောင်းတစ်ဦးသည် ဆရာ/ဆရာမများကို လေးစားသည်။' },
        { en: 'Students should study hard to achieve their goals.', my: 'ကျောင်းသား/သူများသည် မိမိတို့၏ ရည်မှန်းချက်များ အောင်မြင်စေရန် ကြိုးစားလေ့လာသင့်သည်။' }
      ]
    },
    students: {
      posShort: 'n[pl]',
      ipa: "/ˈstjuːdənts/ (UK) · /ˈstuːdənts/ (US)",
      shortMy: 'ကျောင်းသား/သူများ',
      senses: [
        {
          en: 'Plural form of "student"; two or more people studying together at a school, college, or university.',
          my: 'ကျောင်းသား/သူများ (student ၏ အများကိန်းပုံစံ) ဖြစ်ပြီး စာသင်ကျောင်း၊ သင်တန်းနှင့် တက္ကသိုလ်တို့တွင် ပညာသင်ကြားနေကြသူ အများအပြားကို ရည်ညွှန်းသည်။',
          example: 'The students worked together to complete their science project.',
          exampleMy: 'ကျောင်းသားများသည် မိမိတို့၏ သိပ္ပံပရောဂျက် ပြီးမြောက်စေရန် အတူတကွ ပူးပေါင်းလုပ်ဆောင်ခဲ့ကြသည်။',
          phrases: 'university students · high school students · new students'
        },
        {
          en: 'Learners enrolled in a particular class, course, or subject.',
          my: 'အတန်းတစ်ခု သို့မဟုတ် ဘာသာရပ်တစ်ခုကို အတူတကွ လေ့လာနေကြသော သင်တန်းသားများ။',
          example: 'All English students are encouraged to practise speaking daily.',
          exampleMy: 'အင်္ဂလိပ်စာ သင်တန်းသားအားလုံးကို နေ့စဉ် စကားပြောလေ့ကျင့်ရန် တိုက်တွန်းထားပါသည်။',
          phrases: 'English language students · online course students'
        }
      ],
      expandedMy: '၁။ ကျောင်းသား/သူများ (student ၏ အများကိန်းပုံစံ) ဖြစ်ပြီး ကျောင်း၊ ကောလိပ်၊ တက္ကသိုလ်တို့တွင် ပညာသင်ကြားနေကြသူများ။',
      synonyms: ['learners', 'pupils', 'scholars', 'undergraduates', 'classmates'],
      sentences: [
        { en: 'Students should study hard to achieve their goals.', my: 'ကျောင်းသား/သူများသည် မိမိတို့၏ ရည်မှန်းချက်များ အောင်မြင်စေရန် ကြိုးစားလေ့လာသင့်သည်။' },
        { en: 'All students attended the morning assembly.', my: 'ကျောင်းသားအားလုံး နံနက်ပိုင်းစုဝေးပွဲသို့ တက်ရောက်ခဲ့ကြသည်။' },
        { en: 'The students asked thoughtful questions in class.', my: 'ကျောင်းသားများသည် အတန်းထဲတွင် အဓိပ္ပာယ်ရှိသော မေးခွန်းများ မေးမြန်းခဲ့ကြသည်။' },
        { en: 'Many international students study English here.', my: 'နိုင်ငံတကာကျောင်းသားများစွာ ဤနေရာတွင် အင်္ဂလိပ်စာ လေ့လာကြသည်။' }
      ]
    },
    teacher: {
      posShort: 'n',
      ipa: "/ˈtiːtʃə(r)/ (UK) · /ˈtiːtʃər/ (US)",
      shortMy: 'ဆရာ/ဆရာမ',
      senses: [
        {
          en: 'A person whose job is to teach students in a school, training centre, or university.',
          my: 'ကျောင်း၊ သင်တန်း သို့မဟုတ် တက္ကသိုလ်တို့တွင် ကျောင်းသား/သူများအား အသိပညာနှင့် အတတ်ပညာများ သင်ကြားပို့ချပေးသူကို ခေါ်ဆိုသည်။',
          example: 'Our English teacher always makes the classroom lively and welcoming.',
          exampleMy: 'ကျွန်တော်တို့၏ အင်္ဂလိပ်စာဆရာသည် စာသင်ခန်းကို အမြဲတက်ကြွနွေးထွေးအောင် ပြုလုပ်ပေးသည်။',
          phrases: 'an English teacher · a mathematics teacher · a school teacher'
        },
        {
          en: 'Someone who guides and helps another person acquire knowledge, values, or practical skills.',
          my: 'အတွေ့အကြုံနှင့် လမ်းညွှန်မှုများဖြင့် အခြားသူတစ်ဦးကို တတ်မြောက်အောင် ပြသသွန်သင်ပေးသူ။',
          example: 'Experience is often the best teacher in everyday life.',
          exampleMy: 'နေ့စဉ်ဘဝတွင် အတွေ့အကြုံသည် အကောင်းဆုံးဆရာ ဖြစ်တတ်သည်။',
          phrases: 'a patient teacher · a music teacher · a great teacher'
        }
      ],
      expandedMy: '၁။ ကျောင်း၊ သင်တန်း သို့မဟုတ် တက္ကသိုလ်တို့တွင် ကျောင်းသား/သူများအား ပညာသင်ကြားပို့ချပေးသူ။',
      synonyms: ['instructor', 'educator', 'tutor', 'mentor', 'lecturer', 'professor', 'coach', 'trainer'],
      sentences: [
        { en: 'She is a kind teacher.', my: 'သူမသည် စိတ်သဘောထားကောင်းသော ဆရာမတစ်ဦး ဖြစ်သည်။' },
        { en: 'Our teacher explains every lesson clearly.', my: 'ကျွန်တော်တို့၏ ဆရာ/ဆရာမသည် သင်ခန်းစာတိုင်းကို ရှင်းလင်းစွာ ရှင်းပြပေးသည်။' },
        { en: 'A good teacher helps students understand difficult topics.', my: 'ဆရာကောင်းတစ်ဦးသည် ကျောင်းသားများ ခက်ခဲသောအကြောင်းအရာများကို နားလည်အောင် ကူညီပေးသည်။' },
        { en: 'The teacher wrote new words on the board.', my: 'ဆရာသည် ကျောက်သင်ပုန်းပေါ်တွင် စကားလုံးအသစ်များ ရေးပေးခဲ့သည်။' },
        { en: 'Students listen carefully to their teacher.', my: 'ကျောင်းသားများသည် မိမိတို့၏ ဆရာပြောသည်ကို ဂရုတစိုက် နားထောင်ကြသည်။' }
      ]
    },
    hello: {
      posShort: 'interj',
      ipa: "/həˈləʊ/ (UK) · /həˈloʊ/ (US)",
      shortMy: 'မင်္ဂလာပါ / ဟယ်လို',
      senses: [
        {
          en: 'A friendly word used to greet someone when you meet them.',
          my: 'တစ်စုံတစ်ဦးနှင့် စတင်တွေ့ဆုံချိန်တွင် ဖော်ရွေယဉ်ကျေးစွာ နှုတ်ဆက်ရာ၌ အသုံးပြုသော စကားလုံးဖြစ်သည်။',
          example: 'Hello everyone, welcome to our English speaking class!',
          exampleMy: 'အားလုံးပဲ မင်္ဂလာပါ၊ ကျွန်တော်တို့၏ အင်္ဂလိပ်စကားပြောသင်တန်းမှ ကြိုဆိုပါတယ်။',
          phrases: 'Hello everyone! · say hello · wave hello'
        },
        {
          en: 'Used when answering a phone call or starting a conversation.',
          my: 'ဖုန်းခေါ်ဆိုမှုကို စတင်ဖြေကြားချိန် သို့မဟုတ် စကားဝိုင်းစတင်ချိန်တွင် အသုံးပြုသည်။',
          example: 'Hello, may I speak with Ko Min, please?',
          exampleMy: 'ဟယ်လို၊ ကိုမင်းနဲ့ စကားပြောလို့ ရမလားခင်ဗျာ။',
          phrases: 'Hello, who is calling?'
        }
      ],
      expandedMy: '၁။ တစ်စုံတစ်ဦးနှင့် စတင်တွေ့ဆုံချိန် သို့မဟုတ် ဖုန်းစတင်ဖြေကြားချိန်တွင် ယဉ်ကျေးစွာ နှုတ်ဆက်ရာ၌ အသုံးပြုသော စကားလုံး။',
      synonyms: ['hi', 'greetings', 'welcome', 'hey', 'salutation'],
      sentences: [
        { en: 'Hello! How are you today?', my: 'မင်္ဂလာပါ! ဒီနေ့ နေကောင်းရဲ့လား?' },
        { en: 'She smiled and said hello to everyone.', my: 'သူမသည် ပြုံးပြပြီး လူတိုင်းကို မင်္ဂလာပါဟု နှုတ်ဆက်ခဲ့သည်။' },
        { en: 'Hello, my name is Aung.', my: 'မင်္ဂလာပါ၊ ကျွန်တော့်နာမည် အောင် ဖြစ်ပါသည်။' },
        { en: 'He waved hello from across the street.', my: 'သူသည် လမ်းတစ်ဖက်မှ လက်ပြနှုတ်ဆက်ခဲ့သည်။' },
        { en: 'Say hello to your family for me.', my: 'မင်းရဲ့မိသားစုကို ကျွန်တော့်ကိုယ်စား နှုတ်ဆက်ပေးပါဦး။' }
      ]
    },
    book: {
      posShort: 'n',
      ipa: "/bʊk/",
      shortMy: 'စာအုပ်',
      senses: [
        {
          en: 'A set of printed or digital pages bound together containing stories, lessons, or information.',
          my: 'ပညာရေး၊ ဗဟုသုတ၊ ဝတ္ထု သို့မဟုတ် သတင်းအချက်အလက်များကို စာမျက်နှာများစုစည်း၍ ပုံနှိပ်ချုပ်လုပ်ထားသော ဖတ်ရှုစရာ စာအုပ်။',
          example: 'Reading a good book before sleep helps relax your mind.',
          exampleMy: 'မအိပ်မီ စာအုပ်ကောင်းတစ်အုပ် ဖတ်ခြင်းသည် စိတ်ကိုအေးချမ်းစေသည်။',
          phrases: 'a textbook · a story book · a reference book'
        },
        {
          en: 'As a verb (v): to reserve a ticket, hotel room, table, or seat in advance.',
          my: 'ကြိယာ (v) အဖြစ်သုံးပါက လက်မှတ်၊ ဟိုတယ်အခန်း သို့မဟုတ် ထိုင်ခုံကို ကြိုတင်ဘွတ်ကင်လုပ်ထားခြင်းကို ဆိုလိုသည်။',
          example: 'We should book our flight tickets two weeks early.',
          exampleMy: 'ကျွန်တော်တို့ လေယာဉ်လက်မှတ်များကို နှစ်ပတ်ကြိုတင် ဘွတ်ကင်လုပ်ထားသင့်သည်။',
          phrases: 'book a seat · book a room · book a ticket'
        }
      ],
      expandedMy: '၁။ ဖတ်ရှုလေ့လာရန် ပုံနှိပ်ချုပ်လုပ်ထားသော စာအုပ်။ ၂။ (v) ကြိုတင်ဘွတ်ကင်လုပ်သည်။',
      synonyms: ['volume', 'publication', 'textbook', 'manual', 'handbook', 'novel'],
      sentences: [
        { en: 'I am reading an interesting book.', my: 'ကျွန်တော် စိတ်ဝင်စားဖွယ် စာအုပ်တစ်အုပ် ဖတ်နေပါသည်။' },
        { en: 'This book is very useful for beginners.', my: 'ဤစာအုပ်သည် အစပြုလေ့လာသူများအတွက် အလွန်အသုံးဝင်သည်။' },
        { en: 'She borrowed three books from the library.', my: 'သူမသည် စာကြည့်တိုက်မှ စာအုပ်သုံးအုပ် ငှားယူခဲ့သည်။' },
        { en: 'Please open your book to page ten.', my: 'ကျေးဇူးပြု၍ သင့်စာအုပ်၏ စာမျက်နှာ ၁၀ ကို ဖွင့်ပါ။' },
        { en: 'He loves reading English story books.', my: 'သူသည် အင်္ဂလိပ်ပုံပြင်စာအုပ်များ ဖတ်ရသည်ကို နှစ်သက်သည်။' }
      ]
    },
    school: {
      posShort: 'n',
      ipa: "/skuːl/",
      shortMy: 'ကျောင်း / စာသင်ကျောင်း',
      senses: [
        {
          en: 'A place where children and young people go to receive formal education.',
          my: 'ကလေးငယ်များနှင့် ကျောင်းသား/သူများ ပညာသင်ကြားရာ စာသင်ကျောင်းကို ဆိုလိုသည်။',
          example: 'The new school library has over five thousand books.',
          exampleMy: 'ကျောင်းစာကြည့်တိုက်အသစ်တွင် စာအုပ်ပေါင်း ငါးထောင်ကျော် ရှိပါသည်။',
          phrases: 'primary school · high school · go to school'
        },
        {
          en: 'A specialised department or institute within a university teaching a particular subject.',
          my: 'တက္ကသိုလ်အတွင်း ဘာသာရပ်တစ်ခုကို အထူးပြုသင်ကြားသော ဌာန သို့မဟုတ် သင်တန်းကျောင်း။',
          example: 'She was accepted into the language school this autumn.',
          exampleMy: 'သူမသည် ယခုဆောင်းဦးရာသီတွင် ဘာသာစကားသင်တန်းကျောင်းသို့ ဝင်ခွင့်ရရှိခဲ့သည်။',
          phrases: 'language school · law school · business school'
        }
      ],
      expandedMy: '၁။ ကလေးငယ်များနှင့် ကျောင်းသား/သူများ ပညာသင်ကြားရာ စာသင်ကျောင်း။',
      synonyms: ['academy', 'college', 'institution', 'institute', 'university'],
      sentences: [
        { en: 'I walk to school every morning.', my: 'ကျွန်တော် မနက်တိုင်း ကျောင်းသို့ လမ်းလျှောက်သွားသည်။' },
        { en: 'My school starts at nine o’clock.', my: 'ကျွန်တော့်ကျောင်းသည် ၉ နာရီတွင် စတင်ဖွင့်သည်။' },
        { en: 'Children learn many subjects at school.', my: 'ကလေးများသည် ကျောင်းတွင် ဘာသာရပ်များစွာ သင်ယူကြသည်။' },
        { en: 'She made many good friends at school.', my: 'သူမသည် ကျောင်းတွင် သူငယ်ချင်းကောင်းများစွာ ရရှိခဲ့သည်။' },
        { en: 'School is closed on weekends.', my: 'စနေ၊ တနင်္ဂနွေရက်များတွင် ကျောင်းပိတ်သည်။' }
      ]
    },
    learn: {
      posShort: 'v',
      ipa: "/lɜːn/ (UK) · /lɜːrn/ (US)",
      shortMy: 'သင်ယူသည် / လေ့လာသည်',
      senses: [
        {
          en: 'To gain new knowledge, understanding, or skills through study, practice, or experience.',
          my: 'စာဖတ်ခြင်း၊ လေ့ကျင့်ခြင်း၊ နားထောင်ခြင်းနှင့် လက်တွေ့အတွေ့အကြုံများမှတစ်ဆင့် အသိပညာနှင့် ကျွမ်းကျင်မှုအသစ်များ တတ်မြောက်အောင် သင်ယူသည်။',
          example: 'Practising for twenty minutes a day is a great way to learn English.',
          exampleMy: 'တစ်နေ့လျှင် မိနစ်နှစ်ဆယ် လေ့ကျင့်ခြင်းသည် အင်္ဂလိပ်စာသင်ယူရန် အကောင်းဆုံးနည်းလမ်းဖြစ်သည်။',
          phrases: 'learn English · learn a new skill · learn by heart'
        },
        {
          en: 'To find out or become aware of a new fact or piece of news.',
          my: 'သတင်းအချက်အလက် သို့မဟုတ် အကြောင်းအရာအသစ်တစ်ခုကို သိရှိနားလည်လာသည်။',
          example: 'We were happy to learn that she passed her exam with top marks.',
          exampleMy: 'သူမ စာမေးပွဲကို အမှတ်အများဆုံးဖြင့် အောင်မြင်ကြောင်း သိရ၍ ကျွန်တော်တို့ ဝမ်းသာခဲ့ကြသည်။',
          phrases: 'learn the truth · learn about something'
        }
      ],
      expandedMy: '၁။ လေ့ကျင့်မှုနှင့် သင်ကြားမှုမှတစ်ဆင့် အသိပညာနှင့် ကျွမ်းကျင်မှုအသစ်များ တတ်မြောက်အောင် သင်ယူသည်။',
      synonyms: ['study', 'acquire', 'master', 'grasp', 'discover', 'practise'],
      sentences: [
        { en: 'I want to learn English.', my: 'ကျွန်တော် အင်္ဂလိပ်စာ သင်ယူချင်ပါသည်။' },
        { en: 'We learn new words every day.', my: 'ကျွန်တော်တို့ နေ့စဉ် စကားလုံးအသစ်များ သင်ယူကြသည်။' },
        { en: 'Children learn quickly through practice.', my: 'ကလေးများသည် လေ့ကျင့်မှုမှတစ်ဆင့် လျင်မြန်စွာ တတ်မြောက်ကြသည်။' },
        { en: 'It is fun to learn with friends.', my: 'သူငယ်ချင်းများနှင့်အတူ သင်ယူရသည်မှာ ပျော်စရာကောင်းသည်။' },
        { en: 'She is learning how to speak clearly.', my: 'သူမသည် ရှင်းလင်းပြတ်သားစွာ စကားပြောတတ်အောင် သင်ယူနေသည်။' }
      ]
    },
    study: {
      posShort: 'v',
      ipa: "/ˈstʌdi/",
      shortMy: 'လေ့လာသည် / စာကျက်သည်',
      senses: [
        {
          en: 'To spend time reading, reviewing, and concentrating on a subject in order to understand it thoroughly.',
          my: 'ကြိယာ (v) အဖြစ် ဘာသာရပ်တစ်ခုခုကို နားလည်တတ်မြောက်စေရန် အချိန်ပေး၍ စာဖတ်ခြင်း၊ စာကျက်ခြင်းနှင့် သေချာစွာ လေ့လာခြင်းကို ဆိုလိုသည်။',
          example: 'He studies carefully every night to prepare for his entrance exam.',
          exampleMy: 'သူသည် ဝင်ခွင့်စာမေးပွဲအတွက် ပြင်ဆင်ရန် ညတိုင်း ဂရုတစိုက် စာလေ့လာသည်။',
          phrases: 'study hard · study abroad · study medicine'
        },
        {
          en: 'As a noun (n): careful research on a topic, or a quiet room used for reading and writing.',
          my: 'နာမ် (n) အဖြစ် အသုံးပြုပါက လေ့လာသုတေသနပြုချက် သို့မဟုတ် အိမ်တွင်းစာကြည့်ခန်းကို ရည်ညွှန်းသည်။',
          example: 'A recent study showed that daily reading improves memory.',
          exampleMy: 'နေ့စဉ်စာဖတ်ခြင်းသည် မှတ်ဉာဏ်ကို တိုးတက်စေကြောင်း မကြာသေးမီက သုတေသနတစ်ခုက ဖော်ပြခဲ့သည်။',
          phrases: 'a scientific study · a quiet study room'
        }
      ],
      expandedMy: '၁။ (v) ဘာသာရပ်တစ်ခုကို အချိန်ပေး၍ စာဖတ်၊ စာကျက် လေ့လာသည်။ ၂။ (n) လေ့လာသုတေသနပြုချက်၊ စာကြည့်ခန်း။',
      synonyms: ['learn', 'review', 'examine', 'research', 'read', 'revise'],
      sentences: [
        { en: 'I study English for one hour every day.', my: 'ကျွန်တော် နေ့စဉ် အင်္ဂလိပ်စာကို တစ်နာရီကြာ လေ့လာသည်။' },
        { en: 'They study together in the library.', my: 'သူတို့သည် စာကြည့်တိုက်တွင် အတူတကွ စာလေ့လာကြသည်။' },
        { en: 'She studies hard for her final exams.', my: 'သူမသည် နောက်ဆုံးစာမေးပွဲအတွက် ကြိုးစားစာကျက်နေသည်။' },
        { en: 'We need a quiet place to study.', my: 'စာလေ့လာရန် တိတ်ဆိတ်သောနေရာတစ်ခု လိုအပ်ပါသည်။' },
        { en: 'He plans to study abroad next year.', my: 'သူသည် လာမည့်နှစ်တွင် နိုင်ငံခြား၌ ပညာသင်ရန် စီစဉ်ထားသည်။' }
      ]
    },
    friend: {
      posShort: 'n',
      ipa: "/frend/",
      shortMy: 'သူငယ်ချင်း / မိတ်ဆွေ',
      senses: [
        {
          en: 'A person whom you know well, trust, and enjoy spending time with.',
          my: 'တစ်ဦးနှင့်တစ်ဦး ခင်မင်ရင်းနှီးပြီး ယုံကြည်စိတ်ချကာ အပြန်အလှန်ကူညီဖေးမတတ်သော သူငယ်ချင်း၊ မိတ်ဆွေကို ဆိုလိုသည်။',
          example: 'My close friend always encourages me whenever I face a challenge.',
          exampleMy: 'ကျွန်တော့်ရဲ့ ရင်းနှီးတဲ့သူငယ်ချင်းက အခက်အခဲကြုံတိုင်း အမြဲအားပေးတတ်ပါတယ်။',
          phrases: 'a best friend · a close friend · make friends'
        },
        {
          en: 'Someone who supports and stands by you in difficult times.',
          my: 'မိမိဘက်မှ ရပ်တည်အားပေးကူညီတတ်သော မိတ်ဆွေကောင်း။',
          example: 'A true friend stays loyal even when times are hard.',
          exampleMy: 'မိတ်ဆွေစစ်သည် အခက်အခဲကြုံတွေ့ချိန်၌ပင် သစ္စာရှိစွာ ရပ်တည်ပေးတတ်သည်။',
          phrases: 'a true friend · a loyal friend'
        }
      ],
      expandedMy: '၁။ ခင်မင်ရင်းနှီးပြီး ယုံကြည်အားကိုးရသော သူငယ်ချင်း၊ မိတ်ဆွေ။',
      synonyms: ['companion', 'pal', 'buddy', 'mate', 'colleague', 'ally'],
      sentences: [
        { en: 'He is my best friend.', my: 'သူသည် ကျွန်တော့်၏ အကောင်းဆုံးသူငယ်ချင်း ဖြစ်သည်။' },
        { en: 'A true friend always helps you.', my: 'မိတ်ဆွေစစ်သည် သင့်ကို အမြဲကူညီတတ်သည်။' },
        { en: 'I met my old friend at the café.', my: 'ကျွန်တော် ကော်ဖီဆိုင်တွင် သူငယ်ချင်းဟောင်းနှင့် တွေ့ခဲ့သည်။' },
        { en: 'She has many kind friends.', my: 'သူမတွင် စိတ်ထားကောင်းသော သူငယ်ချင်းများစွာ ရှိသည်။' },
        { en: 'Good friends listen to each other.', my: 'သူငယ်ချင်းကောင်းများသည် တစ်ဦးစကားကို တစ်ဦး နားထောင်ပေးကြသည်။' }
      ]
    },
    use: {
      posShort: 'v',
      ipa: "/juːz/ (v) · /juːs/ (n)",
      shortMy: 'အသုံးပြုသည်၊ သုံးစွဲသည်၊ အသုံးချသည်၊ လက်တွေ့သုံးသည်၊ ကိုင်တွယ်သုံးစွဲသည်၊ မှီဝဲသည်',
      senses: [
        {
          en: 'To employ a tool, method, object, or resource to accomplish a task or purpose.',
          my: 'ကိရိယာ၊ နည်းလမ်း၊ ပစ္စည်း သို့မဟုတ် အရင်းအမြစ်တစ်ခုခုကို ရည်ရွယ်ချက်တစ်ခုအတွက် အသုံးပြုသည်၊ သုံးစွဲသည်၊ အသုံးချသည်။',
          example: 'We use this dictionary every day to check pronunciation and meanings.',
          exampleMy: 'ကျွန်တော်တို့သည် အသံထွက်နှင့် အဓိပ္ပာယ်များ စစ်ဆေးရန် ဤအဘိဓာန်ကို နေ့စဉ် အသုံးပြုကြသည်။',
          phrases: 'use a phone · use wisely · make good use of'
        },
        {
          en: 'As a noun (n): the act of using something, or the practical value it provides.',
          my: 'နာမ် (n) အဖြစ် အသုံးပြုခြင်း၊ သုံးစွဲခြင်း၊ အသုံးဝင်ခြင်း ဟူ၍ အဓိပ္ပာယ်ရသည်။',
          example: 'Regular use of English builds confidence and fluency.',
          exampleMy: 'အင်္ဂလိပ်စာကို ပုံမှန်အသုံးပြုခြင်းသည် ယုံကြည်မှုနှင့် သွက်လက်မှုကို တည်ဆောက်ပေးသည်။',
          phrases: 'daily use · practical use · in use'
        }
      ],
      expandedMy: '၁။ (v) အသုံးပြုသည်၊ သုံးစွဲသည်၊ အသုံးချသည်၊ လက်တွေ့သုံးသည်၊ ကိုင်တွယ်သုံးစွဲသည်၊ မှီဝဲသည်။\n၂။ (n) အသုံးပြုခြင်း၊ သုံးစွဲခြင်း၊ အသုံးဝင်ခြင်း။',
      synonyms: ['utilize', 'employ', 'apply', 'operate', 'handle', 'consume'],
      sentences: [
        { en: 'May I use your pen for a moment?', my: 'ခဏလောက် သင့်ဘောပင်ကို သုံးလို့ရမလား?' },
        { en: 'She uses a laptop for her daily studies.', my: 'သူမသည် နေ့စဉ်စာလေ့လာရန် လက်ပ်တော့ကို အသုံးပြုသည်။' },
        { en: 'Always use polite language when speaking to elders.', my: 'လူကြီးသူမများနှင့် စကားပြောသည့်အခါ ယဉ်ကျေးသောစကားကို အမြဲသုံးစွဲပါ။' },
        { en: 'This app is very easy to use on both Android and iPhone.', my: 'ဤအက်ပ်သည် Android ရော iPhone တွင်ပါ အသုံးပြုရန် အလွန်လွယ်ကူသည်။' }
      ]
    },
    suggest: {
      posShort: 'v',
      ipa: "/səˈdʒest/",
      shortMy: 'အကြံပြုသည်၊ တင်ပြသည်၊ အဆိုပြုသည်၊ ညွှန်ပြသည်၊ သဘောပေါက်စေသည်၊ စိတ်ထဲ ထင်မြင်စေသည်',
      senses: [
        {
          en: 'To put forward an idea, plan, or option for someone to consider.',
          my: 'အကြံဉာဏ်၊ အစီအစဉ် သို့မဟုတ် ရွေးချယ်စရာတစ်ခုကို စဉ်းစားနိုင်ရန် အကြံပြုသည်၊ တင်ပြသည်၊ အဆိုပြုသည်။',
          example: 'I suggest that we practise speaking English for twenty minutes each day.',
          exampleMy: 'ကျွန်တော်တို့ တစ်နေ့လျှင် မိနစ်နှစ်ဆယ် အင်္ဂလိပ်စကားပြော လေ့ကျင့်ကြရန် အကြံပြုပါသည်။',
          phrases: 'suggest an idea · suggest a plan · strongly suggest'
        },
        {
          en: 'To indicate, imply, or bring a thought indirectly to someone’s mind.',
          my: 'အချက်အလက် သို့မဟုတ် အရိပ်အမြွက်ဖြင့် ညွှန်ပြသည်၊ သဘောပေါက်စေသည်၊ စိတ်ထဲ ထင်မြင်စေသည်။',
          example: 'Recent evidence suggests that regular reading improves vocabulary rapidly.',
          exampleMy: 'ပုံမှန်စာဖတ်ခြင်းသည် ဝေါဟာရကို လျင်မြန်စွာ တိုးတက်စေကြောင်း မကြာသေးမီက အထောက်အထားများက ညွှန်ပြနေသည်။',
          phrases: 'evidence suggests · results suggest'
        }
      ],
      expandedMy: '၁။ အကြံပြုသည်၊ တင်ပြသည်၊ အဆိုပြုသည်၊ ညွှန်ပြသည်၊ သဘောပေါက်စေသည်၊ စိတ်ထဲ ထင်မြင်စေသည်။',
      synonyms: ['propose', 'recommend', 'advise', 'indicate', 'imply', 'hint'],
      sentences: [
        { en: 'Could you suggest a good English grammar book?', my: 'အင်္ဂလိပ်သဒ္ဒါစာအုပ်ကောင်းတစ်အုပ် အကြံပြုပေးနိုင်မလား?' },
        { en: 'She suggested meeting early in the morning.', my: 'သူမသည် နံနက်စောစော တွေ့ဆုံရန် အဆိုပြုခဲ့သည်။' },
        { en: 'The clouds suggest that it will rain soon.', my: 'တိမ်တိုက်များက မကြာမီ မိုးရွာတော့မည်ကို ညွှန်ပြနေသည်။' },
        { en: 'Our teacher suggested reviewing five new words every night.', my: 'ကျွန်တော်တို့၏ ဆရာက ညတိုင်း စကားလုံးအသစ် ငါးလုံး ပြန်လေ့ကျင့်ရန် အကြံပြုခဲ့သည်။' }
      ]
    },
    clear: {
      posShort: 'adj',
      ipa: "/klɪə(r)/ (UK) · /klɪr/ (US)",
      shortMy: 'ရှင်းလင်းသော၊ ကြည်လင်သော၊ ပြတ်သားသော၊ သိသာထင်ရှားသော',
      senses: [
        {
          en: 'Easy to understand, hear, or see without any confusion or doubt.',
          my: 'ရှုပ်ထွေးမှုမရှိဘဲ နားလည်ရန်၊ ကြားရန် သို့မဟုတ် မြင်ရန် လွယ်ကူ၍ ရှင်းလင်းသော၊ ပြတ်သားသော၊ သိသာထင်ရှားသော။',
          example: 'Her pronunciation is very clear and natural.',
          exampleMy: 'သူမ၏ အသံထွက်သည် အလွန်ရှင်းလင်းပြတ်သားပြီး သဘာဝကျသည်။',
          phrases: 'a clear explanation · crystal clear · clear voice'
        },
        {
          en: 'Transparent, bright, and free from clouds, dirt, or obstacles.',
          my: 'တိမ်ကင်းစင်၍ ကြည်လင်သော၊ သန့်ရှင်းသော၊ အတားအဆီးကင်းသော။',
          example: 'We enjoyed looking at the clear blue sky this morning.',
          exampleMy: 'ယနေ့နံနက်တွင် ကြည်လင်သော မိုးပြာရောင်ကောင်းကင်ကို ကြည့်ရှုခံစားခဲ့ကြသည်။',
          phrases: 'clear sky · clear water · clear road'
        }
      ],
      expandedMy: '၁။ (adj) ရှင်းလင်းသော၊ ကြည်လင်သော၊ ပြတ်သားသော၊ သိသာထင်ရှားသော။',
      synonyms: ['transparent', 'obvious', 'plain', 'distinct', 'lucid', 'bright'],
      sentences: [
        { en: 'Please give a clear answer to the question.', my: 'မေးခွန်းအတွက် ရှင်းလင်းသော အဖြေတစ်ခု ပေးပါ။' },
        { en: 'The mountain water is remarkably clear.', my: 'တောင်ပေါ်ရေသည် အံ့ဩဖွယ် ကြည်လင်သည်။' },
        { en: 'His instructions were clear and easy to follow.', my: 'သူ၏ ညွှန်ကြားချက်များသည် ပြတ်သားပြီး လိုက်နာရန် လွယ်ကူသည်။' }
      ]
    },
    clearly: {
      posShort: 'adv',
      ipa: "/ˈklɪəli/ (UK) · /ˈklɪrli/ (US)",
      shortMy: 'ရှင်းလင်းစွာ၊ ပြတ်သားစွာ၊ သိသာထင်ရှားစွာ',
      senses: [
        {
          en: 'In a way that is easy to see, hear, or understand without ambiguity.',
          my: 'နားလည်ရန်၊ ကြားရန် သို့မဟုတ် မြင်ရန် လွယ်ကူပြီး ရှင်းလင်းစွာ၊ ပြတ်သားစွာ။',
          example: 'Please speak slowly and clearly so everyone can hear you.',
          exampleMy: 'လူတိုင်းကြားနိုင်စေရန် ဖြည်းဖြည်းနှင့် ရှင်းလင်းပြတ်သားစွာ ပြောပေးပါ။',
          phrases: 'speak clearly · explain clearly · see clearly'
        },
        {
          en: 'Obviously or beyond any doubt.',
          my: 'သံသယဖြစ်စရာမလိုဘဲ သိသာထင်ရှားစွာ။',
          example: 'She clearly worked very hard to achieve these results.',
          exampleMy: 'ဤရလဒ်များရရှိရန် သူမ အလွန်ကြိုးစားခဲ့ကြောင်း သိသာထင်ရှားစွာ မြင်နိုင်သည်။',
          phrases: 'clearly visible · clearly understood'
        }
      ],
      expandedMy: '၁။ (adv) ရှင်းလင်းစွာ၊ ပြတ်သားစွာ၊ သိသာထင်ရှားစွာ။',
      synonyms: ['plainly', 'distinctly', 'obviously', 'evidently', 'explicitly'],
      sentences: [
        { en: 'The teacher explained the grammar rule very clearly.', my: 'ဆရာသည် သဒ္ဒါစည်းမျဉ်းကို အလွန်ရှင်းလင်းစွာ ရှင်းပြပေးခဲ့သည်။' },
        { en: 'I can clearly hear the British accent now.', my: 'အခု ဗြိတိသျှအသံထွက်ကို ပြတ်သားစွာ ကြားနေရပြီ။' },
        { en: 'Write your name clearly at the top of the page.', my: 'စာမျက်နှာထိပ်တွင် သင့်အမည်ကို ရှင်းလင်းစွာ ရေးပါ။' }
      ]
    },
    at: {
      posShort: 'prep',
      ipa: "/æt/ · weak /ət/",
      shortMy: '၌။ မှာ။ တွင်။ ဝယ်။',
      senses: [
        {
          en: 'Used to indicate an exact place, address, or point where someone or something is located.',
          my: 'တိကျသော နေရာ၊ လိပ်စာ သို့မဟုတ် တည်နေရာတစ်ခုကို ဖော်ပြရာ၌ (၌၊ မှာ၊ တွင်၊ ဝယ်) ဟု အသုံးပြုသည်။',
          example: 'I will meet you at the library entrance.',
          exampleMy: 'ကျွန်တော် သင့်ကို စာကြည့်တိုက်ဝင်ပေါက်၌ တွေ့ဆုံပါမည်။',
          phrases: 'at school · at home · at the station'
        },
        {
          en: 'Used to specify an exact clock time, moment, or event.',
          my: 'တိကျသော နာရီအချိန် သို့မဟုတ် အခိုက်အတန့်ကို ဖော်ပြရာတွင် (၌၊ တွင်၊ မှာ) ဟု အသုံးပြုသည်။',
          example: 'Our English class starts promptly at nine o’clock.',
          exampleMy: 'ကျွန်တော်တို့၏ အင်္ဂလိပ်စာသင်တန်းသည် ကိုးနာရီတိတိတွင် စတင်သည်။',
          phrases: 'at 9 o’clock · at noon · at night · at the weekend'
        },
        {
          en: 'Used to express skill level, direction of looking, or a rate/price.',
          my: 'ကျွမ်းကျင်မှုအဆင့်၊ ဦးတည်ကြည့်ရှုမှု သို့မဟုတ် နှုန်းထားတစ်ခုခုကို ဖော်ပြရာတွင်လည်း သုံးသည်။',
          example: 'She is very good at speaking English.',
          exampleMy: 'သူမသည် အင်္ဂလိပ်စကားပြောရာတွင် အလွန်တော်သည်။',
          phrases: 'good at · look at · at full speed'
        }
      ],
      expandedMy: '၁။ (prep) ၌။ မှာ။ တွင်။ ဝယ်။ (တိကျသော နေရာ၊ အချိန်၊ အခိုက်အတန့်နှင့် ကျွမ်းကျင်မှုတို့ကို ညွှန်ပြသော ဝိဘတ်စကားလုံး။)',
      synonyms: ['in', 'on', 'by', 'near', 'around'],
      sentences: [
        { en: 'She is waiting for us at the bus stop.', my: 'သူမသည် ကျွန်တော်တို့ကို ဘတ်စ်ကားမှတ်တိုင်မှာ စောင့်နေသည်။' },
        { en: 'The train arrives at seven thirty.', my: 'ရထားသည် ခုနစ်နာရီခွဲတွင် ဆိုက်ရောက်သည်။' },
        { en: 'Please look at the blackboard carefully.', my: 'ကျေးဇူးပြု၍ ကျောက်သင်ပုန်းကို ဂရုတစိုက် ကြည့်ပါ။' },
        { en: 'We stay at home on rainy Sundays.', my: 'မိုးရွာသော တနင်္ဂနွေနေ့များတွင် ကျွန်တော်တို့ အိမ်၌ နေကြသည်။' }
      ]
    }
  };

  // Complete Core English Prepositions (guarantees authentic Myanmar postpositions — never hijacked by online slang!)
  const PREPOSITION_QUICK_MAP = {
    at: { my: '၌။ မှာ။ တွင်။ ဝယ်။', ipa: '/æt/ · /ət/', en: 'Indicates a specific place, exact clock time, event, or level of skill.' },
    in: { my: '၌။ တွင်။ ထဲ၌။ အတွင်း၌။', ipa: '/ɪn/', en: 'Indicates location inside an enclosed area, a period of time, or a language/state.' },
    on: { my: 'ပေါ်၌။ ပေါ်တွင်။ ၌။ မှာ။', ipa: '/ɒn/ (UK) · /ɑːn/ (US)', en: 'Indicates contact with a surface, a specific day or date, or a topic.' },
    to: { my: 'သို့။ ထံသို့။ အား။ အထိ။', ipa: '/tuː/ · /tə/', en: 'Indicates movement toward a destination, recipient, limit, or purpose.' },
    for: { my: 'အတွက်။ ဖို့။ ကြာအောင်။ ကိုယ်စား။', ipa: '/fɔː(r)/ · /fər/', en: 'Indicates purpose, intended recipient, duration of time, or reason.' },
    with: { my: 'နှင့်။ နှင့်အတူ။ ဖြင့်။ ပါလျက်။', ipa: '/wɪð/', en: 'Indicates accompaniment, instrument used, possession, or agreement.' },
    by: { my: 'ဖြင့်။ အားဖြင့်။ အနီး၌။ တိုင်အောင်။', ipa: '/baɪ/', en: 'Indicates the agent of an action, method, proximity, or a deadline.' },
    from: { my: 'မှ။ ထံမှ။ စ၍။ ကြောင့်။', ipa: '/frɒm/ · /frəm/', en: 'Indicates the starting point in space or time, origin, or cause.' },
    of: { my: '၏။ မှ။ အနက်။ ဖြစ်သော။', ipa: '/ɒv/ · /əv/', en: 'Indicates belonging, relationship, composition, or part of a whole.' },
    about: { my: 'အကြောင်း။ ခန့်။ ပတ်ဝန်းကျင်၌။', ipa: '/əˈbaʊt/', en: 'Indicates the subject of discussion, an approximate amount, or surrounding area.' },
    into: { my: 'ထဲသို့။ အတွင်းသို့။ အဖြစ်သို့။', ipa: '/ˈɪntuː/ · /ˈɪntə/', en: 'Indicates movement from outside to inside, or change into a new state.' },
    onto: { my: 'ပေါ်သို့။ အပေါ်သို့။', ipa: '/ˈɒntuː/ (UK) · /ˈɑːntuː/ (US)', en: 'Indicates movement to a position on top of a surface.' },
    under: { my: 'အောက်၌။ အောက်တွင်။ အောက်သို့။', ipa: '/ˈʌndə(r)/', en: 'Indicates a position directly below something, or less than an amount.' },
    over: { my: 'အပေါ်၌။ ကျော်လွန်၍။ ထက်ပို၍။ တစ်လျှောက်။', ipa: '/ˈəʊvə(r)/ (UK) · /ˈoʊvər/ (US)', en: 'Indicates a position higher than something, movement across, or more than a number.' },
    above: { my: 'အထက်၌။ အပေါ်၌။ ထက်ကျော်လွန်၍။', ipa: '/əˈbʌv/', en: 'Indicates a higher level, position, or rank without touching.' },
    below: { my: 'အောက်၌။ အောက်ဘက်တွင်။ ထက်နိမ့်၍။', ipa: '/bɪˈləʊ/ (UK) · /bɪˈloʊ/ (US)', en: 'Indicates a lower level, position, or standard than something else.' },
    between: { my: 'အကြား၌။ နှစ်ခုကြားတွင်။ အလယ်၌။', ipa: '/bɪˈtwiːn/', en: 'Indicates space, time, or relationship separating two points or people.' },
    among: { my: 'အလယ်၌။ အကြားတွင်။ အများအနက်။', ipa: '/əˈmʌŋ/', en: 'Indicates being surrounded by or included within a group of three or more.' },
    through: { my: 'မှတစ်ဆင့်။ ဖြတ်သန်း၍။ တစ်လျှောက်။', ipa: '/θruː/', en: 'Indicates movement from one side to the other, or by means of something.' },
    across: { my: 'ဖြတ်၍။ တစ်ဖက်ကမ်းသို့။ အနှံ့အပြား။', ipa: '/əˈkrɒs/ (UK) · /əˈkrɔːs/ (US)', en: 'Indicates movement from one side to the opposite side of an area.' },
    before: { my: 'မတိုင်မီ။ ရှေ့၌။ ရှေ့မှောက်တွင်။', ipa: '/bɪˈfɔː(r)/', en: 'Indicates an earlier time, or a position in front of someone or something.' },
    after: { my: 'ပြီးနောက်။ နောက်၌။ နောက်သို့။', ipa: '/ˈɑːftə(r)/ (UK) · /ˈæftər/ (US)', en: 'Indicates a later time, sequence, or pursuit behind someone.' },
    during: { my: 'အတွင်း။ ကာလအတွင်း၌။ စဉ်အတွင်း။', ipa: '/ˈdjʊərɪŋ/ (UK) · /ˈdʊrɪŋ/ (US)', en: 'Indicates throughout or at some point within a period of time.' },
    until: { my: 'တိုင်အောင်။ အထိ။ မတိုင်မီအထိ။', ipa: '/ənˈtɪl/', en: 'Indicates continuing up to a particular time or event.' },
    since: { my: 'မှစ၍။ ကတည်းက။ နောက်ပိုင်းမှစ၍။', ipa: '/sɪns/', en: 'Indicates from a specific point in the past up to the present.' },
    near: { my: 'အနီး၌။ အနားတွင်။ နီးကပ်စွာ။', ipa: '/nɪə(r)/ (UK) · /nɪr/ (US)', en: 'Indicates a short distance away in space or time.' },
    beside: { my: 'ဘေး၌။ အနားတွင်။ ကပ်လျက်။', ipa: '/bɪˈsaɪd/', en: 'Indicates directly next to or at the side of someone or something.' },
    behind: { my: 'နောက်၌။ နောက်ဘက်တွင်။ နောက်ကျ၍။', ipa: '/bɪˈhaɪnd/', en: 'Indicates at the back of something or lagging in progress.' },
    without: { my: 'မပါဘဲ။ မရှိဘဲ။ ကင်းမဲ့စွာ။', ipa: '/wɪˈðaʊt/', en: 'Indicates the absence or lack of something or someone.' },
    against: { my: 'ဆန့်ကျင်၍။ မှီ၍။ တိုက်ခိုက်၍။', ipa: '/əˈɡenst/', en: 'Indicates opposition, contrast, or physical contact pressing upon a surface.' },
    toward: { my: 'ဆီသို့။ ဘက်သို့။ ဦးတည်၍။', ipa: '/təˈwɔːd/ (UK) · /tɔːrd/ (US)', en: 'Indicates movement or direction facing something or someone.' },
    towards: { my: 'ဆီသို့။ ဘက်သို့။ ဦးတည်၍။', ipa: '/təˈwɔːdz/ (UK) · /tɔːrdz/ (US)', en: 'Indicates movement, direction, or attitude directed at something.' },
    around: { my: 'ပတ်လည်၌။ ဝန်းကျင်တွင်။ ခန့်။ အနီးတစ်ဝိုက်။', ipa: '/əˈraʊnd/', en: 'Indicates surrounding on every side, movement in a circle, or an approximate figure.' },
    along: { my: 'တစ်လျှောက်။ အတိုင်း။ လျှောက်၍။', ipa: '/əˈlɒŋ/ (UK) · /əˈlɔːŋ/ (US)', en: 'Indicates movement following the length of a path, road, or line.' },
    inside: { my: 'အတွင်း၌။ အထဲတွင်။ အတွင်းသို့။', ipa: '/ˌɪnˈsaɪd/', en: 'Indicates within the inner part or boundaries of something.' },
    outside: { my: 'အပြင်၌။ အပြင်ဘက်တွင်။ ပြင်ပ၌။', ipa: '/ˌaʊtˈsaɪd/', en: 'Indicates beyond the outer boundaries or exterior of a place.' },
    upon: { my: 'အပေါ်၌။ အပေါ်တွင်။ ၌။', ipa: '/əˈpɒn/ (UK) · /əˈpɑːn/ (US)', en: 'Formal equivalent of "on", indicating position on a surface or immediately after an event.' },
    within: { my: 'အတွင်း၌။ မကျော်လွန်ဘဲ။ အတွင်းတွင်။', ipa: '/wɪˈðɪn/', en: 'Indicates inside a particular limit of time, distance, or area.' },
    off: { my: 'မှခွာ၍။ အဝေးသို့။ အောက်သို့။', ipa: '/ɒf/ (UK) · /ɔːf/ (US)', en: 'Indicates separation, removal, or distance away from a surface or place.' },
    beyond: { my: 'ကျော်လွန်၍။ ဟိုဘက်၌။ ထက်လွန်၍။', ipa: '/bɪˈjɒnd/ (UK) · /bɪˈjɑːnd/ (US)', en: 'Indicates further away than a point, or exceeding a limit.' },
    except: { my: 'မှတစ်ပါး။ မှလွဲ၍။ ချန်လှပ်၍။', ipa: '/ɪkˈsept/', en: 'Indicates excluding a particular person, thing, or case.' },
    despite: { my: 'သော်လည်း။ ရှိနေသော်ငြားလည်း။ မမှုဘဲ။', ipa: '/dɪˈspaɪt/', en: 'Indicates without being prevented or affected by a difficulty.' },
    throughout: { my: 'တစ်လျှောက်လုံး။ အနှံ့အပြား၌။ အစအဆုံး။', ipa: '/θruːˈaʊt/', en: 'Indicates in every part of a place or during the whole of a period.' },
    per: { my: 'တစ်…လျှင်။ အလိုက်။ တစ်ခုစီအတွက်။', ipa: '/pɜː(r)/', en: 'Indicates for each unit of time, distance, or measurement.' },
    via: { my: 'မှတစ်ဆင့်။ လမ်းကြောင်းဖြင့်။ ဖြတ်၍။', ipa: '/ˈvaɪə/', en: 'Indicates travelling through a place or using a particular route or method.' }
  };

  // Correct phonetic English indefinite article ("a use", "a university", "an hour")
  function getEnglishArticle(word) {
    const low = (word || '').trim().toLowerCase();
    if (!low) return 'a';
    if (/^(hour|honest|honour|honor|heir|herb)/.test(low)) return 'an';
    if (/^(use|user|useful|useless|usual|unit|united|union|unique|uniform|university|universal|unicorn|utensil|utility|eu|one|once)/.test(low)) return 'a';
    return /^[aeiou]/.test(low) ? 'an' : 'a';
  }

  // Enforce Authentic Myanmar POS Ending Convention across EVERY dictionary entry (offline + online):
  // - Verb (v) -> every meaning ends in သည်
  // - Adjective (adj) -> every meaning ends in သော
  // - Adverb (adv) -> every meaning ends in စွာ
  // - Noun (n) -> natural concrete noun OR action/abstract noun ending in ခြင်း
  // - Preposition (prep) -> authentic Myanmar postpositions (၌။ မှာ။ တွင်။ ဝယ်။ ...)
  function normalizeMyanmarByPos(rawText, posShort, word) {
    const lowWord = (word || '').trim().toLowerCase();
    if (posShort === 'prep' && PREPOSITION_QUICK_MAP[lowWord]) {
      return PREPOSITION_QUICK_MAP[lowWord].my;
    }
    let text = (rawText || '').trim();
    if (!text) return '';
    // Keep cross-reference / abbreviation explanations intact
    if (/ကို\s*ကြည့်ပါ|အတိုကောက်/.test(text)) return text;

    const cleanPart = (p) => p.replace(/[။.]+$/g, '').trim();
    const parts = text.split(/[၊,\/]+/).map(cleanPart).filter(Boolean);
    if (parts.length === 0) return text;

    if (posShort === 'v') {
      return parts.map((p) => {
        if (!/[\u1000-\u109F]/.test(p)) return p;
        if (/သည်$/.test(p)) return p;
        if (/(ရန်|ဖို့|ခြင်း|သော|တဲ့|မည်|ပါသည်)$/.test(p)) {
          return p.replace(/(ရန်|ဖို့|ခြင်း|သော|တဲ့|မည်|ပါသည်)$/, 'သည်');
        }
        return p + 'သည်';
      }).join('၊ ');
    }

    if (posShort === 'adj') {
      return parts.map((p) => {
        if (!/[\u1000-\u109F]/.test(p)) return p;
        if (/သော$/.test(p)) return p;
        if (/(ပါသည်|ဖြစ်သည်|သည်|သည့်|တဲ့|စွာ)$/.test(p)) {
          return p.replace(/(ပါသည်|ဖြစ်သည်|သည်|သည့်|တဲ့|စွာ)$/, 'သော');
        }
        return p + 'သော';
      }).join('၊ ');
    }

    if (posShort === 'adv') {
      return parts.map((p) => {
        if (!/[\u1000-\u109F]/.test(p)) return p;
        if (/စွာ$/.test(p)) return p;
        if (/စွာဖြင့်$/.test(p)) return p.replace(/စွာဖြင့်$/, 'စွာ');
        if (/(ပါသည်|သည်|သော|တဲ့|လျက်)$/.test(p)) {
          return p.replace(/(ပါသည်|သည်|သော|တဲ့|လျက်)$/, 'စွာ');
        }
        return p + 'စွာ';
      }).join('၊ ');
    }

    if (posShort === 'n' || posShort === 'v/ing') {
      const isAbstractOrAction = posShort === 'v/ing' || /(tion|sion|ment|ness|ity|ance|ence|ing|ism|ship|al|age|ure|cy|th)$/.test(lowWord);
      return parts.map((p) => {
        if (!/[\u1000-\u109F]/.test(p)) return p;
        if (/ခြင်း$/.test(p)) return p;
        if (/(ပါသည်|သည်|ရန်|သော|စွာ)$/.test(p)) {
          return p.replace(/(ပါသည်|သည်|ရန်|သော|စွာ)$/, 'ခြင်း');
        }
        if (isAbstractOrAction && /မှု$/.test(p)) {
          return p.replace(/မှု$/, 'ခြင်း');
        }
        return p;
      }).join('၊ ');
    }

    return text;
  }

  // Non-suffix short words ending in "-ing" that are NOT v/ing verb forms
  const NON_VING_WORDS = new Set([
    'king','ring','sing','wing','thing','bring','spring','string','swing','sting',
    'cling','fling','sling','wring','ping','ding','zing','bling','icing','viking',
    'ceiling','sibling','sterling','darling','duckling','seedling','sapling','shilling',
    'gosling','dumpling','foundling','underling','weakling','earthling','yearling',
    'stripling','inkling','anything','everything','nothing','something','morning',
    'evening','pudding','lightning','offspring'
  ]);

  function isVingWord(word) {
    const w = (word || '').trim().toLowerCase();
    return /^[a-z]+ing$/.test(w) && w.length >= 5 && !NON_VING_WORDS.has(w);
  }

  function getPosShortCode(posStr, word) {
    const first = (posStr || '').split(/[\s/,]+/)[0].toLowerCase();
    let code = first || 'n';
    if (first === 'n' || first === 'noun') code = 'n';
    else if (first === 'pl' || first === 'n[pl]') code = 'n[pl]';
    else if (first === 'v' || first === 'vb' || first === 'verb' || first === 'aux') code = 'v';
    else if (first === 'v/ing') code = 'v/ing';
    else if (first === 'adj' || first === 'adjective' || first === 'det') code = 'adj';
    else if (first === 'adv' || first === 'adverb') code = 'adv';
    else if (first === 'prep' || first === 'preposition') code = 'prep';
    else if (first === 'conj' || first === 'conjunction') code = 'conj';
    else if (first === 'pron' || first === 'pronoun') code = 'pron';
    else if (first === 'interj' || first === 'interjection') code = 'interj';
    else if (first === 'abbr') code = 'abbr';

    // Words ending in -ing (e.g. fronting, running, learning, reading, monitoring) show v/ing instead of v!
    if ((code === 'v' || code === 'n') && isVingWord(word)) {
      return 'v/ing';
    }
    return code;
  }

  // Multi-POS Dictionary (Words having 2 or 3 Parts of Speech — displays ALL 2 or 3 POS lines!)
  const MULTI_POS_MAP = {
    love: [
      { pos: 'n', my: 'အချစ်၊ ချစ်ခြင်းမေတ္တာ၊ ချစ်သူ' },
      { pos: 'v', my: 'ချစ်သည်၊ မြတ်နိုးသည်၊ နှစ်သက်သည်၊ ကြိုက်နှစ်သက်သည်၊ စွဲလမ်းသည်' }
    ],
    work: [
      { pos: 'n', my: 'အလုပ်၊ လုပ်ငန်း၊ အလုပ်လုပ်ခြင်း' },
      { pos: 'v', my: 'အလုပ်လုပ်သည်၊ ဆောင်ရွက်သည်၊ လည်ပတ်သည်၊ အလုပ်ဖြစ်သည်၊ ကြိုးပမ်းသည်' }
    ],
    study: [
      { pos: 'v', my: 'လေ့လာသည်၊ စာကျက်သည်၊ သုတေသနပြုသည်၊ စူးစမ်းသည်၊ ဖတ်ရှုသည်' },
      { pos: 'n', my: 'လေ့လာခြင်း၊ သုတေသန၊ စာကြည့်ခန်း' }
    ],
    use: [
      { pos: 'v', my: 'အသုံးပြုသည်၊ သုံးစွဲသည်၊ အသုံးချသည်၊ လက်တွေ့သုံးသည်၊ ကိုင်တွယ်သုံးစွဲသည်' },
      { pos: 'n', my: 'အသုံးပြုခြင်း၊ သုံးစွဲခြင်း၊ အသုံးဝင်ခြင်း' }
    ],
    book: [
      { pos: 'n', my: 'စာအုပ်၊ ကျမ်းစာအုပ်' },
      { pos: 'v', my: 'ကြိုတင်ဘွတ်ကင်လုပ်သည်၊ နေရာယူသည်၊ စာရင်းသွင်းသည်၊ မှတ်တမ်းတင်သည်၊ မှာကြားသည်' }
    ],
    clear: [
      { pos: 'adj', my: 'ရှင်းလင်းသော၊ ကြည်လင်သော၊ ပြတ်သားသော၊ သိသာထင်ရှားသော' },
      { pos: 'v', my: 'ရှင်းလင်းသည်၊ ဖယ်ရှားသည်၊ ကြည်လင်စေသည်၊ ခွင့်ပြုသည်၊ အတည်ပြုသည်' },
      { pos: 'adv', my: 'ရှင်းလင်းစွာ၊ အပြည့်အဝစွာ၊ လုံးဝစွာ' }
    ],
    light: [
      { pos: 'n', my: 'အလင်းရောင်၊ မီး၊ လင်းရောင်ခြည်' },
      { pos: 'adj', my: 'ပေါ့ပါးသော၊ ဖျော့သော၊ လင်းသော' },
      { pos: 'v', my: 'မီးထွန်းသည်၊ မီးညှိသည်၊ လင်းစေသည်၊ ထွန်းညှိသည်၊ အလင်းပေးသည်' }
    ],
    right: [
      { pos: 'adj', my: 'မှန်ကန်သော၊ ညာဘက်ဖြစ်သော၊ သင့်လျော်သော' },
      { pos: 'n', my: 'အခွင့်အရေး၊ ညာဘက်၊ မှန်ကန်ခြင်း' },
      { pos: 'adv', my: 'တိကျစွာ၊ တိုက်ရိုက်စွာ၊ ချက်ချင်းစွာ' }
    ],
    fast: [
      { pos: 'adj', my: 'မြန်ဆန်သော၊ လျင်မြန်သော၊ ခိုင်မြဲသော' },
      { pos: 'adv', my: 'မြန်ဆန်စွာ၊ လျင်မြန်စွာ၊ ခိုင်မြဲစွာ' },
      { pos: 'v', my: 'ဥပုသ်စောင့်သည်၊ အစာရှောင်သည်၊ ဝါရှောင်သည်၊ မစားဘဲနေသည်၊ ချိုးခြံသည်' }
    ],
    back: [
      { pos: 'n', my: 'ကျောကုန်း၊ နောက်ဘက်၊ နောက်ပိုင်း' },
      { pos: 'adv', my: 'နောက်သို့၊ ပြန်လည်စွာ၊ အနောက်ဘက်သို့' },
      { pos: 'v', my: 'ထောက်ခံသည်၊ နောက်ဆုတ်သည်၊ ကူညီပံ့ပိုးသည်၊ အားပေးသည်၊ နောက်ခံပေးသည်' }
    ],
    close: [
      { pos: 'v', my: 'ပိတ်သည်၊ အဆုံးသတ်သည်၊ နီးကပ်သည်၊ ရပ်နားသည်၊ ချုပ်ငြိမ်းသည်' },
      { pos: 'adj', my: 'နီးကပ်သော၊ ရင်းနှီးသော၊ စေ့စပ်သော' },
      { pos: 'adv', my: 'နီးကပ်စွာ၊ ကပ်လျက်စွာ၊ ရင်းနှီးစွာ' }
    ],
    open: [
      { pos: 'v', my: 'ဖွင့်သည်၊ စတင်သည်၊ ဖွင့်လှစ်သည်၊ ဖြန့်သည်၊ ချဲ့ထွင်သည်' },
      { pos: 'adj', my: 'ပွင့်နေသော၊ ပွင့်လင်းသော၊ လွတ်လပ်သော' },
      { pos: 'n', my: 'လဟာပြင်၊ အဖွင့်နေရာ၊ ပွင့်လင်းခြင်း' }
    ],
    free: [
      { pos: 'adj', my: 'လွတ်လပ်သော၊ အခမဲ့ဖြစ်သော၊ အားလပ်သော' },
      { pos: 'v', my: 'လွှတ်ပေးသည်၊ လွတ်မြောက်စေသည်၊ ဖြေလွှတ်သည်၊ ကင်းလွတ်စေသည်၊ ရှင်းထုတ်သည်' },
      { pos: 'adv', my: 'လွတ်လပ်စွာ၊ အခမဲ့စွာ၊ အနှောင်အဖွဲ့ကင်းစွာ' }
    ],
    clean: [
      { pos: 'adj', my: 'သန့်ရှင်းသော၊ စင်ကြယ်သော၊ ဖြူစင်သော' },
      { pos: 'v', my: 'သန့်ရှင်းသည်၊ ဆေးကြောသည်၊ သုတ်သင်သည်၊ ရှင်းလင်းသည်၊ စင်ကြယ်စေသည်' },
      { pos: 'adv', my: 'သန့်ရှင်းစွာ၊ လုံးဝစွာ၊ ပြတ်သားစွာ' }
    ],
    calm: [
      { pos: 'adj', my: 'တည်ငြိမ်သော၊ အေးချမ်းသော၊ ငြိမ်သက်သော' },
      { pos: 'v', my: 'တည်ငြိမ်စေသည်၊ ငြိမ်သက်စေသည်၊ နှစ်သိမ့်သည်၊ ဖြေသိမ့်သည်၊ အေးချမ်းစေသည်' },
      { pos: 'n', my: 'တည်ငြိမ်ခြင်း၊ ငြိမ်သက်ခြင်း' }
    ],
    cool: [
      { pos: 'adj', my: 'အေးမြသော၊ တည်ငြိမ်သော၊ စမတ်ကျသော' },
      { pos: 'v', my: 'အေးစေသည်၊ အေးမြသည်၊ အပူလျှော့သည်၊ ငြိမ်သက်စေသည်၊ စိတ်အေးစေသည်' },
      { pos: 'n', my: 'အေးမြခြင်း၊ စိတ်အေးခြင်း' }
    ],
    dry: [
      { pos: 'adj', my: 'ခြောက်သွေ့သော၊ ရေခန်းသော၊ ခြောက်ကပ်သော' },
      { pos: 'v', my: 'အခြောက်ခံသည်၊ ခြောက်သွေ့စေသည်၊ သုတ်သည်၊ နေလှန်းသည်၊ ခြောက်သည်' },
      { pos: 'n', my: 'ခြောက်သွေ့ခြင်း' }
    ],
    warm: [
      { pos: 'adj', my: 'နွေးထွေးသော၊ ဖော်ရွေသော၊ ကြင်နာသော' },
      { pos: 'v', my: 'နွေးစေသည်၊ အပူပေးသည်၊ နွေးထွေးသည်၊ ကြိုတင်လေ့ကျင့်သည်၊ စိတ်နွေးစေသည်' },
      { pos: 'n', my: 'နွေးထွေးခြင်း' }
    ],
    round: [
      { pos: 'adj', my: 'ဝိုင်းစက်သော၊ လုံးဝန်းသော' },
      { pos: 'n', my: 'အဝိုင်း၊ အကျော့၊ အချီ' },
      { pos: 'prep', my: 'ပတ်လည်၌။ ဝန်းကျင်တွင်။ ခန့်။' }
    ],
    past: [
      { pos: 'n', my: 'အတိတ်ကာလ' },
      { pos: 'adj', my: 'လွန်ခဲ့သော၊ ပြီးခဲ့သော' },
      { pos: 'prep', my: 'ကျော်လွန်၍။ လွန်၍။ ဘေးမှဖြတ်၍။' }
    ],
    near: [
      { pos: 'prep', my: 'အနီး၌။ အနားတွင်။' },
      { pos: 'adj', my: 'နီးကပ်သော၊ ရင်းနှီးသော' },
      { pos: 'adv', my: 'နီးကပ်စွာ၊ အနီး၌စွာ' }
    ],
    well: [
      { pos: 'adv', my: 'ကောင်းမွန်စွာ၊ ပြည့်စုံစွာ၊ သေချာစွာ' },
      { pos: 'adj', my: 'ကျန်းမာသော၊ နေကောင်းသော' },
      { pos: 'n', my: 'ရေတွင်း' }
    ],
    like: [
      { pos: 'v', my: 'နှစ်သက်သည်၊ ကြိုက်သည်၊ သဘောကျသည်၊ လိုလားသည်၊ ခင်မင်သည်' },
      { pos: 'prep', my: 'ကဲ့သို့။ လို။ တူစွာ။' },
      { pos: 'n', my: 'နှစ်သက်ခြင်း၊ အကြိုက်' }
    ],
    present: [
      { pos: 'n', my: 'လက်ဆောင်၊ ပစ္စုပ္ပန်ကာလ' },
      { pos: 'adj', my: 'ရှိနေသော၊ လက်ရှိဖြစ်သော' },
      { pos: 'v', my: 'တင်ပြသည်၊ ပေးအပ်သည်၊ မိတ်ဆက်သည်၊ တင်ဆက်သည်၊ ဖော်ပြသည်' }
    ],
    better: [
      { pos: 'adj', my: 'ပိုကောင်းသော၊ သာလွန်သော' },
      { pos: 'adv', my: 'ပိုကောင်းစွာ၊ သာလွန်စွာ' },
      { pos: 'v', my: 'တိုးတက်စေသည်၊ ပိုကောင်းစေသည်၊ မြှင့်တင်သည်၊ ကျော်တက်သည်၊ ပြုပြင်သည်' }
    ],
    help: [
      { pos: 'v', my: 'ကူညီသည်၊ ဖေးမသည်၊ ထောက်ပံ့သည်၊ အထောက်အကူပြုသည်၊ ကယ်တင်သည်' },
      { pos: 'n', my: 'အကူအညီ၊ ကူညီခြင်း၊ အထောက်အပံ့' }
    ],
    hope: [
      { pos: 'v', my: 'မျှော်လင့်သည်၊ မျှော်မှန်းသည်၊ ဆုတောင်းသည်၊ အားထားသည်၊ တောင့်တသည်' },
      { pos: 'n', my: 'မျှော်လင့်ခြင်း၊ မျှော်လင့်ချက်' }
    ],
    plan: [
      { pos: 'n', my: 'အစီအစဉ်၊ စီမံကိန်း၊ စီစဉ်ခြင်း' },
      { pos: 'v', my: 'စီစဉ်သည်၊ စီမံကိန်းချသည်၊ ရည်ရွယ်သည်၊ ကြိုတင်ပြင်ဆင်သည်၊ ရေးဆွဲသည်' }
    ],
    play: [
      { pos: 'v', my: 'ကစားသည်၊ တီးမှုတ်သည်၊ သရုပ်ဆောင်သည်၊ ဖွင့်သည်၊ ပါဝင်ဆော့ကစားသည်' },
      { pos: 'n', my: 'ကစားခြင်း၊ ပြဇာတ်၊ ကစားပွဲ' }
    ],
    call: [
      { pos: 'v', my: 'ခေါ်သည်၊ ဖုန်းဆက်သည်၊ ခေါ်ဝေါ်သည်၊ ဖိတ်ခေါ်သည်၊ ကြေညာသည်' },
      { pos: 'n', my: 'ဖုန်းခေါ်ဆိုခြင်း၊ ခေါ်သံ၊ တောင်းဆိုခြင်း' }
    ],
    care: [
      { pos: 'n', my: 'ဂရုစိုက်ခြင်း၊ စောင့်ရှောက်ခြင်း၊ သတိထားခြင်း' },
      { pos: 'v', my: 'ဂရုစိုက်သည်၊ စောင့်ရှောက်သည်၊ စိတ်ပူသည်၊ အလေးထားသည်၊ ကြင်နာသည်' }
    ],
    change: [
      { pos: 'v', my: 'ပြောင်းလဲသည်၊ လဲလှယ်သည်၊ ပြုပြင်သည်၊ အသွင်ပြောင်းသည်၊ အမ်းငွေပြန်အမ်းသည်' },
      { pos: 'n', my: 'ပြောင်းလဲခြင်း၊ အပြောင်းအလဲ၊ အကြွေငွေ' }
    ],
    cook: [
      { pos: 'v', my: 'ချက်ပြုတ်သည်၊ ချက်သည်၊ ပြင်ဆင်ချက်လုပ်သည်၊ ကျက်စေသည်၊ စီမံချက်ပြုတ်သည်' },
      { pos: 'n', my: 'စားဖိုမှူး၊ ထမင်းချက်သူ' }
    ],
    copy: [
      { pos: 'n', my: 'မိတ္တူ၊ စာအုပ်တစ်အုပ်၊ ကူးယူခြင်း' },
      { pos: 'v', my: 'ကူးယူသည်၊ မိတ္တူကူးသည်၊ အတုယူသည်၊ တုပသည်၊ ပုံတူကူးသည်' }
    ],
    cost: [
      { pos: 'n', my: 'ကုန်ကျစရိတ်၊ တန်ဖိုး၊ ဈေးနှုန်း' },
      { pos: 'v', my: 'ကုန်ကျသည်၊ တန်ဖိုးရှိသည်၊ ပေးဆပ်ရသည်၊ ဈေးကျသည်၊ ဆုံးရှုံးစေသည်' }
    ],
    cry: [
      { pos: 'v', my: 'ငိုသည်၊ ငိုကြွေးသည်၊ အော်ဟစ်သည်၊ မျက်ရည်ကျသည်၊ ညည်းတွားသည်' },
      { pos: 'n', my: 'ငိုသံ၊ အော်သံ၊ ငိုကြွေးခြင်း' }
    ],
    cut: [
      { pos: 'v', my: 'ဖြတ်သည်၊ လှီးသည်၊ ညှပ်သည်၊ လျှော့ချသည်၊ ခုတ်သည်' },
      { pos: 'n', my: 'ပြတ်ရှဒဏ်ရာ၊ ဖြတ်တောက်ခြင်း၊ လျှော့ချခြင်း' }
    ],
    dance: [
      { pos: 'v', my: 'ကသည်၊ ကခုန်သည်၊ လှုပ်ရှားကပြသည်၊ ခုန်ပေါက်သည်၊ မြူးတူးသည်' },
      { pos: 'n', my: 'အက၊ ကခုန်ခြင်း၊ ကပွဲ' }
    ],
    dream: [
      { pos: 'n', my: 'အိပ်မက်၊ ရည်မှန်းချက်၊ စိတ်ကူးယဉ်ခြင်း' },
      { pos: 'v', my: 'အိပ်မက်မက်သည်၊ စိတ်ကူးယဉ်သည်၊ မျှော်မှန်းသည်၊ တွေးတောသည်၊ တောင့်တသည်' }
    ],
    drink: [
      { pos: 'v', my: 'သောက်သည်၊ သောက်သုံးသည်၊ စုပ်ယူသည်၊ မှီဝဲသည်၊ မျိုချသည်' },
      { pos: 'n', my: 'သောက်စရာ၊ အချိုရည်၊ သောက်သုံးခြင်း' }
    ],
    drive: [
      { pos: 'v', my: 'မောင်းနှင်သည်၊ တွန်းအားပေးသည်၊ မောင်းပို့သည်၊ ဦးဆောင်သည်၊ လှုံ့ဆော်သည်' },
      { pos: 'n', my: 'ကားမောင်းခြင်း၊ တွန်းအား၊ စိတ်အားထက်သန်ခြင်း' }
    ],
    end: [
      { pos: 'n', my: 'အဆုံး၊ အစွန်း၊ အဆုံးသတ်ခြင်း' },
      { pos: 'v', my: 'အဆုံးသတ်သည်၊ ပြီးဆုံးသည်၊ ရပ်စဲသည်၊ နိဂုံးချုပ်သည်၊ ချုပ်ငြိမ်းသည်' }
    ],
    face: [
      { pos: 'n', my: 'မျက်နှာ၊ မျက်နှာပြင်' },
      { pos: 'v', my: 'ရင်ဆိုင်သည်၊ မျက်နှာမူသည်၊ ကြုံတွေ့သည်၊ ခံရပ်သည်၊ ဦးတည်သည်' }
    ],
    fall: [
      { pos: 'v', my: 'ကျသည်၊ လဲကျသည်၊ ကျဆင်းသည်၊ ပြုတ်ကျသည်၊ လျော့နည်းသည်' },
      { pos: 'n', my: 'ကျဆင်းခြင်း၊ လဲကျခြင်း၊ ဆောင်းဦးရာသီ' }
    ],
    fear: [
      { pos: 'n', my: 'ကြောက်ရွံ့ခြင်း၊ စိုးရိမ်ထိတ်လန့်ခြင်း' },
      { pos: 'v', my: 'ကြောက်သည်၊ ကြောက်ရွံ့သည်၊ စိုးရိမ်သည်၊ ထိတ်လန့်သည်၊ တွေးပူသည်' }
    ],
    fight: [
      { pos: 'v', my: 'တိုက်ခိုက်သည်၊ ရန်ဖြစ်သည်၊ တွန်းလှန်သည်၊ ယှဉ်ပြိုင်သည်၊ ရုန်းကန်သည်' },
      { pos: 'n', my: 'တိုက်ပွဲ၊ ရန်ပွဲ၊ တိုက်ခိုက်ခြင်း' }
    ],
    finish: [
      { pos: 'v', my: 'ပြီးဆုံးသည်၊ အပြီးသတ်သည်၊ အဆုံးသတ်သည်၊ လက်စသတ်သည်၊ ကုန်ဆုံးသည်' },
      { pos: 'n', my: 'အဆုံးသတ်၊ ပြီးဆုံးခြင်း၊ ပန်းဝင်ခြင်း' }
    ],
    focus: [
      { pos: 'v', my: 'အာရုံစိုက်သည်၊ စူးစိုက်သည်၊ ဦးတည်သည်၊ ချိန်ညှိသည်၊ အလေးထားသည်' },
      { pos: 'n', my: 'အာရုံစိုက်ခြင်း၊ အဓိကအချက်၊ ဆုံချက်' }
    ],
    form: [
      { pos: 'n', my: 'ပုံစံ၊ လျှောက်လွှာ၊ ဖွဲ့စည်းခြင်း' },
      { pos: 'v', my: 'ဖွဲ့စည်းသည်၊ တည်ထောင်သည်၊ ပုံဖော်သည်၊ ဖြစ်ပေါ်စေသည်၊ ဖန်တီးသည်' }
    ],
    guide: [
      { pos: 'n', my: 'လမ်းညွှန်၊ လမ်းပြသူ၊ လမ်းညွှန်စာအုပ်' },
      { pos: 'v', my: 'လမ်းညွှန်သည်၊ လမ်းပြသည်၊ ဦးဆောင်သည်၊ ထိန်းကျောင်းသည်၊ ညွှန်ပြသည်' }
    ],
    hand: [
      { pos: 'n', my: 'လက်၊ လက်တံ' },
      { pos: 'v', my: 'ကမ်းပေးသည်၊ လွှဲပြောင်းပေးသည်၊ ပေးအပ်သည်၊ ကူညီပေးသည်၊ လက်ဆင့်ကမ်းသည်' }
    ],
    hate: [
      { pos: 'v', my: 'မုန်းသည်၊ မုန်းတီးသည်၊ စက်ဆုပ်သည်၊ မနှစ်သက်သည်၊ ရွံရှာသည်' },
      { pos: 'n', my: 'မုန်းတီးခြင်း၊ အမုန်းတရား' }
    ],
    head: [
      { pos: 'n', my: 'ဦးခေါင်း၊ အကြီးအကဲ၊ ခေါင်းဆောင်' },
      { pos: 'v', my: 'ဦးဆောင်သည်၊ ဦးတည်သွားသည်၊ ခေါင်းဆောင်သည်၊ ကြီးကြပ်သည်၊ ခေါင်းတိုက်သည်' }
    ],
    heat: [
      { pos: 'n', my: 'အပူ၊ အပူရှိန်၊ ပူပြင်းခြင်း' },
      { pos: 'v', my: 'အပူပေးသည်၊ နွှေးသည်၊ ပူစေသည်၊ ပူနွေးလာသည်၊ ကျိုချက်သည်' }
    ],
    increase: [
      { pos: 'v', my: 'တိုးမြှင့်သည်၊ တိုးပွားသည်၊ မြင့်တက်သည်၊ ပိုများလာသည်၊ ချဲ့ထွင်သည်' },
      { pos: 'n', my: 'တိုးမြှင့်ခြင်း၊ တိုးပွားခြင်း၊ မြင့်တက်ခြင်း' }
    ],
    influence: [
      { pos: 'n', my: 'လွှမ်းမိုးခြင်း၊ ဩဇာအာဏာ၊ သက်ရောက်မှု' },
      { pos: 'v', my: 'လွှမ်းမိုးသည်၊ သက်ရောက်စေသည်၊ ဆွဲဆောင်သည်၊ ပြောင်းလဲစေသည်၊ ဩဇာညောင်းသည်' }
    ],
    interest: [
      { pos: 'n', my: 'စိတ်ဝင်စားခြင်း၊ အတိုးနှုန်း၊ အကျိုးစီးပွား' },
      { pos: 'v', my: 'စိတ်ဝင်စားစေသည်၊ ဆွဲဆောင်သည်၊ အာရုံဖမ်းစားသည်၊ စိတ်ပါစေသည်၊ နှစ်သက်စေသည်' }
    ],
    interview: [
      { pos: 'n', my: 'လူတွေ့စစ်ဆေးခြင်း၊ အင်တာဗျူး၊ တွေ့ဆုံမေးမြန်းခြင်း' },
      { pos: 'v', my: 'တွေ့ဆုံမေးမြန်းသည်၊ လူတွေ့စစ်ဆေးသည်၊ အင်တာဗျူးသည်၊ စုံစမ်းမေးမြန်းသည်၊ ဆွေးနွေးမေးမြန်းသည်' }
    ],
    judge: [
      { pos: 'n', my: 'တရားသူကြီး၊ အကဲဖြတ်ဒိုင်' },
      { pos: 'v', my: 'စီရင်ဆုံးဖြတ်သည်၊ အကဲဖြတ်သည်၊ ဝေဖန်သုံးသပ်သည်၊ ခန့်မှန်းသည်၊ တရားစီရင်သည်' }
    ],
    jump: [
      { pos: 'v', my: 'ခုန်သည်၊ ခုန်ကျော်သည်၊ ရုတ်တရက်မြင့်တက်သည်၊ လန့်ခုန်သည်၊ ကျော်တက်သည်' },
      { pos: 'n', my: 'ခုန်ခြင်း၊ ရုတ်တရက်မြင့်တက်ခြင်း' }
    ],
    laugh: [
      { pos: 'v', my: 'ရယ်သည်၊ ရယ်မောသည်၊ ပြုံးရယ်သည်၊ သဘောကျရယ်သည်၊ လှောင်ရယ်သည်' },
      { pos: 'n', my: 'ရယ်သံ၊ ရယ်မောခြင်း' }
    ],
    lead: [
      { pos: 'v', my: 'ဦးဆောင်သည်၊ လမ်းပြသည်၊ ခေါင်းဆောင်သည်၊ ဦးတည်စေသည်၊ ဖြစ်ပေါ်စေသည်' },
      { pos: 'n', my: 'ဦးဆောင်ခြင်း၊ သဲလွန်စ၊ ခဲသတ္တု' }
    ],
    limit: [
      { pos: 'n', my: 'ကန့်သတ်ချက်၊ အတိုင်းအတာ၊ ကန့်သတ်ခြင်း' },
      { pos: 'v', my: 'ကန့်သတ်သည်၊ ထိန်းချုပ်သည်၊ လျှော့ချသည်၊ ချုပ်တည်းသည်၊ ပိုင်းခြားသတ်မှတ်သည်' }
    ],
    link: [
      { pos: 'n', my: 'ချိတ်ဆက်မှု၊ ဆက်သွယ်ချက်၊ လင့်ခ်' },
      { pos: 'v', my: 'ချိတ်ဆက်သည်၊ ဆက်သွယ်သည်၊ ပေါင်းစည်းသည်၊ ဆက်စပ်သည်၊ တွဲဖက်သည်' }
    ],
    list: [
      { pos: 'n', my: 'စာရင်း၊ စာရင်းဇယား' },
      { pos: 'v', my: 'စာရင်းပြုစုသည်၊ စာရင်းသွင်းသည်၊ ဖော်ပြသည်၊ ရေတွက်ဖော်ပြသည်၊ တန်းစီရေးသည်' }
    ],
    lock: [
      { pos: 'n', my: 'သော့ခလောက်၊ သော့အိမ်' },
      { pos: 'v', my: 'သော့ခတ်သည်၊ ပိတ်လှောင်သည်၊ ချိတ်ပိတ်သည်၊ ခိုင်မြဲစွာထိန်းသည်၊ လုံခြုံစေသည်' }
    ],
    look: [
      { pos: 'v', my: 'ကြည့်သည်၊ ရှာဖွေသည်၊ ပုံပေါ်သည်၊ ဂရုစိုက်သည်၊ မျှော်ကြည့်သည်' },
      { pos: 'n', my: 'အကြည့်၊ အသွင်အပြင်၊ ကြည့်ရှုခြင်း' }
    ],
    mark: [
      { pos: 'n', my: 'အမှတ်အသား၊ ရမှတ်၊ အစွန်းအထင်း' },
      { pos: 'v', my: 'အမှတ်အသားပြုသည်၊ အမှတ်ပေးသည်၊ စစ်ဆေးသည်၊ မှတ်သားသည်၊ အထိမ်းအမှတ်ပြုသည်' }
    ],
    match: [
      { pos: 'n', my: 'ပြိုင်ပွဲ၊ မီးခြစ်ဆံ၊ ကိုက်ညီသူ' },
      { pos: 'v', my: 'ကိုက်ညီသည်၊ လိုက်ဖက်သည်၊ တွဲဖက်သည်၊ ယှဉ်ပြိုင်သည်၊ တူညီသည်' }
    ],
    matter: [
      { pos: 'n', my: 'ကိစ္စ၊ အကြောင်းအရာ၊ ဒြပ်ဝတ္ထု' },
      { pos: 'v', my: 'အရေးကြီးသည်၊ အရေးပါသည်၊ သက်ရောက်သည်၊ တန်ဖိုးရှိသည်၊ အဓိပ္ပာယ်ရှိသည်' }
    ],
    mind: [
      { pos: 'n', my: 'စိတ်၊ ဉာဏ်ပညာ၊ အတွေးအခေါ်' },
      { pos: 'v', my: 'ဂရုစိုက်သည်၊ စိတ်အနှောင့်အယှက်ဖြစ်သည်၊ ငြင်းဆန်သည်၊ စောင့်ရှောက်သည်၊ သတိထားသည်' }
    ],
    move: [
      { pos: 'v', my: 'ရွေ့လျားသည်၊ ပြောင်းရွှေ့သည်၊ လှုပ်ရှားသည်၊ စိတ်လှုပ်ရှားစေသည်၊ တိုးတက်သည်' },
      { pos: 'n', my: 'လှုပ်ရှားခြင်း၊ ပြောင်းရွှေ့ခြင်း၊ ခြေလှမ်း' }
    ],
    name: [
      { pos: 'n', my: 'အမည်၊ နာမည်၊ ဂုဏ်သတင်း' },
      { pos: 'v', my: 'အမည်ပေးသည်၊ ခေါ်ဝေါ်သည်၊ ထုတ်ဖော်ပြောသည်၊ ခန့်အပ်သည်၊ သတ်မှတ်သည်' }
    ],
    need: [
      { pos: 'v', my: 'လိုအပ်သည်၊ လိုလားသည်၊ မရှိမဖြစ်လိုသည်၊ တောင်းဆိုသည်၊ မှီခိုရသည်' },
      { pos: 'n', my: 'လိုအပ်ခြင်း၊ လိုအပ်ချက်' }
    ],
    note: [
      { pos: 'n', my: 'မှတ်စု၊ စာတို၊ ငွေစက္ကူ' },
      { pos: 'v', my: 'မှတ်သားသည်၊ သတိပြုမိသည်၊ ရေးမှတ်သည်၊ ထောက်ပြသည်၊ အလေးထားသည်' }
    ],
    notice: [
      { pos: 'v', my: 'သတိပြုမိသည်၊ မြင်တွေ့သည်၊ ဂရုပြုမိသည်၊ ခံစားသိရှိသည်၊ အာရုံစိုက်မိသည်' },
      { pos: 'n', my: 'အသိပေးစာ၊ ကြေညာချက်၊ သတိပြုခြင်း' }
    ],
    offer: [
      { pos: 'v', my: 'ကမ်းလှမ်းသည်၊ ပေးအပ်သည်၊ တင်ပြသည်၊ ဝန်ဆောင်မှုပေးသည်၊ စေတနာဖြင့်ပေးသည်' },
      { pos: 'n', my: 'ကမ်းလှမ်းခြင်း၊ ကမ်းလှမ်းချက်၊ လျှော့ဈေး' }
    ],
    order: [
      { pos: 'n', my: 'အမိန့်၊ အစီအစဉ်၊ မှာယူခြင်း' },
      { pos: 'v', my: 'အမိန့်ပေးသည်၊ မှာယူသည်၊ စီစဉ်သည်၊ ညွှန်ကြားသည်၊ စနစ်တကျထားသည်' }
    ],
    paint: [
      { pos: 'n', my: 'ဆေး၊ သုတ်ဆေး' },
      { pos: 'v', my: 'ဆေးသုတ်သည်၊ ပန်းချီဆွဲသည်၊ ရေးဆွဲသည်၊ အရောင်ခြယ်သည်၊ ပုံဖော်သည်' }
    ],
    park: [
      { pos: 'n', my: 'ပန်းခြံ၊ ဥယျာဉ်' },
      { pos: 'v', my: 'ကားရပ်နားသည်၊ ယာဉ်ရပ်ထားသည်၊ ထားရှိသည်၊ ချထားသည်၊ ရပ်ထားသည်' }
    ],
    pass: [
      { pos: 'v', my: 'ဖြတ်သန်းသည်၊ အောင်မြင်သည်၊ ကမ်းပေးသည်၊ ကုန်လွန်သည်၊ အတည်ပြုသည်' },
      { pos: 'n', my: 'ဖြတ်သန်းခွင့်လက်မှတ်၊ အောင်မြင်ခြင်း၊ တောင်ကြားလမ်း' }
    ],
    pay: [
      { pos: 'v', my: 'ပေးချေသည်၊ ငွေရှင်းသည်၊ လစာပေးသည်၊ ဂရုစိုက်သည်၊ အကျိုးရှိစေသည်' },
      { pos: 'n', my: 'လစာ၊ လုပ်ခ၊ ပေးချေခြင်း' }
    ],
    phone: [
      { pos: 'n', my: 'ဖုန်း၊ တယ်လီဖုန်း' },
      { pos: 'v', my: 'ဖုန်းဆက်သည်၊ ဖုန်းခေါ်သည်၊ တယ်လီဖုန်းဖြင့်ဆက်သွယ်သည်၊ စကားပြောသည်၊ အကြောင်းကြားသည်' }
    ],
    place: [
      { pos: 'n', my: 'နေရာ၊ အရပ်ဒေသ၊ အဆင့်နေရာ' },
      { pos: 'v', my: 'ထားရှိသည်၊ ချထားသည်၊ နေရာချသည်၊ တပ်ဆင်သည်၊ သတ်မှတ်သည်' }
    ],
    plant: [
      { pos: 'n', my: 'အပင်၊ သစ်ပင်၊ စက်ရုံ' },
      { pos: 'v', my: 'စိုက်ပျိုးသည်၊ စိုက်သည်၊ မြှုပ်နှံသည်၊ ချထားသည်၊ အခြေချသည်' }
    ],
    point: [
      { pos: 'n', my: 'အချက်၊ အမှတ်၊ ထိပ်ဖျား' },
      { pos: 'v', my: 'ညွှန်ပြသည်၊ လက်ညှိုးထိုးသည်၊ ချိန်ရွယ်သည်၊ ဦးတည်သည်၊ ထောက်ပြသည်' }
    ],
    post: [
      { pos: 'n', my: 'စာတိုက်၊ ရာထူး၊ ပို့စ်တင်ခြင်း' },
      { pos: 'v', my: 'စာပို့သည်၊ တင်သည်၊ ကြေညာကပ်သည်၊ ခန့်အပ်သည်၊ မျှဝေသည်' }
    ],
    practice: [
      { pos: 'n', my: 'လေ့ကျင့်ခြင်း၊ အလေ့အကျင့်၊ လက်တွေ့လုပ်ဆောင်ခြင်း' },
      { pos: 'v', my: 'လေ့ကျင့်သည်၊ အလေ့အကျင့်လုပ်သည်၊ လက်တွေ့ကျင့်သုံးသည်၊ ဆောင်ရွက်သည်၊ ကျွမ်းကျင်အောင်လေ့ကျင့်သည်' }
    ],
    promise: [
      { pos: 'n', my: 'ကတိ၊ ကတိပေးခြင်း' },
      { pos: 'v', my: 'ကတိပေးသည်၊ အာမခံသည်၊ ဝန်ခံကတိပြုသည်၊ သစ္စာပြုသည်၊ မျှော်လင့်ချက်ပေးသည်' }
    ],
    question: [
      { pos: 'n', my: 'မေးခွန်း၊ ပြဿနာ၊ မေးမြန်းခြင်း' },
      { pos: 'v', my: 'မေးမြန်းသည်၊ စစ်မေးသည်၊ သံသယရှိသည်၊ စောဒကတက်သည်၊ စိစစ်သည်' }
    ],
    rain: [
      { pos: 'n', my: 'မိုး၊ မိုးရေ' },
      { pos: 'v', my: 'မိုးရွာသည်၊ မိုးကျသည်၊ သွန်းဖြိုးသည်၊ အဆက်မပြတ်ကျသည်၊ ရွာသွန်းသည်' }
    ],
    record: [
      { pos: 'n', my: 'မှတ်တမ်း၊ စံချိန်၊ အသံသွင်းခြင်း' },
      { pos: 'v', my: 'မှတ်တမ်းတင်သည်၊ အသံသွင်းသည်၊ ဗီဒီယိုရိုက်ကူးသည်၊ ရေးမှတ်သည်၊ မှတ်သားသည်' }
    ],
    reply: [
      { pos: 'v', my: 'ပြန်ဖြေသည်၊ အကြောင်းပြန်သည်၊ တုံ့ပြန်သည်၊ ဖြေကြားသည်၊ ပြန်လည်ပြောဆိုသည်' },
      { pos: 'n', my: 'အဖြေ၊ ပြန်စာ၊ တုံ့ပြန်ခြင်း' }
    ],
    report: [
      { pos: 'n', my: 'အစီရင်ခံစာ၊ သတင်း၊ တင်ပြခြင်း' },
      { pos: 'v', my: 'အစီရင်ခံသည်၊ သတင်းပို့သည်၊ တင်ပြသည်၊ တိုင်ကြားသည်၊ ဖော်ပြသည်' }
    ],
    request: [
      { pos: 'n', my: 'တောင်းဆိုခြင်း၊ မေတ္တာရပ်ခံချက်' },
      { pos: 'v', my: 'တောင်းဆိုသည်၊ မေတ္တာရပ်ခံသည်၊ တောင်းခံသည်၊ လျှောက်ထားသည်၊ မှာကြားသည်' }
    ],
    research: [
      { pos: 'n', my: 'သုတေသန၊ သုတေသနပြုခြင်း' },
      { pos: 'v', my: 'သုတေသနပြုသည်၊ စူးစမ်းလေ့လာသည်၊ ရှာဖွေစစ်ဆေးသည်၊ စုံစမ်းသည်၊ လေ့လာဆန်းစစ်သည်' }
    ],
    respect: [
      { pos: 'n', my: 'လေးစားခြင်း၊ ဂါရဝတရား၊ အချက်အလက်' },
      { pos: 'v', my: 'လေးစားသည်၊ ကြည်ညိုသည်၊ လိုက်နာသည်၊ တန်ဖိုးထားသည်၊ ဂရုပြုသည်' }
    ],
    rest: [
      { pos: 'n', my: 'အနားယူခြင်း၊ ကျန်ရှိသောအပိုင်း' },
      { pos: 'v', my: 'အနားယူသည်၊ နားနေသည်၊ မှီထားသည်၊ တည်မှီသည်၊ အပန်းဖြေသည်' }
    ],
    result: [
      { pos: 'n', my: 'ရလဒ်၊ အကျိုးဆက်၊ အောင်စာရင်း' },
      { pos: 'v', my: 'ဖြစ်ပေါ်စေသည်၊ ရလဒ်ထွက်သည်၊ အကျိုးသက်ရောက်သည်၊ ဦးတည်စေသည်၊ ဖြစ်လာသည်' }
    ],
    return: [
      { pos: 'v', my: 'ပြန်လာသည်၊ ပြန်ပေးသည်၊ ပြန်သွားသည်၊ တုံ့ပြန်သည်၊ ပြန်လည်ရောက်ရှိသည်' },
      { pos: 'n', my: 'ပြန်လာခြင်း၊ ပြန်ပေးခြင်း၊ အကျိုးအမြတ်' }
    ],
    review: [
      { pos: 'n', my: 'ပြန်လည်သုံးသပ်ခြင်း၊ ဝေဖန်ချက်၊ စစ်ဆေးခြင်း' },
      { pos: 'v', my: 'ပြန်လည်သုံးသပ်သည်၊ ပြန်နွှေးသည်၊ စစ်ဆေးသည်၊ ဝေဖန်သုံးသပ်သည်၊ ပြန်ဖတ်သည်' }
    ],
    run: [
      { pos: 'v', my: 'ပြေးသည်၊ လည်ပတ်သည်၊ စီမံခန့်ခွဲသည်၊ စီးဆင်းသည်၊ မောင်းနှင်သည်' },
      { pos: 'n', my: 'ပြေးခြင်း၊ ပြေးလမ်းကြောင်း၊ ဆက်တိုက်ဖြစ်စဉ်' }
    ],
    search: [
      { pos: 'v', my: 'ရှာဖွေသည်၊ စူးစမ်းသည်၊ စစ်ဆေးရှာဖွေသည်၊ စုံစမ်းသည်၊ လိုက်ရှာသည်' },
      { pos: 'n', my: 'ရှာဖွေခြင်း၊ စုံစမ်းစစ်ဆေးခြင်း' }
    ],
    sense: [
      { pos: 'n', my: 'အာရုံခံစားမှု၊ အဓိပ္ပာယ်၊ အသိဉာဏ်' },
      { pos: 'v', my: 'ခံစားသိရှိသည်၊ ရိပ်မိသည်၊ အာရုံခံမိသည်၊ သတိပြုမိသည်၊ နားလည်သဘောပေါက်သည်' }
    ],
    share: [
      { pos: 'v', my: 'မျှဝေသည်၊ ခွဲဝေသည်၊ အတူသုံးသည်၊ ပါဝင်ခံစားသည်၊ ဝေမျှသည်' },
      { pos: 'n', my: 'ဝေစု၊ အစုရှယ်ယာ၊ မျှဝေခြင်း' }
    ],
    shop: [
      { pos: 'n', my: 'ဆိုင်၊ ဈေးဆိုင်' },
      { pos: 'v', my: 'ဈေးဝယ်သည်၊ ဝယ်ယူသည်၊ ဈေးဝယ်ထွက်သည်၊ ရွေးချယ်ဝယ်သည်၊ လှည့်ပတ်ဝယ်သည်' }
    ],
    show: [
      { pos: 'v', my: 'ပြသသည်၊ ဖော်ပြသည်၊ ညွှန်ပြသည်၊ သက်သေပြသည်၊ ရှင်းပြသည်' },
      { pos: 'n', my: 'ပြပွဲ၊ ဖျော်ဖြေပွဲ၊ အစီအစဉ်' }
    ],
    sign: [
      { pos: 'n', my: 'ဆိုင်းဘုတ်၊ အမှတ်အသား၊ လက္ခဏာ' },
      { pos: 'v', my: 'လက်မှတ်ထိုးသည်၊ အချက်ပြသည်၊ သဘောတူစာချုပ်ချုပ်သည်၊ လက်ဟန်ပြသည်၊ မှတ်ပုံတင်သည်' }
    ],
    sleep: [
      { pos: 'v', my: 'အိပ်သည်၊ အိပ်စက်သည်၊ အနားယူသည်၊ ညအိပ်သည်၊ ငြိမ်သက်နေသည်' },
      { pos: 'n', my: 'အိပ်စက်ခြင်း၊ အိပ်ချိန်' }
    ],
    smile: [
      { pos: 'v', my: 'ပြုံးသည်၊ ပြုံးပြသည်၊ ရွှင်လန်းသည်၊ နှစ်လိုစွာပြုံးသည်၊ ကြည်နူးပြုံးပြသည်' },
      { pos: 'n', my: 'အပြုံး၊ ပြုံးခြင်း' }
    ],
    sound: [
      { pos: 'n', my: 'အသံ၊ မြည်သံ' },
      { pos: 'v', my: 'အသံမြည်သည်၊ ကြားရသည်၊ ထင်ရသည်၊ အချက်ပေးမြည်သည်၊ တီးမှုတ်သည်' },
      { pos: 'adj', my: 'ခိုင်မာသော၊ ကျန်းမာသော၊ နှစ်ခြိုက်သော' }
    ],
    start: [
      { pos: 'v', my: 'စတင်သည်၊ စဖွင့်သည်၊ စက်နှိုးသည်၊ အစပြုသည်၊ စတင်လုပ်ဆောင်သည်' },
      { pos: 'n', my: 'အစ၊ စတင်ခြင်း၊ ထွက်ခွာမှတ်' }
    ],
    state: [
      { pos: 'n', my: 'ပြည်နယ်၊ နိုင်ငံတော်၊ အခြေအနေ' },
      { pos: 'v', my: 'ဖော်ပြသည်၊ ထုတ်ဖော်ပြောကြားသည်၊ ကြေညာသည်၊ ရေးသားဖော်ပြသည်၊ အတည်ပြုပြောသည်' }
    ],
    stay: [
      { pos: 'v', my: 'နေထိုင်သည်၊ တည်းခိုသည်၊ ဆက်လက်ရှိနေသည်၊ ရပ်တန့်နေသည်၊ စောင့်ဆိုင်းသည်' },
      { pos: 'n', my: 'နေထိုင်ခြင်း၊ တည်းခိုခြင်း' }
    ],
    step: [
      { pos: 'n', my: 'ခြေလှမ်း၊ လှေကားထစ်၊ အဆင့်' },
      { pos: 'v', my: 'ခြေလှမ်းသည်၊ နင်းသည်၊ လျှောက်လှမ်းသည်၊ ဝင်ရောက်ဆောင်ရွက်သည်၊ တက်လှမ်းသည်' }
    ],
    stop: [
      { pos: 'v', my: 'ရပ်သည်၊ ရပ်တန့်သည်၊ တားဆီးသည်၊ ပိတ်ပင်သည်၊ ရပ်နားသည်' },
      { pos: 'n', my: 'မှတ်တိုင်၊ ရပ်နားခြင်း၊ အဆုံးသတ်' }
    ],
    store: [
      { pos: 'n', my: 'စတိုးဆိုင်၊ ကုန်တိုက်၊ သိုလှောင်ရုံ' },
      { pos: 'v', my: 'သိုလှောင်သည်၊ သိမ်းဆည်းသည်၊ စုဆောင်းထားသည်၊ မှတ်သားသိမ်းထားသည်၊ ထည့်သွင်းထားသည်' }
    ],
    support: [
      { pos: 'v', my: 'ထောက်ပံ့သည်၊ အားပေးသည်၊ ကူညီသည်၊ ထောက်ခံသည်၊ ကျားကန်ပေးသည်' },
      { pos: 'n', my: 'ထောက်ပံ့ခြင်း၊ အားပေးကူညီမှု၊ အထောက်အပံ့' }
    ],
    surprise: [
      { pos: 'n', my: 'အံ့ဩခြင်း၊ အံ့ဖွယ်အရာ' },
      { pos: 'v', my: 'အံ့ဩစေသည်၊ အံ့အားသင့်စေသည်၊ မမျှော်လင့်ဘဲဖြစ်စေသည်၊ ရုတ်တရက်တွေ့စေသည်၊ အထူးအဆန်းဖြစ်စေသည်' }
    ],
    talk: [
      { pos: 'v', my: 'စကားပြောသည်၊ ဆွေးနွေးသည်၊ ပြောဆိုသည်၊ ဟောပြောသည်၊ စကားစမြည်ပြောသည်' },
      { pos: 'n', my: 'စကားပြောခြင်း၊ ဟောပြောပွဲ၊ ဆွေးနွေးပွဲ' }
    ],
    taste: [
      { pos: 'n', my: 'အရသာ၊ နှစ်သက်မှုအမြင်' },
      { pos: 'v', my: 'မြည်းစမ်းသည်၊ အရသာခံသည်၊ အရသာရှိသည်၊ ခံစားကြည့်သည်၊ စမ်းသပ်သည်' }
    ],
    test: [
      { pos: 'n', my: 'စာမေးပွဲ၊ စမ်းသပ်ခြင်း၊ စစ်ဆေးခြင်း' },
      { pos: 'v', my: 'စမ်းသပ်သည်၊ စစ်ဆေးသည်၊ စာမေးပွဲစစ်သည်၊ ဆန်းစစ်သည်၊ အကဲစမ်းသည်' }
    ],
    time: [
      { pos: 'n', my: 'အချိန်၊ ကာလ၊ အကြိမ်' },
      { pos: 'v', my: 'အချိန်မှတ်သည်၊ အချိန်ကိုက်စီစဉ်သည်၊ အချိန်တိုင်းတာသည်၊ အချိန်သတ်မှတ်သည်၊ ချိန်ကိုက်သည်' }
    ],
    touch: [
      { pos: 'v', my: 'ထိသည်၊ ထိတွေ့သည်၊ စိတ်ထိခိုက်စေသည်၊ ကိုင်တွယ်သည်၊ နှလုံးသားကိုထိစေသည်' },
      { pos: 'n', my: 'အထိအတွေ့၊ ထိတွေ့ခြင်း၊ အဆက်အသွယ်' }
    ],
    trade: [
      { pos: 'n', my: 'ကုန်သွယ်ရေး၊ ရောင်းဝယ်ခြင်း၊ အသက်မွေးဝမ်းကျောင်း' },
      { pos: 'v', my: 'ကုန်သွယ်သည်၊ ရောင်းဝယ်သည်၊ လဲလှယ်သည်၊ ဖလှယ်သည်၊ စီးပွားရေးလုပ်သည်' }
    ],
    train: [
      { pos: 'n', my: 'မီးရထား၊ ရထား' },
      { pos: 'v', my: 'လေ့ကျင့်ပေးသည်၊ သင်တန်းပေးသည်၊ လေ့ကျင့်သည်၊ ပြုစုပျိုးထောင်သည်၊ ချိန်ရွယ်သည်' }
    ],
    travel: [
      { pos: 'v', my: 'ခရီးသွားသည်၊ လှည့်လည်သည်၊ သွားလာသည်၊ ရွေ့လျားသည်၊ ခရီးနှင်သည်' },
      { pos: 'n', my: 'ခရီးသွားခြင်း၊ ခရီးစဉ်' }
    ],
    trust: [
      { pos: 'n', my: 'ယုံကြည်ခြင်း၊ ယုံကြည်စိတ်ချမှု' },
      { pos: 'v', my: 'ယုံကြည်သည်၊ စိတ်ချသည်၊ အားကိုးသည်၊ ယုံကြည်အပ်နှံသည်၊ မျှော်လင့်သည်' }
    ],
    try: [
      { pos: 'v', my: 'ကြိုးစားသည်၊ စမ်းသပ်သည်၊ ကြိုးပမ်းသည်၊ မြည်းစမ်းသည်၊ စစ်ဆေးစီရင်သည်' },
      { pos: 'n', my: 'ကြိုးစားခြင်း၊ စမ်းသပ်ခြင်း' }
    ],
    turn: [
      { pos: 'v', my: 'လှည့်သည်၊ ကွေ့သည်၊ ပြောင်းလဲသည်၊ ဖွင့်/ပိတ်လှည့်သည်၊ ဦးတည်သည်' },
      { pos: 'n', my: 'အလှည့်၊ အကွေ့၊ ပြောင်းလဲခြင်း' }
    ],
    value: [
      { pos: 'n', my: 'တန်ဖိုး၊ ဈေးနှုန်း၊ အရေးပါမှု' },
      { pos: 'v', my: 'တန်ဖိုးထားသည်၊ လေးစားတန်ဖိုးထားသည်၊ တန်ဖိုးဖြတ်သည်၊ အကဲဖြတ်သည်၊ မြတ်နိုးသည်' }
    ],
    view: [
      { pos: 'n', my: 'ရှုခင်း၊ အမြင်၊ ထင်မြင်ချက်' },
      { pos: 'v', my: 'ကြည့်ရှုသည်၊ ရှုမြင်သည်၊ သုံးသပ်သည်၊ ထင်မြင်သည်၊ လေ့လာကြည့်သည်' }
    ],
    visit: [
      { pos: 'v', my: 'လည်ပတ်သည်၊ သွားရောက်တွေ့ဆုံသည်၊ အလည်သွားသည်၊ ကြည့်ရှုလေ့လာသည်၊ ရောက်ရှိသည်' },
      { pos: 'n', my: 'လည်ပတ်ခြင်း၊ အလည်အပတ်ခရီး' }
    ],
    voice: [
      { pos: 'n', my: 'အသံ၊ လူ့အသံ၊ ထင်မြင်ချက်' },
      { pos: 'v', my: 'ထုတ်ဖော်ပြောဆိုသည်၊ အသံထွက်ပြောသည်၊ ဖော်ပြသည်၊ တင်ပြသည်၊ အသံဖြင့်ဖော်ကျူးသည်' }
    ],
    vote: [
      { pos: 'n', my: 'မဲ၊ မဲပေးခြင်း၊ ဆန္ဒမဲ' },
      { pos: 'v', my: 'မဲပေးသည်၊ ဆန္ဒမဲပေးသည်၊ ရွေးချယ်တင်မြှောက်သည်၊ ထောက်ခံမဲပေးသည်၊ ဆုံးဖြတ်သည်' }
    ],
    wait: [
      { pos: 'v', my: 'စောင့်သည်၊ စောင့်ဆိုင်းသည်၊ မျှော်လင့်စောင့်စားသည်၊ ရပ်စောင့်သည်၊ အချိန်ဆိုင်းသည်' },
      { pos: 'n', my: 'စောင့်ဆိုင်းခြင်း၊ စောင့်ရချိန်' }
    ],
    walk: [
      { pos: 'v', my: 'လမ်းလျှောက်သည်၊ လျှောက်သွားသည်၊ ခြေကျင်သွားသည်၊ လိုက်ပို့သည်၊ လှမ်းလျှောက်သည်' },
      { pos: 'n', my: 'လမ်းလျှောက်ခြင်း၊ လျှောက်လမ်း' }
    ],
    watch: [
      { pos: 'v', my: 'ကြည့်ရှုသည်၊ စောင့်ကြည့်သည်၊ သတိထားသည်၊ ဂရုစိုက်သည်၊ စောင့်ရှောက်သည်' },
      { pos: 'n', my: 'လက်ပတ်နာရီ၊ စောင့်ကြည့်ခြင်း' }
    ],
    water: [
      { pos: 'n', my: 'ရေ၊ သောက်ရေ' },
      { pos: 'v', my: 'ရေလောင်းသည်၊ ရေဖျန်းသည်၊ ရေတိုက်သည်၊ မျက်ရည်ဝဲသည်၊ သွားရည်ကျသည်' }
    ],
    wave: [
      { pos: 'n', my: 'လှိုင်း၊ ရေလှိုင်း၊ လက်ပြခြင်း' },
      { pos: 'v', my: 'လက်ပြသည်၊ ဝှေ့ယမ်းသည်၊ လွှင့်တင်သည်၊ လှုပ်ခတ်သည်၊ အချက်ပြသည်' }
    ],
    wish: [
      { pos: 'v', my: 'ဆုတောင်းသည်၊ ဆန္ဒပြုသည်၊ လိုလားသည်၊ မျှော်လင့်သည်၊ တောင့်တသည်' },
      { pos: 'n', my: 'ဆုတောင်းခြင်း၊ ဆန္ဒ၊ လိုအင်ဆန္ဒ' }
    ],
    wonder: [
      { pos: 'v', my: 'သိချင်သည်၊ အံ့ဩသည်၊ တွေးတောသည်၊ စဉ်းစားမိသည်၊ စူးစမ်းလိုသည်' },
      { pos: 'n', my: 'အံ့ဖွယ်အရာ၊ အံ့ဩခြင်း' }
    ],
    worry: [
      { pos: 'v', my: 'စိုးရိမ်သည်၊ စိတ်ပူသည်၊ ပူပန်သည်၊ ဗျာများသည်၊ အနှောင့်အယှက်ပေးသည်' },
      { pos: 'n', my: 'စိုးရိမ်ပူပန်ခြင်း၊ ပူပန်မှု' }
    ]
  };

  // =========================================================================
  // Myanmar Unicode Normalization & Reverse-Search Tokenization
  // =========================================================================
  function normalizeMyanmarText(str) {
    if (!str) return '';
    let s = String(str);
    try { s = s.normalize('NFC'); } catch {}
    return s
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      // Canonicalize common Myanmar keyboard ordering differences (dot-below, asat, medials, u-vowels)
      .replace(/\u1037\u103A/g, '\u103A\u1037')
      .replace(/\u103E\u103B/g, '\u103B\u103E')
      .replace(/\u103E\u103C/g, '\u103C\u103E')
      .replace(/\u103E\u103D/g, '\u103D\u103E')
      .replace(/\u102F\u1036/g, '\u1036\u102F')
      .replace(/\u103E\u102F/g, '\u102F\u103E')
      .replace(/\u103E\u1030/g, '\u1030\u103E')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function stripMyanmarPosSuffix(tok) {
    return tok.replace(/(ပါသည်|ဖြစ်သည်|သည်|သော|စွာ|ခြင်း|မှု)$/, '').trim();
  }

  function extractMyanmarTokens(text) {
    const norm = normalizeMyanmarText(text);
    if (!norm) return [];
    const rawParts = norm.split(/[၊။,\/·\-\(\)\[\]\|;\n\r\t\s]+/).filter(Boolean);
    const out = new Set();
    rawParts.forEach((p) => {
      if (!/[\u1000-\u109F]/.test(p)) return;
      out.add(p);
      const stem = stripMyanmarPosSuffix(p);
      if (stem.length >= 2) out.add(stem);
      // Handle slash-shortened gender pairs like "ကျောင်းသား/သူ" -> also index "ကျောင်းသား", "ကျောင်းသူ"
    });
    // Expand "Xသား/သူ" -> "Xသူ"
    const slashGender = norm.match(/([\u1000-\u109F]+)သား\/သူ/g);
    if (slashGender) {
      slashGender.forEach((m) => {
        const base = m.replace(/သား\/သူ$/, '');
        out.add(base + 'သား');
        out.add(base + 'သူ');
      });
    }
    return Array.from(out);
  }

  // Rich Offline Synonyms & Antonyms Semantic Clusters (auto-expanded symmetrically to 2,500+ words offline!)
  // Pure single-sense, same-POS bipolar clusters: [ [Group A true synonyms], [Group B true antonyms (also true synonyms of each other)] ]
  // Guaranteed zero cross-sense contamination!
  const SYN_ANT_CLUSTERS = [
    [
      ['happy', 'joyful', 'cheerful', 'glad', 'delighted', 'pleased', 'merry', 'blissful', 'thrilled', 'ecstatic', 'elated', 'jolly', 'upbeat', 'content', 'overjoyed', 'gleeful'],
      ['sad', 'unhappy', 'miserable', 'gloomy', 'depressed', 'sorrowful', 'dejected', 'melancholy', 'heartbroken', 'downcast', 'despondent', 'cheerless', 'forlorn', 'upset']
    ],
    [
      ['good', 'excellent', 'fine', 'great', 'wonderful', 'superb', 'admirable', 'worthy', 'superior', 'beneficial', 'virtuous', 'outstanding', 'splendid', 'terrific', 'favourable', 'decent'],
      ['bad', 'poor', 'terrible', 'awful', 'horrible', 'dreadful', 'inferior', 'harmful', 'wicked', 'unpleasant', 'atrocious', 'abysmal', 'lousy', 'defective', 'substandard']
    ],
    [
      ['big', 'large', 'huge', 'enormous', 'massive', 'vast', 'giant', 'immense', 'colossal', 'tremendous', 'gigantic', 'substantial', 'grand', 'bulky'],
      ['small', 'little', 'tiny', 'miniature', 'minute', 'compact', 'petite', 'microscopic', 'slight', 'diminutive', 'puny', 'undersized', 'modest']
    ],
    [
      ['fast', 'quick', 'rapid', 'swift', 'speedy', 'brisk', 'prompt', 'hasty', 'nimble', 'fleet', 'accelerated', 'lively', 'express'],
      ['slow', 'sluggish', 'gradual', 'leisurely', 'unhurried', 'delayed', 'crawling', 'tardy', 'plodding', 'dawdling', 'languid', 'lethargic']
    ],
    [
      ['difficult', 'tough', 'challenging', 'arduous', 'strenuous', 'demanding', 'complex', 'complicated', 'tricky', 'gruelling', 'laborious', 'daunting'],
      ['easy', 'simple', 'effortless', 'straightforward', 'uncomplicated', 'elementary', 'painless', 'manageable', 'basic', 'smooth']
    ],
    [
      ['solid', 'firm', 'rigid', 'stiff', 'dense', 'unyielding', 'inflexible', 'tough', 'sturdy'],
      ['soft', 'tender', 'gentle', 'flexible', 'pliable', 'supple', 'delicate', 'plush', 'fluffy', 'malleable']
    ],
    [
      ['strong', 'powerful', 'sturdy', 'robust', 'resilient', 'mighty', 'vigorous', 'potent', 'durable', 'forceful', 'athletic', 'hardy'],
      ['weak', 'fragile', 'frail', 'feeble', 'delicate', 'powerless', 'flimsy', 'faint', 'infirm', 'brittle', 'puny']
    ],
    [
      ['rich', 'wealthy', 'affluent', 'prosperous', 'opulent', 'lavish', 'luxurious', 'well-off', 'moneyed', 'loaded'],
      ['poor', 'impoverished', 'needy', 'destitute', 'broke', 'penniless', 'deprived', 'bankrupt', 'indigent', 'underprivileged']
    ],
    [
      ['abundant', 'plentiful', 'ample', 'copious', 'bountiful', 'profuse', 'abounding', 'overflowing', 'generous', 'numerous', 'lavish'],
      ['scarce', 'rare', 'insufficient', 'sparse', 'meagre', 'limited', 'deficient', 'lacking', 'scanty', 'short']
    ],
    [
      ['new', 'fresh', 'modern', 'recent', 'novel', 'latest', 'current', 'brand-new', 'contemporary', 'innovative', 'up-to-date'],
      ['old', 'ancient', 'outdated', 'aged', 'worn', 'obsolete', 'antique', 'stale', 'archaic', 'old-fashioned', 'antiquated']
    ],
    [
      ['young', 'youthful', 'juvenile', 'junior', 'adolescent', 'teenage', 'immature', 'budding', 'blooming'],
      ['elderly', 'aged', 'senior', 'mature', 'adult', 'veteran', 'grown-up', 'old', 'aging']
    ],
    [
      ['hot', 'boiling', 'scorching', 'fiery', 'heated', 'sweltering', 'burning', 'torrid', 'sizzling', 'warm', 'tropical'],
      ['cold', 'chilly', 'freezing', 'icy', 'frigid', 'frosty', 'arctic', 'wintry', 'cool', 'gelid', 'nippy']
    ],
    [
      ['bright', 'shining', 'radiant', 'luminous', 'vivid', 'brilliant', 'glowing', 'sunny', 'gleaming', 'dazzling', 'illuminated'],
      ['dark', 'dim', 'gloomy', 'shadowy', 'murky', 'obscure', 'bleak', 'dusk', 'pitch-black', 'overcast', 'unlit', 'sombre']
    ],
    [
      ['lightweight', 'airy', 'featherweight', 'buoyant', 'weightless', 'nimble', 'feathery'],
      ['heavy', 'weighty', 'hefty', 'burdensome', 'cumbersome', 'ponderous', 'leaden', 'massive', 'dense']
    ],
    [
      ['clear', 'plain', 'obvious', 'transparent', 'distinct', 'lucid', 'explicit', 'vivid', 'unambiguous', 'evident', 'crystal'],
      ['unclear', 'vague', 'cloudy', 'obscure', 'confusing', 'ambiguous', 'murky', 'hazy', 'blurry', 'foggy', 'opaque']
    ],
    [
      ['clearly', 'plainly', 'distinctly', 'obviously', 'evidently', 'explicitly', 'lucidly', 'vividly', 'sharply', 'openly', 'manifestly', 'undoubtedly'],
      ['vaguely', 'unclearly', 'obscurely', 'faintly', 'dimly', 'ambiguously', 'indistinctly', 'faintly', 'poorly']
    ],
    [
      ['important', 'significant', 'essential', 'vital', 'crucial', 'major', 'key', 'critical', 'fundamental', 'notable', 'paramount', 'primary', 'serious'],
      ['unimportant', 'trivial', 'minor', 'insignificant', 'petty', 'negligible', 'secondary', 'irrelevant', 'worthless', 'inconsequential']
    ],
    [
      ['beautiful', 'lovely', 'gorgeous', 'attractive', 'pretty', 'stunning', 'charming', 'elegant', 'magnificent', 'graceful', 'radiant', 'exquisite', 'handsome', 'picturesque', 'splendid'],
      ['ugly', 'unattractive', 'hideous', 'unsightly', 'homely', 'grotesque', 'repulsive', 'unappealing', 'plain', 'drab']
    ],
    [
      ['clean', 'tidy', 'spotless', 'pure', 'neat', 'hygienic', 'fresh', 'sanitary', 'immaculate', 'stainless', 'polished'],
      ['dirty', 'filthy', 'messy', 'polluted', 'stained', 'grimy', 'muddy', 'soiled', 'untidy', 'impure', 'grubby']
    ],
    [
      ['safe', 'secure', 'protected', 'harmless', 'reliable', 'guarded', 'sheltered', 'sound', 'dependable', 'benign', 'unharmed'],
      ['dangerous', 'unsafe', 'risky', 'hazardous', 'perilous', 'insecure', 'harmful', 'vulnerable', 'deadly', 'reckless', 'treacherous']
    ],
    [
      ['true', 'accurate', 'correct', 'exact', 'precise', 'factual', 'genuine', 'authentic', 'valid', 'reliable', 'spot-on', 'error-free'],
      ['false', 'wrong', 'incorrect', 'inaccurate', 'untrue', 'erroneous', 'mistaken', 'faulty', 'flawed', 'bogus', 'fake', 'counterfeit']
    ],
    [
      ['early', 'prompt', 'punctual', 'timely', 'premature', 'advance', 'initial', 'ahead'],
      ['late', 'delayed', 'tardy', 'overdue', 'behind', 'belated', 'unpunctual', 'slow']
    ],
    [
      ['high', 'tall', 'elevated', 'lofty', 'towering', 'soaring', 'steep', 'sky-high'],
      ['low', 'short', 'stunted', 'squat', 'lowered', 'ground-level', 'diminutive']
    ],
    [
      ['deep', 'profound', 'bottomless', 'abyssal', 'intense', 'thorough', 'far-reaching', 'penetrating'],
      ['shallow', 'superficial', 'skin-deep', 'surface', 'slight', 'cursory', 'trivial']
    ],
    [
      ['long', 'lengthy', 'extended', 'prolonged', 'lasting', 'enduring', 'extensive', 'drawn-out', 'stretched'],
      ['short', 'brief', 'concise', 'temporary', 'compact', 'abbreviated', 'fleeting', 'momentary', 'curt']
    ],
    [
      ['quiet', 'silent', 'calm', 'peaceful', 'still', 'hushed', 'tranquil', 'muted', 'serene', 'noiseless'],
      ['loud', 'noisy', 'boisterous', 'rowdy', 'clamorous', 'deafening', 'booming', 'thunderous', 'earsplitting', 'turbulent']
    ],
    [
      ['brave', 'courageous', 'bold', 'fearless', 'heroic', 'valiant', 'daring', 'gallant', 'intrepid', 'resolute', 'audacious'],
      ['cowardly', 'afraid', 'timid', 'fearful', 'scared', 'spineless', 'frightened', 'craven', 'fainthearted', 'nervous']
    ],
    [
      ['polite', 'courteous', 'respectful', 'civil', 'well-mannered', 'gracious', 'considerate', 'tactful', 'cordial', 'refined', 'amiable'],
      ['rude', 'impolite', 'disrespectful', 'blunt', 'crude', 'insolent', 'discourteous', 'vulgar', 'abrupt', 'churlish', 'abrasive']
    ],
    [
      ['kind', 'generous', 'caring', 'gentle', 'compassionate', 'friendly', 'benevolent', 'warm', 'sympathetic', 'thoughtful', 'tender', 'humane', 'kindly'],
      ['cruel', 'unkind', 'mean', 'harsh', 'selfish', 'brutal', 'heartless', 'cold', 'hostile', 'merciless', 'callous']
    ],
    [
      ['honest', 'truthful', 'sincere', 'genuine', 'frank', 'trustworthy', 'candid', 'upright', 'straightforward', 'reliable', 'loyal', 'honourable'],
      ['dishonest', 'deceitful', 'insincere', 'corrupt', 'fraudulent', 'untruthful', 'lying', 'treacherous', 'crooked', 'untrustworthy']
    ],
    [
      ['wise', 'sensible', 'intelligent', 'prudent', 'sage', 'insightful', 'clever', 'smart', 'judicious', 'shrewd', 'knowledgeable', 'enlightened'],
      ['foolish', 'unwise', 'silly', 'reckless', 'stupid', 'ignorant', 'naive', 'senseless', 'imprudent', 'absurd', 'dimwitted']
    ],
    [
      ['careful', 'cautious', 'attentive', 'thorough', 'prudent', 'mindful', 'vigilant', 'meticulous', 'watchful', 'diligent', 'conscientious'],
      ['careless', 'reckless', 'hasty', 'negligent', 'thoughtless', 'sloppy', 'rash', 'inattentive', 'heedless', 'clumsy']
    ],
    [
      ['active', 'energetic', 'lively', 'dynamic', 'vigorous', 'spirited', 'agile', 'industrious', 'vibrant', 'alert', 'nimble'],
      ['inactive', 'passive', 'lazy', 'idle', 'dormant', 'sluggish', 'lethargic', 'inert', 'listless', 'torpid']
    ],
    [
      ['public', 'civic', 'communal', 'shared', 'common', 'accessible', 'official', 'collective', 'general'],
      ['private', 'personal', 'secret', 'confidential', 'exclusive', 'hidden', 'individual', 'restricted', 'classified', 'secluded']
    ],
    [
      ['possible', 'feasible', 'achievable', 'viable', 'likely', 'potential', 'plausible', 'practical', 'workable', 'attainable', 'probable'],
      ['impossible', 'unlikely', 'unfeasible', 'hopeless', 'improbable', 'unachievable', 'impractical', 'unthinkable', 'unattainable']
    ],
    [
      ['necessary', 'essential', 'required', 'vital', 'needed', 'indispensable', 'mandatory', 'compulsory', 'crucial', 'obligatory', 'requisite'],
      ['unnecessary', 'optional', 'needless', 'extra', 'dispensable', 'voluntary', 'inessential', 'redundant', 'superfluous']
    ],
    [
      ['useful', 'helpful', 'practical', 'valuable', 'beneficial', 'handy', 'effective', 'functional', 'productive', 'constructive', 'serviceable'],
      ['useless', 'worthless', 'futile', 'unhelpful', 'impractical', 'ineffective', 'pointless', 'valueless', 'fruitless']
    ],
    [
      ['successful', 'prosperous', 'triumphant', 'accomplished', 'flourishing', 'thriving', 'victorious', 'fruitful', 'winning', 'profitable'],
      ['unsuccessful', 'failed', 'fruitless', 'vain', 'bankrupt', 'defeated', 'ineffective', 'unprofitable', 'failing']
    ],
    [
      ['confident', 'assured', 'certain', 'self-reliant', 'bold', 'optimistic', 'poised', 'fearless', 'secure', 'convinced', 'self-assured'],
      ['uncertain', 'doubtful', 'shy', 'insecure', 'hesitant', 'anxious', 'nervous', 'timid', 'diffident', 'unsure']
    ],
    [
      ['patient', 'tolerant', 'calm', 'enduring', 'composed', 'forbearing', 'persistent', 'unhurried', 'serene', 'understanding', 'steady'],
      ['impatient', 'restless', 'hasty', 'irritable', 'anxious', 'frustrated', 'impulsive', 'intolerant', 'agitated']
    ],
    [
      ['famous', 'renowned', 'well-known', 'celebrated', 'notable', 'prominent', 'eminent', 'illustrious', 'distinguished', 'legendary', 'popular', 'acclaimed', 'famed'],
      ['unknown', 'obscure', 'anonymous', 'forgotten', 'unfamiliar', 'nameless', 'unrecognized', 'unheard-of', 'unsung']
    ],
    [
      ['independent', 'liberated', 'autonomous', 'unrestricted', 'unbound', 'unconstrained', 'sovereign', 'emancipated', 'self-governing'],
      ['captive', 'bound', 'confined', 'restricted', 'imprisoned', 'enslaved', 'dependent', 'subjugated', 'trapped']
    ],
    [
      ['busy', 'occupied', 'engaged', 'hectic', 'bustling', 'swamped', 'overworked', 'crowded', 'preoccupied'],
      ['idle', 'available', 'unoccupied', 'leisurely', 'unengaged', 'vacant', 'relaxed', 'spare']
    ],
    [
      ['positive', 'optimistic', 'constructive', 'favourable', 'upbeat', 'affirmative', 'hopeful', 'encouraging', 'promising', 'supportive'],
      ['negative', 'pessimistic', 'harmful', 'unfavourable', 'critical', 'bleak', 'adverse', 'discouraging', 'cynical']
    ],
    [
      ['similar', 'alike', 'comparable', 'related', 'resembling', 'parallel', 'equivalent', 'akin', 'matching', 'corresponding', 'analogous'],
      ['different', 'distinct', 'unlike', 'opposite', 'contrasting', 'diverse', 'dissimilar', 'separate', 'unrelated', 'divergent']
    ],
    [
      ['special', 'unique', 'exceptional', 'distinctive', 'particular', 'extraordinary', 'remarkable', 'unusual', 'notable', 'exclusive', 'singular'],
      ['ordinary', 'common', 'normal', 'usual', 'regular', 'average', 'standard', 'typical', 'everyday', 'routine']
    ],
    [
      ['stable', 'steady', 'firm', 'secure', 'balanced', 'constant', 'reliable', 'unchanging', 'durable', 'fixed', 'consistent'],
      ['unstable', 'shaky', 'unsteady', 'volatile', 'erratic', 'fragile', 'changeable', 'insecure', 'wobbly', 'precarious']
    ],
    [
      ['valuable', 'precious', 'worthwhile', 'priceless', 'treasured', 'costly', 'esteemed', 'invaluable', 'prized', 'cherished'],
      ['worthless', 'valueless', 'cheap', 'trivial', 'insignificant', 'useless', 'trashy', 'dispensable']
    ],
    [
      ['angry', 'furious', 'mad', 'enraged', 'irritated', 'annoyed', 'outraged', 'irate', 'livid', 'indignant', 'wrathful', 'fuming'],
      ['calm', 'peaceful', 'pleased', 'gentle', 'relaxed', 'serene', 'composed', 'tranquil', 'content', 'placid']
    ],
    [
      ['expensive', 'costly', 'pricey', 'dear', 'high-priced', 'extravagant', 'steep', 'overpriced', 'premium', 'exorbitant'],
      ['cheap', 'inexpensive', 'affordable', 'economical', 'low-cost', 'budget', 'reasonable', 'bargain', 'cut-price']
    ],
    [
      ['full', 'complete', 'filled', 'packed', 'loaded', 'brimming', 'crowded', 'whole', 'entire', 'saturated', 'overflowing'],
      ['empty', 'vacant', 'hollow', 'blank', 'bare', 'void', 'incomplete', 'partial', 'unfilled', 'deserted']
    ],
    [
      ['healthy', 'fit', 'well', 'robust', 'vigorous', 'wholesome', 'sound', 'thriving', 'vibrant', 'blooming', 'hale'],
      ['sick', 'ill', 'unhealthy', 'frail', 'diseased', 'unwell', 'ailing', 'infirm', 'sickly', 'weak']
    ],
    [
      ['natural', 'organic', 'pure', 'genuine', 'native', 'authentic', 'innate', 'spontaneous', 'unspoiled', 'real'],
      ['artificial', 'synthetic', 'fake', 'unnatural', 'man-made', 'forced', 'manufactured', 'imitation', 'fabricated']
    ],
    // Action / Verb pure bipolar clusters
    [
      ['advise', 'recommend', 'counsel', 'guide', 'suggest', 'urge', 'mentor', 'coach', 'advocate', 'propose', 'prompt', 'encourage'],
      ['discourage', 'mislead', 'dissuade', 'deceive', 'deter', 'misguide', 'hinder', 'oppose', 'forbid', 'prevent']
    ],
    [
      ['teach', 'instruct', 'educate', 'train', 'tutor', 'coach', 'mentor', 'lecture', 'enlighten', 'school', 'edify', 'demonstrate'],
      ['mislead', 'misinform', 'deceive', 'confuse', 'perplex', 'baffle', 'bewilder', 'muddle', 'obscure']
    ],
    [
      ['learn', 'study', 'acquire', 'master', 'grasp', 'comprehend', 'understand', 'absorb', 'discover', 'practise', 'digest', 'assimilate'],
      ['forget', 'unlearn', 'ignore', 'neglect', 'overlook', 'disregard', 'miss', 'omit', 'misunderstand']
    ],
    [
      ['explain', 'clarify', 'describe', 'illustrate', 'define', 'interpret', 'demonstrate', 'expound', 'elaborate', 'outline', 'detail'],
      ['confuse', 'obscure', 'complicate', 'hide', 'conceal', 'muddle', 'perplex', 'bewilder', 'baffle', 'mystify']
    ],
    [
      ['start', 'begin', 'commence', 'launch', 'initiate', 'originate', 'embark', 'establish', 'trigger', 'inaugurate'],
      ['end', 'finish', 'stop', 'conclude', 'cease', 'terminate', 'halt', 'complete', 'quit', 'wind up']
    ],
    [
      ['help', 'assist', 'support', 'aid', 'encourage', 'relieve', 'serve', 'back', 'facilitate', 'promote', 'benefit', 'rescue', 'uphold', 'sustain'],
      ['hinder', 'obstruct', 'harm', 'block', 'hurt', 'impede', 'oppose', 'sabotage', 'undermine', 'thwart']
    ],
    [
      ['win', 'triumph', 'succeed', 'prevail', 'conquer', 'achieve', 'accomplish', 'attain', 'earn', 'overcome', 'excel', 'prosper', 'flourish', 'thrive'],
      ['lose', 'fail', 'surrender', 'forfeit', 'collapse', 'yield', 'falter', 'flunk', 'founder', 'succumb']
    ],
    [
      ['give', 'provide', 'offer', 'grant', 'donate', 'present', 'supply', 'deliver', 'award', 'bestow', 'contribute', 'hand'],
      ['take', 'receive', 'keep', 'withhold', 'grab', 'seize', 'retain', 'collect', 'snatch', 'confiscate']
    ],
    [
      ['buy', 'purchase', 'acquire', 'obtain', 'procure', 'invest', 'order', 'shop'],
      ['sell', 'vend', 'dispose', 'market', 'auction', 'peddle', 'trade away', 'liquidate']
    ],
    [
      ['increase', 'grow', 'rise', 'expand', 'boost', 'enlarge', 'multiply', 'escalate', 'surge', 'elevate', 'amplify', 'climb', 'swell'],
      ['decrease', 'reduce', 'decline', 'shrink', 'drop', 'diminish', 'fall', 'lessen', 'cut', 'lower', 'contract', 'dwindle']
    ],
    [
      ['accept', 'agree', 'approve', 'welcome', 'embrace', 'admit', 'acknowledge', 'consent', 'endorse', 'adopt'],
      ['refuse', 'reject', 'decline', 'deny', 'oppose', 'dismiss', 'spurn', 'renounce', 'disapprove', 'veto']
    ],
    [
      ['allow', 'permit', 'enable', 'authorize', 'approve', 'let', 'grant', 'consent', 'tolerate', 'sanction', 'license', 'empower'],
      ['forbid', 'prohibit', 'ban', 'prevent', 'restrict', 'block', 'bar', 'disallow', 'outlaw', 'veto']
    ],
    [
      ['remember', 'recall', 'recollect', 'retain', 'memorize', 'recognize', 'cherish', 'preserve'],
      ['forget', 'overlook', 'ignore', 'neglect', 'omit', 'disregard', 'erase', 'unlearn']
    ],
    [
      ['create', 'make', 'produce', 'invent', 'design', 'build', 'generate', 'craft', 'construct', 'develop', 'form', 'originate', 'compose'],
      ['destroy', 'demolish', 'ruin', 'abolish', 'erase', 'wreck', 'dismantle', 'annihilate', 'eliminate', 'devastate']
    ],
    [
      ['improve', 'enhance', 'upgrade', 'develop', 'advance', 'refine', 'boost', 'elevate', 'strengthen', 'enrich', 'polish', 'progress'],
      ['worsen', 'deteriorate', 'decline', 'damage', 'weaken', 'degrade', 'spoil', 'impair', 'regress', 'undermine']
    ],
    [
      ['abandon', 'desert', 'forsake', 'leave', 'quit', 'discard', 'relinquish', 'renounce', 'vacate', 'withdraw'],
      ['keep', 'continue', 'maintain', 'stay', 'retain', 'preserve', 'pursue', 'adopt', 'hold', 'persist']
    ],
    [
      ['protect', 'guard', 'defend', 'shield', 'safeguard', 'preserve', 'shelter', 'secure', 'conserve'],
      ['harm', 'endanger', 'expose', 'attack', 'threaten', 'destroy', 'jeopardize', 'damage', 'injure']
    ],
    [
      ['save', 'rescue', 'preserve', 'keep', 'store', 'conserve', 'economize', 'accumulate', 'safeguard', 'spare'],
      ['waste', 'spend', 'squander', 'discard', 'exhaust', 'deplete', 'throw away', 'lavish']
    ],
    [
      ['share', 'divide', 'distribute', 'split', 'contribute', 'partake', 'allocate', 'participate', 'exchange'],
      ['hoard', 'withhold', 'monopolize', 'keep', 'reserve', 'hide', 'retain', 'stash']
    ],
    [
      ['solve', 'resolve', 'answer', 'settle', 'decode', 'unravel', 'crack', 'remedy', 'fix', 'rectify'],
      ['complicate', 'confuse', 'worsen', 'perplex', 'baffle', 'muddle', 'obscure', 'entangle']
    ],
    [
      ['change', 'alter', 'modify', 'transform', 'shift', 'vary', 'adjust', 'convert', 'adapt', 'revise', 'evolve', 'switch'],
      ['remain', 'stay', 'preserve', 'maintain', 'keep', 'continue', 'stabilize', 'persist', 'endure']
    ],
    [
      ['join', 'connect', 'unite', 'link', 'combine', 'merge', 'attach', 'associate', 'bond', 'couple'],
      ['separate', 'divide', 'split', 'detach', 'disconnect', 'part', 'sever', 'unlink', 'disjoin']
    ],
    [
      ['show', 'display', 'demonstrate', 'reveal', 'exhibit', 'present', 'illustrate', 'indicate', 'expose', 'disclose'],
      ['hide', 'conceal', 'cover', 'mask', 'obscure', 'suppress', 'withhold', 'bury', 'veil']
    ],
    [
      ['find', 'discover', 'locate', 'uncover', 'detect', 'spot', 'identify', 'encounter', 'trace', 'retrieve'],
      ['lose', 'misplace', 'miss', 'overlook', 'hide', 'conceal', 'forfeit']
    ],
    [
      ['love', 'adore', 'cherish', 'admire', 'treasure', 'care for', 'worship', 'esteem', 'prize'],
      ['hate', 'detest', 'loathe', 'despise', 'abhor', 'dislike', 'scorn', 'resent', 'disdain']
    ],
    [
      ['respect', 'admire', 'honour', 'esteem', 'regard', 'value', 'revere', 'appreciate', 'venerate'],
      ['disrespect', 'despise', 'scorn', 'insult', 'mock', 'disdain', 'dishonour', 'belittle', 'ridicule']
    ],
    [
      ['open', 'unlock', 'unfasten', 'unseal', 'unfold', 'uncover', 'unlatch'],
      ['close', 'shut', 'lock', 'seal', 'fasten', 'latch', 'bolt', 'bar']
    ],
    [
      ['ask', 'inquire', 'question', 'query', 'interrogate', 'quiz', 'probe', 'request', 'consult'],
      ['answer', 'reply', 'respond', 'rejoin', 'retort', 'inform', 'declare', 'state']
    ],
    [
      ['wait', 'pause', 'stay', 'remain', 'delay', 'linger', 'abide', 'hold on', 'tarry'],
      ['hurry', 'rush', 'hasten', 'depart', 'leave', 'proceed', 'sprint', 'dash', 'race']
    ],
    // Noun pure bipolar clusters
    [
      ['student', 'learner', 'pupil', 'scholar', 'undergraduate', 'trainee', 'apprentice', 'disciple', 'novice', 'classmate', 'schoolchild'],
      ['teacher', 'instructor', 'professor', 'mentor', 'lecturer', 'educator', 'tutor', 'master', 'trainer', 'pedagogue']
    ],
    [
      ['friend', 'companion', 'pal', 'buddy', 'mate', 'colleague', 'ally', 'partner', 'confidant', 'comrade', 'associate', 'supporter'],
      ['enemy', 'foe', 'rival', 'opponent', 'adversary', 'antagonist', 'competitor', 'nemesis', 'hostile']
    ],
    [
      ['peace', 'harmony', 'calm', 'tranquillity', 'serenity', 'truce', 'concord', 'stillness', 'amity', 'order'],
      ['war', 'conflict', 'chaos', 'violence', 'turmoil', 'battle', 'strife', 'disorder', 'hostility', 'warfare']
    ],
    [
      ['hope', 'optimism', 'expectation', 'aspiration', 'faith', 'dream', 'trust', 'anticipation', 'confidence'],
      ['despair', 'hopelessness', 'pessimism', 'gloom', 'dread', 'despondency', 'doubt', 'bleakness', 'misery']
    ],
    [
      ['trust', 'confidence', 'faith', 'belief', 'reliance', 'conviction', 'assurance', 'loyalty', 'certainty'],
      ['distrust', 'doubt', 'suspicion', 'mistrust', 'disbelief', 'skepticism', 'betrayal', 'uncertainty', 'wariness']
    ],
    [
      ['advantage', 'benefit', 'gain', 'asset', 'edge', 'strength', 'merit', 'profit', 'privilege', 'plus', 'virtue'],
      ['disadvantage', 'drawback', 'weakness', 'loss', 'handicap', 'obstacle', 'flaw', 'penalty', 'liability', 'shortcoming']
    ],
    [
      ['knowledge', 'wisdom', 'learning', 'understanding', 'awareness', 'insight', 'education', 'expertise', 'intelligence', 'comprehension', 'information'],
      ['ignorance', 'unawareness', 'stupidity', 'confusion', 'inexperience', 'folly', 'naivety', 'oblivion']
    ],
    [
      ['success', 'achievement', 'triumph', 'victory', 'prosperity', 'accomplishment', 'attainment', 'breakthrough', 'progress', 'fortune'],
      ['failure', 'defeat', 'loss', 'collapse', 'disaster', 'setback', 'bankruptcy', 'ruin', 'downfall', 'fiasco']
    ],
    [
      ['problem', 'issue', 'difficulty', 'challenge', 'trouble', 'obstacle', 'dilemma', 'complication', 'predicament', 'crisis'],
      ['solution', 'answer', 'remedy', 'resolution', 'fix', 'cure', 'breakthrough', 'settlement', 'key']
    ],
    [
      ['power', 'strength', 'force', 'authority', 'energy', 'control', 'influence', 'might', 'capability', 'potency', 'command', 'dominance'],
      ['weakness', 'powerlessness', 'impotence', 'helplessness', 'frailty', 'inability', 'vulnerability', 'feebleness']
    ],
    [
      ['truth', 'fact', 'reality', 'honesty', 'veracity', 'accuracy', 'sincerity', 'authenticity', 'certainty', 'genuineness'],
      ['lie', 'falsehood', 'fiction', 'deception', 'myth', 'illusion', 'dishonesty', 'untruth', 'fabrication', 'fib']
    ],
    [
      ['freedom', 'liberty', 'independence', 'autonomy', 'emancipation', 'release', 'sovereignty', 'choice', 'privilege'],
      ['slavery', 'captivity', 'bondage', 'imprisonment', 'restriction', 'oppression', 'confinement', 'servitude', 'subjugation']
    ],
    [
      ['courage', 'bravery', 'valour', 'boldness', 'fearlessness', 'heroism', 'grit', 'nerve', 'determination', 'fortitude'],
      ['cowardice', 'fear', 'timidity', 'dread', 'panic', 'terror', 'fright', 'apprehension', 'faintheartedness']
    ],
    [
      ['future', 'tomorrow', 'prospect', 'destiny', 'outlook', 'hereafter', 'posterity', 'coming'],
      ['past', 'history', 'yesterday', 'antiquity', 'bygone', 'yesteryear', 'background']
    ],
    [
      ['work', 'labour', 'job', 'effort', 'toil', 'occupation', 'profession', 'task', 'employment', 'endeavour'],
      ['rest', 'relaxation', 'leisure', 'vacation', 'holiday', 'idleness', 'sloth', 'repose', 'break']
    ]
  ];

  // Direct curated entries for polysemous or key words (takes strict priority — never polluted by indirect edges!)
  const SYN_ANT_DIRECT = {
    teach: {
      syn: ['instruct', 'educate', 'train', 'tutor', 'coach', 'mentor', 'guide', 'lecture', 'explain', 'demonstrate', 'enlighten', 'school', 'advise', 'edify', 'clarify'],
      ant: ['mislead', 'misinform', 'confuse', 'deceive', 'obscure', 'conceal', 'withhold', 'baffle', 'perplex', 'bewilder', 'muddle', 'neglect']
    },
    learn: {
      syn: ['study', 'acquire', 'master', 'grasp', 'comprehend', 'understand', 'absorb', 'discover', 'practise', 'digest', 'assimilate', 'pick up'],
      ant: ['forget', 'unlearn', 'ignore', 'neglect', 'overlook', 'disregard', 'miss', 'omit', 'misunderstand', 'confuse']
    },
    study: {
      syn: ['learn', 'examine', 'research', 'investigate', 'analyze', 'review', 'read', 'explore', 'inspect', 'revise', 'scrutinize', 'probe', 'practise'],
      ant: ['ignore', 'neglect', 'overlook', 'disregard', 'forget', 'skip', 'abandon', 'omit', 'dismiss']
    },
    advise: {
      syn: ['recommend', 'counsel', 'guide', 'suggest', 'urge', 'instruct', 'direct', 'inform', 'mentor', 'coach', 'advocate', 'propose', 'prompt', 'encourage'],
      ant: ['discourage', 'mislead', 'dissuade', 'deceive', 'deter', 'misguide', 'hinder', 'oppose', 'forbid', 'prevent']
    },
    suggest: {
      syn: ['propose', 'recommend', 'advise', 'indicate', 'imply', 'hint', 'offer', 'present', 'submit', 'nominate', 'put forward', 'advocate'],
      ant: ['oppose', 'discourage', 'reject', 'demand', 'refuse', 'dismiss', 'forbid', 'veto', 'deny']
    },
    use: {
      syn: ['utilize', 'employ', 'apply', 'operate', 'handle', 'consume', 'exercise', 'adopt', 'exploit', 'wield', 'manage', 'spend'],
      ant: ['waste', 'neglect', 'ignore', 'abandon', 'conserve', 'save', 'discard', 'reject', 'disuse']
    },
    light: {
      syn: ['bright', 'radiant', 'luminous', 'pale', 'lightweight', 'airy', 'gentle', 'soft', 'illumination', 'glowing'],
      ant: ['dark', 'heavy', 'dim', 'gloomy', 'weighty', 'dense', 'shadowy', 'darkness', 'intense']
    },
    right: {
      syn: ['correct', 'accurate', 'proper', 'just', 'fair', 'suitable', 'appropriate', 'moral', 'valid', 'true', 'exact', 'ethical'],
      ant: ['wrong', 'incorrect', 'false', 'unfair', 'unjust', 'improper', 'inappropriate', 'immoral', 'mistaken', 'left']
    },
    left: {
      syn: ['port', 'larboard', 'remaining', 'leftover', 'unused', 'residual'],
      ant: ['right', 'starboard', 'used', 'finished', 'consumed']
    },
    free: {
      syn: ['independent', 'liberated', 'unrestricted', 'complimentary', 'available', 'autonomous', 'unpaid', 'open', 'unbound', 'unoccupied'],
      ant: ['bound', 'captive', 'restricted', 'confined', 'dependent', 'paid', 'costly', 'busy', 'occupied']
    },
    hard: {
      syn: ['difficult', 'tough', 'challenging', 'arduous', 'demanding', 'solid', 'firm', 'rigid', 'stiff', 'strict', 'severe', 'harsh'],
      ant: ['easy', 'simple', 'effortless', 'soft', 'gentle', 'tender', 'flexible', 'mild', 'lenient']
    },
    speak: {
      syn: ['talk', 'say', 'utter', 'express', 'converse', 'communicate', 'address', 'state', 'declare', 'voice', 'articulate'],
      ant: ['listen', 'keep silent', 'hush', 'mute', 'withhold', 'suppress', 'stay quiet']
    },
    listen: {
      syn: ['hear', 'heed', 'attend', 'pay attention', 'obey', 'eavesdrop', 'hark', 'tune in', 'follow'],
      ant: ['ignore', 'disregard', 'neglect', 'disobey', 'tune out', 'speak', 'talk']
    },
    choose: {
      syn: ['select', 'pick', 'decide', 'opt', 'prefer', 'elect', 'adopt', 'appoint', 'nominate', 'determine'],
      ant: ['reject', 'refuse', 'decline', 'ignore', 'dismiss', 'forgo', 'hesitate', 'discard']
    },
    think: {
      syn: ['believe', 'consider', 'reflect', 'ponder', 'suppose', 'reason', 'contemplate', 'assume', 'judge', 'imagine', 'meditate'],
      ant: ['ignore', 'neglect', 'disregard', 'forget', 'overlook', 'dismiss']
    },
    warm: {
      syn: ['mild', 'heated', 'cosy', 'friendly', 'affectionate', 'cordial', 'pleasant', 'genial', 'welcoming', 'kindly', 'balmy'],
      ant: ['cold', 'cool', 'chilly', 'hostile', 'unfriendly', 'aloof', 'icy', 'distant', 'frosty', 'bitter']
    },
    cool: {
      syn: ['chilly', 'refreshing', 'crisp', 'calm', 'composed', 'collected', 'relaxed', 'stylish', 'trendy', 'impressive'],
      ant: ['hot', 'warm', 'heated', 'boiling', 'agitated', 'nervous', 'excited', 'unfriendly', 'uncool']
    },
    play: {
      syn: ['perform', 'act', 'compete', 'recreate', 'frolic', 'amuse', 'entertain', 'participate', 'sport', 'enjoy'],
      ant: ['work', 'labour', 'toil', 'drudge', 'struggle', 'abstain', 'rest']
    }
  };

  // Build clean symmetric Synonyms & Antonyms Graph strictly from pure single-sense SYN_ANT_CLUSTERS
  const SYN_ANT_GRAPH = (() => {
    const g = new Map();
    const ensure = (w) => {
      const k = w.toLowerCase();
      if (!g.has(k)) g.set(k, { syn: new Set(), ant: new Set() });
      return g.get(k);
    };
    SYN_ANT_CLUSTERS.forEach(([groupA, groupB]) => {
      const aList = (groupA || []).map((x) => x.toLowerCase());
      const bList = (groupB || []).map((x) => x.toLowerCase());
      aList.forEach((w) => {
        const node = ensure(w);
        aList.forEach((other) => { if (other !== w) node.syn.add(other); });
        bList.forEach((opp) => { if (opp !== w) node.ant.add(opp); });
      });
      bList.forEach((w) => {
        const node = ensure(w);
        bList.forEach((other) => { if (other !== w) node.syn.add(other); });
        aList.forEach((opp) => { if (opp !== w) node.ant.add(opp); });
      });
    });
    return g;
  })();

  function getOfflineSynAnt(word) {
    const k = (word || '').trim().toLowerCase();
    if (!k) return { syn: [], ant: [] };
    if (SYN_ANT_DIRECT[k]) {
      const direct = SYN_ANT_DIRECT[k];
      const synList = Array.from(new Set((direct.syn || []).filter((w) => w.toLowerCase() !== k))).slice(0, 20);
      const synSet = new Set(synList.map((w) => w.toLowerCase()));
      const antList = Array.from(new Set((direct.ant || []).filter((w) => {
        const low = w.toLowerCase();
        return low !== k && !synSet.has(low);
      }))).slice(0, 18);
      return { syn: synList, ant: antList };
    }
    const hit = SYN_ANT_GRAPH.get(k);
    if (!hit) return { syn: [], ant: [] };
    const synList = Array.from(hit.syn).filter((w) => w !== k).slice(0, 20);
    const synSet = new Set(synList);
    const antList = Array.from(hit.ant).filter((w) => w !== k && !synSet.has(w)).slice(0, 18);
    return { syn: synList, ant: antList };
  }

  // Curated Rich Sense #1 Profiles (6 Long Real-Life Bilingual Sentences + မှတ်သားရန် Grammar + အသုံးပြုပုံ ဥပမာ)
  const RICH_SENSE1_PROFILES = {
    advise: {
      examples: [
        {
          en: 'My teacher advised me to study hard and manage my time wisely because education is one of the most important keys to achieving success in life.',
          my: 'ကျွန်ုပ်၏ဆရာက ပညာရေးသည် ဘဝတွင် အောင်မြင်မှုရရှိရန် အရေးကြီးဆုံးသော သော့ချက်များထဲမှ တစ်ခုဖြစ်သောကြောင့် စာကိုကြိုးစားလေ့လာပြီး မိမိ၏အချိန်ကိုလည်း အကျိုးရှိရှိ စနစ်တကျ စီမံခန့်ခွဲရန် ကျွန်ုပ်အား အကြံပေးခဲ့သည်။'
        },
        {
          en: 'I would like to advise young people not to give up easily when they face difficulties, because every challenge can teach them valuable lessons and make them stronger.',
          my: 'အခက်အခဲများနှင့် ရင်ဆိုင်ကြုံတွေ့ရသည့်အခါ လွယ်လွယ်နှင့် လက်မလျှော့ကြရန် လူငယ်များအား ကျွန်ုပ် အကြံပေးလိုပါသည်။ အကြောင်းမှာ စိန်ခေါ်မှုတိုင်းသည် တန်ဖိုးရှိသော သင်ခန်းစာများကို သင်ယူစေပြီး ပိုမိုခိုင်မာသော စိတ်ဓာတ်ကို ပိုင်ဆိုင်လာစေနိုင်သောကြောင့် ဖြစ်သည်။'
        },
        {
          en: 'My parents always advise me to respect other people, speak politely, and think carefully before making important decisions in my life.',
          my: 'ကျွန်ုပ်၏မိဘများသည် အခြားသူများကို အမြဲလေးစားရန်၊ ယဉ်ကျေးသိမ်မွေ့စွာ ပြောဆိုဆက်ဆံရန်နှင့် ဘဝအတွက် အရေးကြီးသော ဆုံးဖြတ်ချက်များ မချမှတ်မီ သေချာစွာ စဉ်းစားသုံးသပ်ရန် အမြဲတမ်း အကြံပေးလေ့ရှိကြသည်။'
        },
        {
          en: 'If you want to achieve your dreams in the future, I advise you to work hard, believe in yourself, and never stop learning new things.',
          my: 'အနာဂတ်တွင် မိမိ၏အိပ်မက်များကို အကောင်အထည်ဖော် အောင်မြင်လိုပါက ကြိုးစားအားထုတ်ရန်၊ မိမိကိုယ်ကို ယုံကြည်မှုရှိရန်နှင့် အသစ်အသစ်သော အရာများကို လေ့လာသင်ယူခြင်းအား ဘယ်သောအခါမျှ မရပ်တန့်ရန် သင့်အား ကျွန်ုပ် အကြံပေးလိုပါသည်။'
        },
        {
          en: 'The doctor advised him to get enough rest, eat healthy food, and exercise regularly in order to maintain good health and prevent future illnesses.',
          my: 'ကျန်းမာရေးကောင်းမွန်စွာ ထိန်းသိမ်းနိုင်ရန်နှင့် အနာဂတ်တွင် ရောဂါများ မဖြစ်ပွားစေရန်အတွက် လုံလောက်စွာ အနားယူရန်၊ အာဟာရပြည့်ဝသော အစားအစာများ စားသုံးရန်နှင့် ပုံမှန်လေ့ကျင့်ခန်း ပြုလုပ်ရန် ဆရာဝန်က သူ့အား အကြံပေးခဲ့သည်။'
        },
        {
          en: 'I strongly advise everyone to use their time wisely, stay away from negative influences, and focus on activities that can improve their knowledge, skills, and future opportunities.',
          my: 'မိမိတို့၏အချိန်ကို အကျိုးရှိစွာ အသုံးချရန်၊ မကောင်းသော လွှမ်းမိုးမှုများနှင့် ဝေးဝေးနေထိုင်ရန်၊ ထို့အပြင် မိမိတို့၏ အသိပညာ၊ ကျွမ်းကျင်မှုနှင့် အနာဂတ်အခွင့်အလမ်းများကို ပိုမိုတိုးတက်ကောင်းမွန်လာစေနိုင်သည့် လုပ်ဆောင်မှုများအပေါ် အာရုံစိုက်ကြရန် လူတိုင်းကို ကျွန်ုပ် အလေးအနက် အကြံပေးလိုပါသည်။'
        }
      ],
      grammarNote: 'Advise သည် Verb (ကြိယာ) ဖြစ်ပြီး အကြံပေးသည်ဟု အဓိပ္ပာယ်ရသည်။',
      patterns: [
        { formula: 'Advise + someone + to + V1', ex: 'I advise you to study.' },
        { formula: 'Advise + someone + not to + V1', ex: 'I advise you not to smoke.' },
        { formula: 'Advise + someone + about + noun', ex: 'He advised me about my future.' }
      ]
    },
    suggest: {
      examples: [
        {
          en: 'My teacher suggested that we practise speaking English for twenty minutes every day so our pronunciation and confidence will grow naturally.',
          my: 'ကျွန်ုပ်တို့၏ အသံထွက်နှင့် ယုံကြည်မှု သဘာဝကျကျ တိုးတက်လာစေရန် နေ့စဉ် မိနစ်နှစ်ဆယ်ကြာ အင်္ဂလိပ်စကားပြော လေ့ကျင့်ကြဖို့ ဆရာက အကြံပြုခဲ့သည်။'
        },
        {
          en: 'I would like to suggest reading at least one short English article each morning because it expands your vocabulary and improves comprehension.',
          my: 'ဝေါဟာရကြွယ်ဝစေပြီး နားလည်နိုင်စွမ်း တိုးတက်စေသောကြောင့် မနက်တိုင်း အင်္ဂလိပ်ဆောင်းပါးတို အနည်းဆုံးတစ်ပုဒ် ဖတ်ရှုကြရန် ကျွန်ုပ် အကြံပြုလိုပါသည်။'
        },
        {
          en: 'Can you suggest a quiet café near the university where our study group can prepare for the upcoming presentation together?',
          my: 'ကျွန်တော်တို့၏ စာလေ့လာရေးအဖွဲ့ လာမည့်တင်ပြချက်အတွက် အတူတကွ ပြင်ဆင်နိုင်မည့် တက္ကသိုလ်အနီးရှိ တိတ်ဆိတ်သော ကော်ဖီဆိုင်တစ်ဆိုင် အကြံပြုပေးနိုင်မလား?'
        },
        {
          en: 'The doctor suggested reducing sugary drinks, drinking plenty of clean water, and walking briskly for thirty minutes every evening.',
          my: 'ဆရာဝန်က အချိုရည်များ လျှော့သောက်ရန်၊ သန့်ရှင်းသောရေ များများသောက်ရန်နှင့် ညနေတိုင်း မိနစ်သုံးဆယ်ကြာ သွက်သွက်လမ်းလျှောက်ရန် အကြံပြုခဲ့သည်။'
        },
        {
          en: 'Recent studies strongly suggest that students who review their notes regularly remember new concepts much longer than those who cram.',
          my: 'မှတ်စုများကို ပုံမှန်ပြန်လည်လေ့ကျင့်သော ကျောင်းသားများသည် စာမေးပွဲနီးမှ အသည်းအသန်ကျက်သူများထက် သင်ခန်းစာအသစ်များကို ပိုမိုကြာရှည်မှတ်မိကြောင်း သုတေသနများက ညွှန်ပြနေသည်။'
        },
        {
          en: 'Our manager suggested reorganising the weekly schedule so every team member has clear priorities and enough time to finish quality work.',
          my: 'အဖွဲ့ဝင်တိုင်း ဦးစားပေးလုပ်ငန်းများ ရှင်းလင်းပြီး အရည်အသွေးကောင်းသောအလုပ် ပြီးစီးရန် အချိန်လုံလောက်စေဖို့ အပတ်စဉ်အစီအစဉ်ကို ပြန်လည်စီစဉ်ရန် မန်နေဂျာက တင်ပြခဲ့သည်။'
        }
      ],
      grammarNote: 'Suggest သည် Verb (ကြိယာ) ဖြစ်ပြီး အကြံပြုသည်၊ တင်ပြသည်၊ ညွှန်ပြသည်ဟု အဓိပ္ပာယ်ရသည်။',
      patterns: [
        { formula: 'Suggest + V-ing', ex: 'I suggest reading every day.' },
        { formula: 'Suggest + that + S + V1', ex: 'She suggested that we start early.' },
        { formula: 'Suggest + noun (+ to someone)', ex: 'He suggested a good plan to us.' }
      ]
    },
    student: {
      examples: [
        {
          en: 'A dedicated student goes to school with curiosity, listens attentively in class, and reviews every lesson carefully at home.',
          my: 'စိတ်အားထက်သန်သော ကျောင်းသား/သူတစ်ဦးသည် သိလိုစိတ်ဖြင့် ကျောင်းတက်ပြီး အတန်းထဲတွင် ဂရုတစိုက်နားထောင်ကာ အိမ်တွင် သင်ခန်းစာတိုင်းကို သေချာပြန်လည်လေ့လာသည်။'
        },
        {
          en: 'Every student should respect teachers, help classmates kindly, and take personal responsibility for their daily learning habits.',
          my: 'ကျောင်းသား/သူတိုင်းသည် ဆရာ/ဆရာမများကို လေးစားသင့်ပြီး အတန်းဖော်များကို ကြင်နာစွာကူညီကာ မိမိ၏နေ့စဉ်လေ့လာမှုအတွက် တာဝန်ယူသင့်သည်။'
        },
        {
          en: 'As a university student majoring in English, she spends her free time reading classic novels and practising clear British pronunciation.',
          my: 'အင်္ဂလိပ်စာအထူးပြု တက္ကသိုလ်ကျောင်းသူတစ်ဦးအနေဖြင့် သူမသည် အားလပ်ချိန်များတွင် ဂန္ထဝင်ဝတ္ထုများဖတ်ခြင်းနှင့် ရှင်းလင်းသော ဗြိတိသျှအသံထွက် လေ့ကျင့်ခြင်းတို့ကို ပြုလုပ်သည်။'
        },
        {
          en: 'Good students are never afraid to ask thoughtful questions when they do not understand a difficult grammar point.',
          my: 'ကျောင်းသားကောင်းများသည် ခက်ခဲသော သဒ္ဒါအချက်တစ်ခုကို နားမလည်သည့်အခါ အဓိပ္ပာယ်ရှိသော မေးခွန်းများ မေးမြန်းရန် ဘယ်တော့မှ မကြောက်ရွံ့ကြပါ။'
        },
        {
          en: 'Students who manage their time wisely can balance school assignments, family time, healthy exercise, and restful sleep.',
          my: 'မိမိအချိန်ကို ပညာရှိရှိ စီမံခန့်ခွဲတတ်သော ကျောင်းသားများသည် ကျောင်းစာ၊ မိသားစုအချိန်၊ ကျန်းမာရေးလေ့ကျင့်ခန်းနှင့် အနားယူအိပ်စက်ချိန်တို့ကို မျှတအောင် ထိန်းညှိနိုင်ကြသည်။'
        },
        {
          en: 'Even after graduating from college, a lifelong student continues learning new skills and adapting positively to a changing world.',
          my: 'ကောလိပ်မှ ဘွဲ့ရပြီးသည့်နောက်၌ပင် တစ်သက်တာလေ့လာသူတစ်ဦးသည် ကျွမ်းကျင်မှုအသစ်များကို ဆက်လက်သင်ယူပြီး ပြောင်းလဲနေသောကမ္ဘာနှင့် အပြုသဘောဆောင် လိုက်လျောညီထွေနေထိုင်သည်။'
        }
      ],
      grammarNote: 'Student သည် Noun (နာမ်) ဖြစ်ပြီး ကျောင်းသား/ကျောင်းသူဟု အဓိပ္ပာယ်ရသည်။',
      patterns: [
        { formula: 'a / the + student', ex: 'I am a university student.' },
        { formula: 'Adjective + student', ex: 'A good student respects teachers.' },
        { formula: 'student + of + subject', ex: 'She is a dedicated student of science.' }
      ]
    },
    teacher: {
      examples: [
        {
          en: 'A patient teacher explains difficult ideas step by step until every student in the classroom truly understands the lesson.',
          my: 'စိတ်ရှည်သော ဆရာ/ဆရာမတစ်ဦးသည် အတန်းထဲရှိ ကျောင်းသားတိုင်း သင်ခန်းစာကို အမှန်တကယ်နားလည်သည်အထိ ခက်ခဲသောအကြောင်းအရာများကို အဆင့်ဆင့် ရှင်းပြပေးသည်။'
        },
        {
          en: 'My English teacher encouraged me to read aloud every morning and write down useful example sentences in a notebook.',
          my: 'ကျွန်ုပ်၏ အင်္ဂလိပ်စာဆရာက မနက်တိုင်း အသံထွက်စာဖတ်ရန်နှင့် အသုံးဝင်သော ဥပမာဝါကျများကို မှတ်စုစာအုပ်တွင် ရေးမှတ်ထားရန် အားပေးခဲ့သည်။'
        },
        {
          en: 'Great teachers do not merely share textbook facts; they inspire young learners to think independently and believe in their potential.',
          my: 'ထူးချွန်သော ဆရာ/ဆရာမများသည် စာအုပ်ထဲက အချက်အလက်များကိုသာ မျှဝေပေးခြင်းမဟုတ်ဘဲ လူငယ်များ ကိုယ်ပိုင်စဉ်းစားတတ်စေရန်နှင့် မိမိစွမ်းရည်ကို ယုံကြည်စေရန် လှုံ့ဆော်ပေးကြသည်။'
        },
        {
          en: 'Before the final examination, our teacher reviewed all the key grammar patterns and answered every question with kindness.',
          my: 'နောက်ဆုံးစာမေးပွဲမတိုင်မီ ကျွန်တော်တို့၏ ဆရာသည် အဓိကသဒ္ဒါပုံစံအားလုံးကို ပြန်လည်နွှေးပေးပြီး မေးခွန်းတိုင်းကို ကြင်နာစွာ ဖြေကြားပေးခဲ့သည်။'
        },
        {
          en: 'Students who listen carefully to their teacher and apply the feedback quickly notice remarkable progress in their studies.',
          my: 'မိမိဆရာ၏ စကားကို ဂရုတစိုက်နားထောင်ပြီး အကြံပြုချက်များကို လက်တွေ့အသုံးချသော ကျောင်းသားများသည် စာလေ့လာမှုတွင် သိသာထင်ရှားသော တိုးတက်မှုကို လျင်မြန်စွာ မြင်တွေ့ရသည်။'
        },
        {
          en: 'In Myanmar culture, teachers are deeply respected as lifelong guides who shape both knowledge and noble character.',
          my: 'မြန်မာ့ယဉ်ကျေးမှုတွင် ဆရာ/ဆရာမများကို အသိပညာသာမက မွန်မြတ်သောစာရိတ္တကိုပါ ပုံဖော်ပေးသည့် တစ်သက်တာလမ်းပြများအဖြစ် လေးနက်စွာ ကြည်ညိုလေးစားကြသည်။'
        }
      ],
      grammarNote: 'Teacher သည် Noun (နာမ်) ဖြစ်ပြီး ဆရာ/ဆရာမဟု အဓိပ္ပာယ်ရသည်။',
      patterns: [
        { formula: 'a / the + teacher', ex: 'She is an experienced English teacher.' },
        { formula: 'Subject + teacher + of + subject', ex: 'He is a teacher of mathematics.' },
        { formula: 'respect / thank + one’s + teacher', ex: 'Students always respect their teachers.' }
      ]
    }
  };

  // Build Rich Sense #1 Study Block for EVERY word searched (6 Bilingual Sentences + မှတ်သားရန် Grammar + အသုံးပြုပုံ ဥပမာ)
  function buildRichSense1Block(entry, quickMy, sense1) {
    const rawW = (entry.word || '').trim();
    const low = rawW.toLowerCase();
    const Cap = rawW ? (rawW.charAt(0).toUpperCase() + rawW.slice(1)) : '';
    const primaryPos = (Array.isArray(quickMy.posLines) && quickMy.posLines[0] ? quickMy.posLines[0].pos : getPosShortCode(entry.pos, rawW)) || 'n';
    const shortMy = (quickMy.shortMy || '').trim();
    const firstShortMy = shortMy ? shortMy.split(/[၊,။]+/)[0].trim() : rawW;

    if (RICH_SENSE1_PROFILES[low]) {
      return RICH_SENSE1_PROFILES[low];
    }

    const art = getEnglishArticle(low);
    const isSingle = /^[a-zA-Z'-]+$/.test(rawW);
    const pl = isSingle ? pluralizeNoun(low) : rawW;
    const posGrammarNames = {
      n: 'Noun (နာမ်)',
      'n[pl]': 'Plural Noun (အများကိန်းနာမ်)',
      v: 'Verb (ကြိယာ)',
      'v/ing': 'Verb -ing (ကြိယာနာမ်/ဆက်လာပုံစံ)',
      adj: 'Adjective (နာမဝိသေသန)',
      adv: 'Adverb (ကြိယာဝိသေသန)',
      prep: 'Preposition (ဝိဘတ်)',
      conj: 'Conjunction (သမ္ဗန္ဓ)',
      pron: 'Pronoun (နာမ်စား)',
      interj: 'Interjection (အာမေဍိတ်)'
    };
    const posFullLabel = posGrammarNames[primaryPos] || 'Word (စကားလုံး)';
    const grammarNote = shortMy
      ? `${Cap} သည် ${posFullLabel} ဖြစ်ပြီး ${shortMy} ဟု အဓိပ္ပာယ်ရသည်။`
      : `${Cap} သည် ${posFullLabel} အဖြစ် အသုံးပြုသော အင်္ဂလိပ်စကားလုံး ဖြစ်သည်။`;

    // 1. Start with any real pre-authored bilingual examples from entry.examples / quickMy.sentences
    const collected = [];
    const seenEn = new Set();
    const pushEx = (en, my) => {
      const cleanEn = (en || '').trim();
      if (!cleanEn || seenEn.has(cleanEn.toLowerCase())) return;
      seenEn.add(cleanEn.toLowerCase());
      collected.push({ en: cleanEn, my: (my || '').trim() });
    };

    if (Array.isArray(entry.examples)) {
      entry.examples.forEach((ex) => {
        if (typeof ex === 'object' && ex && ex.en) pushEx(ex.en, ex.my || '');
        else if (typeof ex === 'string' && ex.trim()) pushEx(ex, '');
      });
    }
    if (Array.isArray(quickMy.sentences)) {
      quickMy.sentences.forEach((s) => {
        if (s && s.en) pushEx(s.en, s.my || '');
      });
    }

    // 2. Build tailored rich real-life bilingual templates up to 6 complete sentences!
    const templates = [];
    if (primaryPos === 'v') {
      templates.push(
        {
          en: `My teacher encouraged us to ${low} carefully every day because consistent practice brings lasting confidence and real progress.`,
          my: `ပုံမှန်လေ့ကျင့်မှုသည် ရေရှည်တည်တံ့သော ယုံကြည်မှုနှင့် တိုးတက်မှုကို ဆောင်ကြဉ်းပေးသောကြောင့် နေ့စဉ် ဂရုတစိုက် "${firstShortMy}" ဟူ၍ ကျွန်ုပ်၏ဆရာက အားပေးခဲ့သည်။`
        },
        {
          en: `When we face important situations in daily life, it is wise to pause, think clearly, and ${low} with patience and care.`,
          my: `နေ့စဉ်ဘဝတွင် အရေးကြီးသော အခြေအနေများနှင့် ကြုံတွေ့ရသည့်အခါ ခေတ္တရပ်၍ ရှင်းလင်းစွာ စဉ်းစားပြီး စိတ်ရှည်ဂရုစိုက်စွာ "${firstShortMy}" ခြင်းသည် ပညာရှိသောလုပ်ရပ် ဖြစ်သည်။`
        },
        {
          en: `If you want to improve your skills and achieve your future goals, you should learn how to ${low} effectively in every situation.`,
          my: `သင့်ကျွမ်းကျင်မှုများ တိုးတက်ပြီး အနာဂတ်ရည်မှန်းချက်များ အောင်မြင်လိုပါက အခြေအနေတိုင်းတွင် ထိရောက်စွာ "${firstShortMy}" တတ်အောင် လေ့လာသင့်ပါသည်။`
        },
        {
          en: `Experienced professionals always ${low} thoughtfully before making major decisions that could affect their team and community.`,
          my: 'အတွေ့အကြုံရင့်ကျက်သော ပညာရှင်များသည် မိမိအဖွဲ့နှင့် အသိုင်းအဝိုင်းအပေါ် သက်ရောက်နိုင်သည့် အရေးကြီးဆုံးဖြတ်ချက်များ မချမှတ်မီ သေချာစွာ တွေးတောပြီး "' + firstShortMy + '" လေ့ရှိကြသည်။'
        },
        {
          en: `Our parents often remind us to stay humble, listen to helpful guidance, and ${low} responsibly in everything we do.`,
          my: `ကျွန်ုပ်တို့၏ မိဘများက နှိမ့်ချစိတ်ထားရန်၊ အကျိုးရှိသော လမ်းညွှန်မှုများကို နားထောင်ရန်နှင့် လုပ်ဆောင်သမျှတိုင်းတွင် တာဝန်သိစွာ "${firstShortMy}" ရန် မကြာခဏ သတိပေးလေ့ရှိကြသည်။`
        },
        {
          en: `By choosing to ${low} regularly with a clear purpose, learners can build strong habits that support lifelong growth and success.`,
          my: `ရှင်းလင်းသော ရည်ရွယ်ချက်ဖြင့် ပုံမှန် "${firstShortMy}" ရန် ရွေးချယ်ခြင်းဖြင့် လေ့လာသူများသည် တစ်သက်တာတိုးတက်အောင်မြင်မှုကို အထောက်အကူပြုမည့် အလေ့အကျင့်ကောင်းများ တည်ဆောက်နိုင်သည်။`
        }
      );
    } else if (primaryPos === 'adj') {
      templates.push(
        {
          en: `Everyone admired how ${low} the final presentation was, because the speaker had prepared every single detail with great care.`,
          my: `ဟောပြောသူသည် အသေးစိတ်အချက်တိုင်းကို ဂရုတစိုက် ပြင်ဆင်ထားသောကြောင့် နောက်ဆုံးတင်ပြချက် မည်မျှ "${firstShortMy}" ကြောင်း လူတိုင်းက ချီးကျူးခဲ့ကြသည်။`
        },
        {
          en: `Developing ${art} ${low} attitude helps young people handle difficult challenges calmly and build stronger relationships with others.`,
          my: `"${firstShortMy}" သဘောထားတစ်ခုကို ပြုစုပျိုးထောင်ခြင်းသည် လူငယ်များ ခက်ခဲသောစိန်ခေါ်မှုများကို တည်ငြိမ်စွာရင်ဆိုင်နိုင်ပြီး အခြားသူများနှင့် ဆက်ဆံရေးပိုမိုခိုင်မာစေရန် ကူညီပေးသည်။`
        },
        {
          en: `My teacher explained that making our writing ${low} and well organised allows readers to understand our message without any confusion.`,
          my: `ကျွန်ုပ်တို့၏ စာအရေးအသားကို "${firstShortMy}" ပြီး စနစ်တကျဖြစ်အောင် ရေးသားခြင်းဖြင့် စာဖတ်သူများ ရှုပ်ထွေးမှုမရှိဘဲ နားလည်နိုင်ကြောင်း ဆရာက ရှင်းပြခဲ့သည်။`
        },
        {
          en: `In both academic study and professional work, staying ${low} under pressure is a valuable quality that earns lasting respect.`,
          my: `ပညာရေးလေ့လာမှုနှင့် လုပ်ငန်းခွင်နှစ်ခုလုံးတွင် ဖိအားများကြား၌ "${firstShortMy}" စွာ နေထိုင်နိုင်ခြင်းသည် ရေရှည်လေးစားမှုရရှိစေသည့် တန်ဖိုးရှိသော အရည်အချင်းဖြစ်သည်။`
        },
        {
          en: `We noticed a remarkably ${low} improvement in her English speaking skills after she practised listening and repeating every evening.`,
          my: `သူမသည် ညနေတိုင်း နားထောင်လေ့ကျင့်ပြီး လိုက်ဆိုခဲ့သည့်နောက်ပိုင်း သူမ၏ အင်္ဂလိပ်စကားပြောစွမ်းရည်တွင် သိသိသာသာ "${firstShortMy}" တိုးတက်မှုတစ်ခုကို ကျွန်ုပ်တို့ သတိပြုမိခဲ့ကြသည်။`
        },
        {
          en: `Choosing ${art} ${low} approach from the beginning saves valuable time, prevents unnecessary mistakes, and leads to better results.`,
          my: `အစကတည်းက "${firstShortMy}" နည်းလမ်းတစ်ခုကို ရွေးချယ်ခြင်းသည် တန်ဖိုးရှိသောအချိန်ကို သက်သာစေပြီး မလိုအပ်သောအမှားများကို ကာကွယ်ကာ ပိုမိုကောင်းမွန်သောရလဒ်များ ရရှိစေသည်။`
        }
      );
    } else if (primaryPos === 'adv') {
      templates.push(
        {
          en: `Our teacher asked us to speak ${low} and listen attentively so that every member of the class could participate comfortably.`,
          my: `အတန်းသားတိုင်း သက်သောင့်သက်သာ ပါဝင်နိုင်စေရန် "${firstShortMy}" ပြောဆိုပြီး ဂရုတစိုက် နားထောင်ကြဖို့ ကျွန်ုပ်တို့၏ ဆရာက မှာကြားခဲ့သည်။`
        },
        {
          en: `She completed the entire research report ${low}, checking every reference and explaining each conclusion with impressive clarity.`,
          my: `သူမသည် အကိုးအကားတိုင်းကို စစ်ဆေးပြီး ကောက်ချက်တစ်ခုချင်းစီကို ရှင်းလင်းပြတ်သားစွာ ရှင်းပြလျက် သုတေသနအစီရင်ခံစာတစ်ခုလုံးကို "${firstShortMy}" ပြီးမြောက်အောင် ဆောင်ရွက်ခဲ့သည်။`
        },
        {
          en: `When you plan your daily schedule ${low}, you have enough energy for study, family responsibilities, and meaningful personal rest.`,
          my: `သင့်နေ့စဉ်အချိန်ဇယားကို "${firstShortMy}" စီစဉ်သည့်အခါ စာလေ့လာရန်၊ မိသားစုတာဝန်နှင့် အဓိပ္ပာယ်ရှိသော အနားယူမှုတို့အတွက် အင်အားလုံလောက်စွာ ရရှိနိုင်သည်။`
        },
        {
          en: `The experienced mentor responded ${low} to every question, helping the new learners feel encouraged and ready to keep improving.`,
          my: `အတွေ့အကြုံရှိသော လမ်းပြဆရာက မေးခွန်းတိုင်းကို "${firstShortMy}" ပြန်လည်ဖြေကြားပေးခဲ့သဖြင့် သင်ယူသူအသစ်များ အားတက်ပြီး ဆက်လက်တိုးတက်ရန် အသင့်ဖြစ်စေခဲ့သည်။`
        },
        {
          en: `People who work ${low} and cooperate respectfully with their colleagues often achieve far greater success over the long term.`,
          my: `"${firstShortMy}" အလုပ်လုပ်ပြီး လုပ်ဖော်ကိုင်ဖက်များနှင့် လေးစားစွာ ပူးပေါင်းဆောင်ရွက်သူများသည် ရေရှည်တွင် ပိုမိုကြီးမားသော အောင်မြင်မှုများ ရရှိလေ့ရှိကြသည်။`
        },
        {
          en: `Before making any major life decision, always review the facts ${low} and consider how your choice will shape your future.`,
          my: `ဘဝအတွက် အရေးကြီးသော ဆုံးဖြတ်ချက်တစ်ခုခု မချမှတ်မီ အချက်အလက်များကို အမြဲ "${firstShortMy}" သုံးသပ်ပြီး သင့်ရွေးချယ်မှုက အနာဂတ်ကို မည်သို့ပုံဖော်မည်ကို စဉ်းစားပါ။`
        }
      );
    } else if (primaryPos === 'prep') {
      templates.push(
        {
          en: `In everyday English conversation, using "${low}" accurately helps listeners understand the exact time, place, or relationship you mean.`,
          my: `နေ့စဉ်အင်္ဂလိပ်စကားပြောတွင် "${low}" (${firstShortMy}) ကို တိကျမှန်ကန်စွာ အသုံးပြုခြင်းဖြင့် နားထောင်သူများသည် သင်ဆိုလိုသည့် အချိန်၊ နေရာ သို့မဟုတ် ဆက်နွှယ်မှုကို ရှင်းလင်းစွာ နားလည်နိုင်သည်။`
        },
        {
          en: `My teacher explained that mastering small prepositions like "${low}" makes both spoken and written English sound much more natural.`,
          my: `"${low}" (${firstShortMy}) ကဲ့သို့သော ဝိဘတ်စကားလုံးများကို ကျွမ်းကျင်ပိုင်နိုင်ခြင်းသည် အပြောရော အရေးပါ အင်္ဂလိပ်စာကို ပိုမိုသဘာဝကျစေကြောင်း ဆရာက ရှင်းပြခဲ့သည်။`
        },
        {
          en: `Pay close attention to which nouns and verbs commonly appear with "${low}" when you read English books and news articles.`,
          my: `အင်္ဂလိပ်စာအုပ်များနှင့် သတင်းဆောင်းပါးများ ဖတ်ရှုသည့်အခါ "${low}" (${firstShortMy}) နှင့် တွဲဖက်သုံးလေ့ရှိသော နာမ်နှင့် ကြိယာများကို ဂရုတစိုက် မှတ်သားပါ။`
        },
        {
          en: `Practising short, meaningful phrases containing "${low}" every day prevents common translation errors between Myanmar and English.`,
          my: `"${low}" (${firstShortMy}) ပါဝင်သော အဓိပ္ပာယ်ရှိသည့် စကားစုအတိုလေးများကို နေ့စဉ်လေ့ကျင့်ခြင်းဖြင့် မြန်မာနှင့် အင်္ဂလိပ်ကြား ဘာသာပြန်အမှားများကို ကာကွယ်နိုင်သည်။`
        },
        {
          en: `Students often write two or three example sentences using "${low}" in their notebooks so they can review them before exams.`,
          my: `ကျောင်းသားများသည် စာမေးပွဲမတိုင်မီ ပြန်လည်လေ့လာနိုင်ရန် "${low}" (${firstShortMy}) ကို အသုံးပြုထားသော ဥပမာဝါကျ နှစ်ကြောင်းသုံးကြောင်းကို မှတ်စုစာအုပ်တွင် ရေးမှတ်လေ့ရှိကြသည်။`
        },
        {
          en: `Whenever you are unsure about "${low}", read the full sentence aloud and listen carefully to how the meaning connects smoothly.`,
          my: `"${low}" (${firstShortMy}) ၏ အသုံးအနှုန်းကို မသေချာသည့်အခါတိုင်း ဝါကျတစ်ကြောင်းလုံးကို အသံထွက်ဖတ်ပြီး အဓိပ္ပာယ် ချောမွေ့စွာ ချိတ်ဆက်ပုံကို ဂရုတစိုက် နားထောင်ကြည့်ပါ။`
        }
      );
    } else if (primaryPos === 'v/ing') {
      templates.push(
        {
          en: `${Cap} regularly with patience and focus is one of the best ways to build real confidence and achieve steady improvement.`,
          my: `စိတ်ရှည်မှုနှင့် အာရုံစိုက်မှုဖြင့် ပုံမှန် "${firstShortMy}" သည် ယုံကြည်မှုအစစ်အမှန် တည်ဆောက်ရန်နှင့် တည်ငြိမ်စွာ တိုးတက်ရန် အကောင်းဆုံးနည်းလမ်းတစ်ခု ဖြစ်သည်။`
        },
        {
          en: `Our teacher reminded the class that ${low} carefully every day produces far better results than rushing at the last minute.`,
          my: `နောက်ဆုံးအချိန်မှ အလျင်စလိုလုပ်ခြင်းထက် နေ့စဉ် ဂရုတစိုက် "${firstShortMy}" က ပိုမိုကောင်းမွန်သော ရလဒ်များ ရရှိစေကြောင်း ဆရာက အတန်းသားများကို သတိပေးခဲ့သည်။`
        },
        {
          en: `Many successful learners enjoy ${low} together with supportive friends because shared practice keeps motivation high.`,
          my: `အတူတကွ လေ့ကျင့်ခြင်းသည် စိတ်ဓာတ်တက်ကြွမှုကို ထိန်းထားနိုင်သောကြောင့် အောင်မြင်သော လေ့လာသူများစွာသည် သူငယ်ချင်းများနှင့်အတူ "${firstShortMy}" ကို နှစ်သက်ကြသည်။`
        },
        {
          en: `She noticed a clear difference in her daily productivity after she started ${low} with a clear plan each morning.`,
          my: `မနက်တိုင်း ရှင်းလင်းသောအစီအစဉ်ဖြင့် "${firstShortMy}" စတင်လုပ်ဆောင်ပြီးနောက် သူမ၏နေ့စဉ်လုပ်ငန်းစွမ်းဆောင်ရည်တွင် သိသာသောပြောင်းလဲမှုကို သတိပြုမိခဲ့သည်။`
        },
        {
          en: `Although ${low} may seem challenging at first, steady effort soon turns it into a natural and rewarding habit.`,
          my: `အစပိုင်းတွင် "${firstShortMy}" သည် ခက်ခဲသကဲ့သို့ ထင်ရသော်လည်း မဆုတ်မနစ်ကြိုးစားမှုကြောင့် မကြာမီ သဘာဝကျပြီး အကျိုးရှိသော အလေ့အကျင့်တစ်ခု ဖြစ်လာသည်။`
        },
        {
          en: `We should never stop ${low} and learning from experience if we want to grow wiser and more capable every year.`,
          my: `နှစ်စဉ် ပိုမိုဉာဏ်ပညာရှိပြီး စွမ်းရည်ပြည့်ဝလာလိုပါက "${firstShortMy}" နှင့် အတွေ့အကြုံမှ သင်ယူခြင်းကို ဘယ်တော့မှ မရပ်တန့်သင့်ပါ။`
        }
      );
    } else {
      // Noun (default)
      const nounPhrase = isSingle ? `${art} ${low}` : `"${rawW}"`;
      templates.push(
        {
          en: `Understanding the true meaning of ${nounPhrase} helps students read English articles and express their own ideas much more accurately.`,
          my: `"${firstShortMy}" (${rawW}) ၏ အဓိပ္ပာယ်အစစ်အမှန်ကို နားလည်ခြင်းသည် ကျောင်းသားများ အင်္ဂလိပ်ဆောင်းပါးများဖတ်ရှုရာနှင့် ကိုယ်ပိုင်အတွေးအခေါ်များ တိကျစွာဖော်ပြရာတွင် များစွာအထောက်အကူပြုသည်။`
        },
        {
          en: `During today’s lesson, our teacher explained ${nounPhrase} with clear real-life examples so everyone could remember it easily.`,
          my: `ယနေ့သင်ခန်းစာတွင် လူတိုင်းအလွယ်တကူ မှတ်မိနိုင်စေရန် ကျွန်ုပ်တို့၏ဆရာက "${firstShortMy}" (${rawW}) အကြောင်းကို ရှင်းလင်းသော လက်တွေ့ဥပမာများဖြင့် ရှင်းပြပေးခဲ့သည်။`
        },
        {
          en: `In both everyday conversation and formal writing, ${nounPhrase} plays a useful role when describing situations clearly and respectfully.`,
          my: `နေ့စဉ်စကားပြောနှင့် တရားဝင်စာအရေးအသား နှစ်ခုလုံးတွင် အခြေအနေများကို ရှင်းလင်းယဉ်ကျေးစွာ ဖော်ပြရာ၌ "${firstShortMy}" (${rawW}) သည် အသုံးဝင်သော အခန်းကဏ္ဍမှ ပါဝင်သည်။`
        },
        {
          en: `Many learners write down ${nounPhrase} along with a personal example sentence in their study notebook to build long-term memory.`,
          my: `လေ့လာသူများစွာသည် ရေရှည်မှတ်ဉာဏ်ခိုင်မြဲစေရန် "${firstShortMy}" (${rawW}) ကို ကိုယ်ပိုင်ဥပမာဝါကျတစ်ကြောင်းနှင့်အတူ မှတ်စုစာအုပ်တွင် ရေးမှတ်ထားလေ့ရှိကြသည်။`
        },
        {
          en: `Whenever you encounter ${nounPhrase} in a book or conversation, pay attention to the surrounding words to see how it works naturally.`,
          my: `စာအုပ် သို့မဟုတ် စကားဝိုင်းတစ်ခုတွင် "${firstShortMy}" (${rawW}) နှင့် ကြုံတွေ့ရသည့်အခါတိုင်း ၎င်းသဘာဝကျကျ အလုပ်လုပ်ပုံကို သိရှိရန် ဘေးပတ်လည်ရှိ စကားလုံးများကို ဂရုပြုကြည့်ပါ။`
        },
        {
          en: `Knowing how to pronounce and use ${nounPhrase} correctly gives you greater confidence when speaking English with international friends.`,
          my: `"${firstShortMy}" (${rawW}) ကို အသံထွက်မှန်မှန်နှင့် စနစ်တကျ အသုံးပြုတတ်ခြင်းသည် နိုင်ငံတကာမိတ်ဆွေများနှင့် အင်္ဂလိပ်စကားပြောဆိုရာတွင် ပိုမိုယုံကြည်မှုရှိစေသည်။`
        }
      );
    }

    // Fill up to 6 rich bilingual examples
    for (let i = 0; i < templates.length && collected.length < 6; i++) {
      pushEx(templates[i].en, templates[i].my);
    }

    // 3. Build 3 crisp POS-tailored "အသုံးပြုပုံ ဥပမာ" Grammar Patterns
    let patterns = [];
    if (primaryPos === 'v') {
      patterns = [
        { formula: `Subject + ${low} + Object`, ex: `We ${low} this carefully every day.` },
        { formula: `Subject + should / can + ${low}`, ex: `You should ${low} with patience.` },
        { formula: `Subject + do not + ${low}`, ex: `Do not ${low} without thinking first.` }
      ];
    } else if (primaryPos === 'adj') {
      patterns = [
        { formula: `${art} + ${low} + Noun`, ex: `This is ${art} ${low} example.` },
        { formula: `Subject + is / seems + ${low}`, ex: `The explanation is very ${low}.` },
        { formula: `become / stay + ${low}`, ex: `Always try to stay ${low}.` }
      ];
    } else if (primaryPos === 'adv') {
      patterns = [
        { formula: `Subject + Verb + ${low}`, ex: `She explained the lesson ${low}.` },
        { formula: `${low} + Adjective / V3`, ex: `The notes are ${low} organised.` },
        { formula: `should + Verb + ${low}`, ex: `We should work ${low} together.` }
      ];
    } else if (primaryPos === 'prep') {
      patterns = [
        { formula: `${low} + Place / Noun`, ex: `We met ${low} the main gate.` },
        { formula: `${low} + Time / Event`, ex: `The lesson starts ${low} nine o’clock.` },
        { formula: `Verb / Adj + ${low} + Noun`, ex: `Focus on how "${low}" links words.` }
      ];
    } else if (primaryPos === 'v/ing') {
      patterns = [
        { formula: `${Cap} + is + Adjective`, ex: `${Cap} every day is very helpful.` },
        { formula: `enjoy / practise + ${low}`, ex: `Students practise ${low} in class.` },
        { formula: `be (am/is/are) + ${low}`, ex: `They are ${low} together now.` }
      ];
    } else {
      patterns = [
        { formula: `${art} / the + ${low}`, ex: isSingle ? `This is ${art} ${low}.` : `We studied "${rawW}" today.` },
        { formula: `Adjective + ${low}`, ex: isSingle ? `A good ${low} is very valuable.` : `Clear "${rawW}" helps every learner.` },
        { formula: `for / about + ${pl}`, ex: isSingle ? `We read a helpful guide about ${pl}.` : `This guide explains "${rawW}" clearly.` }
      ];
    }

    return {
      examples: collected.slice(0, 6),
      grammarNote,
      patterns
    };
  }

  function getQuickMyanmarInfo(entry) {
    const low = (entry.word || '').trim().toLowerCase();
    const multiPos = MULTI_POS_MAP[low] || (Array.isArray(entry.posLines) && entry.posLines.length > 0 ? entry.posLines : null);

    if (CURATED_MYANMAR_PROFILES[low]) {
      const cp = CURATED_MYANMAR_PROFILES[low];
      const posLines = multiPos || [{ pos: getPosShortCode(cp.posShort, entry.word), my: cp.shortMy }];
      return { ...cp, posShort: posLines.map((x) => x.pos).join(', '), posLines };
    }
    if (PREPOSITION_QUICK_MAP[low]) {
      const p = PREPOSITION_QUICK_MAP[low];
      const posLines = multiPos || [{ pos: 'prep', my: p.my }];
      const prepSenses = [
        {
          en: p.en,
          my: `${p.my} — နေရာ၊ အချိန်၊ ဦးတည်ရာ သို့မဟုတ် ဆက်နွှယ်မှုကို ညွှန်ပြသော ဝိဘတ်စကားလုံးဖြစ်သည်။`,
          example: (Array.isArray(entry.examples) && entry.examples[0]) ? (typeof entry.examples[0] === 'string' ? entry.examples[0] : entry.examples[0].en) : `We use the preposition "${low}" carefully in English sentences.`,
          exampleMy: (Array.isArray(entry.examples) && entry.examples[0] && typeof entry.examples[0] === 'object') ? (entry.examples[0].my || '') : ''
        }
      ];
      if (Array.isArray(entry.rawSenses) && entry.rawSenses.length > 1) {
        entry.rawSenses.slice(1, 3).forEach((rs, idx) => {
          const exItem = Array.isArray(entry.examples) ? entry.examples[idx + 1] : null;
          prepSenses.push({
            en: rs.en,
            my: rs.my,
            example: exItem ? (typeof exItem === 'string' ? exItem : exItem.en) : '',
            exampleMy: exItem && typeof exItem === 'object' ? (exItem.my || '') : ''
          });
        });
      }
      return {
        posShort: posLines.map((x) => x.pos).join(', '),
        posLines,
        ipa: p.ipa || entry.phonetic || '',
        shortMy: p.my,
        senses: prepSenses.slice(0, 3),
        expandedMy: `${p.my} (${entry.myanmar || p.en})`,
        synonyms: Array.isArray(entry.synonyms) ? entry.synonyms : [],
        sentences: getBasicExamplesForEntry({ ...entry, pos: 'prep' }).slice(0, 5).map((s) => (typeof s === 'string' ? { en: s, my: '' } : s))
      };
    }
    const posShort = getPosShortCode(entry.pos, entry.word);
    const rawShort = (entry.myShort || '').trim();
    let shortMy = rawShort;
    const fullMy = (entry.myanmar || '').trim();
    if (!shortMy && fullMy) {
      const firstLine = fullMy.split(/\n+/)[0].trim();
      const firstClause = firstLine.split(/[။—\-]/)[0].trim();
      shortMy = firstClause.length > 68 ? firstClause.slice(0, 66) + '…' : firstClause;
    }
    shortMy = normalizeMyanmarByPos(shortMy, posShort, entry.word);
    const posLines = multiPos || (shortMy ? [{ pos: posShort, my: shortMy }] : []);
    const posDisplay = posLines.length > 0 ? posLines.map((x) => x.pos).join(', ') : posShort;

    // Avoid repeating the exact same quick-meaning headline twice on the detail page
    let expandedMy = fullMy;
    if (rawShort && fullMy.startsWith(rawShort + '\n')) {
      expandedMy = fullMy.slice(rawShort.length + 1).trim();
    }

    // Preserve bilingual example pairs {en, my} from vocab-3000.js AND strings from vocab-5000.js / dictionary-data.js
    const rawExArr = Array.isArray(entry.examples) ? entry.examples : [];
    const bilingualExObjs = rawExArr
      .map((item) => (typeof item === 'string' ? { en: item, my: '' } : { en: (item && item.en) || '', my: (item && item.my) || '' }))
      .filter((x) => x.en);
    const baseSentences = bilingualExObjs.length >= 2
      ? bilingualExObjs.slice(0, 5)
      : getBasicExamplesForEntry(entry).slice(0, 5).map((s, idx) => ({
          en: typeof s === 'string' ? s : s.en,
          my: (bilingualExObjs[idx] && bilingualExObjs[idx].my) || (typeof s === 'object' ? (s.my || '') : '')
        }));

    // Build up to 3 clearly numbered bilingual senses (#1, #2, #3)
    let universalSenses = [];
    if (Array.isArray(entry.rawSenses) && entry.rawSenses.length > 0) {
      universalSenses = entry.rawSenses.slice(0, 3).map((rs, i) => {
        const exObj = baseSentences[i] || (i === 0 ? baseSentences[0] : null);
        return {
          en: rs.en || '',
          my: rs.my || '',
          example: exObj ? exObj.en : '',
          exampleMy: exObj ? exObj.my : '',
          phrases: i === 0 ? (entry.collocations || '') : ''
        };
      });
    } else {
      const rawEn = (entry.definition || '').trim();
      const rawMyBody = (expandedMy || fullMy || shortMy || '').trim();
      let enSenses = [];
      if (rawEn) {
        const splitEn = rawEn
          .replace(/([။.])\s+(?=[2-9]\s+[A-Z(])/g, '$1\n')
          .split(/\n+|\s+(?=[1-9]\s+\()/)
          .map((s) => s.replace(/^\d+[\.\)]\s*/, '').replace(/^\d+\s+(?=\()/, '').trim())
          .filter((s) => s.length > 1);
        enSenses = splitEn.length > 0 ? splitEn.slice(0, 3) : [rawEn];
      }
      const myLines = rawMyBody
        ? rawMyBody
            .split(/\n+/)
            .map((s) => s.replace(/^[၀-၉0-9]+[။.\)]\s*/, '').trim())
            .filter(Boolean)
        : [];

      const senseCount = Math.max(enSenses.length, myLines.length > 1 && enSenses.length === 0 ? myLines.length : 0);
      for (let i = 0; i < Math.min(senseCount, 3); i++) {
        const enText = enSenses[i] || '';
        const myText = myLines[i] || (i === 0 ? rawMyBody : '');
        const exObj = baseSentences[i] || (i === 0 ? baseSentences[0] : null);
        universalSenses.push({
          en: enText,
          my: myText,
          example: exObj ? exObj.en : '',
          exampleMy: exObj ? exObj.my : '',
          phrases: i === 0 ? (entry.collocations || '') : ''
        });
      }
    }

    // If word has 2 or 3 POS lines in MULTI_POS_MAP and fewer senses than POS lines, expand cleanly up to #3!
    if (posLines.length > universalSenses.length && universalSenses.length < 3) {
      for (let pIdx = universalSenses.length; pIdx < Math.min(posLines.length, 3); pIdx++) {
        const pl = posLines[pIdx];
        const exObj = baseSentences[pIdx] || null;
        universalSenses.push({
          en: `Used as (${pl.pos}) in everyday English sentences to express this meaning.`,
          my: `(${pl.pos}) အဖြစ် အသုံးပြုပါက "${pl.my}" ဟု အဓိပ္ပာယ်ရပါသည်။`,
          example: exObj ? exObj.en : '',
          exampleMy: exObj ? exObj.my : ''
        });
      }
    }

    // Cap cleanly at 3 numbered senses (#1, #2, #3)
    universalSenses = universalSenses.slice(0, 3);

    return {
      posShort: posDisplay,
      posLines,
      ipa: entry.phonetic || '',
      shortMy: posLines[0] ? posLines[0].my : (shortMy || ''),
      expandedMy: expandedMy || fullMy || '',
      senses: universalSenses,
      synonyms: Array.isArray(entry.synonyms) ? entry.synonyms : [],
      sentences: baseSentences
    };
  }

  // Curated Simple / Basic Example Sentences (Advanced examples removed per user request)
  const CURATED_EXAMPLES = {
    student: [
      'I am a student.',
      'A student goes to school every day.',
      'A student studies different subjects.',
      'A good student respects teachers.',
      'Students should study hard to achieve their goals.'
    ],
    teacher: [
      'She is a kind teacher.',
      'Our teacher explains every lesson clearly.',
      'A good teacher helps students understand difficult topics.',
      'The teacher wrote new words on the board.',
      'Students listen carefully to their teacher.'
    ],
    hello: [
      'Hello! How are you today?',
      'She smiled and said hello to everyone.',
      'Hello, my name is Aung.',
      'He waved hello from across the street.',
      'Say hello to your family for me.'
    ],
    book: [
      'I am reading an interesting book.',
      'This book is very useful for beginners.',
      'She borrowed three books from the library.',
      'Please open your book to page ten.',
      'He loves reading English story books.'
    ],
    school: [
      'I walk to school every morning.',
      'My school starts at nine o’clock.',
      'Children learn many subjects at school.',
      'She made many good friends at school.',
      'School is closed on weekends.'
    ],
    learn: [
      'I want to learn English.',
      'We learn new words every day.',
      'Children learn quickly through practice.',
      'It is fun to learn with friends.',
      'She is learning how to speak clearly.'
    ],
    study: [
      'I study English for one hour every day.',
      'They study together in the library.',
      'She studies hard for her final exams.',
      'We need a quiet place to study.',
      'He plans to study abroad next year.'
    ],
    friend: [
      'He is my best friend.',
      'A true friend always helps you.',
      'I met my old friend at the café.',
      'She has many kind friends.',
      'Good friends listen to each other.'
    ],
    language: [
      'English is an international language.',
      'Learning a new language takes time and patience.',
      'She can speak three languages fluently.',
      'Body language is also important in communication.',
      'Practice helps improve your language skills.'
    ],
    grammar: [
      'English grammar is easier with examples.',
      'Good grammar makes your writing clear.',
      'We practise grammar rules in class.',
      'Check your grammar before submitting your essay.',
      'She has a strong understanding of basic grammar.'
    ],
    fluency: [
      'Daily speaking practice builds fluency.',
      'Her English fluency has improved a lot.',
      'Reading aloud helps develop reading fluency.',
      'Confidence is closely linked to fluency.',
      'He speaks with natural fluency and clarity.'
    ],
    pronunciation: [
      'Clear pronunciation helps people understand you.',
      'Listen carefully to the British pronunciation.',
      'Practising every day improves your pronunciation.',
      'Some English words have tricky pronunciation.',
      'He has very clear and accurate pronunciation.'
    ],
    vocabulary: [
      'Reading books increases your vocabulary.',
      'Write down new vocabulary in a notebook.',
      'She has a rich English vocabulary.',
      'Review your saved vocabulary every evening.',
      'Using new words in sentences helps remember vocabulary.'
    ]
  };

  function getBasicExamplesForEntry(entry) {
    const word = (entry.word || '').trim();
    const low = word.toLowerCase();
    if (!word) return [];

    if (CURATED_EXAMPLES[low]) {
      return [...CURATED_EXAMPLES[low]];
    }

    const extracted = Array.isArray(entry.examples) ? entry.examples.filter(Boolean) : [];
    // If entry already carries curated real example sentences (e.g. from vocab-5000.js), show them directly without generic filler!
    if (extracted.length >= 2) {
      return extracted.slice(0, 5);
    }
    const pos = (entry.pos || '').toLowerCase();
    const cap = word.charAt(0).toUpperCase() + word.slice(1);
    const article = getEnglishArticle(word);
    const isSingle = /^[a-zA-Z'-]+$/.test(word);

    const basic = [];
    if (pos.startsWith('prep')) {
      basic.push(
        `The preposition "${low}" connects words smoothly in a sentence.`,
        `Pay close attention to how "${low}" is used in everyday English.`,
        `Practise writing two short sentences with "${low}" today.`
      );
    } else if (pos.startsWith('v')) {
      basic.push(
        `We often ${low} in daily life.`,
        `She tries to ${low} every day.`,
        `It is helpful to learn how to ${low} properly.`,
        `They decided to ${low} together.`
      );
    } else if (pos.startsWith('adj')) {
      basic.push(
        `This is a very ${low} example.`,
        `The lesson was ${low} and easy to follow.`,
        `Everyone noticed how ${low} the result was.`,
        `It is important to stay ${low} in daily life.`
      );
    } else if (pos.startsWith('adv')) {
      basic.push(
        `She spoke ${low} during the presentation.`,
        `Please read the instructions ${low}.`,
        `He completed the task ${low}.`,
        `They worked ${low} to finish on time.`
      );
    } else if (isSingle) {
      basic.push(
        `This is ${article} ${low}.`,
        `We learned about "${low}" in class today.`,
        `Understanding "${low}" is very useful for learners.`,
        `Can you give an example using "${low}"?`
      );
    } else {
      basic.push(
        `We studied "${word}" in our English lesson today.`,
        `"${cap}" is an important term to understand clearly.`,
        `Teachers often explain "${word}" using simple examples.`
      );
    }

    extracted.slice(0, 2).reverse().forEach((ex) => {
      if (ex.length <= 100 && !basic.includes(ex)) basic.unshift(ex);
    });

    return basic.slice(0, 5);
  }

  function pluralizeNoun(w) {
    const low = w.toLowerCase();
    if (/(s|x|z|ch|sh)$/.test(low)) return w + 'es';
    if (/[^aeiou]y$/.test(low)) return w.slice(0, -1) + 'ies';
    return w + 's';
  }

  function buildExpandedWordFunctions(entry, primaryPosKey) {
    const rawWord = (entry.word || '').trim();
    const w = rawWord.toLowerCase();
    const W = rawWord.charAt(0).toUpperCase() + rawWord.slice(1);
    const art = getEnglishArticle(w);
    const pl = pluralizeNoun(w);
    const isSingle = /^[a-zA-Z'-]+$/.test(w);

    const curatedExtra = {
      student: {
        forms: ['student (singular)', 'students (plural)', "student's (possessive)", 'study (verb/noun)', 'studious (adj)'],
        collocations: ['good student', 'university student', 'high school student', 'exchange student', 'fellow student', 'student life', 'student ID'],
        synonyms: ['learner', 'pupil', 'scholar', 'undergraduate', 'trainee']
      },
      teacher: {
        forms: ['teacher (singular)', 'teachers (plural)', "teacher's (possessive)", 'teach (verb)', 'teaching (noun)'],
        collocations: ['English teacher', 'school teacher', 'head teacher', 'kind teacher', 'experienced teacher', 'teacher training'],
        synonyms: ['instructor', 'educator', 'tutor', 'mentor', 'lecturer']
      },
      book: {
        forms: ['book (singular)', 'books (plural)', 'book (verb)', 'booked (past)', 'booking (noun)'],
        collocations: ['textbook', 'story book', 'reference book', 'read a book', 'borrow a book', 'open a book'],
        synonyms: ['volume', 'publication', 'manual', 'text', 'handbook']
      },
      school: {
        forms: ['school (singular)', 'schools (plural)', 'schooling (noun)'],
        collocations: ['primary school', 'high school', 'go to school', 'at school', 'school uniform', 'school subject'],
        synonyms: ['academy', 'institution', 'college', 'educational centre']
      }
    };

    const extra = curatedExtra[w] || {};
    const synonyms = Array.from(new Set([...(entry.synonyms || []), ...(extra.synonyms || [])])).slice(0, 6);
    const antonyms = Array.from(new Set(entry.antonyms || [])).slice(0, 4);
    const collocations = extra.collocations || [];

    if (primaryPosKey === 'verb') {
      const forms = extra.forms || (isSingle ? [`${w} (base)`, `${w}s / ${w}es (3rd person)`, `${w}ed (past)`, `${w}ing (continuous)`] : [`${rawWord} (verb phrase)`]);
      return {
        overviewEn: `"${W}" functions as a Verb — it expresses an action, process, or state and forms the core predicate of a clause. Every complete English sentence needs a verb to show what happens and when it happens.`,
        overviewMy: `"${W}" သည် ကြိယာ (Verb) အဖြစ် လုပ်ဆောင်ပြီး ဝါကျတစ်ကြောင်း၏ အဓိကလုပ်ဆောင်ချက်၊ ဖြစ်စဉ် သို့မဟုတ် အခြေအနေကို ဖော်ပြပေးသည်။ ကာလ (Present / Past / Future) အလိုက် ပုံစံပြောင်းလဲအသုံးပြုနိုင်သည်။`,
        forms,
        collocations,
        synonyms,
        antonyms,
        roles: [
          {
            role: '1. Main Action Verb',
            roleMy: 'အဓိကလုပ်ဆောင်ချက် ကြိယာ',
            pattern: 'Subject + Verb (+ Object)',
            descEn: `Shows the primary action performed by the subject in the present or habitual time.`,
            descMy: `ကတ္တားက ပြုလုပ်သော အဓိကလုပ်ဆောင်ချက်ကို ဝါကျ၏ အလယ်တွင် ဖော်ပြသည်။`,
            ex: `Students ${w} carefully every day.`
          },
          {
            role: '2. With Auxiliary & Modal Verbs',
            roleMy: 'အကူကြိယာနှင့် တွဲဖက်အသုံးပြုပုံ',
            pattern: 'can / should / will + Verb',
            descEn: `Follows modal verbs (can, should, must, will) in its base form to express ability, advice, or future plans.`,
            descMy: `can, should, must, will စသည့် Modal verb များနောက်တွင် မူလပုံစံအတိုင်း လိုက်၍ စွမ်းရည်၊ အကြံပြုချက်နှင့် အနာဂတ်အစီအစဉ်ကို ပြသည်။`,
            ex: `Every learner should ${w} with patience and focus.`
          },
          {
            role: '3. Infinitive Purpose Form',
            roleMy: 'ရည်ရွယ်ချက်ပြ Infinitive ပုံစံ',
            pattern: 'want / try / need + to + Verb',
            descEn: `Used after "to" to state a goal, intention, or purpose in a sentence.`,
            descMy: `"to" ၏ နောက်တွင် ထား၍ ရည်ရွယ်ချက် သို့မဟုတ် လိုအပ်ချက်ကို ဖော်ပြသည်။`,
            ex: `She works hard to ${w} more effectively.`
          },
          {
            role: '4. Question & Negative Structure',
            roleMy: 'မေးခွန်းနှင့် အငြင်းဝါကျ ဖွဲ့စည်းပုံ',
            pattern: 'Do / Does / Did + Subject + Verb?',
            descEn: `Combines with do / does / did to ask questions or form negative statements cleanly.`,
            descMy: `မေးခွန်းမေးရာနှင့် အငြင်းဝါကျရေးရာတွင် do / does / did တို့နှင့် တွဲဖက်၍ မူလပုံစံဖြင့် အသုံးပြုသည်။`,
            ex: `How often do you ${w} in class?`
          }
        ]
      };
    }

    if (primaryPosKey === 'adjective') {
      const forms = extra.forms || (isSingle ? [`${w} (positive)`, `more ${w} / ${w}er (comparative)`, `most ${w} / ${w}est (superlative)`] : [`${rawWord} (adjective)`]);
      return {
        overviewEn: `"${W}" functions as an Adjective — it describes, qualifies, or gives specific detail about a noun or pronoun so the listener gets a clearer picture.`,
        overviewMy: `"${W}" သည် နာမဝိသေသန (Adjective) အဖြစ် လုပ်ဆောင်ပြီး နာမ် သို့မဟုတ် နာမ်စား၏ အရည်အသွေး၊ လက္ခဏာနှင့် အခြေအနေကို ပိုမိုတိကျရှင်းလင်းအောင် အထူးပြုဖော်ပြပေးသည်။`,
        forms,
        collocations,
        synonyms,
        antonyms,
        roles: [
          {
            role: '1. Before a Noun (Attributive)',
            roleMy: 'နာမ်ရှေ့မှ အထူးပြုပုံ',
            pattern: 'a / the + Adjective + Noun',
            descEn: `Placed directly before a noun to define its quality, type, or characteristic.`,
            descMy: `နာမ်၏ ရှေ့တည့်တည့်တွင် ထား၍ ထိုနာမ်၏ အရည်အသွေးကို အထူးပြုဖော်ပြသည်။`,
            ex: `This is ${art} ${w} example for learners.`
          },
          {
            role: '2. After Linking Verbs (Predicative)',
            roleMy: 'Linking Verb နောက်မှ အထူးပြုပုံ',
            pattern: 'Subject + is / seems / becomes + Adjective',
            descEn: `Follows verbs like be, seem, look, feel, or become to describe the subject directly.`,
            descMy: `be, seem, look, feel, become စသည့် ကြိယာများနောက်တွင် ကတ္တား၏ အခြေအနေကို ရှင်းပြသည်။`,
            ex: `The explanation is very ${w} and easy to remember.`
          },
          {
            role: '3. With Degree Adverbs',
            roleMy: 'အတိုင်းအတာပြ ကြိယာဝိသေသနနှင့် တွဲသုံးပုံ',
            pattern: 'very / quite / extremely + Adjective',
            descEn: `Strengthened or softened by adverbs such as very, quite, really, or extremely.`,
            descMy: `very, quite, really စသည့် စကားလုံးများနှင့် တွဲ၍ အတိုင်းအတာ အနည်းအများကို ဖော်ပြသည်။`,
            ex: `Her progress has been really ${w} this term.`
          },
          {
            role: '4. Comparison Function',
            roleMy: 'နှိုင်းယှဉ်ဖော်ပြပုံ',
            pattern: 'more / most + Adjective',
            descEn: `Used to compare two or more people, things, or ideas in English sentences.`,
            descMy: `အရာဝတ္ထု သို့မဟုတ် အရည်အသွေး နှစ်ခုနှင့်အထက်ကို နှိုင်းယှဉ်ရာတွင် အသုံးပြုသည်။`,
            ex: `This method is more ${w} than the previous one.`
          }
        ]
      };
    }

    if (primaryPosKey === 'adverb') {
      return {
        overviewEn: `"${W}" functions as an Adverb — it modifies a verb, an adjective, or another adverb by explaining how, when, where, or to what degree something happens.`,
        overviewMy: `"${W}" သည် ကြိယာဝိသေသန (Adverb) အဖြစ် လုပ်ဆောင်ပြီး ကြိယာ၊ နာမဝိသေသန သို့မဟုတ် အခြားကြိယာဝိသေသနကို မည်သို့၊ မည်သည့်အချိန်၊ မည်မျှအတိုင်းအတာဖြင့် ဖြစ်ပွားကြောင်း အကျယ်ရှင်းပြပေးသည်။`,
        forms: [`${rawWord} (adverb)`],
        collocations,
        synonyms,
        antonyms,
        roles: [
          {
            role: '1. Modifying a Verb',
            roleMy: 'ကြိယာကို အထူးပြုပုံ',
            pattern: 'Subject + Verb + Adverb',
            descEn: `Describes the manner, timing, or frequency of the action in the sentence.`,
            descMy: `ဝါကျထဲရှိ ကြိယာလုပ်ဆောင်ချက်ကို မည်သို့ပြုလုပ်ကြောင်း အထူးပြုဖော်ပြသည်။`,
            ex: `She spoke ${w} during the class discussion.`
          },
          {
            role: '2. Modifying an Adjective or Adverb',
            roleMy: 'နာမဝိသေသနကို အထူးပြုပုံ',
            pattern: 'Adverb + Adjective / Adverb',
            descEn: `Adds emphasis or precision right before an adjective or another adverb.`,
            descMy: `နာမဝိသေသန သို့မဟုတ် အခြားကြိယာဝိသေသနရှေ့တွင်ထား၍ အဓိပ္ပာယ်ကို ပိုမိုတိကျစေသည်။`,
            ex: `He answered the question ${w} and accurately.`
          }
        ]
      };
    }

    if (primaryPosKey === 'preposition' || primaryPosKey === 'conjunction' || primaryPosKey === 'pronoun' || primaryPosKey === 'interjection') {
      const posObj = EIGHT_PARTS_OF_SPEECH.find((p) => p.key === primaryPosKey) || EIGHT_PARTS_OF_SPEECH[0];
      return {
        overviewEn: `"${W}" functions as a ${posObj.name}. ${posObj.defEn}`,
        overviewMy: `"${W}" သည် ${posObj.my} (${posObj.name}) အဖြစ် လုပ်ဆောင်သည်။ ${posObj.defMy}`,
        forms: [`${rawWord} (${posObj.name.toLowerCase()})`],
        collocations,
        synonyms,
        antonyms,
        roles: posObj.functions.map((fn, idx) => ({
          role: `${idx + 1}. ${fn.role}`,
          roleMy: fn.roleMy,
          pattern: posObj.name,
          descEn: fn.desc.replace(/\s*\([^)]*[\u1000-\u109F][^)]*\)/g, '').trim(),
          descMy: (fn.desc.match(/\(([^)]*[\u1000-\u109F][^)]*)\)/) || ['', posObj.defMy])[1],
          ex: fn.ex
        }))
      };
    }

    // Default / Noun (expanded, word-personalized definitions — e.g. for "student", "teacher", "book", etc.)
    const forms = extra.forms || (isSingle ? [`${w} (singular)`, `${pl} (plural)`, `${w}'s (possessive)`] : [`${rawWord} (noun phrase)`]);
    return {
      overviewEn: `"${W}" functions primarily as a Noun — it names a person, thing, role, or concept. In English grammar, a noun can serve in multiple key sentence positions (Subject, Object, Complement, Prepositional Object, and Noun Modifier).`,
      overviewMy: `"${W}" သည် အဓိကအားဖြင့် နာမ် (Noun) အဖြစ် လုပ်ဆောင်ပြီး လူ၊ အရာဝတ္ထု၊ အခန်းကဏ္ဍ သို့မဟုတ် သဘောတရားတစ်ခုကို အမည်တပ်ခေါ်ဝေါ်သည်။ အင်္ဂလိပ်ဝါကျတည်ဆောက်ပုံတွင် နာမ်တစ်လုံးသည် အောက်ပါ အဓိကတာဝန် ၆ မျိုးဖြင့် အကျယ်တဝင့် အသုံးပြုနိုင်သည်။`,
      forms,
      collocations,
      synonyms,
      antonyms,
      roles: [
        {
          role: '1. As Subject (Doer / Topic)',
          roleMy: 'ကတ္တားအဖြစ် လုပ်ဆောင်ပုံ',
          pattern: 'Article + Noun + Verb',
          descEn: `"${W}" stands at the start of a sentence as the main person or topic performing the verb's action.`,
          descMy: `"${W}" သည် ဝါကျအစတွင် နေရာယူပြီး ကြိယာလုပ်ဆောင်ချက်ကို ပြုလုပ်သူ (ကတ္တား) အဖြစ် တာဝန်ထမ်းဆောင်သည်။`,
          ex: isSingle ? `${art === 'an' ? 'An' : 'A'} ${w} learns something new every day.` : `"${W}" plays an important role in language learning.`
        },
        {
          role: '2. As Object of a Verb',
          roleMy: 'ကံပုဒ်အဖြစ် လုပ်ဆောင်ပုံ',
          pattern: 'Subject + Verb + Noun',
          descEn: `"${W}" follows an action verb and receives the action directly.`,
          descMy: `ကြိယာ၏ နောက်တွင် လိုက်ပါပြီး ထိုကြိယာ၏ ပြုလုပ်မှုကို ခံရသော ကံပုဒ် (Object) အဖြစ် လုပ်ဆောင်သည်။`,
          ex: isSingle ? `Everyone respects a hardworking ${w}.` : `Teachers often explain "${w}" with clear examples.`
        },
        {
          role: '3. As Subject Complement',
          roleMy: 'ဖြည့်စွက်ပုဒ်အဖြစ် လုပ်ဆောင်ပုံ',
          pattern: 'Subject + am/is/are/become + Noun',
          descEn: `Follows linking verbs (am, is, are, was, become) to identify, classify, or define who/what the subject is.`,
          descMy: `am, is, are, become စသည့် Linking verb များနောက်တွင် လိုက်၍ ကတ္တားသည် မည်သူ/မည်သည့်အရာဖြစ်ကြောင်း ဖော်ပြပေးသည်။`,
          ex: isSingle ? `I am ${art} ${w}.` : `This topic is a clear example of "${w}".`
        },
        {
          role: '4. As Object of a Preposition',
          roleMy: 'ဝိဘတ်နောက်လိုက်အဖြစ် လုပ်ဆောင်ပုံ',
          pattern: 'for / to / with / about + Noun',
          descEn: `Completes prepositional phrases (for, to, with, of, about) to show purpose, relationship, or belonging.`,
          descMy: `for, to, with, about စသည့် ဝိဘတ်များနောက်တွင် လိုက်၍ ရည်ရွယ်ချက်နှင့် ဆက်နွှယ်မှုကို ပြည့်စုံစေသည်။`,
          ex: isSingle ? `This dictionary is very helpful for ${art} ${w}.` : `We read a detailed article about "${w}".`
        },
        {
          role: '5. As Noun Modifier (Compound Use)',
          roleMy: 'အခြားနာမ်ရှေ့မှ အထူးပြုပုံ',
          pattern: 'Noun + Noun',
          descEn: `"${W}" can be placed directly before another noun to specify its type, category, or purpose.`,
          descMy: `အခြားနာမ်တစ်လုံး၏ ရှေ့တွင် တွဲဖက်ထား၍ အမျိုးအစား သို့မဟုတ် သက်ဆိုင်ရာကို တိကျစွာ အထူးပြုနိုင်သည်။`,
          ex: w === 'student' ? `Please bring your student notebook and student ID card.` : (isSingle ? `We discussed the ${w} guide in class today.` : `Understanding "${w}" skills improves communication.`)
        },
        {
          role: '6. Singular, Plural & Possessive Forms',
          roleMy: 'ဧကဝုစ်၊ ဗဟုဝုစ်နှင့် ပိုင်ဆိုင်မှုပုံစံ',
          pattern: isSingle ? `${art} ${w} / ${pl} / ${w}'s` : 'Usage & Grammar',
          descEn: isSingle
            ? `Used with articles ("${art} ${w}", "the ${w}") for one item, "${pl}" for more than one, and "${w}'s" to show possession.`
            : `Used as a noun phrase in academic, educational, or everyday sentences with appropriate determiners.`,
          descMy: isSingle
            ? `တစ်ခုတည်းအတွက် "${art} ${w}" / "the ${w}"၊ အများအတွက် "${pl}" နှင့် ပိုင်ဆိုင်မှုပြရန် "${w}'s" ဟု ပြောင်းလဲသုံးနိုင်သည်။`
            : `ဝါကျအတွင်း သင့်လျော်သော determiner (the, this, a) တို့နှင့် တွဲဖက်၍ အသုံးပြုနိုင်သည်။`,
          ex: isSingle ? `Good ${pl} always review their notes carefully.` : `Learners benefit from practising "${w}" regularly.`
        }
      ]
    };
  }

  function highlightExampleWord(sentence, word) {
    const safe = escapeHtml(sentence);
    const clean = (word || '').trim();
    if (!clean || clean.length < 2) return safe;
    const esc = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match exact word or simple plural (e.g. student / students)
    const re = new RegExp(`(\\b${esc}s?\\b)`, 'ig');
    return safe.replace(re, '<strong class="hl-word">$1</strong>');
  }

  // App State
  let DICT = [];
  let DICT_MAP = new Map();       // lowercase word -> entry
  let state = {
    tab: 'browse',                // browse | saved | history
    letter: 'ALL',
    query: '',
    selectedId: null,
    activeOnlineEntry: null,
    saved: [],                    // array of { id, word, savedAt }
    history: [],                  // array of { id, word, ts }
    notes: {},                    // { [id]: string }
    settings: { ...DEFAULT_SETTINGS },
    listLimit: 80,
    savedSort: 'newest',
    dropdownIndex: -1,
    voices: [],
    britishVoices: [],
    isSpeaking: false
  };

  // DOM References
  const $ = (id) => document.getElementById(id);
  const els = {
    brandHomeBtn: $('brandHomeBtn'),
    menuToggleBtn: $('menuToggleBtn'),
    navDrawer: $('navDrawer'),
    navDrawerBackdrop: $('navDrawerBackdrop'),
    closeDrawerBtn: $('closeDrawerBtn'),
    drawerThemeLabel: $('drawerThemeLabel'),
    drawerGenderGroup: $('drawerGenderGroup'),
    drawerSaveCurrentBtn: $('drawerSaveCurrentBtn'),
    drawerSaveCurrentTitle: $('drawerSaveCurrentTitle'),
    drawerSaveCurrentSub: $('drawerSaveCurrentSub'),
    toolModal: $('toolModal'),
    toolModalTitle: $('toolModalTitle'),
    toolModalSub: $('toolModalSub'),
    toolModalBody: $('toolModalBody'),
    closeToolModalBtn: $('closeToolModalBtn'),
    searchInput: $('searchInput'),
    searchSpeakBtn: $('searchSpeakBtn'),
    clearSearchBtn: $('clearSearchBtn'),
    searchDropdown: $('searchDropdown'),
    alphabetBar: $('alphabetBar'),
    installAppBtn: $('installAppBtn'),
    savedCountBadge: $('savedCountBadge'),
    sidebarSavedCount: $('sidebarSavedCount'),
    mobSavedBadge: $('mobSavedBadge'),
    mobileBottomNav: $('mobileBottomNav'),
    quickThemeBtn: $('quickThemeBtn'),
    themeIconSun: $('themeIconSun'),
    themeIconMoon: $('themeIconMoon'),
    resultsSummary: $('resultsSummary'),
    savedSortSelect: $('savedSortSelect'),
    clearHistoryQuickBtn: $('clearHistoryQuickBtn'),
    wordListContainer: $('wordListContainer'),
    welcomeView: $('welcomeView'),
    wordDetailView: $('wordDetailView'),
    statTotalWords: $('statTotalWords'),
    statSavedWords: $('statSavedWords'),
    statVoiceLabel: $('statVoiceLabel'),
    wotdCard: $('wotdCard'),
    featuredChips: $('featuredChips'),
    randomWordBtn: $('randomWordBtn'),
    settingsModal: $('settingsModal'),
    closeSettingsBtn: $('closeSettingsBtn'),
    voiceSelect: $('voiceSelect'),
    browserVoiceRow: $('browserVoiceRow'),
    accentSegmented: $('accentSegmented'),
    genderSegmented: $('genderSegmented'),
    voiceStatusHint: $('voiceStatusHint'),
    speechRateRange: $('speechRateRange'),
    speechRateVal: $('speechRateVal'),
    speechPitchRange: $('speechPitchRange'),
    speechPitchVal: $('speechPitchVal'),
    autoSpeakToggle: $('autoSpeakToggle'),
    themeSegmented: $('themeSegmented'),
    fontSizeSegmented: $('fontSizeSegmented'),
    displayModeSelect: $('displayModeSelect'),
    showCrossRefToggle: $('showCrossRefToggle'),
    onlineFallbackToggle: $('onlineFallbackToggle'),
    exportSavedBtn: $('exportSavedBtn'),
    importSavedBtn: $('importSavedBtn'),
    importFileInput: $('importFileInput'),
    clearHistoryBtn: $('clearHistoryBtn'),
    clearSavedBtn: $('clearSavedBtn'),
    resetSettingsBtn: $('resetSettingsBtn'),
    aboutCount: $('aboutCount'),
    toast: $('toast')
  };

  // =========================================================================
  // Initialization
  // =========================================================================
  function init() {
    loadStorage();
    initDictionaryData();
    applySettingsToDOM();
    buildAlphabetBar();
    initVoices();
    bindEvents();
    renderStats();
    renderWordOfTheDay();
    renderFeaturedWords();
    renderSidebarList();
    initPwaAndAndroidFeatures();

    // Smoothly dismiss launch splash screen
    const splash = $('appSplash');
    if (splash) {
      setTimeout(() => {
        splash.classList.add('fade-out');
        setTimeout(() => splash.remove(), 450);
      }, 700);
    }
  }

  let deferredInstallPrompt = null;
  function initPwaAndAndroidFeatures() {
    // Register offline Service Worker when served over HTTP/HTTPS (works on both iPhone Safari & Android Chrome!)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let swReloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !swReloading) {
          swReloading = true;
          window.location.reload();
        }
      });
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => { try { reg.update(); } catch (_) {} })
        .catch(() => {});
    }

    // Show interactive Install button & banner on iPhone/iPad (iOS Safari) when not yet installed
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    const iosBanner = $('iosInstallBanner');
    const closeIosBtn = $('closeIosBannerBtn');
    const iosBannerInstallBtn = $('iosBannerInstallBtn');

    const openIosInstallModal = () => {
      openToolModal(
        '🍎 Install on iPhone / iPad',
        'iPhone မျက်နှာပြင်ပေါ် App Icon ထည့်သွင်းနည်း (၂ နည်း)',
        `
          <div class="tool-result-box my-box" style="margin-top:0;">
            <strong style="font-size:15px;color:var(--accent);">နည်းလမ်း (၁) — တစ်ချက်တည်း Direct Install (အလွယ်ဆုံး)</strong>
            <p style="margin:6px 0 10px;font-size:13.5px;line-height:1.7;">
              အောက်ကခလုတ်ကိုနှိပ်ပြီး <strong>Allow</strong> → <strong>Close</strong> နှိပ်ပါ။<br/>
              ပြီးလျှင် iPhone <strong>Settings</strong> ဖွင့် → အပေါ်ဆုံးမှ <strong>Profile Downloaded</strong> → <strong>Install</strong> နှိပ်လိုက်ရင် AGX Logo နဲ့ App Icon တန်းပေါ်လာပါမယ်။
            </p>
            <a href="./ios/AGX-Dictionary-iPhone.mobileconfig" class="primary-btn" style="width:100%;text-decoration:none;">⬇ Install App on iPhone (Direct Profile)</a>
          </div>

          <div class="tool-result-box" style="margin-top:12px;">
            <strong style="font-size:14.5px;color:var(--text-primary);">နည်းလမ်း (၂) — Safari မှ Add to Home Screen</strong>
            <ol style="margin:8px 0 10px;padding-left:20px;font-size:13.5px;line-height:1.75;">
              <li>Safari အောက်ခြေ <strong>aungtech254.github.io</strong> ဘားဘေးမှ <strong>⋯</strong> သို့မဟုတ် <strong>Share (⬆)</strong> ခလုတ်ကို နှိပ်ပါ။</li>
              <li><strong>Share (⬆)</strong> ထဲမှ အောက်ဆွဲကြည့်ပြီး <strong>Add to Home Screen</strong> ကို ရွေးပါ။</li>
              <li>ညာဘက်အပေါ်မှ <strong>Add</strong> ကို နှိပ်လိုက်လျှင် App Icon ထည့်သွင်းပြီးပါပြီ။</li>
            </ol>
            <button type="button" id="copyIosSafariLinkBtn" class="secondary-btn" style="width:100%;">📋 Copy Link for Safari (aungtech254.github.io/AGX-Eng/)</button>
          </div>
        `
      );
      const cpBtn = $('copyIosSafariLinkBtn');
      if (cpBtn) {
        cpBtn.addEventListener('click', () => copyToClipboard('https://aungtech254.github.io/AGX-Eng/', 'Safari Link ကူးယူပြီးပါပြီ!'));
      }
    };

    if (isIOS && !isStandalone) {
      if (els.installAppBtn) els.installAppBtn.classList.remove('hidden');
      if (iosBanner && !sessionStorage.getItem('agx_ios_banner_closed')) {
        iosBanner.classList.remove('hidden');
      }
    }
    if (iosBannerInstallBtn) {
      iosBannerInstallBtn.addEventListener('click', openIosInstallModal);
    }
    if (closeIosBtn && iosBanner) {
      closeIosBtn.addEventListener('click', () => {
        iosBanner.classList.add('hidden');
        try { sessionStorage.setItem('agx_ios_banner_closed', '1'); } catch {}
      });
    }

    // Listen for Android Chrome Install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (els.installAppBtn) els.installAppBtn.classList.remove('hidden');
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (els.installAppBtn) els.installAppBtn.classList.add('hidden');
      showToast('AGX Dictionary ကို ဖုန်းတွင် ထည့်သွင်းပြီးပါပြီ! ★');
    });

    if (els.installAppBtn) {
      els.installAppBtn.addEventListener('click', async () => {
        if (isIOS && !deferredInstallPrompt) {
          openIosInstallModal();
          return;
        }
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        els.installAppBtn.classList.add('hidden');
      });
    }

    // Mobile Bottom Navigation Bar
    if (els.mobileBottomNav) {
      els.mobileBottomNav.querySelectorAll('.mob-nav-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.mobTab;
          if (target === 'menu') {
            openDrawer();
            return;
          }
          document.body.classList.remove('mobile-detail-open');
          state.tab = target;
          state.listLimit = 80;
          syncTabUI();
          renderSidebarList();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
    }

    // Android hardware Back button support when viewing a word on phone
    window.addEventListener('popstate', () => {
      if (document.body.classList.contains('mobile-detail-open')) {
        document.body.classList.remove('mobile-detail-open');
      }
    });
  }

  function loadStorage() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED) || '[]');
      if (Array.isArray(saved)) state.saved = saved;
    } catch {}
    try {
      const history = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
      if (Array.isArray(history)) state.history = history;
    } catch {}
    try {
      const notes = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTES) || '{}');
      if (notes && typeof notes === 'object') state.notes = notes;
    } catch {}
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{}');
      state.settings = { ...DEFAULT_SETTINGS, ...s };
    } catch {}
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  function initDictionaryData() {
    const rawPrimary = Array.isArray(window.AGX_DICTIONARY) ? window.AGX_DICTIONARY : [];
    const rawExtra5k = Array.isArray(window.AGX_VOCAB_5000) ? window.AGX_VOCAB_5000 : [];
    const rawExtra3k = Array.isArray(window.AGX_VOCAB_3000) ? window.AGX_VOCAB_3000 : [];
    const combined = rawPrimary.concat(rawExtra5k, rawExtra3k);
    DICT = [];
    DICT_MAP = new Map();

    combined.forEach((item, index) => {
      const word = (item.w || item.word || '').trim();
      if (!word) return;
      const lower = word.toLowerCase();
      const rawEx = item.ex || item.examples;
      const examples = Array.isArray(rawEx)
        ? rawEx.filter(Boolean)
        : (typeof rawEx === 'string' && rawEx.trim() ? rawEx.split(';;').map((x) => x.trim()).filter(Boolean) : []);

      // Gather ALL Burmese meanings, definitions, translations, keywords, learner senses, phrasal verbs/idioms & multi-POS texts for full Reverse Myanmar Search!
      const cp = CURATED_MYANMAR_PROFILES[lower];
      const mp = MULTI_POS_MAP[lower];
      const pp = PREPOSITION_QUICK_MAP[lower];
      const qsMyParts = Array.isArray(item.qs) ? item.qs.map((q) => (q && q.my) || '').filter(Boolean) : [];
      const ldMyParts = [];
      if (Array.isArray(item.ld)) {
        item.ld.forEach((s) => {
          if (!s) return;
          if (s.my) ldMyParts.push(s.my);
          if (Array.isArray(s.ex)) {
            s.ex.forEach((x) => { if (x && typeof x === 'object' && x.my) ldMyParts.push(x.my); });
          }
          if (Array.isArray(s.subs)) {
            s.subs.forEach((sub) => {
              if (!sub) return;
              if (sub.my) ldMyParts.push(sub.my);
              if (Array.isArray(sub.ex)) {
                sub.ex.forEach((x) => { if (x && typeof x === 'object' && x.my) ldMyParts.push(x.my); });
              }
            });
          }
        });
      }
      const drvMyParts = [];
      if (Array.isArray(item.drv)) {
        item.drv.forEach((dObj) => {
          if (!dObj) return;
          if (dObj.my) drvMyParts.push(dObj.my);
          if (Array.isArray(dObj.ex)) {
            dObj.ex.forEach((x) => { if (x && typeof x === 'object' && x.my) drvMyParts.push(x.my); });
          }
          if (Array.isArray(dObj.senses)) {
            dObj.senses.forEach((ds) => {
              if (!ds) return;
              if (ds.my) drvMyParts.push(ds.my);
              if (Array.isArray(ds.ex)) {
                ds.ex.forEach((x) => { if (x && typeof x === 'object' && x.my) drvMyParts.push(x.my); });
              }
            });
          }
        });
      }
      const piMyParts = [];
      if (Array.isArray(item.pi)) {
        item.pi.forEach((piObj) => {
          if (!piObj || !Array.isArray(piObj.senses)) return;
          piObj.senses.forEach((ps) => {
            if (!ps) return;
            if (ps.my) piMyParts.push(ps.my);
            if (Array.isArray(ps.ex)) {
              ps.ex.forEach((x) => { if (x && typeof x === 'object' && x.my) piMyParts.push(x.my); });
            }
          });
        });
      }
      const meMyParts = Array.isArray(item.me) ? item.me.map((mObj) => (mObj && mObj.my) || '').filter(Boolean) : [];

      const shortMyParts = [
        item.ms || item.myShort || '',
        ...qsMyParts,
        item.kw || '',
        cp ? cp.shortMy : '',
        mp ? mp.map((x) => x.my).join('၊ ') : '',
        pp ? pp.my : ''
      ].filter(Boolean);
      const exMyParts = examples
        .map((ex) => (ex && typeof ex === 'object' ? (ex.my || '') : ''))
        .filter(Boolean);
      const fullMyParts = [
        ...shortMyParts,
        item.m || item.myanmar || '',
        ...ldMyParts,
        ...drvMyParts,
        ...piMyParts,
        ...meMyParts,
        ...exMyParts,
        cp ? cp.expandedMy : '',
        cp && Array.isArray(cp.senses) ? cp.senses.map((s) => `${s.my || ''} ${s.exampleMy || ''}`).join(' ') : '',
        cp && Array.isArray(cp.sentences) ? cp.sentences.map((s) => s.my || '').join(' ') : ''
      ].filter(Boolean);

      const myShortCombined = shortMyParts.join('၊ ');
      const myFullCombined = fullMyParts.join(' ');
      const myShortNorm = normalizeMyanmarText(myShortCombined);
      const myFullNorm = normalizeMyanmarText(myFullCombined);
      // Also include first short clause of item.m for Longman entries that have no item.ms
      const fallbackClause = (!item.ms && item.m) ? String(item.m).split(/\n+/)[0].split(/[။—\-]/)[0] : '';
      const myExactTokens = extractMyanmarTokens(myShortCombined + ' ' + fallbackClause);

      const entry = {
        id: item.id !== undefined ? item.id : index,
        word,
        lower,
        letter: /^[a-z]/.test(lower) ? lower[0].toUpperCase() : '#',
        homograph: item.h || item.homograph || '',
        pos: item.p || item.pos || '',
        phonetic: item.ipa || item.phonetic || '',
        ipaShort: item.ipaShort || '',
        myShort: item.ms || item.myShort || '',
        related: item.r || item.related || '',
        definition: item.d || item.definition || '',
        myanmar: item.m || item.myanmar || '',
        rawSenses: Array.isArray(item.sn) ? item.sn : null,
        inflections: item.inf || '',
        quickSummary: Array.isArray(item.qs) ? item.qs : null,
        learnerDefs: Array.isArray(item.ld) ? item.ld : null,
        derivedWords: Array.isArray(item.drv) ? item.drv : null,
        phrvIdm: Array.isArray(item.pi) ? item.pi : null,
        morePatterns: Array.isArray(item.me) ? item.me : null,
        collocations: item.col || '',
        keywords: item.kw || '',
        synonyms: Array.isArray(item.syn) ? item.syn : (Array.isArray(item.synonyms) ? item.synonyms : []),
        antonyms: Array.isArray(item.ant) ? item.ant : (Array.isArray(item.antonyms) ? item.antonyms : []),
        examples,
        seeAlso: Array.isArray(item.s || item.seeAlso) ? (item.s || item.seeAlso) : [],
        page: item.pg || item.page || 0,
        myExactTokens,
        myShortNorm,
        myFullNorm,
        searchBlob: (word + ' ' + (item.r || item.related || '') + ' ' + myFullNorm).toLowerCase()
      };
      DICT.push(entry);
      if (!DICT_MAP.has(lower)) DICT_MAP.set(lower, entry);
    });
    if (els.aboutCount) els.aboutCount.textContent = DICT.length.toLocaleString();
  }

  // =========================================================================
  // British (UK) & American (USA) Male / Female Crystal-Clear Speech Engine
  // =========================================================================
  function isAccentVoice(v, accent) {
    if (!v) return false;
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    const name = (v.name || '').toLowerCase();
    if (accent === 'us') {
      return (
        lang === 'en-us' || lang.startsWith('en-us-') ||
        name.includes('us english') || name.includes('united states') || name.includes('american') ||
        /\b(samantha|nicky|aaron|alex|fred|evan|nathan|allison|ava|zoe|tom)\b/.test(name)
      );
    }
    return (
      lang === 'en-gb' || lang.startsWith('en-gb-') ||
      name.includes('british') || name.includes('uk english') || name.includes('united kingdom') ||
      /\b(libby|sonia|ryan|george|hazel|susan|daniel|serena|kate|arthur|martha|oliver|stephanie|gordon)\b/.test(name)
    );
  }

  function rankVoiceForProfile(v, accent, gender) {
    const name = (v.name || '').toLowerCase();
    let score = 0;
    if (isAccentVoice(v, accent)) score += 120;
    if (name.includes('enhanced') || name.includes('premium') || name.includes('siri') || name.includes('natural') || name.includes('online') || name.includes('google')) score += 60;

    // Covers Android, Windows, macOS, and Apple iOS (iPhone) British & American Male/Female voices
    const isMale = /\b(male|man|daniel|arthur|oliver|gordon|aaron|alex|fred|evan|nathan|tom|eddy|reed|rocko|ryan|george|david|mark|guy|christopher|andrew|brian|eric|gbb|gbd|rjs|iom|tpd|iol)\b/.test(name);
    const isFemale = /\b(female|woman|serena|kate|martha|stephanie|samantha|nicky|ava|allison|zoe|kathy|shelley|sandy|flo|libby|sonia|hazel|susan|zira|aria|jenny|emma|gba|gbc|gbg|tpc|sfg|iob|tpf)\b/.test(name);
    if (gender === 'male') {
      if (isMale) score += 100;
      if (isFemale) score -= 80;
    } else {
      if (isFemale) score += 100;
      if (isMale) score -= 80;
    }
    return score;
  }

  function initVoices() {
    // Check if running inside native Android APK WebView with Google TTS UK/US Male & Female bridge
    if (window.AndroidTTS && typeof window.AndroidTTS.speakWithProfile === 'function') {
      if (els.browserVoiceRow) els.browserVoiceRow.classList.add('hidden');
      const refreshAndroidInfo = () => {
        try {
          const info = JSON.parse(window.AndroidTTS.getVoiceInfo() || '{}');
          const eng = info.engine === 'com.google.android.tts' ? 'Google HD Speech' : 'Android Speech';
          els.voiceStatusHint.textContent = `${eng}: UK (ကျား/မ) & USA (ကျား/မ) voices ready.`;
          els.statVoiceLabel.textContent = 'UK / USA HD';
        } catch {
          els.voiceStatusHint.textContent = 'Android UK (ကျား/မ) & USA (ကျား/မ) voices ready.';
          els.statVoiceLabel.textContent = 'UK / USA';
        }
      };
      refreshAndroidInfo();
      setTimeout(refreshAndroidInfo, 900);
      return;
    }

    if (!('speechSynthesis' in window)) {
      els.voiceStatusHint.textContent = 'Text-to-speech is not supported in this browser.';
      return;
    }

    const populate = () => {
      const all = window.speechSynthesis.getVoices() || [];
      state.voices = all;
      state.britishVoices = all.filter((v) => isAccentVoice(v, 'uk')).sort((a, b) => rankVoiceForProfile(b, 'uk', 'female') - rankVoiceForProfile(a, 'uk', 'female'));
      renderVoiceDropdown();
    };

    populate();
    window.speechSynthesis.onvoiceschanged = populate;
    setTimeout(populate, 500);
  }

  function getBestBrowserVoice(accent, gender) {
    const candidates = state.voices.filter((v) => (v.lang || '').toLowerCase().startsWith('en'));
    if (candidates.length === 0) return null;
    return [...candidates].sort((a, b) => rankVoiceForProfile(b, accent, gender) - rankVoiceForProfile(a, accent, gender))[0];
  }

  function renderVoiceDropdown() {
    if (window.AndroidTTS && typeof window.AndroidTTS.speakWithProfile === 'function') return;
    const sel = els.voiceSelect;
    sel.innerHTML = '';

    const autoOpt = document.createElement('option');
    autoOpt.value = '';
    autoOpt.textContent = 'Auto (Match UK/USA + Male/Female)';
    sel.appendChild(autoOpt);

    const ukList = state.voices.filter((v) => isAccentVoice(v, 'uk'));
    const usList = state.voices.filter((v) => isAccentVoice(v, 'us'));

    if (ukList.length > 0) {
      const grp = document.createElement('optgroup');
      grp.label = 'British English (UK)';
      ukList.forEach((v) => {
        const opt = document.createElement('option');
        opt.value = v.voiceURI;
        opt.textContent = `${v.name} (${v.lang})`;
        grp.appendChild(opt);
      });
      sel.appendChild(grp);
    }
    if (usList.length > 0) {
      const grp2 = document.createElement('optgroup');
      grp2.label = 'American English (USA)';
      usList.forEach((v) => {
        const opt = document.createElement('option');
        opt.value = v.voiceURI;
        opt.textContent = `${v.name} (${v.lang})`;
        grp2.appendChild(opt);
      });
      sel.appendChild(grp2);
    }

    sel.value = state.settings.voiceURI || '';
    els.voiceStatusHint.textContent = `UK (${ukList.length}) & USA (${usList.length}) browser voices detected.`;
    els.statVoiceLabel.textContent = state.settings.voiceAccent === 'us' ? 'USA (en-US)' : 'UK (en-GB)';
  }

  function speakBritish(text, buttonEl, accentOverride, genderOverride) {
    const cleanText = (text || '').replace(/\/[^/]{1,30}\//g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;

    const accent = accentOverride || state.settings.voiceAccent || 'uk';
    const gender = genderOverride || state.settings.voiceGender || 'female';
    const rate = Number(state.settings.speechRate) || 0.90;
    const pitch = Number(state.settings.speechPitch) || 1.0;

    // 1. Native Android APK Google/Android TTS Bridge (4 profiles: uk-female, uk-male, us-female, us-male)
    if (window.AndroidTTS && typeof window.AndroidTTS.speakWithProfile === 'function') {
      if (state.isSpeaking && buttonEl && buttonEl.classList.contains('speaking')) {
        window.AndroidTTS.stop();
        setSpeakingUI(null, false);
        return;
      }
      setSpeakingUI(buttonEl, true);
      window.AndroidTTS.speakWithProfile(cleanText, accent, gender, rate, pitch);
      setTimeout(() => setSpeakingUI(null, false), Math.min(18000, Math.max(1400, cleanText.length * 75)));
      return;
    }

    // 2. Web Speech API (Chrome / Edge / PWA)
    if (!('speechSynthesis' in window)) {
      showToast('Browser တွင် အသံထွက်စနစ် မပံ့ပိုးပါ။');
      return;
    }

    if (state.isSpeaking && buttonEl && buttonEl.classList.contains('speaking')) {
      window.speechSynthesis.cancel();
      setSpeakingUI(null, false);
      return;
    }

    window.speechSynthesis.cancel();
    let voice = null;
    if (!accentOverride && !genderOverride && state.settings.voiceURI) {
      voice = state.voices.find((v) => v.voiceURI === state.settings.voiceURI) || null;
    }
    if (!voice) voice = getBestBrowserVoice(accent, gender);

    const langCode = accent === 'us' ? 'en-US' : 'en-GB';
    const chunks = cleanText.length > 180
      ? (cleanText.match(/[^.!?]+[.!?]*/g) || [cleanText]).map((s) => s.trim()).filter(Boolean)
      : [cleanText];

    let idx = 0;
    const speakNext = () => {
      if (idx >= chunks.length) {
        setSpeakingUI(null, false);
        return;
      }
      const utter = new SpeechSynthesisUtterance(chunks[idx]);
      utter.lang = langCode;
      if (voice) utter.voice = voice;
      utter.rate = rate;
      utter.pitch = pitch;
      if (idx === 0) utter.onstart = () => setSpeakingUI(buttonEl, true);
      utter.onend = () => {
        idx++;
        if (idx < chunks.length) speakNext();
        else setSpeakingUI(null, false);
      };
      utter.onerror = () => setSpeakingUI(null, false);
      window.speechSynthesis.speak(utter);
    };

    speakNext();
  }

  function setSpeakingUI(btnEl, speaking) {
    state.isSpeaking = speaking;
    document.querySelectorAll('.speak-btn.speaking').forEach((b) => b.classList.remove('speaking'));
    if (speaking && btnEl) btnEl.classList.add('speaking');
  }

  // =========================================================================
  // Search & Filtering
  // =========================================================================
  // Common everyday English words for instant A-Z prefix suggestions alongside all 3,719 Longman PDF entries
  const COMMON_EVERYDAY_WORDS = [
    'able','about','above','accept','account','achieve','action','active','actually','address','adult','advantage','advice','afraid','afternoon','again','against','agree','air','airport','allow','almost','alone','already','always','amazing','amount','animal','another','answer','anyone','anything','appear','apple','apply','approach','area','argue','arm','around','arrive','art','article','artist','ask','attention','attitude','audience','author','available','average','avoid','awake','award','aware',
    'baby','back','bad','bag','balance','ball','bank','base','basic','beautiful','because','become','bed','before','begin','behavior','behind','believe','benefit','best','better','between','beyond','big','bill','bird','birth','birthday','black','blood','blue','board','boat','body','book','born','borrow','both','bottle','bottom','box','boy','brain','branch','bread','break','breakfast','breath','bridge','bright','bring','brother','brown','budget','build','building','bus','business','busy','butter','buy',
    'cake','calendar','call','calm','camera','camp','cancel','candle','capital','captain','car','card','care','career','careful','carry','case','cash','cat','catch','category','cause','celebrate','cell','center','century','certain','chair','challenge','champion','chance','change','channel','chapter','character','charge','charity','cheap','check','cheese','chemical','chicken','chief','child','children','choice','choose','church','cinema','circle','citizen','city','claim','class','classmate','classroom','clean','clear','clever','climate','climb','clock','close','clothes','cloud','club','coach','coast','coat','coffee','coin','cold','collect','college','color','combine','come','comfort','comfortable','command','comment','common','communicate','communication','community','company','compare','compete','competition','complain','complete','complex','computer','concentrate','concept','concern','concert','conclusion','condition','confidence','confident','confirm','conflict','confuse','connect','connection','consider','consist','contact','contain','content','contest','context','continue','contract','contrast','contribute','control','conversation','cook','cool','copy','corner','correct','cost','cotton','cough','could','council','count','country','couple','courage','course','court','cousin','cover','cow','create','creative','credit','crime','crisis','critical','criticism','crop','cross','crowd','crucial','cry','cultural','culture','cup','curious','current','curriculum','curtain','custom','customer','cut','cycle',
    'daily','damage','dance','danger','dangerous','dark','data','date','daughter','day','dead','deal','dear','death','debate','debt','decade','decide','decision','declare','decline','decorate','decrease','deep','defeat','defend','define','definitely','definition','degree','delay','delete','delicious','deliver','delivery','demand','democracy','demonstrate','dentist','deny','department','depend','deposit','depressed','depth','describe','description','desert','deserve','design','designer','desire','desk','despite','destroy','detail','detailed','detect','determine','develop','development','device','dialogue','diamond','diary','dictionary','die','diet','differ','difference','different','difficult','difficulty','dig','digital','dinner','direct','direction','director','dirty','disagree','disappear','disappoint','disaster','discipline','discount','discover','discovery','discuss','discussion','disease','dish','dismiss','display','distance','distant','distinct','distribute','district','disturb','divide','divorce','doctor','document','dog','dollar','domestic','dominant','donate','door','double','doubt','down','download','dozen','draft','drag','drama','dramatic','draw','drawer','drawing','dream','dress','drink','drive','driver','drop','drug','drum','dry','duck','due','during','dust','duty',
    'each','eager','ear','early','earn','earth','ease','easily','east','eastern','easy','eat','economic','economy','edge','edit','edition','editor','educate','education','educational','effect','effective','efficiency','efficient','effort','egg','eight','either','elbow','elderly','elect','election','electric','electricity','electronic','element','elephant','elevator','eleven','eliminate','else','email','embarrass','emerge','emergency','emotion','emotional','emphasis','emphasize','employ','employee','employer','employment','empty','enable','encounter','encourage','end','ending','enemy','energy','engage','engine','engineer','engineering','english','enhance','enjoy','enormous','enough','ensure','enter','entertain','entertainment','enthusiasm','entire','entrance','entry','envelope','environment','environmental','equal','equipment','era','error','escape','especially','essay','essential','establish','estate','estimate','etc','ethics','ethnic','even','evening','event','eventually','ever','every','everybody','everyday','everyone','everything','everywhere','evidence','evil','exact','exactly','exam','examination','examine','example','exceed','excellent','except','exception','exchange','excite','excited','exciting','exclude','excuse','executive','exercise','exhibit','exhibition','exist','existence','exit','expand','expect','expectation','expense','expensive','experience','experiment','expert','explain','explanation','explode','explore','export','expose','express','expression','extend','extension','extensive','extent','external','extra','extraordinary','extreme','eye',
    'face','facility','fact','factor','factory','fail','failure','fair','fairly','faith','fall','false','familiar','family','famous','fan','fancy','fantastic','far','farm','farmer','fashion','fast','fat','father','fault','favor','favorite','fear','feather','feature','february','federal','fee','feed','feedback','feel','feeling','fellow','female','fence','festival','fetch','fever','few','fiber','fiction','field','fifteen','fifth','fifty','fight','figure','file','fill','film','final','finally','finance','financial','find','finding','fine','finger','finish','fire','firm','first','fish','fishing','fit','five','fix','flag','flame','flash','flat','flavor','flesh','flight','float','flood','floor','flour','flow','flower','flu','fluency','fluent','fly','focus','fog','fold','folk','follow','following','food','fool','foot','football','for','forbid','force','forecast','foreign','foreigner','forest','forever','forget','forgive','fork','form','formal','format','formation','former','formula','forth','fortune','forty','forward','found','foundation','fountain','four','fourteen','fourth','fox','frame','framework','frank','free','freedom','freeze','frequent','frequently','fresh','friday','fridge','friend','friendly','friendship','frighten','frog','from','front','frost','fruit','frustrate','fry','fuel','full','fully','fun','function','fund','fundamental','funeral','funny','fur','furniture','further','future',
    'gain','galaxy','gallery','game','gang','gap','garage','garbage','garden','garlic','gas','gate','gather','gay','gaze','gear','gender','gene','general','generally','generate','generation','generous','gentle','gentleman','genuine','geography','gesture','get','ghost','giant','gift','girl','girlfriend','give','glad','glance','glass','global','globe','glory','glove','glow','glue','go','goal','goat','god','gold','golden','golf','good','goodbye','goods','goose','govern','government','governor','grab','grace','grade','gradual','gradually','graduate','grain','gram','grammar','grand','grandchild','grandfather','grandmother','grandparent','grant','grape','graph','grasp','grass','grateful','grave','gravity','gray','great','greatly','green','greet','greeting','grey','grief','grill','grin','grind','grip','grocery','groom','ground','group','grow','growth','guarantee','guard','guess','guest','guidance','guide','guilty','guitar','gun','guy','gym',
    'habit','hair','half','hall','hammer','hand','handbag','handful','handle','handsome','handwriting','hang','happen','happiness','happy','harbor','hard','hardly','hardware','harm','harmful','harmony','harvest','hat','hate','have','hawk','hay','hazard','he','head','headache','headline','headquarters','heal','health','healthy','hear','hearing','heart','heat','heaven','heavily','heavy','heel','height','helicopter','hell','hello','helmet','help','helpful','hen','hence','her','herb','herd','here','heritage','hero','herself','hesitate','hey','hi','hide','high','highlight','highly','highway','hike','hill','him','himself','hint','hip','hire','his','historian','historic','historical','history','hit','hobby','hockey','hold','hole','holiday','hollow','holy','home','homeless','homework','honest','honestly','honesty','honey','honor','hook','hope','hopeful','horizon','horn','horrible','horror','horse','hospital','host','hostile','hot','hotel','hour','house','household','housing','how','however','hug','huge','human','humble','humid','humor','hundred','hunger','hungry','hunt','hunter','hurry','hurt','husband','hut',
    'ice','idea','ideal','identical','identify','identity','idiom','idle','if','ignore','ill','illegal','illness','illustrate','illustration','image','imagination','imagine','immediate','immediately','immense','immigrant','impact','impatient','implement','implication','imply','import','importance','important','impose','impossible','impress','impression','impressive','improve','improvement','in','incentive','inch','incident','include','including','income','incorporate','increase','increasingly','incredible','indeed','independence','independent','index','indicate','indication','indirect','individual','indoor','industrial','industry','inevitable','infant','infect','infection','inflation','influence','inform','informal','information','ingredient','inhabitant','inherit','initial','initially','initiative','inject','injure','injury','ink','inn','inner','innocent','innovation','input','inquire','inquiry','insect','insert','inside','insight','insist','inspect','inspection','inspire','install','instance','instant','instead','instinct','institute','institution','instruct','instruction','instructor','instrument','insult','insurance','insure','integrate','intellectual','intelligence','intelligent','intend','intense','intensity','intensive','intent','intention','interact','interaction','interest','interested','interesting','interfere','interior','intermediate','internal','international','internet','interpret','interpretation','interrupt','interval','interview','intimate','into','introduce','introduction','invade','invent','invention','invest','investigate','investigation','investment','investor','invisible','invitation','invite','involve','involvement','iron','irregular','island','isolate','issue','it','item','its','itself',
    'jacket','jail','jam','january','jar','jaw','jazz','jealous','jeans','jelly','jet','jewel','jewelry','job','jog','join','joint','joke','journal','journalist','journey','joy','judge','judgment','juice','july','jump','june','jungle','junior','junk','jury','just','justice','justify',
    'keen','keep','kettle','key','keyboard','kick','kid','kidnap','kidney','kill','kilogram','kilometer','kind','kindergarten','kindness','king','kingdom','kiss','kit','kitchen','kite','knee','kneel','knife','knight','knit','knock','knot','know','knowledge',
    'lab','label','labor','laboratory','lack','ladder','lady','lake','lamb','lamp','land','landing','landlord','landscape','lane','language','lap','laptop','large','largely','laser','last','late','lately','later','latest','latter','laugh','laughter','launch','laundry','law','lawn','lawyer','lay','layer','lazy','lead','leader','leadership','leading','leaf','league','leak','lean','leap','learn','learner','learning','lease','least','leather','leave','lecture','lecturer','left','leg','legal','legend','leisure','lemon','lend','length','lens','less','lesson','let','letter','level','liberal','liberty','librarian','library','license','lick','lid','lie','life','lifestyle','lifetime','lift','light','lightning','like','likely','likewise','limb','limit','limitation','limited','line','linen','link','lion','lip','liquid','list','listen','listener','literacy','literal','literally','literary','literature','liter','little','live','lively','liver','living','load','loaf','loan','lobby','local','locate','location','lock','lodge','log','logic','logical','logo','lonely','long','look','loop','loose','lord','lorry','lose','loss','lost','lot','lottery','loud','loudly','lounge','love','lovely','lover','low','lower','loyal','loyalty','luck','lucky','luggage','lump','lunch','lung','luxury',
    'machine','machinery','mad','madam','magazine','magic','magical','magnet','magnificent','maid','mail','main','mainly','mainstream','maintain','maintenance','major','majority','make','maker','makeup','male','mall','mama','man','manage','management','manager','mango','manner','manual','manufacture','manufacturer','many','map','marathon','marble','march','margin','marine','mark','marker','market','marketing','marriage','married','marry','marsh','mask','mass','massive','master','mat','match','mate','material','math','mathematics','matter','mature','maximum','may','maybe','mayor','me','meadow','meal','mean','meaning','meaningful','means','meanwhile','measure','measurement','meat','mechanic','mechanical','mechanism','medal','media','medical','medicine','medium','meet','meeting','melody','melon','melt','member','membership','memo','memorable','memorial','memory','mental','mentally','mention','mentor','menu','merchant','mercy','mere','merely','merge','merit','merry','mess','message','metal','metaphor','meter','method','methodology','metric','microscope','microwave','midday','middle','midnight','midst','might','mighty','mild','mile','military','milk','mill','million','mind','mine','mineral','minimal','minimize','minimum','minister','ministry','minor','minority','mint','minus','minute','miracle','mirror','miss','missile','missing','mission','mist','mistake','mix','mixed','mixture','mobile','mode','model','moderate','modern','modest','modify','module','moisture','molecule','mom','moment','monday','money','monitor','monkey','monster','month','monthly','monument','mood','moon','moral','more','moreover','morning','mosquito','most','mostly','motel','mother','motion','motivate','motivation','motive','motor','motorcycle','mount','mountain','mouse','mouth','move','movement','movie','much','mud','mug','multiple','multiply','murder','muscle','museum','mushroom','music','musical','musician','must','mustard','mutual','my','myself','mysterious','mystery','myth',
    'nail','naked','name','nap','napkin','narrow','nation','national','native','natural','naturally','nature','naval','navigate','navy','near','nearby','nearly','neat','necessarily','necessary','neck','necklace','need','needle','negative','neglect','negotiate','negotiation','neighbor','neighborhood','neither','nephew','nerve','nervous','nest','net','network','neutral','never','nevertheless','new','newly','news','newspaper','next','nice','nicely','nickel','nickname','niece','night','nightmare','nine','nineteen','ninety','ninth','no','noble','nobody','nod','noise','noisy','nominate','none','nonetheless','noodle','noon','nor','norm','normal','normally','north','northern','nose','not','note','notebook','nothing','notice','noticeable','notify','notion','noun','novel','november','now','nowadays','nowhere','nuclear','number','numerous','nurse','nursery','nut','nutrition',
    'oak','oar','oath','obey','object','objection','objective','obligation','observe','observer','obstacle','obtain','obvious','obviously','occasion','occasional','occasionally','occupation','occupy','occur','ocean','october','odd','odds','of','off','offend','offense','offensive','offer','office','officer','official','often','oh','oil','okay','old','olive','olympic','omit','on','once','one','onion','online','only','onto','open','opening','openly','opera','operate','operation','operator','opinion','opponent','opportunity','oppose','opposite','opposition','opt','optical','optimistic','option','optional','or','oral','orange','orbit','orchestra','order','ordinary','organ','organic','organization','organize','orient','origin','original','originally','orphan','other','otherwise','ought','ounce','our','ours','ourselves','out','outcome','outdoor','outer','outfit','outlet','outline','output','outrage','outside','outstanding','oven','over','overall','overcome','overlook','overnight','overseas','overtime','overwhelm','owe','owl','own','owner','ownership','ox','oxygen',
    'pace','pack','package','packet','pad','page','pain','painful','paint','painter','painting','pair','palace','pale','palm','pan','pancake','panda','panel','panic','pants','paper','parachute','parade','paradise','paragraph','parallel','parcel','pardon','parent','park','parking','parliament','parrot','part','partial','partially','participant','participate','participation','particle','particular','particularly','partly','partner','partnership','party','pass','passage','passenger','passion','passionate','passive','passport','password','past','pasta','paste','pat','patch','patent','path','patience','patient','patrol','pattern','pause','pave','pavement','paw','pay','payment','pea','peace','peaceful','peach','peak','peanut','pear','pearl','peasant','peculiar','pedal','pedestrian','peel','peer','pen','penalty','pencil','pending','penguin','penny','pension','people','pepper','per','perceive','percent','percentage','perception','perfect','perfectly','perform','performance','performer','perfume','perhaps','period','permanent','permission','permit','persist','person','personal','personality','personally','personnel','perspective','persuade','pest','pet','petal','petition','petrol','pharmacy','phase','phenomenon','philosopher','philosophy','phone','photo','photograph','photographer','photography','phrase','physical','physically','physician','physics','piano','pick','picnic','picture','pie','piece','pig','pigeon','pile','pill','pillar','pillow','pilot','pin','pinch','pine','pineapple','pink','pint','pioneer','pipe','pirate','pistol','pit','pitch','pity','pizza','place','plain','plan','plane','planet','plank','planner','plant','plastic','plate','platform','play','player','playground','pleasant','please','pleased','pleasure','pledge','plenty','plot','plow','plug','plum','plumber','plunge','plural','plus','pocket','podcast','poem','poet','poetry','point','poison','poke','polar','pole','police','policeman','policy','polish','polite','politely','political','politician','politics','poll','pollute','pollution','pond','pony','pool','poor','pop','popcorn','popular','popularity','population','porch','pork','port','portable','porter','portion','portrait','pose','position','positive','possess','possession','possibility','possible','possibly','post','postage','postcard','poster','postpone','pot','potato','potential','potentially','pottery','pouch','pound','pour','poverty','powder','power','powerful','practical','practice','practise','praise','pray','prayer','preach','precaution','precede','precious','precise','precisely','predict','prediction','prefer','preference','prefix','pregnant','prejudice','preliminary','premier','premise','premium','preparation','prepare','preposition','prescribe','prescription','presence','present','presentation','preserve','president','presidential','press','pressure','presume','pretend','pretty','prevail','prevent','prevention','previous','previously','prey','price','pride','priest','primarily','primary','prime','primitive','prince','princess','principal','principle','print','printer','prior','priority','prison','prisoner','privacy','private','privilege','prize','pro','probable','probably','problem','procedure','proceed','process','proclaim','produce','producer','product','production','productive','profession','professional','professor','profile','profit','profitable','profound','program','programme','progress','prohibit','project','prominent','promise','promote','promotion','prompt','pronoun','pronounce','pronunciation','proof','proper','properly','property','proportion','proposal','propose','prospect','prosperity','protect','protection','protein','protest','proud','prove','provide','provider','province','provision','provoke','psychological','psychologist','psychology','pub','public','publication','publicity','publicly','publish','publisher','pudding','puddle','puff','pull','pulse','pump','pumpkin','punch','punctual','punish','punishment','pupil','puppet','puppy','purchase','pure','purely','purple','purpose','purse','pursue','pursuit','push','put','puzzle','pyramid',
    'qualify','quality','quantity','quarrel','quarter','queen','query','quest','question','questionnaire','queue','quick','quickly','quiet','quietly','quilt','quit','quite','quiz','quota','quote',
    'rabbit','race','racial','rack','radar','radiation','radical','radio','radish','radius','rag','rage','raid','rail','railroad','railway','rain','rainbow','raincoat','rainy','raise','rake','rally','ram','ranch','random','range','rank','rapid','rapidly','rare','rarely','rash','rat','rate','rather','rating','ratio','rational','raw','ray','razor','reach','react','reaction','read','reader','readily','reading','ready','real','realistic','reality','realize','really','realm','rear','reason','reasonable','rebel','rebuild','recall','receipt','receive','recent','recently','reception','recipe','recipient','reckon','recognition','recognize','recommend','recommendation','record','recording','recover','recovery','recreation','recruit','rectangle','recycle','red','reduce','reduction','reed','reef','refer','reference','refine','reflect','reflection','reform','refresh','refrigerator','refuge','refugee','refund','refusal','refuse','regard','regardless','regime','region','regional','register','regret','regular','regularly','regulate','regulation','rehearsal','reign','reinforce','reject','relate','related','relation','relationship','relative','relatively','relax','relaxation','release','relevant','reliable','relief','relieve','religion','religious','reluctant','rely','remain','remainder','remaining','remark','remarkable','remedy','remember','remind','reminder','remote','removal','remove','rent','rental','repair','repeat','repeatedly','replace','replacement','reply','report','reporter','represent','representation','representative','reproduce','republic','reputation','request','require','requirement','rescue','research','researcher','resemble','reservation','reserve','reservoir','reside','residence','resident','resign','resist','resistance','resolution','resolve','resort','resource','respect','respectable','respective','respond','response','responsibility','responsible','rest','restaurant','restore','restrain','restrict','restriction','result','resume','retail','retain','retire','retirement','retreat','return','reveal','revenge','revenue','reverse','review','revise','revision','revive','revolt','revolution','revolutionary','revolve','reward','rhythm','rib','ribbon','rice','rich','rid','riddle','ride','rider','ridge','ridiculous','rifle','right','rigid','rim','ring','rinse','riot','rip','ripe','rise','risk','risky','ritual','rival','river','road','roam','roar','roast','rob','robber','robbery','robe','robot','rock','rocket','rod','role','roll','roller','roman','romance','romantic','roof','room','rooster','root','rope','rose','rot','rotate','rotten','rough','roughly','round','route','routine','row','royal','rub','rubber','rubbish','ruby','rude','rug','rugby','ruin','rule','ruler','rumor','run','runner','running','runway','rural','rush','rust','rusty',
    'sack','sacred','sacrifice','sad','saddle','sadly','sadness','safe','safely','safety','sail','sailor','saint','sake','salad','salary','sale','salesman','salmon','salon','salt','salty','salute','same','sample','sand','sandal','sandwich','sandy','sane','sanitary','santa','satellite','satin','satisfaction','satisfactory','satisfied','satisfy','saturday','sauce','saucer','sausage','savage','save','saving','saw','say','scale','scan','scandal','scar','scarce','scare','scared','scarf','scary','scatter','scene','scenery','scent','schedule','scheme','scholar','scholarship','school','schoolboy','schoolgirl','science','scientific','scientist','scissors','scold','scoop','scope','score','scorn','scout','scramble','scrap','scrape','scratch','scream','screen','screw','script','scroll','scrub','sculpture','sea','seafood','seal','seam','search','seaside','season','seat','second','secondary','secondly','secret','secretary','section','sector','secure','security','see','seed','seek','seem','seemingly','segment','seize','seldom','select','selection','self','selfish','sell','seller','semester','seminar','senate','senator','send','senior','sensation','sense','sensible','sensitive','sentence','sentiment','separate','separately','separation','september','sequence','sergeant','series','serious','seriously','servant','serve','server','service','session','set','setting','settle','settlement','settler','seven','seventeen','seventy','several','severe','severely','sew','sex','sexual','shade','shadow','shady','shaft','shake','shall','shallow','shame','shampoo','shape','share','shark','sharp','sharpen','sharply','shatter','shave','she','shed','sheep','sheer','sheet','shelf','shell','shelter','shepherd','sheriff','shield','shift','shine','shiny','ship','shipment','shipping','shirt','shiver','shock','shocked','shocking','shoe','shoot','shop','shopkeeper','shopping','shore','short','shortage','shortly','shorts','shot','should','shoulder','shout','shove','shovel','show','shower','shrimp','shrink','shrug','shut','shuttle','shy','sibling','sick','sickness','side','sidewalk','sideways','sigh','sight','sightseeing','sign','signal','signature','significance','significant','significantly','silence','silent','silently','silk','silly','silver','similar','similarity','similarly','simple','simplicity','simplify','simply','simulate','simultaneous','sin','since','sincere','sincerely','sing','singer','singing','single','sink','sip','sir','siren','sister','sit','site','situated','situation','six','sixteen','sixty','size','skate','skeleton','sketch','ski','skill','skilled','skillful','skim','skin','skinny','skip','skirt','skull','sky','skyscraper','slab','slack','slam','slang','slap','slash','slate','slaughter','slave','slavery','sled','sleek','sleep','sleepy','sleet','sleeve','slender','slice','slide','slight','slightly','slim','slime','sling','slip','slipper','slippery','slit','slogan','slope','slot','slow','slowly','slum','slump','sly','smack','small','smart','smash','smell','smile','smog','smoke','smoker','smoking','smooth','smoothly','smuggle','snack','snail','snake','snap','snatch','sneak','sneaker','sneeze','sniff','snore','snow','snowball','snowfall','snowman','snowy','so','soak','soap','soar','sob','sober','soccer','social','socialism','socialist','society','sock','socket','soda','sofa','soft','soften','softly','software','soil','solar','soldier','sole','solely','solemn','solid','solitary','solo','solution','solve','some','somebody','somehow','someone','something','sometimes','somewhat','somewhere','son','song','soon','soothe','sore','sorrow','sorry','sort','soul','sound','soup','sour','source','south','southeast','southern','southwest','souvenir','sovereign','sow','soy','space','spacecraft','spaceship','spacious','spade','span','spare','spark','sparkle','sparrow','spatial','speak','speaker','spear','special','specialist','specialize','specialty','species','specific','specifically','specification','specify','specimen','spectacle','spectacular','spectator','spectrum','speculate','speech','speed','speedy','spell','spelling','spend','spending','sphere','spice','spicy','spider','spike','spill','spin','spinach','spinal','spine','spiral','spirit','spiritual','spit','spite','splash','splendid','split','spoil','spoke','spokesman','sponge','sponsor','spontaneous','spoon','sport','sportsman','spot','spouse','spout','sprain','sprawl','spray','spread','spring','sprinkle','sprint','sprout','spruce','spur','spy','squad','square','squash','squat','squeak','squeeze','squid','squirrel','squirt','stab','stability','stable','stack','stadium','staff','stage','stagger','stain','stair','staircase','stake','stale','stalk','stall','stamina','stammer','stamp','stand','standard','standpoint','star','stare','stark','start','starter','startle','starve','state','statement','statesman','static','station','stationary','stationery','statistic','statistical','statistics','statue','status','statute','stay','steadily','steady','steak','steal','steam','steamer','steel','steep','steer','stem','step','stereo','stern','stew','steward','stick','sticky','stiff','still','stimulate','stimulus','sting','stink','stir','stitch','stock','stocking','stomach','stone','stool','stoop','stop','storage','store','storey','stork','storm','stormy','story','stout','stove','straight','straighten','straightforward','strain','strait','strand','strange','stranger','strap','strategic','strategy','straw','strawberry','stray','streak','stream','street','strength','strengthen','stress','stretch','strict','strictly','stride','strife','strike','striking','string','strip','stripe','strive','stroke','stroll','strong','strongly','structure','struggle','stubborn','stuck','student','studio','studious','study','stuff','stumble','stump','stun','stunt','stupid','sturdy','stutter','style','stylish','subject','subjective','submarine','submit','subordinate','subscribe','subscription','subsequent','subsequently','subsidy','substance','substantial','substitute','subtle','subtract','suburb','suburban','subway','succeed','success','successful','successfully','succession','successive','successor','such','suck','sudden','suddenly','sue','suffer','suffering','sufficient','suffix','sugar','suggest','suggestion','suicide','suit','suitable','suitcase','suite','sulfur','sum','summarize','summary','summer','summit','summon','sun','sunburn','sunday','sunflower','sunglasses','sunlight','sunny','sunrise','sunset','sunshine','super','superb','superficial','superintendent','superior','supermarket','supernatural','superstition','supervise','supervisor','supper','supplement','supply','support','supporter','suppose','supposed','suppress','supreme','sure','surely','surf','surface','surge','surgeon','surgery','surname','surplus','surprise','surprised','surprising','surprisingly','surrender','surround','surrounding','surroundings','survey','survival','survive','survivor','suspect','suspend','suspense','suspicion','suspicious','sustain','sustainable','swallow','swamp','swan','swap','swarm','sway','swear','sweat','sweater','sweep','sweet','sweetheart','swell','swift','swim','swimmer','swimming','swing','swirl','switch','sword','syllable','symbol','symbolic','symmetry','sympathetic','sympathy','symphony','symptom','synonym','syntax','synthesis','synthetic','syrup','system','systematic',
    'table','tablet','tackle','tactic','tag','tail','tailor','take','tale','talent','talented','talk','tall','tame','tan','tank','tap','tape','target','tariff','task','taste','tasty','tattoo','tax','taxi','tea','teach','teacher','teaching','team','teamwork','tear','tease','technical','technician','technique','technological','technology','teddy','teen','teenager','teeth','telegram','telegraph','telephone','telescope','television','tell','temper','temperature','temple','temporary','tempt','temptation','ten','tenant','tend','tendency','tender','tennis','tense','tension','tent','tenth','term','terminal','terminate','terrace','terrible','terribly','terrific','terrify','territory','terror','terrorism','terrorist','test','testify','testimony','text','textbook','textile','texture','than','thank','thankful','thanks','thanksgiving','that','the','theater','theatre','theft','their','theirs','them','theme','themselves','then','theology','theoretical','theory','therapist','therapy','there','thereby','therefore','thermal','thermometer','these','thesis','they','thick','thickness','thief','thigh','thin','thing','think','thinker','thinking','third','thirst','thirsty','thirteen','thirty','this','thorn','thorough','thoroughly','those','though','thought','thoughtful','thousand','thread','threat','threaten','three','threshold','thrift','thrill','thriller','thrive','throat','throne','through','throughout','throw','thrust','thumb','thump','thunder','thunderstorm','thursday','thus','tick','ticket','tickle','tide','tidy','tie','tiger','tight','tighten','tightly','tile','till','tilt','timber','time','timely','timetable','timid','tin','tinkle','tiny','tip','tiptoe','tire','tired','tiresome','tissue','title','to','toad','toast','tobacco','today','toddler','toe','tofu','together','toil','toilet','token','tolerable','tolerance','tolerant','tolerate','toll','tomato','tomb','tomorrow','ton','tone','tongue','tonight','too','tool','tooth','toothache','toothbrush','toothpaste','top','topic','topple','torch','torment','tornado','torpedo','torrent','tortoise','torture','toss','total','totally','touch','tough','tour','tourism','tourist','tournament','tow','toward','towards','towel','tower','town','toxic','toy','trace','track','tractor','trade','trademark','trader','tradition','traditional','traffic','tragedy','tragic','trail','trailer','train','trainer','training','trait','traitor','tram','tramp','trample','trance','tranquil','transaction','transcript','transfer','transform','transformation','transit','transition','translate','translation','translator','transmission','transmit','transparent','transplant','transport','transportation','trap','trash','trauma','travel','traveler','tray','tread','treason','treasure','treasury','treat','treatment','treaty','tree','trek','tremble','tremendous','trench','trend','trial','triangle','tribal','tribe','tribute','trick','trickle','tricky','tricycle','trigger','trillion','trim','trinity','trio','trip','triple','triumph','trivial','trolley','troop','trophy','tropic','tropical','trot','trouble','troublesome','trough','trousers','trout','truce','truck','true','truly','trumpet','trunk','trust','truth','truthful','try','tub','tube','tuck','tuesday','tuft','tug','tuition','tulip','tumble','tumor','tuna','tune','tunnel','turban','turbine','turbulent','turf','turkey','turmoil','turn','turnip','turnover','turtle','tusk','tutor','tuxedo','tv','tweed','tweezers','twelfth','twelve','twenty','twice','twig','twilight','twin','twine','twinkle','twirl','twist','twitch','twitter','two','type','typewriter','typhoon','typical','typically','typist','tyrant','tyre',
    'ugly','ultimate','ultimately','umbrella','umpire','unable','unanimous','unaware','unbelievable','uncertain','uncertainty','uncle','uncomfortable','uncommon','unconscious','under','undergo','undergraduate','underground','underline','underlying','undermine','underneath','understand','understanding','undertake','underwear','undo','undoubtedly','uneasy','unemployed','unemployment','unexpected','unfair','unfamiliar','unforgettable','unfortunate','unfortunately','unfriendly','unhappy','unhealthy','uniform','unify','union','unique','unit','unite','united','unity','universal','universe','university','unjust','unkind','unknown','unless','unlike','unlikely','unlimited','unload','unlock','unlucky','unnecessary','unpleasant','unpopular','unprecedented','unpredictable','unreal','unreasonable','unrest','unsafe','unsatisfactory','unseen','unselfish','unstable','unsuccessful','unsuitable','unsure','untidy','untie','until','unusual','unusually','unveil','unwanted','unwell','unwilling','unwrap','up','update','upgrade','uphill','uphold','upkeep','uplift','upon','upper','upright','uproar','upset','upside','upstairs','upstream','uptown','upward','urban','urge','urgent','us','usage','use','used','useful','useless','user','usher','usual','usually','utensil','utility','utilize','utmost','utter','utterance','utterly',
    'vacant','vacation','vaccinate','vaccine','vacuum','vague','vain','valentine','valiant','valid','validity','valley','valuable','value','valve','van','vandal','vane','vanilla','vanish','vanity','vapor','variable','variation','varied','variety','various','varnish','vary','vase','vast','vat','vault','veal','vector','vegetable','vegetarian','vegetation','vehicle','veil','vein','velvet','vendor','veneer','vengeance','venom','vent','ventilate','venture','venue','verb','verbal','verdict','verge','verify','vernacular','versatile','verse','version','versus','vertical','very','vessel','vest','vet','veteran','veterinarian','veto','vex','via','viable','vibrant','vibrate','vibration','vicar','vice','vicinity','vicious','victim','victor','victorious','victory','video','view','viewer','viewpoint','vigor','vigorous','vile','villa','village','villager','villain','vine','vinegar','vineyard','vintage','violate','violation','violence','violent','violently','violet','violin','violinist','viper','viral','virgin','virtual','virtually','virtue','virus','visa','viscous','visibility','visible','vision','visit','visitor','visor','visual','visualize','vital','vitamin','vivid','vocabulary','vocal','vocation','vocational','vodka','vogue','voice','void','volatile','volcanic','volcano','volleyball','volt','voltage','volume','voluntary','volunteer','vomit','vote','voter','vouch','voucher','vow','vowel','voyage','vulgar','vulnerable','vulture',
    'wade','wafer','waffle','wag','wage','wager','wagon','wail','waist','waistcoat','wait','waiter','waitress','waive','wake','waken','walk','walker','walking','wall','wallet','wallop','wallow','wallpaper','walnut','walrus','waltz','wand','wander','wane','want','war','ward','warden','wardrobe','ware','warehouse','warfare','warily','warm','warmly','warmth','warn','warning','warp','warrant','warranty','warrior','wart','wary','wash','washer','washing','wasp','waste','wasteful','watch','watchful','watchmaker','watchman','water','watercolor','waterfall','waterfront','watermelon','waterproof','watershed','waterway','watery','watt','wave','waver','wavy','wax','way','waylay','wayside','wayward','we','weak','weaken','weakness','wealth','wealthy','wean','weapon','wear','wearisome','weary','weasel','weather','weave','weaver','web','website','wed','wedding','wedge','wednesday','weed','week','weekday','weekend','weekly','weep','weigh','weight','weightless','weird','welcome','weld','welfare','well','wellbeing','welt','west','western','westward','wet','whack','whale','wharf','what','whatever','wheat','wheel','wheelbarrow','wheelchair','wheeze','when','whenever','where','whereas','whereby','wherever','whether','whey','which','whichever','whiff','while','whim','whimper','whimsical','whine','whip','whirl','whirlpool','whirlwind','whisk','whisker','whiskey','whisper','whistle','white','whiten','whitewash','whither','whittle','whiz','who','whoever','whole','wholesale','wholesome','wholly','whom','whoop','whopper','whose','why','wick','wicked','wicker','wicket','wide','widely','widen','widespread','widow','widower','width','wield','wife','wig','wiggle','wild','wilderness','wildlife','wildly','wile','will','willful','willing','willingly','willingness','willow','wilt','wily','win','wince','winch','wind','windfall','windmill','window','windpipe','windshield','windy','wine','wing','wink','winner','winning','winnow','winter','wintry','wipe','wiper','wire','wireless','wiring','wiry','wisdom','wise','wisely','wish','wishful','wisp','wistful','wit','witch','witchcraft','with','withdraw','withdrawal','wither','withhold','within','without','withstand','witness','witty','wizard','wobble','woe','woeful','wok','wolf','woman','womanhood','womb','wombat','won','wonder','wonderful','wonderfully','wonderland','wondrous','wont','woo','wood','woodcutter','wooded','wooden','woodland','woodpecker','woodwork','woody','woof','wool','woolen','word','wording','work','workable','workbench','workbook','worker','workforce','working','workload','workman','workout','workplace','workshop','world','worldly','worldwide','worm','worn','worried','worry','worse','worsen','worship','worst','worth','worthless','worthwhile','worthy','would','wound','wounded','wove','woven','wow','wrangle','wrap','wrapper','wrapping','wrath','wreath','wreck','wreckage','wren','wrench','wrest','wrestle','wrestler','wretch','wretched','wriggle','wring','wrinkle','wrist','wristwatch','writ','write','writer','writhe','writing','written','wrong','wrongdoer','wrongful','wrongly','wrote','wrought','wrung','wry',
    'xenophobia','xerox','xray','xylophone',
    'yacht','yak','yam','yank','yap','yard','yardstick','yarn','yawn','yeah','year','yearly','yearn','yearning','yeast','yell','yellow','yelp','yen','yes','yesterday','yet','yew','yield','yodel','yoga','yogurt','yoke','yolk','yonder','you','young','youngster','your','yours','yourself','yourselves','youth','youthful','yowl','yule','yummy',
    'zany','zap','zeal','zealot','zealous','zebra','zenith','zephyr','zero','zest','zigzag','zinc','zing','zip','zipper','zodiac','zombie','zone','zoo','zoologist','zoology','zoom','zucchini'
  ];

  const IRREGULAR_LEMMAS = {
    went: 'go', gone: 'go', going: 'go', goes: 'go',
    saw: 'see', seen: 'see', did: 'do', done: 'do', does: 'do',
    had: 'have', has: 'have', having: 'have',
    was: 'be', were: 'be', been: 'be', being: 'be', am: 'be', is: 'be', are: 'be',
    said: 'say', made: 'make', making: 'make', took: 'take', taken: 'take', taking: 'take',
    came: 'come', coming: 'come', gave: 'give', given: 'give', giving: 'give',
    found: 'find', thought: 'think', told: 'tell', became: 'become', left: 'leave',
    felt: 'feel', brought: 'bring', began: 'begin', begun: 'begin', kept: 'keep',
    held: 'hold', wrote: 'write', written: 'write', writing: 'write', stood: 'stand',
    heard: 'hear', meant: 'mean', met: 'meet', ran: 'run', running: 'run', paid: 'pay',
    sat: 'sit', spoke: 'speak', spoken: 'speak', led: 'lead', grew: 'grow', grown: 'grow',
    lost: 'lose', fell: 'fall', fallen: 'fall', sent: 'send', built: 'build',
    understood: 'understand', drew: 'draw', drawn: 'draw', broke: 'break', broken: 'break',
    spent: 'spend', rose: 'rise', risen: 'rise', drove: 'drive', driven: 'drive',
    bought: 'buy', wore: 'wear', worn: 'wear', chose: 'choose', chosen: 'choose',
    ate: 'eat', eaten: 'eat', drank: 'drink', drunk: 'drink', sang: 'sing', sung: 'sing',
    swam: 'swim', swum: 'swim', flew: 'fly', flown: 'fly', knew: 'know', known: 'know',
    taught: 'teach', caught: 'catch', fought: 'fight', slept: 'sleep',
    children: 'child', men: 'man', women: 'woman', people: 'person',
    feet: 'foot', teeth: 'tooth', mice: 'mouse', geese: 'goose',
    better: 'good', best: 'good', worse: 'bad', worst: 'bad',
    studies: 'study', studied: 'study', studying: 'study',
    using: 'use', used: 'use', uses: 'use', suggested: 'suggest', suggesting: 'suggest', suggests: 'suggest'
  };

  function getStemCandidates(word) {
    const w = (word || '').trim().toLowerCase();
    if (!w || !/^[a-z]+$/.test(w) || w.length < 3) return [];
    const out = [];
    const push = (c) => { if (c && c !== w && c.length >= 2 && !out.includes(c)) out.push(c); };
    if (IRREGULAR_LEMMAS[w]) push(IRREGULAR_LEMMAS[w]);
    if (w.endsWith('ies') && w.length > 4) push(w.slice(0, -3) + 'y');
    if (w.endsWith('ied') && w.length > 4) push(w.slice(0, -3) + 'y');
    if (w.endsWith('ier') && w.length > 4) push(w.slice(0, -3) + 'y');
    if (w.endsWith('iest') && w.length > 5) push(w.slice(0, -4) + 'y');
    if (w.endsWith('ves') && w.length > 4) { push(w.slice(0, -3) + 'f'); push(w.slice(0, -3) + 'fe'); }
    if (w.endsWith('es') && w.length > 3) { push(w.slice(0, -2)); push(w.slice(0, -1)); }
    if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) push(w.slice(0, -1));
    if (w.endsWith('ing') && w.length > 5) {
      const base = w.slice(0, -3);
      push(base);
      push(base + 'e');
      if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) push(base.slice(0, -1));
    }
    if (w.endsWith('ed') && w.length > 4) {
      const base = w.slice(0, -2);
      push(base);
      push(base + 'e');
      if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) push(base.slice(0, -1));
    }
    if (w.endsWith('er') && w.length > 4) {
      const base = w.slice(0, -2);
      push(base);
      push(base + 'e');
      if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) push(base.slice(0, -1));
    }
    if (w.endsWith('est') && w.length > 5) {
      const base = w.slice(0, -3);
      push(base);
      push(base + 'e');
      if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) push(base.slice(0, -1));
    }
    return out;
  }

  function getFilteredEntries(query, letter) {
    const qRaw = (query || '').trim();
    const q = qRaw.toLowerCase();
    if (!q) {
      if (letter === 'ALL') return DICT;
      return DICT.filter((e) => e.letter === letter);
    }

    // Full Reverse Search (Myanmar -> English) with Unicode normalization & 5-tier relevance ranking!
    if (/[\u1000-\u109F]/.test(qRaw)) {
      const qNorm = normalizeMyanmarText(qRaw);
      const qStem = stripMyanmarPosSuffix(qNorm);
      const exactMy = [];
      const prefixMy = [];
      const shortContainsMy = [];
      const fullContainsMy = [];
      const stemMatchMy = [];
      const seen = new Set();

      for (let i = 0; i < DICT.length; i++) {
        const e = DICT[i];
        if (seen.has(e.lower)) continue;
        const toks = e.myExactTokens || [];
        let matchedTier = 0;

        for (let t = 0; t < toks.length; t++) {
          const tk = toks[t];
          if (tk === qNorm || (qStem.length >= 2 && tk === qStem)) {
            matchedTier = 1;
            break;
          }
          if (matchedTier === 0 && tk.startsWith(qNorm)) {
            matchedTier = 2;
          }
        }

        if (matchedTier === 1) {
          exactMy.push(e);
          seen.add(e.lower);
        } else if (matchedTier === 2) {
          prefixMy.push(e);
          seen.add(e.lower);
        } else if (e.myShortNorm && e.myShortNorm.includes(qNorm)) {
          shortContainsMy.push(e);
          seen.add(e.lower);
        } else if (e.myFullNorm && e.myFullNorm.includes(qNorm)) {
          fullContainsMy.push(e);
          seen.add(e.lower);
        } else if (qStem.length >= 2 && e.myShortNorm && e.myShortNorm.includes(qStem)) {
          stemMatchMy.push(e);
          seen.add(e.lower);
        }
      }
      // Prioritize shorter, core single-word English headwords inside each tier (e.g. "teacher" above "teacher burnout")
      const sortCoreFirst = (a, b) => {
        const aSingle = a.word.includes(' ') ? 1 : 0;
        const bSingle = b.word.includes(' ') ? 1 : 0;
        if (aSingle !== bSingle) return aSingle - bSingle;
        return a.word.length - b.word.length;
      };
      exactMy.sort(sortCoreFirst);
      prefixMy.sort(sortCoreFirst);
      shortContainsMy.sort(sortCoreFirst);
      return exactMy.concat(prefixMy, shortContainsMy, fullContainsMy, stemMatchMy);
    }

    const exact = [];
    const prefix = [];
    const wordBoundary = [];
    const containsWord = [];
    const containsDef = [];
    const seenWords = new Set();

    // Check stem/base forms first so typing "suggested", "running", "studied", "children" immediately matches!
    const stems = getStemCandidates(q);
    stems.forEach((st) => {
      const hit = DICT_MAP.get(st);
      if (hit && !seenWords.has(hit.lower)) {
        exact.push(hit);
        seenWords.add(hit.lower);
      }
    });

    for (let i = 0; i < DICT.length; i++) {
      const e = DICT[i];
      if (seenWords.has(e.lower)) continue;
      if (e.lower === q) {
        exact.unshift(e);
        seenWords.add(e.lower);
      } else if (e.lower.startsWith(q)) {
        prefix.push(e);
        seenWords.add(e.lower);
      } else if (e.lower.includes(' ' + q) || e.lower.includes('-' + q)) {
        wordBoundary.push(e);
        seenWords.add(e.lower);
      } else if (e.lower.includes(q)) {
        containsWord.push(e);
        seenWords.add(e.lower);
      } else if (e.searchBlob.includes(q)) {
        containsDef.push(e);
      }
    }

    // Merge matching everyday English words (e.g. typing "s" or "st" or "Student" shows student, students, school, study, etc.!)
    if (/^[a-zA-Z'-]+$/.test(q)) {
      const extraPrefix = [];
      const extraPool = Array.from(new Set([...Object.keys(CURATED_MYANMAR_PROFILES), ...COMMON_EVERYDAY_WORDS]));
      for (let i = 0; i < extraPool.length; i++) {
        const w = extraPool[i];
        if (seenWords.has(w)) continue;
        const cp = CURATED_MYANMAR_PROFILES[w];
        const previewLine = cp ? `(${cp.posShort}) ${cp.shortMy}` : '';
        if (w === q) {
          exact.unshift({ id: 'online:' + w, word: w, lower: w, pos: cp ? cp.posShort : '', myShort: cp ? cp.shortMy : '', myanmar: previewLine, definition: '', isEverydaySuggestion: true });
          seenWords.add(w);
        } else if (w.startsWith(q)) {
          extraPrefix.push({ id: 'online:' + w, word: w, lower: w, pos: cp ? cp.posShort : '', myShort: cp ? cp.shortMy : '', myanmar: previewLine, definition: '', isEverydaySuggestion: true });
          seenWords.add(w);
        }
      }
      // Sort combined prefix list alphabetically so typing "s" lists ALL S-words cleanly from A to Z!
      const combinedPrefix = prefix.concat(extraPrefix).sort((a, b) => a.lower.localeCompare(b.lower));
      return exact.concat(combinedPrefix, wordBoundary, containsWord, containsDef);
    }

    return exact.concat(prefix, wordBoundary, containsWord, containsDef);
  }

  function renderDropdown() {
    const q = state.query.trim();
    if (!q) {
      els.searchDropdown.classList.add('hidden');
      state.dropdownIndex = -1;
      return;
    }

    const matches = getFilteredEntries(q, 'ALL').slice(0, 10);
    const hasExactOffline = DICT_MAP.has(q.toLowerCase());
    const isEnglishQuery = /^[a-zA-Z][a-zA-Z\s'-]{0,38}$/.test(q);
    els.searchDropdown.innerHTML = '';

    // If user typed a single/exact English word not present as an exact headword in the PDF
    // (e.g. "student", "teacher", "school"), put exact word lookup FIRST!
    if (state.settings.onlineFallback && !hasExactOffline && isEnglishQuery) {
      const exactItem = document.createElement('div');
      exactItem.className = 'dropdown-item' + (state.dropdownIndex === 0 ? ' active' : '');
      exactItem.setAttribute('role', 'option');
      exactItem.innerHTML = `
        <div class="dropdown-main">
          <div class="dropdown-word">${escapeHtml(q)}</div>
          <div class="dropdown-preview">"${escapeHtml(q)}" စကားလုံးတစ်လုံးတည်း၏ အင်္ဂလိပ် + မြန်မာ အဓိပ္ပာယ်နှင့် British အသံထွက် ကြည့်မည်</div>
        </div>
        <span class="dropdown-pos">Exact Word</span>
      `;
      exactItem.addEventListener('click', () => {
        els.searchDropdown.classList.add('hidden');
        lookupWordOnline(q);
      });
      els.searchDropdown.appendChild(exactItem);
    }

    if (matches.length === 0 && els.searchDropdown.children.length === 0) {
      const item = document.createElement('div');
      item.className = 'dropdown-item';
      item.innerHTML = `
        <div class="dropdown-main">
          <div class="dropdown-word">Search "${escapeHtml(q)}"</div>
          <div class="dropdown-preview">အင်္ဂလိပ် + မြန်မာ ရှာဖွေရန် နှိပ်ပါ</div>
        </div>
        <span class="dropdown-pos">Lookup</span>
      `;
      item.addEventListener('click', () => {
        els.searchDropdown.classList.add('hidden');
        lookupWordOnline(q);
      });
      els.searchDropdown.appendChild(item);
      els.searchDropdown.classList.remove('hidden');
      return;
    }

    const offset = (!hasExactOffline && state.settings.onlineFallback && isEnglishQuery) ? 1 : 0;
    matches.forEach((entry, idx) => {
      const item = document.createElement('div');
      item.className = 'dropdown-item' + ((idx + offset) === state.dropdownIndex ? ' active' : '');
      item.setAttribute('role', 'option');
      const preview = entry.myanmar || entry.definition;
      item.innerHTML = `
        <div class="dropdown-main">
          <div class="dropdown-word">${highlightMatch(entry.word, q)}${entry.homograph ? ` <sup>${escapeHtml(entry.homograph)}</sup>` : ''}</div>
          <div class="dropdown-preview">${escapeHtml(preview.slice(0, 110))}</div>
        </div>
        ${entry.pos ? `<span class="dropdown-pos">${escapeHtml(entry.pos)}</span>` : ''}
      `;
      item.addEventListener('click', () => {
        els.searchDropdown.classList.add('hidden');
        selectEntry(entry);
      });
      els.searchDropdown.appendChild(item);
    });

    els.searchDropdown.classList.remove('hidden');
  }

  // =========================================================================
  // Online Fallback Lookup (for everyday general English words outside PDF)
  // =========================================================================
  async function lookupWordOnline(word) {
    const clean = word.trim();
    if (!clean) return;
    // 0. If the word already exists offline in DICT or CURATED_MYANMAR_PROFILES / PREPOSITION_QUICK_MAP, serve it INSTANTLY!
    const lowClean = clean.toLowerCase();
    const offlineExact = DICT_MAP.get(lowClean);
    if (offlineExact) {
      selectEntry(offlineExact);
      return;
    }
    if (CURATED_MYANMAR_PROFILES[lowClean] || PREPOSITION_QUICK_MAP[lowClean]) {
      const cp = CURATED_MYANMAR_PROFILES[lowClean];
      const pp = PREPOSITION_QUICK_MAP[lowClean];
      const instantEntry = {
        id: 'curated:' + lowClean,
        word: clean,
        lower: lowClean,
        homograph: '',
        pos: cp ? cp.posShort : 'prep',
        phonetic: cp ? cp.ipa : (pp ? pp.ipa : ''),
        related: '',
        definition: cp ? (cp.senses ? cp.senses.map((s, i) => `${i + 1} (${cp.posShort}) ${s.en}`).join('\n') : cp.expandedMy) : pp.en,
        examples: cp ? cp.sentences.map((s) => s.en) : [],
        synonyms: cp ? (cp.synonyms || []) : [],
        myShort: cp ? cp.shortMy : pp.my,
        myanmar: cp ? cp.expandedMy : pp.my,
        seeAlso: getFilteredEntries(clean, 'ALL').slice(0, 6).map((e) => e.word),
        page: 0,
        isOnline: false
      };
      selectEntry(instantEntry);
      return;
    }

    if (!state.settings.onlineFallback) {
      showToast('Online lookup is turned off in Settings.');
      return;
    }

    els.welcomeView.classList.add('hidden');
    els.wordDetailView.classList.remove('hidden');
    const richSense1Block = (Array.isArray(quickMy.senses) && quickMy.senses.length > 0)
      ? buildRichSense1Block(entry, quickMy, quickMy.senses[0])
      : buildRichSense1Block(entry, quickMy, null);

    els.wordDetailView.innerHTML = `
      <div class="list-empty-state">
        <h3>Searching "${escapeHtml(clean)}"...</h3>
        <p>အင်္ဂလိပ်နှင့် မြန်မာ အဓိပ္ပာယ်များ ရှာဖွေနေပါသည်...</p>
      </div>
    `;

    try {
      // Handle Myanmar-to-English search directly! (e.g. typing "ကျောင်းသား" or "ပျော်ရွှင်သော")
      const isMyanmarInput = /[\u1000-\u109F]/.test(clean);
      let lookupTarget = clean;
      let myQueryOriginal = '';
      if (isMyanmarInput) {
        myQueryOriginal = clean;
        const myToEnRes = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=my&tl=en&dt=t&q=${encodeURIComponent(clean)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (myToEnRes && myToEnRes[0]) {
          const enTranslated = myToEnRes[0].map((s) => s[0]).join('').trim();
          if (enTranslated) {
            const exactEnOffline = DICT_MAP.get(enTranslated.toLowerCase());
            if (exactEnOffline) {
              selectEntry(exactEnOffline);
              return;
            }
            lookupTarget = enTranslated;
          }
        }
      }

      const [dictRes, myWordRes] = await Promise.allSettled([
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lookupTarget)}`).then((r) => (r.ok ? r.json() : null)),
        fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=my&dt=t&dt=bd&q=${encodeURIComponent(lookupTarget)}`).then((r) => (r.ok ? r.json() : null))
      ]);

      let pos = '';
      let allPos = [];
      let phonetic = '';
      let defLines = [];
      let apiExamples = [];
      let apiSynonyms = [];
      let apiAntonyms = [];

      if (dictRes.status === 'fulfilled' && Array.isArray(dictRes.value) && dictRes.value[0]) {
        const d0 = dictRes.value[0];
        phonetic = d0.phonetic || (d0.phonetics && d0.phonetics.find((p) => p.text)?.text) || '';
        const meanings = d0.meanings || [];
        if (meanings[0]) pos = meanings[0].partOfSpeech || '';
        allPos = meanings.map((m) => m.partOfSpeech).filter(Boolean);
        let senseNum = 1;
        meanings.slice(0, 3).forEach((m) => {
          if (Array.isArray(m.synonyms)) apiSynonyms.push(...m.synonyms);
          if (Array.isArray(m.antonyms)) apiAntonyms.push(...m.antonyms);
          (m.definitions || []).slice(0, 2).forEach((d) => {
            let line = `${senseNum} (${m.partOfSpeech}) ${d.definition}`;
            if (d.example) apiExamples.push(d.example);
            if (Array.isArray(d.synonyms)) apiSynonyms.push(...d.synonyms);
            if (Array.isArray(d.antonyms)) apiAntonyms.push(...d.antonyms);
            defLines.push(line);
            senseNum++;
          });
        });
      }

      // Backup API: Datamuse dictionary definitions if dictionaryapi.dev didn't find the word (e.g. rare/modern/inflected words)
      if (defLines.length === 0 && /^[a-zA-Z'-]+$/.test(lookupTarget)) {
        try {
          const dmRes = await fetch(`https://api.datamuse.com/words?sp=${encodeURIComponent(lookupTarget)}&md=dp&max=1`).then((r) => (r.ok ? r.json() : null));
          if (Array.isArray(dmRes) && dmRes[0] && Array.isArray(dmRes[0].defs) && dmRes[0].defs.length > 0) {
            dmRes[0].defs.slice(0, 3).forEach((rawD, idx) => {
              const parts = rawD.split('\t');
              const pCode = parts[0] || 'n';
              const dText = (parts[1] || rawD).trim();
              if (!pos) pos = pCode;
              allPos.push(pCode);
              defLines.push(`${idx + 1} (${pCode}) ${dText}`);
            });
          }
        } catch {}
      }

      let myHead = myQueryOriginal;
      let extraMyList = [];
      let onlinePosLines = [];
      if (myWordRes.status === 'fulfilled' && myWordRes.value) {
        if (!myHead && myWordRes.value[0]) {
          myHead = myWordRes.value[0].map((s) => s[0]).join('').trim();
        }
        // Extract ALL 2-3 multi-POS blocks (noun, verb, adj, adv, prep) from Google Bilingual Dictionary (dt=bd)!
        if (Array.isArray(myWordRes.value[1]) && myWordRes.value[1].length > 0) {
          myWordRes.value[1].slice(0, 3).forEach((blk, bIdx) => {
            const bPos = getPosShortCode(blk[0] || '', lookupTarget);
            const bTerms = Array.isArray(blk[1]) ? blk[1].slice(0, 6) : [];
            if (bIdx === 0) {
              if (!pos && blk[0]) pos = blk[0];
              extraMyList = bTerms;
            }
            if (bTerms.length > 0 && !onlinePosLines.some((x) => x.pos === bPos)) {
              onlinePosLines.push({
                pos: bPos,
                my: normalizeMyanmarByPos(bTerms.join('၊ '), bPos, lookupTarget)
              });
            }
          });
        }
      }

      // If still no English definition (e.g. phrase or name), check stemmed offline word OR generate a clear bilingual definition
      if (defLines.length === 0) {
        const stemHits = getStemCandidates(lookupTarget).map((st) => DICT_MAP.get(st)).filter(Boolean);
        if (stemHits.length > 0) {
          const base = stemHits[0];
          if (!pos) pos = base.pos;
          if (!phonetic) phonetic = base.phonetic;
          defLines.push(`Form of "${base.word}": ${base.definition}`);
          if (Array.isArray(base.examples)) apiExamples.push(...base.examples.slice(0, 2));
        } else {
          defLines.push(myHead ? `English expression "${lookupTarget}" meaning "${myHead}" in Myanmar.` : `English term "${lookupTarget}".`);
        }
      }

      const fullEn = defLines.join('\n');
      let myDef = extraMyList.length > 0 ? extraMyList.join('၊ ') : myHead;
      if (defLines.length > 0) {
        try {
          const trRes = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=my&dt=t&q=${encodeURIComponent(fullEn.slice(0, 1400))}`);
          if (trRes.ok) {
            const trJson = await trRes.json();
            const translatedDef = (trJson[0] || []).map((s) => s[0]).join('');
            if (translatedDef) myDef = myDef ? `${myDef}\n${translatedDef}` : translatedDef;
          }
        } catch {}
      }

      const relatedMatches = getFilteredEntries(lookupTarget, 'ALL').slice(0, 6).map((e) => e.word);
      const posShortCode = getPosShortCode(pos, lookupTarget);
      const rawShortCombined = extraMyList.length > 0 ? extraMyList.join('၊ ') : myHead;
      const normalizedHead = normalizeMyanmarByPos(rawShortCombined, posShortCode, lookupTarget);
      const fallbackMyDesc = normalizedHead || `"${lookupTarget}" (${posShortCode}) ၏ အဓိပ္ပာယ်ကို အထက်ပါ English Explanation တွင် ဖတ်ရှုလေ့လာနိုင်ပါသည်။`;
      const onlineEntry = {
        id: 'online:' + lookupTarget.toLowerCase(),
        word: lookupTarget,
        lower: lookupTarget.toLowerCase(),
        homograph: '',
        pos: posShortCode,
        allPos,
        posLines: onlinePosLines,
        phonetic,
        related: '',
        definition: fullEn,
        examples: apiExamples,
        synonyms: apiSynonyms,
        antonyms: apiAntonyms,
        myShort: normalizedHead || '',
        myanmar: myDef ? (normalizedHead && !myDef.startsWith(normalizedHead) ? `${normalizedHead}\n${myDef}` : myDef) : fallbackMyDesc,
        seeAlso: relatedMatches,
        page: 0,
        isOnline: true
      };
      state.activeOnlineEntry = onlineEntry;
      state.selectedId = onlineEntry.id;
      if (window.innerWidth <= 768) {
        document.body.classList.add('mobile-detail-open');
        try { window.history.pushState({ agxWord: onlineEntry.id }, ''); } catch {}
      }
      renderWordDetail(onlineEntry);
      if (state.settings.autoSpeak) speakBritish(onlineEntry.word);
    } catch {
      // Even when offline, show a clean single-word card so the user can STILL listen to British pronunciation of that exact word!
      const relatedMatches = getFilteredEntries(clean, 'ALL').slice(0, 6).map((e) => e.word);
      const curated = CURATED_MYANMAR_PROFILES[clean.toLowerCase()];
      const offlineWordEntry = {
        id: 'online:' + clean.toLowerCase(),
        word: clean,
        lower: clean.toLowerCase(),
        homograph: '',
        pos: curated ? curated.posShort : '',
        phonetic: '',
        related: '',
        definition: `"${clean}" is an everyday English word. Connect to the internet for additional online dictionary senses, or tap the Myanmar meaning bar above for detailed explanation and example sentences.`,
        myShort: curated ? curated.shortMy : '',
        myanmar: curated ? curated.expandedMy : `"${clean}" စကားလုံး၏ British / American အသံထွက်ကို ချက်ချင်းနားထောင်နိုင်ပြီး အင်တာနက်ဖွင့်ထားပါက အပြည့်အစုံ ရှာဖွေနိုင်ပါသည်။`,
        seeAlso: relatedMatches,
        page: 0,
        isOnline: true
      };
      state.activeOnlineEntry = offlineWordEntry;
      state.selectedId = offlineWordEntry.id;
      if (window.innerWidth <= 768) {
        document.body.classList.add('mobile-detail-open');
        try { window.history.pushState({ agxWord: offlineWordEntry.id }, ''); } catch {}
      }
      renderWordDetail(offlineWordEntry);
    }
  }

  // =========================================================================
  // Rendering: Sidebar, Detail, WOTD, Featured
  // =========================================================================
  function buildAlphabetBar() {
    const letters = ['ALL', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];
    els.alphabetBar.innerHTML = '';
    letters.forEach((ltr) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'alpha-btn' + (state.letter === ltr ? ' active' : '');
      btn.textContent = ltr === 'ALL' ? 'All' : ltr;
      btn.addEventListener('click', () => {
        state.letter = ltr;
        state.tab = 'browse';
        state.listLimit = 80;
        syncTabUI();
        els.alphabetBar.querySelectorAll('.alpha-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderSidebarList();
      });
      els.alphabetBar.appendChild(btn);
    });
  }

  function renderSidebarList() {
    els.savedSortSelect.classList.toggle('hidden', state.tab !== 'saved');
    els.clearHistoryQuickBtn.classList.toggle('hidden', state.tab !== 'history' || state.history.length === 0);

    const sidebarPane = $('sidebarPane');
    const isBlankHome = (state.tab === 'browse' && state.query.trim() === '');
    const hideWelcomeOnMobile = isBlankHome || (window.innerWidth <= 960 && (state.tab === 'saved' || state.tab === 'history'));
    if (sidebarPane) sidebarPane.classList.toggle('blank-home', isBlankHome);
    if (els.welcomeView) els.welcomeView.classList.toggle('blank-home', hideWelcomeOnMobile);

    // Keep home screen completely clean/empty until user types a word to search
    if (isBlankHome) {
      els.wordListContainer.innerHTML = '';
      els.resultsSummary.textContent = '';
      return;
    }

    let items = [];
    if (state.tab === 'browse') {
      items = getFilteredEntries(state.query, state.letter);
      els.resultsSummary.textContent = `${items.length.toLocaleString()} result(s) for "${state.query.trim()}"`;
    } else if (state.tab === 'saved') {
      let savedEntries = state.saved
        .map((s) => {
          const found = DICT.find((d) => d.id === s.id) || s.cachedEntry;
          return found ? { ...found, savedAt: s.savedAt } : null;
        })
        .filter(Boolean);

      if (state.query.trim()) {
        const q = state.query.trim().toLowerCase();
        savedEntries = savedEntries.filter((e) => e.lower.includes(q) || (e.myanmar || '').toLowerCase().includes(q));
      }
      if (state.savedSort === 'az') savedEntries.sort((a, b) => a.lower.localeCompare(b.lower));
      else if (state.savedSort === 'za') savedEntries.sort((a, b) => b.lower.localeCompare(a.lower));
      else savedEntries.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));

      items = savedEntries;
      els.resultsSummary.textContent = `${items.length} saved word(s) · သိမ်းထားသော စကားလုံးများ`;
    } else if (state.tab === 'history') {
      items = state.history
        .map((h) => DICT.find((d) => d.id === h.id))
        .filter(Boolean);
      els.resultsSummary.textContent = `${items.length} recent lookup(s)`;
    }

    const container = els.wordListContainer;
    container.innerHTML = '';

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'list-empty-state';
      if (state.tab === 'saved') {
        empty.innerHTML = `<p>သိမ်းဆည်းထားသော စကားလုံး မရှိသေးပါ။<br/>ကြိုက်နှစ်သက်သော စကားလုံးများကို <strong>Save</strong> ခလုတ်နှိပ်၍ သိမ်းထားနိုင်ပါသည်။</p>`;
      } else if (state.tab === 'history') {
        empty.innerHTML = `<p>မကြာသေးမီ ရှာဖွေထားသော စကားလုံး မရှိသေးပါ။</p>`;
      } else {
        empty.innerHTML = `
          <p>"${escapeHtml(state.query)}" ကို Offline PDF အဘိဓာန်ထဲတွင် မတွေ့ပါ။</p>
          ${state.settings.onlineFallback && state.query.trim() ? `<button type="button" class="primary-btn" id="inlineOnlineBtn">Search Online (အွန်လိုင်း ရှာမည်)</button>` : ''}
        `;
      }
      container.appendChild(empty);
      const inlineBtn = $('inlineOnlineBtn');
      if (inlineBtn) inlineBtn.addEventListener('click', () => lookupWordOnline(state.query));
      return;
    }

    const visible = items.slice(0, state.listLimit);
    const frag = document.createDocumentFragment();

    // In browse tab, if user searched an English word not already an exact match at index 0,
    // show an instant lookup row at the top; for Myanmar reverse queries that already have strong offline hits
    // (e.g. "ဆရာ" -> teacher), show the matching English dictionary entries immediately at the very top!
    const trimmedQ = state.query.trim();
    const isMyQuery = /[\u1000-\u109F]/.test(trimmedQ);
    const alreadyHasExact = items.length > 0 && (items[0].lower === trimmedQ.toLowerCase() || (isMyQuery && items.length > 0));
    if (state.tab === 'browse' && trimmedQ && !alreadyHasExact) {
      const isEng = /[a-zA-Z]/.test(trimmedQ);
      const exactRow = document.createElement('div');
      exactRow.className = 'word-list-item' + (state.selectedId === ('online:' + trimmedQ.toLowerCase()) ? ' selected' : '');
      exactRow.innerHTML = `
        <div class="wli-content">
          <div class="wli-top">
            <span class="wli-word">${escapeHtml(trimmedQ)}</span>
            <span class="wli-pos">Lookup</span>
          </div>
          <div class="wli-my">"${escapeHtml(trimmedQ)}" ၏ အင်္ဂလိပ် + မြန်မာ အဓိပ္ပာယ် ချက်ချင်းရှာရန် နှိပ်ပါ</div>
        </div>
        ${isEng ? `
          <div class="wli-actions">
            <button type="button" class="wli-icon-btn wli-speak" title="Pronounce ${escapeHtml(trimmedQ)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              </svg>
            </button>
          </div>
        ` : ''}
      `;
      exactRow.addEventListener('click', (ev) => {
        if (ev.target.closest('.wli-speak')) {
          ev.stopPropagation();
          speakBritish(trimmedQ);
          return;
        }
        lookupWordOnline(trimmedQ);
      });
      frag.appendChild(exactRow);
    }

    visible.forEach((entry) => {
      const row = document.createElement('div');
      row.className = 'word-list-item' + (state.selectedId === entry.id ? ' selected' : '');
      row.setAttribute('role', 'listitem');

      const qInfo = getQuickMyanmarInfo(entry);
      const myLine = entry.isEverydaySuggestion
        ? (entry.myanmar || '')
        : (Array.isArray(qInfo.posLines) && qInfo.posLines.length > 1
            ? qInfo.posLines.map((pl) => `(${pl.pos}) ${pl.my.split('၊')[0].trim()}`).join(' · ')
            : (qInfo.shortMy ? `(${qInfo.posShort}) ${qInfo.shortMy}` : ''));

      row.innerHTML = `
        <div class="wli-content">
          <div class="wli-top">
            <span class="wli-word">${state.query && !/[\u1000-\u109F]/.test(state.query) ? highlightMatch(entry.word, state.query) : escapeHtml(entry.word)}</span>
            ${entry.homograph ? `<span class="wli-homograph">${escapeHtml(entry.homograph)}</span>` : ''}
          </div>
          ${myLine ? `<div class="wli-my">${state.query && /[\u1000-\u109F]/.test(state.query) ? highlightMatch(myLine, state.query) : escapeHtml(myLine)}</div>` : ''}
        </div>
        <div class="wli-actions">
          <button type="button" class="wli-icon-btn wli-speak" title="Pronounce ${escapeHtml(entry.word)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
          </button>
        </div>
      `;

      row.addEventListener('click', (ev) => {
        if (ev.target.closest('.wli-speak')) {
          ev.stopPropagation();
          speakBritish(entry.word);
          return;
        }
        if (entry.isEverydaySuggestion) {
          els.searchInput.value = entry.word;
          state.query = entry.word;
          lookupWordOnline(entry.word);
        } else {
          selectEntry(entry);
        }
      });

      frag.appendChild(row);
    });

    container.appendChild(frag);

    if (items.length > state.listLimit) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'load-more-btn';
      moreBtn.textContent = `Show more (${(items.length - state.listLimit).toLocaleString()} remaining)`;
      moreBtn.addEventListener('click', () => {
        state.listLimit += 100;
        renderSidebarList();
      });
      container.appendChild(moreBtn);
    }
  }

  function selectEntry(entry) {
    if (!entry) return;
    state.selectedId = entry.id;
    state.activeOnlineEntry = entry.isOnline ? entry : null;
    if (!entry.isOnline) addToHistory(entry);
    renderWordDetail(entry);
    renderSidebarList();
    if (state.settings.autoSpeak) {
      const qClean = (state.query || '').trim();
      const target = (qClean && /^[a-zA-Z'-]+$/.test(qClean) && entry.lower.includes(qClean.toLowerCase())) ? qClean : entry.word;
      speakBritish(target, els.wordDetailView.querySelector('#detailSpeakBtn'));
    }
    if (window.innerWidth <= 768) {
      document.body.classList.add('mobile-detail-open');
      try { window.history.pushState({ agxWord: entry.id }, ''); } catch {}
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.innerWidth <= 960) {
      els.wordDetailView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderWordDetail(entry) {
    els.welcomeView.classList.add('hidden');
    els.wordDetailView.classList.remove('hidden');

    const saved = isWordSaved(entry.id);
    const posKey = (entry.pos || '').split(/[\s/,]/)[0].toLowerCase();
    const posMy = POS_MYANMAR[posKey] || '';
    const dm = state.settings.displayMode;
    const showEn = dm !== 'my-only';
    const showMy = dm !== 'en-only';
    const stackClass = dm === 'my-first' ? 'explanations-stack myanmar-first' : 'explanations-stack';

    const enHtml = formatEnglishDefinition(entry.definition);
    const myHtml = formatMyanmarDefinition(entry.myanmar);
    const quickMy = getQuickMyanmarInfo(entry);
    const allExList = getBasicExamplesForEntry(entry);
    const matchedPosKeys = detectEntryPosKeys(entry);
    const activePosKey = matchedPosKeys[0] || 'noun';

    // "Did you mean...?" helper if user typed a small typo like "Tescher" -> "teacher"
    let didYouMeanHtml = '';
    let dymSuggestion = '';
    if (entry.isOnline && entry.definition.startsWith('General English term:')) {
      dymSuggestion = findSpellingSuggestion(entry.word);
      if (dymSuggestion) {
        didYouMeanHtml = `
          <div class="did-you-mean-box">
            <span>Did you mean (စာလုံးပေါင်း ပြင်ရှာမလား):</span>
            <button type="button" class="dym-btn" id="dymJumpBtn">${escapeHtml(dymSuggestion)}</button>
          </div>
        `;
      }
    }

    const renderPosDetailInner = (posKey) => {
      const item = EIGHT_PARTS_OF_SPEECH.find((p) => p.key === posKey) || EIGHT_PARTS_OF_SPEECH[0];
      const isMatch = matchedPosKeys.includes(item.key);
      return `
        <h4 class="pos8-detail-title">${item.name} (${item.my})${isMatch ? ` &mdash; "${escapeHtml(entry.word)}" ၏ ဝါစင်္ဂ` : ''}</h4>
        <p class="pos8-detail-en">${escapeHtml(item.defEn)}</p>
        <p class="pos8-detail-my">${escapeHtml(item.defMy)}</p>
        <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;">Word Functions &middot; စကားလုံး၏ လုပ်ဆောင်ချက်များ</div>
        <ul class="function-list">
          ${item.functions.map((fn) => `
            <li class="function-item">
              <div class="function-item-head">${escapeHtml(fn.role)} <span>(${escapeHtml(fn.roleMy)})</span></div>
              <p class="function-item-desc">${escapeHtml(fn.desc)}</p>
              <p class="function-item-ex">Example: "${escapeHtml(fn.ex)}"</p>
            </li>
          `).join('')}
        </ul>
      `;
    };

    const pos8CardHtml = `
      <section class="pos8-card">
        <div class="card-label-row" style="margin-bottom:4px;">
          <span class="lang-pill en-pill">8 Parts of Speech</span>
          <span style="font-size:11.5px;color:var(--text-muted);font-family:var(--font-myanmar);">ဝါစင်္ဂ ၈ မျိုး</span>
        </div>
        <div class="pos8-grid" id="pos8Grid">
          ${EIGHT_PARTS_OF_SPEECH.map((p) => {
            const isMatched = matchedPosKeys.includes(p.key);
            const isSelected = p.key === activePosKey;
            const shortCode = getPosShortCode(p.key);
            return `
              <button type="button" class="pos8-chip ${isMatched ? 'matched' : ''} ${isSelected ? 'selected' : ''}" data-pos8-key="${p.key}">
                <strong>(${shortCode}) ${p.name}</strong>
                <small>${p.my}</small>
              </button>
            `;
          }).join('')}
        </div>
        <div class="pos8-detail-box" id="pos8DetailBox">
          ${renderPosDetailInner(activePosKey)}
        </div>
      </section>
    `;

    const renderExRow = (sentence, idx) => `
      <div class="example-item">
        <div class="example-text-wrap">
          <p class="example-en">${highlightExampleWord(sentence, entry.word)}</p>
          <p class="example-my hidden" data-ex-my="${idx}"></p>
        </div>
        <button type="button" class="example-speak-btn" data-ex-speak="${idx}" title="Listen to this example">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          </svg>
        </button>
      </div>
    `;
    const expandedWf = buildExpandedWordFunctions(entry, activePosKey);
    const wfBlockHtml = `
      <div class="word-functions-block">
        <div class="wf-header">
          <div class="wf-title">Word Functions &amp; Detailed Definitions <span>စကားလုံး၏ အကျယ် လုပ်ဆောင်ချက်များ</span></div>
        </div>
        <div class="wf-overview-box">
          <p class="wf-overview-en">${escapeHtml(expandedWf.overviewEn)}</p>
          <p class="wf-overview-my">${escapeHtml(expandedWf.overviewMy)}</p>
        </div>
        ${(expandedWf.forms.length > 0 || expandedWf.synonyms.length > 0 || expandedWf.collocations.length > 0) ? `
          <div class="wf-meta-chips">
            ${expandedWf.forms.map((f) => `<span class="wf-chip">${escapeHtml(f)}</span>`).join('')}
            ${expandedWf.synonyms.map((s) => `<span class="wf-chip syn">Syn: ${escapeHtml(s)}</span>`).join('')}
            ${expandedWf.collocations.map((c) => `<span class="wf-chip">${escapeHtml(c)}</span>`).join('')}
          </div>
        ` : ''}
        <div class="wf-card-list">
          ${expandedWf.roles.map((r, ri) => `
            <div class="wf-card">
              <div class="wf-card-top">
                <div class="wf-card-role">${escapeHtml(r.role)} <small>(${escapeHtml(r.roleMy)})</small></div>
                <span class="wf-pattern-pill">${escapeHtml(r.pattern)}</span>
              </div>
              <p class="wf-desc-en">${escapeHtml(r.descEn)}</p>
              <p class="wf-desc-my">${escapeHtml(r.descMy)}</p>
              <div class="wf-example-line">
                <span>${highlightExampleWord(r.ex, entry.word)}</span>
                <button type="button" class="example-speak-btn" data-wf-speak="${ri}" title="Listen to example">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                  </svg>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const examplesHtml = allExList.length > 0 ? `
      <div class="examples-block">
        <div class="examples-header">
          <div class="examples-title">Example Sentences <span class="ex-my-sub">ဥပမာ ဝါကျများ</span></div>
          <div class="card-mini-actions">
            <button type="button" class="mini-action-btn" id="translateExamplesBtn">🇲🇲 Translate</button>
            <button type="button" class="mini-action-btn" id="readAllExamplesBtn">🔊 Read All</button>
          </div>
        </div>
        <div class="example-list">
          ${allExList.map((s, i) => renderExRow(s, i)).join('')}
        </div>
      </div>
    ` : '';
    const validRefs = (entry.seeAlso || []).filter((ref) => ref && ref.trim().length > 1);
    const userNote = state.notes[entry.id] || '';

    // Determine exact single word to pronounce:
    // If user searched a specific single English word (e.g. "student" or "teacher") and opened a compound phrase containing it,
    // pronounce ONLY that searched single word! Otherwise pronounce the entry's headword (first word/headword).
    const qClean = (state.query || '').trim();
    const isSingleQueryMatch = qClean && /^[a-zA-Z'-]+$/.test(qClean) && entry.lower.includes(qClean.toLowerCase()) && entry.lower !== qClean.toLowerCase();
    const primarySpeakTarget = isSingleQueryMatch ? qClean : entry.word;

    const hasEntrySyn = Array.isArray(entry.synonyms) && entry.synonyms.length > 0;
    const hasEntryAnt = Array.isArray(entry.antonyms) && entry.antonyms.length > 0;
    const synAntHit = (!hasEntrySyn && !hasEntryAnt) ? getOfflineSynAnt(entry.lower) : { syn: [], ant: [] };
    const seenSyn = new Set();
    const combinedSynonyms = [
      ...(entry.synonyms || []),
      ...(hasEntrySyn ? [] : (synAntHit.syn || [])),
      ...(hasEntrySyn ? [] : (quickMy.synonyms || []))
    ].filter((w) => {
      const clean = (w || '').trim();
      const low = clean.toLowerCase();
      if (!low || low === entry.lower || seenSyn.has(low)) return false;
      seenSyn.add(low);
      return true;
    }).slice(0, 35);

    const seenAnt = new Set();
    const combinedAntonyms = [
      ...(entry.antonyms || []),
      ...(hasEntryAnt ? [] : (hasEntrySyn ? [] : (synAntHit.ant || [])))
    ].filter((w) => {
      const clean = (w || '').trim();
      const low = clean.toLowerCase();
      if (!low || low === entry.lower || seenSyn.has(low) || seenAnt.has(low)) return false;
      seenAnt.add(low);
      return true;
    }).slice(0, 20);

    const ipaDisplay = entry.phonetic || quickMy.ipa || '';
    const topIpaDisplay = entry.ipaShort || (ipaDisplay ? ipaDisplay.split(/\s*[;·]\s*/)[0].trim() : '');

    // Format concise Burmese summary separated cleanly with "။ " (e.g., တင်ပြသည်။ တိုက်တွန်းသည်။ စိတ်ထဲတွင်ပေါ်လာသည်။)
    const formatSummaryMy = (rawMy) => {
      const s = String(rawMy || '').trim();
      if (!s) return '';
      if (s.includes('။')) return s;
      const parts = s.split(/\s*[၊,]\s*/).map((x) => x.trim()).filter(Boolean);
      if (parts.length <= 1) return s.endsWith('။') ? s : s + '။';
      return parts.map((x) => (x.endsWith('။') ? x : x + '။')).join(' ');
    };

    // Helper: Myanmar numeral conversion (1 -> ၁။, 2 -> ၂။, 12 -> ၁၂။)
    const MY_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];
    const toMyNum = (n) => String(n).split('').map((ch) => (ch >= '0' && ch <= '9' ? MY_DIGITS[Number(ch)] : ch)).join('') + '။';

    // Helper: format English example sentence with headword bold highlight & italic (ie ...) note
    const formatLearnerEx = (txt, targetWord) => {
      const highlighted = highlightExampleWord(txt || '', targetWord || entry.word);
      return highlighted.replace(/\((ie\b[^)]*)\)/gi, '<span class="ld-ie-note">($1)</span>');
    };

    // Lightweight local cache for runtime auto-translated example sentences
    const EX_MY_CACHE_KEY = 'agx_dict_ex_my_cache_v1';
    let exMyCache = {};
    try { exMyCache = JSON.parse(localStorage.getItem(EX_MY_CACHE_KEY) || '{}') || {}; } catch (_) { exMyCache = {}; }

    // Collect audio targets & bilingual paired examples (English + Burmese directly underneath!)
    const ldAudioQueue = [];
    const autoTrTargets = [];
    const renderCircleExamplesHtml = (exArr, targetWord) => {
      if (!Array.isArray(exArr) || exArr.length === 0) return '';
      const pairs = exArr.map((x) => {
        if (typeof x === 'string') {
          const en = x.trim();
          return en ? { en, my: (exMyCache[en] || '').trim() } : null;
        }
        if (x && typeof x === 'object' && x.en) {
          const en = String(x.en).trim();
          const my = (x.my ? String(x.my).trim() : (exMyCache[en] || '').trim());
          return en ? { en, my } : null;
        }
        return null;
      }).filter(Boolean);
      if (pairs.length === 0) return '';

      return `
        <div class="ld-ex-list">
          ${pairs.map((pair) => {
            const speakIdx = ldAudioQueue.length;
            ldAudioQueue.push(pair.en);
            let autoIdxAttr = '';
            if (showMy && !pair.my) {
              const tIdx = autoTrTargets.length;
              autoTrTargets.push({ idx: tIdx, en: pair.en });
              autoIdxAttr = ` data-auto-tr-idx="${tIdx}"`;
            }
            return `
              <div class="ld-ex-row">
                <div class="ld-ex-main">
                  <p class="ld-ex-en"><span class="ld-circle-sep" aria-hidden="true">○</span> ${formatLearnerEx(pair.en, targetWord)}</p>
                  ${showMy ? `<p class="ld-ex-my${pair.my ? '' : ' hidden'}"${autoIdxAttr}>${escapeHtml(pair.my)}</p>` : ''}
                </div>
                <button type="button" class="example-speak-btn ld-speak-btn" data-ld-speak="${speakIdx}" title="Listen to example">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                  </svg>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;
    };

    // 1. Quick Summary lines (prefer curated qs, else quickMy.posLines, else shortMy)
    const quickSummaryLines = (Array.isArray(entry.quickSummary) && entry.quickSummary.length > 0)
      ? entry.quickSummary
      : ((Array.isArray(quickMy.posLines) && quickMy.posLines.length > 0)
        ? quickMy.posLines
        : (quickMy.shortMy ? [{ pos: quickMy.posShort, my: quickMy.shortMy }] : []));

    const inflectionsText = (entry.inflections || '').trim();

    // 2. Main Detailed Definitions HTML (Myanmar numerals ၁။, ၂။, ၃။ + (က)/(ခ) sub-patterns + ~ + italic labels + ○ examples)
    const learnerDefsList = Array.isArray(entry.learnerDefs) && entry.learnerDefs.length > 0
      ? entry.learnerDefs
      : ((Array.isArray(quickMy.senses) && quickMy.senses.length > 0)
        ? quickMy.senses.map((s, idx) => ({
            n: idx + 1,
            en: s.en || '',
            my: s.my || '',
            ex: s.example ? [s.example] : []
          }))
        : []);

    const mainDetailedDefsHtml = learnerDefsList.length > 0 ? `
      <section class="learner-main-defs">
        <div class="learner-def-heading">
          <strong class="ld-head-word">${escapeHtml(entry.word)}</strong>
          ${ipaDisplay ? `<span class="ld-head-ipa">${escapeHtml(ipaDisplay)}</span>` : ''}
          <em class="ld-head-pos">${escapeHtml(quickMy.posShort)}</em>
          ${inflectionsText ? `<span class="ld-head-inf">(${escapeHtml(inflectionsText)})</span>` : ''}
        </div>
        <div class="ld-sense-list">
          ${learnerDefsList.map((s, idx) => {
            const myNum = toMyNum(s.n || (idx + 1));
            const hasSubs = Array.isArray(s.subs) && s.subs.length > 0;
            return `
              <div class="ld-sense-item">
                <div class="ld-sense-head">
                  <span class="ld-my-num">${myNum}</span>
                  <div class="ld-sense-body">
                    ${!hasSubs ? `
                      <div class="ld-sense-meta">
                        ${s.pat ? `<span class="ld-pattern">${escapeHtml(s.pat)}</span>` : ''}
                        ${s.lbl ? `<em class="ld-label">${escapeHtml(s.lbl)}</em>` : ''}
                        ${showMy && s.my ? `<span class="ld-my-meaning">${escapeHtml(s.my)}</span>` : ''}
                      </div>
                      ${showEn && s.en ? `<p class="ld-en-gloss">${escapeHtml(s.en)}</p>` : ''}
                      ${renderCircleExamplesHtml(s.ex)}
                    ` : `
                      ${(s.pat || s.lbl || s.my) ? `
                        <div class="ld-sense-meta">
                          ${s.pat ? `<span class="ld-pattern">${escapeHtml(s.pat)}</span>` : ''}
                          ${s.lbl ? `<em class="ld-label">${escapeHtml(s.lbl)}</em>` : ''}
                          ${showMy && s.my ? `<span class="ld-my-meaning">${escapeHtml(s.my)}</span>` : ''}
                        </div>
                      ` : ''}
                      <div class="ld-sub-list">
                        ${s.subs.map((sub) => `
                          <div class="ld-sub-row">
                            <div class="ld-sense-meta">
                              ${sub.k ? `<span class="ld-sub-k">(${escapeHtml(sub.k)})</span>` : ''}
                              ${sub.pat ? `<span class="ld-pattern">${escapeHtml(sub.pat)}</span>` : ''}
                              ${sub.lbl ? `<em class="ld-label">${escapeHtml(sub.lbl)}</em>` : ''}
                              ${showMy && sub.my ? `<span class="ld-my-meaning">${escapeHtml(sub.my)}</span>` : ''}
                            </div>
                            ${showEn && sub.en ? `<p class="ld-en-gloss">${escapeHtml(sub.en)}</p>` : ''}
                            ${renderCircleExamplesHtml(sub.ex)}
                          </div>
                        `).join('')}
                      </div>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    ` : `
      <!-- Standard Bilingual Entry Fallback -->
      ${showEn ? `
        <div class="classic-en-sub" style="border-top:none;padding-top:0;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <strong style="font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:var(--accent);">English Explanation</strong>
            <div class="card-mini-actions">
              <button type="button" class="mini-action-btn" id="speakEnUkBtn">🔊 UK</button>
              <button type="button" class="mini-action-btn" id="speakEnUsBtn">🔊 USA</button>
              <button type="button" class="mini-action-btn" id="copyEnBtn">Copy</button>
            </div>
          </div>
          ${enHtml}
        </div>
      ` : ''}
      ${showMy ? `<div class="classic-def-text">${formatMyanmarDefinition(quickMy.expandedMy || entry.myanmar)}</div>` : ''}
    `;

    // 3. Derived Words, Phrasal Verbs ([PHRV]) & Idioms ([IDM]) Section with Square Marker ❏
    const derivedList = Array.isArray(entry.derivedWords) ? entry.derivedWords.filter((x) => x && x.w) : [];
    const phrvIdmList = Array.isArray(entry.phrvIdm) ? entry.phrvIdm.filter((x) => x && x.t) : [];
    const hasDrvOrPi = derivedList.length > 0 || phrvIdmList.length > 0;
    const phrvIdmEyebrow = (derivedList.length > 0 && phrvIdmList.length > 0)
      ? 'Derived Words, Phrasal Verbs & Idioms'
      : (derivedList.length > 0 ? 'Derived Words' : 'Phrasal Verbs & Idioms');

    const phrvIdmHtml = hasDrvOrPi ? `
      <section class="learner-phrv-idm-section" id="phrvIdmSection">
        <div class="pi-section-eyebrow">${phrvIdmEyebrow}</div>
        ${derivedList.map((dObj, dIdx) => {
          const dSenses = Array.isArray(dObj.senses) && dObj.senses.length > 0 ? dObj.senses : null;
          const dMulti = dSenses && dSenses.length > 1;
          return `
            <div class="pi-item drv-item" id="drv-${dIdx}">
              <div class="pi-head">
                <span class="pi-square" aria-hidden="true">❏</span>
                <button type="button" class="drv-link-btn classic-syn-link" data-ref="${escapeHtml(dObj.w)}">${escapeHtml(dObj.w)}</button>
                ${dObj.ipa ? `<span class="drv-ipa">${escapeHtml(dObj.ipa)}</span>` : ''}
                ${dObj.p ? `<em class="drv-pos">${escapeHtml(dObj.p)}</em>` : ''}
                ${dObj.lbl ? `<em class="ld-label">${escapeHtml(dObj.lbl)}</em>` : ''}
                ${(!dSenses && showMy && dObj.my) ? `<span class="ld-my-meaning">${escapeHtml(dObj.my)}</span>` : ''}
              </div>
              ${dSenses ? `
                <div class="pi-senses">
                  ${dSenses.map((ds, dsIdx) => `
                    <div class="pi-sense-row">
                      <div class="ld-sense-meta">
                        ${dMulti ? `<span class="ld-my-num pi-num">${toMyNum(dsIdx + 1)}</span>` : ''}
                        ${ds.pat ? `<span class="ld-pattern">${escapeHtml(ds.pat)}</span>` : ''}
                        ${ds.lbl ? `<em class="ld-label">${escapeHtml(ds.lbl)}</em>` : ''}
                        ${showMy && ds.my ? `<span class="ld-my-meaning">${escapeHtml(ds.my)}</span>` : ''}
                      </div>
                      ${renderCircleExamplesHtml(ds.ex, dObj.w)}
                    </div>
                  `).join('')}
                </div>
              ` : (Array.isArray(dObj.ex) && dObj.ex.length > 0 ? `<div class="pi-senses">${renderCircleExamplesHtml(dObj.ex, dObj.w)}</div>` : '')}
            </div>
          `;
        }).join('')}
        ${phrvIdmList.map((piObj, piIdx) => {
          const isPhrv = String(piObj.tag || '').toUpperCase() === 'PHRV';
          const tagLabel = isPhrv ? 'PHRV' : 'IDM';
          const sensesArr = Array.isArray(piObj.senses) ? piObj.senses : [];
          const multiSense = sensesArr.length > 1;
          const slug = String(piObj.t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          return `
            <div class="pi-item" data-pi-slug="${escapeHtml(slug)}" id="pi-${piIdx}">
              <div class="pi-head">
                <span class="pi-square" aria-hidden="true">❏</span>
                <button type="button" class="drv-link-btn pi-title-btn classic-syn-link" data-ref="${escapeHtml(piObj.t)}">${escapeHtml(piObj.t)}</button>
                <span class="pi-badge ${isPhrv ? 'pi-badge-phrv' : 'pi-badge-idm'}">[${tagLabel}]</span>
                ${piObj.lbl ? `<em class="ld-label">${escapeHtml(piObj.lbl)}</em>` : ''}
                ${piObj.xref ? `<button type="button" class="pi-xref-btn" data-pi-xref="${escapeHtml(piObj.xref)}">${escapeHtml(piObj.xref)}</button>` : ''}
              </div>
              <div class="pi-senses">
                ${sensesArr.map((ps, psIdx) => `
                  <div class="pi-sense-row" data-pi-sense="${psIdx + 1}">
                    <div class="ld-sense-meta">
                      ${multiSense ? `<span class="ld-my-num pi-num">${toMyNum(psIdx + 1)}</span>` : ''}
                      ${ps.lbl ? `<em class="ld-label">${escapeHtml(ps.lbl)}</em>` : ''}
                      ${showMy && ps.my ? `<span class="ld-my-meaning">${escapeHtml(ps.my)}</span>` : ''}
                      ${ps.xref ? `<button type="button" class="pi-xref-btn" data-pi-xref="${escapeHtml(ps.xref)}">${escapeHtml(ps.xref)}</button>` : ''}
                    </div>
                    ${renderCircleExamplesHtml(ps.ex, entry.word)}
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </section>
    ` : '';

    // 4. More Examples Pattern Section (bracketed pattern labels in bullet points: • [pattern] : example)
    const moreExampleItems = (Array.isArray(entry.morePatterns) && entry.morePatterns.length > 0)
      ? entry.morePatterns.map((mObj) => ({
          pattern: (mObj.p || '').trim(),
          en: (mObj.ex || mObj.en || '').trim(),
          my: (mObj.my || '').trim()
        })).filter((x) => x.en)
      : quickMy.sentences.map((sObj) => ({
          pattern: `[${entry.word} in context]`,
          en: (sObj.en || '').trim(),
          my: (sObj.my || '').trim()
        })).filter((x) => x.en);

    els.wordDetailView.innerHTML = `
      <!-- Clean Classic Blue Detail Action Bar (< Search | ★ | 🔊 | Share) -->
      <div class="detail-blue-bar">
        <button type="button" class="detail-blue-back" id="mobileBackBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          <span>Search</span>
        </button>

        <div class="detail-blue-actions">
          <button type="button" id="detailBarSaveBtn" class="detail-bar-action ${saved ? 'saved' : ''}" title="${saved ? 'Saved' : 'Save word'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
          </button>
          <button type="button" id="detailBarSpeakBtn" class="detail-bar-action" title="Listen (${state.settings.voiceAccent === 'us' ? 'USA' : 'UK'})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
          </button>
          <button type="button" id="detailBarCopyBtn" class="detail-bar-action" title="Copy word & meaning">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="18" cy="5" r="3"></circle>
              <circle cx="6" cy="12" r="3"></circle>
              <circle cx="18" cy="19" r="3"></circle>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
            </svg>
          </button>
        </div>
      </div>

      <div class="classic-entry-body">
        ${didYouMeanHtml}

        <!-- 1. Header & Quick Summary Block (Line 1: Headword + main IPA; Line 2: (pos) concise Burmese separated by "။") -->
        <div class="classic-headword-line">
          <span class="classic-hw">${escapeHtml(entry.word)}${entry.homograph ? `<sup>${escapeHtml(entry.homograph)}</sup>` : ''}</span>
          ${topIpaDisplay ? `<span class="classic-ipa">${escapeHtml(topIpaDisplay)}</span>` : ''}
        </div>

        ${(quickSummaryLines.length > 0 || inflectionsText) ? `
          <div class="learner-quick-summary">
            ${quickSummaryLines.map((pl) => `
              <p class="classic-top-my"><span class="classic-pos-tag">(${escapeHtml(pl.pos)})</span> ${escapeHtml(formatSummaryMy(pl.my))}</p>
            `).join('')}
          </div>
        ` : ''}

        <!-- Clean Compact UK / USA Pronunciation Pills -->
        <div class="classic-voice-row">
          <button type="button" id="detailSpeakUkBtn" class="classic-voice-pill" title="Listen in British English (UK)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
            <span>British (UK)</span>
          </button>
          <button type="button" id="detailSpeakUsBtn" class="classic-voice-pill us" title="Listen in American English (USA)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
            <span>American (USA)</span>
          </button>
        </div>

        <!-- 2. Main Detailed Definitions Section -->
        ${mainDetailedDefsHtml}

        <!-- 3. Phrasal Verbs & Idioms Section (❏ [PHRV] / [IDM]) -->
        ${phrvIdmHtml}

        <!-- 4. More Examples Pattern Section (• [pattern] : example) -->
        ${moreExampleItems.length > 0 ? `
          <section class="classic-gray-box more-examples-box">
            <h3 class="classic-box-heading">
              <span>More Examples</span>
              <span style="display:flex;gap:6px;">
                <button type="button" class="mini-action-btn" id="translateExamplesBtn">🇲🇲 မြန်မာပြန်</button>
                <button type="button" class="mini-action-btn" id="readAllExamplesBtn">🔊 All</button>
              </span>
            </h3>
            <ul class="classic-bullet-list" id="myQuickExList">
              ${moreExampleItems.map((mObj, si) => `
                <li class="classic-bullet-item">
                  <div class="classic-bullet-text">
                    <div>
                      <span class="classic-bullet-dot">&bull;</span>${mObj.pattern ? `<span class="me-pattern-tag">${escapeHtml(mObj.pattern)}</span><span class="me-colon">:</span> ` : ''}${formatLearnerEx(mObj.en)}
                    </div>
                    <div class="classic-bullet-my ${mObj.my ? '' : 'hidden'}" data-ex-my="${si}">${escapeHtml(mObj.my || '')}</div>
                  </div>
                  <button type="button" class="example-speak-btn" data-ex-speak="${si}" title="Listen">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                    </svg>
                  </button>
                </li>
              `).join('')}
            </ul>
          </section>
        ` : ''}

        <!-- Word Functions & Detailed Definitions -->
        ${wfBlockHtml}

        <!-- 8 Parts of Speech (lowercase tags) -->
        ${pos8CardHtml}

        ${saved ? `
          <div class="note-card">
            <label for="personalNoteInput">Personal Study Note &middot; ကိုယ်ပိုင်မှတ်စု</label>
            <textarea id="personalNoteInput" class="note-textarea" placeholder="Add your own note...">${escapeHtml(userNote)}</textarea>
          </div>
        ` : ''}

        ${state.settings.showCrossRef && validRefs.length > 0 ? `
          <div class="crossref-section">
            <h3 class="crossref-title">See Also</h3>
            <div class="crossref-chips">
              ${validRefs.map((ref) => `<button type="button" class="crossref-chip" data-ref="${escapeHtml(ref)}">${escapeHtml(ref)}</button>`).join('')}
            </div>
          </div>
        ` : ''}

        <!-- 5. Synonyms Card (Clean rounded box with comma-separated clickable list) -->
        <section class="classic-gray-box syn-ant-card ${combinedSynonyms.length > 0 ? '' : 'hidden'}" id="synonymsSection">
          <h3 class="syn-ant-heading">Synonyms</h3>
          <div class="syn-ant-list" id="synonymsList">
            ${combinedSynonyms.map((syn, idx) => `<button type="button" class="syn-word-link classic-syn-link" data-ref="${escapeHtml(syn)}">${escapeHtml(syn)}</button>${idx < combinedSynonyms.length - 1 ? '<span class="syn-sep">, </span>' : ''}`).join('')}
          </div>
        </section>

        <!-- 6. Antonyms Card (Clean rounded box at the bottom; hidden when no genuine antonyms exist) -->
        <section class="classic-gray-box syn-ant-card antonyms-card ${combinedAntonyms.length > 0 ? '' : 'hidden'}" id="antonymsSection">
          <h3 class="syn-ant-heading">Antonyms</h3>
          <div class="syn-ant-list" id="antonymsList">
            ${combinedAntonyms.map((ant, idx) => `<button type="button" class="ant-word-link classic-syn-link" data-ref="${escapeHtml(ant)}">${escapeHtml(ant)}</button>${idx < combinedAntonyms.length - 1 ? '<span class="syn-sep">, </span>' : ''}`).join('')}
          </div>
        </section>
      </div>
    `;

    // Wire Detail View interactions (Classic Blue Bar + Voice Pills + More Examples + Synonyms)
    const mobBackBtn = $('mobileBackBtn');
    if (mobBackBtn) {
      mobBackBtn.addEventListener('click', () => {
        document.body.classList.remove('mobile-detail-open');
      });
    }
    const barSaveBtn = $('detailBarSaveBtn');
    if (barSaveBtn) barSaveBtn.addEventListener('click', () => toggleSaveWord(entry));
    const barSpeakBtn = $('detailBarSpeakBtn');
    if (barSpeakBtn) barSpeakBtn.addEventListener('click', () => speakBritish(primarySpeakTarget, barSpeakBtn, state.settings.voiceAccent, state.settings.voiceGender));
    const barCopyBtn = $('detailBarCopyBtn');
    if (barCopyBtn) {
      barCopyBtn.addEventListener('click', () =>
        copyToClipboard(`${entry.word} (${quickMy.posShort}) ${quickMy.shortMy}\n\n${quickMy.expandedMy || entry.myanmar}\n\n${entry.definition}`, 'Copied!')
      );
    }

    const speakUkBtn = $('detailSpeakUkBtn');
    const speakUsBtn = $('detailSpeakUsBtn');
    speakUkBtn.addEventListener('click', () => {
      state.settings.voiceAccent = 'uk';
      saveStorage(STORAGE_KEYS.SETTINGS, state.settings);
      speakBritish(primarySpeakTarget, speakUkBtn, 'uk', state.settings.voiceGender);
    });
    speakUsBtn.addEventListener('click', () => {
      state.settings.voiceAccent = 'us';
      saveStorage(STORAGE_KEYS.SETTINGS, state.settings);
      speakBritish(primarySpeakTarget, speakUsBtn, 'us', state.settings.voiceGender);
    });

    syncDrawerCurrentWordSave(entry);

    const dymBtn = $('dymJumpBtn');
    if (dymBtn && dymSuggestion) {
      dymBtn.addEventListener('click', () => {
        els.searchInput.value = dymSuggestion;
        state.query = dymSuggestion;
        const off = DICT_MAP.get(dymSuggestion.toLowerCase());
        if (off) selectEntry(off);
        else lookupWordOnline(dymSuggestion);
      });
    }

    const speakEnUkBtn = $('speakEnUkBtn');
    if (speakEnUkBtn) {
      speakEnUkBtn.addEventListener('click', () => speakBritish(entry.definition, speakUkBtn, 'uk', state.settings.voiceGender));
    }
    const speakEnUsBtn = $('speakEnUsBtn');
    if (speakEnUsBtn) {
      speakEnUsBtn.addEventListener('click', () => speakBritish(entry.definition, speakUsBtn, 'us', state.settings.voiceGender));
    }

    // Wire 8 Parts of Speech interactive chips
    const pos8Grid = $('pos8Grid');
    const pos8Box = $('pos8DetailBox');
    if (pos8Grid && pos8Box) {
      pos8Grid.querySelectorAll('[data-pos8-key]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const k = chip.dataset.pos8Key;
          pos8Grid.querySelectorAll('[data-pos8-key]').forEach((c) => c.classList.toggle('selected', c.dataset.pos8Key === k));
          pos8Box.innerHTML = renderPosDetailInner(k);
        });
      });
    }

    // Wire Learner Definition & Derived/Phrasal Verb/Idiom paired bilingual example speakers
    els.wordDetailView.querySelectorAll('[data-ld-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.ldSpeak);
        const txt = ldAudioQueue[idx];
        if (txt) speakBritish(txt, null, state.settings.voiceAccent, state.settings.voiceGender);
      });
    });

    // Auto-fill natural Burmese translations for any remaining un-translated English example sentences when online & cache locally!
    if (showMy && autoTrTargets.length > 0 && navigator.onLine) {
      const targetWordId = entry.id;
      const chunk = autoTrTargets.slice(0, 12);
      const joined = chunk.map((t) => t.en).join('\n');
      fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=my&dt=t&q=${encodeURIComponent(joined)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data || !data[0] || state.selectedId !== targetWordId) return;
          const full = data[0].map((s) => s[0]).join('');
          const lines = full.split(/\n+/).map((l) => l.trim()).filter(Boolean);
          let updatedCache = false;
          chunk.forEach((t, i) => {
            const tr = lines[i];
            if (!tr) return;
            const el = els.wordDetailView.querySelector(`[data-auto-tr-idx="${t.idx}"]`);
            if (el) {
              el.textContent = tr;
              el.classList.remove('hidden');
            }
            exMyCache[t.en] = tr;
            updatedCache = true;
          });
          if (updatedCache) {
            try {
              const keys = Object.keys(exMyCache);
              if (keys.length > 1500) {
                keys.slice(0, keys.length - 1200).forEach((k) => { delete exMyCache[k]; });
              }
              localStorage.setItem(EX_MY_CACHE_KEY, JSON.stringify(exMyCache));
            } catch (_) {}
          }
        })
        .catch(() => {});
    }

    // Wire Phrasal Verb / Idiom cross-references (= COME ON ၃, = COME ROUND (TO...))
    const parseMyDigits = (str) => String(str || '').replace(/[၀-၉]/g, (ch) => String(ch.charCodeAt(0) - 0x1040));
    els.wordDetailView.querySelectorAll('[data-pi-xref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rawRef = parseMyDigits((btn.dataset.piXref || '').replace(/^=\s*/, '').trim());
        if (!rawRef) return;
        const senseMatch = rawRef.match(/\s+(\d+)\s*$/);
        const targetSenseNum = senseMatch ? senseMatch[1] : '';
        const phraseOnly = (senseMatch ? rawRef.slice(0, senseMatch.index) : rawRef).replace(/\([^)]*\)/g, '').trim();
        const cleanSlug = phraseOnly.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const targetPi = cleanSlug
          ? (els.wordDetailView.querySelector(`[data-pi-slug="${cleanSlug}"]`) || els.wordDetailView.querySelector(`[data-pi-slug^="${cleanSlug}"]`))
          : null;
        if (targetPi) {
          const targetSenseEl = targetSenseNum ? targetPi.querySelector(`[data-pi-sense="${targetSenseNum}"]`) : null;
          const scrollTarget = targetSenseEl || targetPi;
          scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
          scrollTarget.classList.add('pi-flash');
          setTimeout(() => scrollTarget.classList.remove('pi-flash'), 1500);
          return;
        }
        const firstWord = phraseOnly.split(/\s+/)[0];
        if (firstWord) jumpToTerm(firstWord.toLowerCase());
      });
    });

    // Wire Word Functions example speakers
    els.wordDetailView.querySelectorAll('[data-wf-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ri = Number(btn.dataset.wfSpeak);
        const roleObj = expandedWf.roles[ri];
        if (roleObj && roleObj.ex) speakBritish(roleObj.ex, null, state.settings.voiceAccent, state.settings.voiceGender);
      });
    });

    // Wire More Examples speaker buttons, Read All, and Myanmar translation
    els.wordDetailView.querySelectorAll('[data-ex-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.exSpeak);
        const mObj = moreExampleItems[idx];
        if (mObj && mObj.en) speakBritish(mObj.en, null, state.settings.voiceAccent, state.settings.voiceGender);
      });
    });

    const readAllExBtn = $('readAllExamplesBtn');
    if (readAllExBtn) {
      readAllExBtn.addEventListener('click', () => {
        speakBritish(moreExampleItems.map((s) => s.en).join(' '), null, state.settings.voiceAccent, state.settings.voiceGender);
      });
    }

    const trExBtn = $('translateExamplesBtn');
    if (trExBtn) {
      trExBtn.addEventListener('click', async () => {
        const allMyEls = Array.from(els.wordDetailView.querySelectorAll('[data-ex-my]'));
        const hasAllText = allMyEls.length > 0 && allMyEls.every((el) => el.textContent.trim().length > 0);
        if (hasAllText) {
          const anyHidden = allMyEls.some((el) => el.classList.contains('hidden'));
          allMyEls.forEach((el) => el.classList.toggle('hidden', !anyHidden));
          trExBtn.textContent = anyHidden ? '🇲🇲 မြန်မာဖျောက်' : '🇲🇲 မြန်မာပြန်';
          return;
        }
        trExBtn.textContent = 'Translating...';
        try {
          const joined = moreExampleItems.map((s) => s.en).join('\n');
          const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=my&dt=t&q=${encodeURIComponent(joined)}`);
          if (!res.ok) throw new Error('net');
          const data = await res.json();
          const full = (data[0] || []).map((s) => s[0]).join('');
          const lines = full.split(/\n+/).map((l) => l.trim()).filter(Boolean);
          lines.forEach((ln, i) => {
            const targetEl = els.wordDetailView.querySelector(`[data-ex-my="${i}"]`);
            if (targetEl) {
              targetEl.textContent = ln;
              targetEl.classList.remove('hidden');
            }
          });
          trExBtn.textContent = '🇲🇲 မြန်မာဖျောက်';
        } catch {
          trExBtn.textContent = '🇲🇲 မြန်မာပြန်';
          showToast('ဘာသာပြန်ရန် အင်တာနက်ဖွင့်ထားပေးပါ။');
        }
      });
    }

    const copyEnBtn = $('copyEnBtn');
    if (copyEnBtn) copyEnBtn.addEventListener('click', () => copyToClipboard(`${entry.word} (${quickMy.posShort})\n${entry.definition}`, 'English definition copied!'));

    const noteInput = $('personalNoteInput');
    if (noteInput) {
      noteInput.addEventListener('input', () => {
        state.notes[entry.id] = noteInput.value;
        saveStorage(STORAGE_KEYS.NOTES, state.notes);
      });
    }

    els.wordDetailView.querySelectorAll('.crossref-chip, .classic-syn-link').forEach((chip) => {
      chip.addEventListener('click', () => jumpToTerm(chip.dataset.ref));
    });

    // Live Datamuse fallback ONLY for online-only words without offline curated arrays
    if (navigator.onLine && entry.isOnline && /^[a-zA-Z'-]+$/.test(entry.word)) {
      const currentWordId = entry.id;
      if (combinedSynonyms.length < 8) {
        fetch(`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(entry.lower)}&max=25`)
          .then((r) => (r.ok ? r.json() : null))
          .then((list) => {
            if (!Array.isArray(list) || list.length === 0 || state.selectedId !== currentWordId) return;
            const sec = $('synonymsSection');
            const box = $('synonymsList');
            if (!sec || !box) return;
            const merged = Array.from(new Set([...combinedSynonyms, ...list.map((x) => x.word)]))
              .filter((w) => w && w.toLowerCase() !== entry.lower && !seenAnt.has(w.toLowerCase()))
              .slice(0, 30);
            if (merged.length === 0) return;
            box.innerHTML = merged.map((w, i) => `<button type="button" class="syn-word-link classic-syn-link" data-ref="${escapeHtml(w)}">${escapeHtml(w)}</button>${i < merged.length - 1 ? '<span class="syn-sep">, </span>' : ''}`).join('');
            box.querySelectorAll('.classic-syn-link').forEach((c) => c.addEventListener('click', () => jumpToTerm(c.dataset.ref)));
            sec.classList.remove('hidden');
          })
          .catch(() => {});
      }
      if (combinedAntonyms.length < 5) {
        fetch(`https://api.datamuse.com/words?rel_ant=${encodeURIComponent(entry.lower)}&max=15`)
          .then((r) => (r.ok ? r.json() : null))
          .then((list) => {
            if (!Array.isArray(list) || list.length === 0 || state.selectedId !== currentWordId) return;
            const sec = $('antonymsSection');
            const box = $('antonymsList');
            if (!sec || !box) return;
            const merged = Array.from(new Set([...combinedAntonyms, ...list.map((x) => x.word)]))
              .filter((w) => w && w.toLowerCase() !== entry.lower && !seenSyn.has(w.toLowerCase()))
              .slice(0, 15);
            if (merged.length === 0) return;
            box.innerHTML = merged.map((w, i) => `<button type="button" class="ant-word-link classic-syn-link" data-ref="${escapeHtml(w)}">${escapeHtml(w)}</button>${i < merged.length - 1 ? '<span class="syn-sep">, </span>' : ''}`).join('');
            box.querySelectorAll('.classic-syn-link').forEach((c) => c.addEventListener('click', () => jumpToTerm(c.dataset.ref)));
            sec.classList.remove('hidden');
          })
          .catch(() => {});
      }
    }
  }

  function jumpToTerm(term) {
    const clean = (term || '').trim().toLowerCase();
    if (!clean) return;
    let found = DICT_MAP.get(clean);
    if (!found) {
      // Try exact base lemma if simple plural/past
      const alt = clean.endsWith('s') ? clean.slice(0, -1) : '';
      if (alt && DICT_MAP.has(alt)) found = DICT_MAP.get(alt);
    }
    if (found) {
      selectEntry(found);
      if (els.wordDetailView) els.wordDetailView.scrollTop = 0;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    els.searchInput.value = term;
    state.query = term;
    els.clearSearchBtn.classList.remove('hidden');
    if (els.searchSpeakBtn) els.searchSpeakBtn.classList.remove('hidden');
    renderSidebarList();
    if (navigator.onLine && state.settings.onlineFallback && typeof lookupWordOnline === 'function') {
      lookupWordOnline(term);
    } else {
      document.body.classList.remove('mobile-detail-open');
      showToast(`"${term}" ကို ရှာဖွေပေးထားပါသည်။`);
    }
  }

  function renderWordOfTheDay() {
    if (DICT.length === 0) return;
    const rich = DICT.filter((e) => e.definition.length > 100 && e.myanmar.length > 40);
    const pool = rich.length > 0 ? rich : DICT;
    const daySeed = Math.floor(Date.now() / 86400000);
    const wotd = pool[daySeed % pool.length];

    els.wotdCard.innerHTML = `
      <div class="wotd-eyebrow">Word of the Day &middot; ယနေ့စကားလုံး</div>
      <div class="wotd-header">
        <h3 class="wotd-word" id="wotdWordTitle">${escapeHtml(wotd.word)} <span class="wli-pos">${escapeHtml(wotd.pos)}</span></h3>
        <div class="word-actions">
          <button type="button" class="secondary-btn" id="wotdSpeakBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
            <span>Listen (UK)</span>
          </button>
          <button type="button" class="primary-btn" id="wotdOpenBtn">Read Full Detail</button>
        </div>
      </div>
      <p class="wotd-en">${escapeHtml(wotd.definition.slice(0, 260))}${wotd.definition.length > 260 ? '...' : ''}</p>
      <div class="wotd-my">${escapeHtml((wotd.myanmar || '').slice(0, 320))}${(wotd.myanmar || '').length > 320 ? '...' : ''}</div>
    `;

    $('wotdWordTitle').addEventListener('click', () => selectEntry(wotd));
    $('wotdOpenBtn').addEventListener('click', () => selectEntry(wotd));
    $('wotdSpeakBtn').addEventListener('click', () => speakBritish(wotd.word));
  }

  function renderFeaturedWords() {
    els.featuredChips.innerHTML = '';
    FEATURED_WORDS.forEach((w) => {
      const entry = DICT_MAP.get(w.toLowerCase());
      if (!entry) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'featured-chip';
      btn.innerHTML = `
        <strong>${escapeHtml(entry.word)}</strong>
        <span>${escapeHtml((entry.myanmar || entry.definition).slice(0, 55))}</span>
      `;
      btn.addEventListener('click', () => selectEntry(entry));
      els.featuredChips.appendChild(btn);
    });
  }

  function renderStats() {
    els.statTotalWords.textContent = DICT.length.toLocaleString();
    els.statSavedWords.textContent = state.saved.length.toLocaleString();
    els.savedCountBadge.textContent = state.saved.length;
    els.sidebarSavedCount.textContent = state.saved.length;
    if (els.mobSavedBadge) {
      els.mobSavedBadge.textContent = state.saved.length;
      els.mobSavedBadge.classList.toggle('hidden', state.saved.length === 0);
    }
  }

  function showHomeView() {
    state.selectedId = null;
    document.body.classList.remove('mobile-detail-open');
    els.wordDetailView.classList.add('hidden');
    els.welcomeView.classList.remove('hidden');
    renderSidebarList();
  }

  // =========================================================================
  // Saved Words & Search History
  // =========================================================================
  function isWordSaved(id) {
    return state.saved.some((s) => s.id === id);
  }

  function toggleSaveWord(entry) {
    const idx = state.saved.findIndex((s) => s.id === entry.id);
    if (idx >= 0) {
      state.saved.splice(idx, 1);
      showToast(`"${entry.word}" ကို သိမ်းဆည်းမှုမှ ဖယ်ရှားပြီးပါပြီ။`);
    } else {
      const record = { id: entry.id, word: entry.word, savedAt: Date.now() };
      if (entry.isOnline) record.cachedEntry = entry;
      state.saved.unshift(record);
      showToast(`"${entry.word}" ကို သိမ်းဆည်းပြီးပါပြီ။ ★`);
    }
    saveStorage(STORAGE_KEYS.SAVED, state.saved);
    renderStats();
    renderSidebarList();
    if (state.selectedId === entry.id) renderWordDetail(entry);
  }

  function addToHistory(entry) {
    state.history = state.history.filter((h) => h.id !== entry.id);
    state.history.unshift({ id: entry.id, word: entry.word, ts: Date.now() });
    if (state.history.length > 60) state.history.length = 60;
    saveStorage(STORAGE_KEYS.HISTORY, state.history);
  }

  // =========================================================================
  // Settings Management
  // =========================================================================
  function applySettingsToDOM() {
    const s = state.settings;
    document.documentElement.setAttribute('data-theme', s.theme);
    document.documentElement.setAttribute('data-font-size', s.fontSize);

    // Quick theme icon
    const isDark = s.theme === 'dark';
    els.themeIconSun.classList.toggle('hidden', !isDark);
    els.themeIconMoon.classList.toggle('hidden', isDark);
    if (els.drawerThemeLabel) {
      els.drawerThemeLabel.textContent = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }

    // Modal controls sync
    els.speechRateRange.value = s.speechRate;
    els.speechRateVal.textContent = Number(s.speechRate).toFixed(2) + 'x';
    els.speechPitchRange.value = s.speechPitch;
    els.speechPitchVal.textContent = Number(s.speechPitch).toFixed(2);
    els.autoSpeakToggle.checked = !!s.autoSpeak;
    els.displayModeSelect.value = s.displayMode;
    els.showCrossRefToggle.checked = !!s.showCrossRef;
    els.onlineFallbackToggle.checked = !!s.onlineFallback;

    els.themeSegmented.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeChoice === s.theme);
    });
    els.fontSizeSegmented.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.fontChoice === s.fontSize);
    });
    if (els.accentSegmented) {
      els.accentSegmented.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', b.dataset.accentChoice === (s.voiceAccent || 'uk'));
      });
    }
    if (els.genderSegmented) {
      els.genderSegmented.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', b.dataset.genderChoice === (s.voiceGender || 'female'));
      });
    }
    if (els.drawerGenderGroup) {
      els.drawerGenderGroup.querySelectorAll('[data-drawer-gender]').forEach((b) => {
        b.classList.toggle('active', b.dataset.drawerGender === (s.voiceGender || 'female'));
      });
    }
  }

  function getActiveEntry() {
    if (state.selectedId === null) return null;
    if (state.activeOnlineEntry && state.activeOnlineEntry.id === state.selectedId) return state.activeOnlineEntry;
    return DICT.find((d) => d.id === state.selectedId) || null;
  }

  function syncDrawerCurrentWordSave(entry) {
    if (!els.drawerSaveCurrentBtn) return;
    const active = entry || getActiveEntry();
    if (!active) {
      els.drawerSaveCurrentBtn.classList.add('hidden');
      return;
    }
    const saved = isWordSaved(active.id);
    els.drawerSaveCurrentBtn.classList.remove('hidden');
    els.drawerSaveCurrentBtn.classList.toggle('saved', saved);
    els.drawerSaveCurrentTitle.textContent = saved ? `Saved "${active.word}" ★` : `Save "${active.word}"`;
    els.drawerSaveCurrentSub.textContent = saved ? 'သိမ်းဆည်းပြီး (နှိပ်၍ ဖယ်ရှားနိုင်သည်)' : 'လက်ရှိစကားလုံးကို သိမ်းမည်';
  }

  function findSpellingSuggestion(input) {
    const q = (input || '').trim().toLowerCase();
    if (!q || q.length < 3) return '';
    const pool = [...Object.keys(CURATED_EXAMPLES), ...FEATURED_WORDS, 'english', 'myanmar', 'dictionary', 'education', 'university', 'college', 'reading', 'writing', 'speaking', 'listening', 'sentence', 'question', 'answer', 'meaning', 'example', 'practice', 'respect', 'success', 'knowledge', 'people', 'water', 'mother', 'father', 'happy', 'beautiful'];
    let best = '';
    let bestDist = 3;
    const dist = (a, b) => {
      const m = a.length, n = b.length;
      if (Math.abs(m - n) > 2) return 99;
      const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
      for (let j = 1; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          dp[i][j] = a[i - 1] === b[j - 1]
            ? dp[i - 1][j - 1]
            : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
      return dp[m][n];
    };
    for (let i = 0; i < pool.length; i++) {
      const cand = pool[i];
      if (cand === q) return '';
      const d = dist(q, cand);
      if (d < bestDist) { bestDist = d; best = cand; }
    }
    return bestDist <= 2 ? best : '';
  }

  function updateSetting(key, value) {
    state.settings[key] = value;
    saveStorage(STORAGE_KEYS.SETTINGS, state.settings);
    applySettingsToDOM();
    if (state.selectedId !== null) {
      const current = state.activeOnlineEntry || DICT.find((d) => d.id === state.selectedId);
      if (current) renderWordDetail(current);
    }
  }

  function openDrawer() {
    syncDrawerCurrentWordSave();
    applySettingsToDOM();
    els.navDrawer.classList.add('open');
    els.navDrawer.setAttribute('aria-hidden', 'false');
    els.navDrawerBackdrop.classList.remove('hidden');
    if (els.menuToggleBtn) els.menuToggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    els.navDrawer.classList.remove('open');
    els.navDrawer.setAttribute('aria-hidden', 'true');
    els.navDrawerBackdrop.classList.add('hidden');
    if (els.menuToggleBtn) els.menuToggleBtn.setAttribute('aria-expanded', 'false');
  }

  function closeToolModal() {
    els.toolModal.classList.add('hidden');
  }

  function openToolModal(title, subtitle, bodyHtml) {
    els.toolModalTitle.innerHTML = title;
    els.toolModalSub.textContent = subtitle || '';
    els.toolModalBody.innerHTML = bodyHtml;
    els.toolModal.classList.remove('hidden');
  }

  function handleDrawerAction(action) {
    closeDrawer();
    if (action === 'dictionary') {
      document.body.classList.remove('mobile-detail-open');
      state.tab = 'browse';
      state.letter = 'ALL';
      state.listLimit = 80;
      syncTabUI();
      renderSidebarList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'recent') {
      document.body.classList.remove('mobile-detail-open');
      state.tab = 'history';
      syncTabUI();
      renderSidebarList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'favorite') {
      document.body.classList.remove('mobile-detail-open');
      state.tab = 'saved';
      syncTabUI();
      renderSidebarList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'settings') {
      openSettings();
    } else if (action === 'fix-text') {
      openFixMyTextModal();
    } else if (action === 'context-meaning') {
      openMeaningInContextModal();
    } else if (action === 'feedback') {
      openFeedbackModal();
    } else if (action === 'about') {
      openAboutModal();
    } else if (action === 'restore') {
      openRestoreModal();
    } else if (action === 'faq') {
      openFaqModal();
    }
  }

  // ---- 1. Fix my text ----
  const COMMON_TYPOS = {
    teh: 'the', recieve: 'receive', beleive: 'believe', seperate: 'separate',
    definately: 'definitely', occured: 'occurred', grammer: 'grammar',
    langauge: 'language', studnet: 'student', techer: 'teacher', becuase: 'because',
    freind: 'friend', tommorow: 'tomorrow', untill: 'until', wich: 'which',
    thier: 'their', alot: 'a lot', dont: "don't", cant: "can't", wont: "won't",
    doesnt: "doesn't", didnt: "didn't", isnt: "isn't", arent: "aren't",
    wasnt: "wasn't", werent: "weren't", havent: "haven't", hasnt: "hasn't",
    wouldnt: "wouldn't", couldnt: "couldn't", shouldnt: "shouldn't",
    im: "I'm", ive: "I've", id: "I'd", ill: "I'll", youre: "you're", theyre: "they're"
  };

  function offlineFixEnglish(raw) {
    let text = raw.replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').replace(/([.,!?;:])([A-Za-z])/g, '$1 $2').trim();
    const notes = [];
    // Fix standalone lowercase "i"
    if (/\bi\b/.test(text)) {
      text = text.replace(/\bi\b/g, 'I');
      notes.push('Capitalized standalone pronoun "I"');
    }
    // Fix common typos & contractions
    text = text.replace(/\b([A-Za-z]+)\b/g, (m) => {
      const low = m.toLowerCase();
      if (COMMON_TYPOS[low]) {
        const rep = COMMON_TYPOS[low];
        const finalRep = (m[0] === m[0].toUpperCase() && rep[0] !== 'I') ? rep[0].toUpperCase() + rep.slice(1) : rep;
        if (finalRep !== m) notes.push(`"${m}" -> "${finalRep}"`);
        return finalRep;
      }
      return m;
    });
    // Capitalize first letter of sentences
    text = text.replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, pre, ch) => pre + ch.toUpperCase());
    if (text && !/[.!?]$/.test(text)) text += '.';
    return { fixed: text, notes };
  }

  function openFixMyTextModal() {
    openToolModal(
      'Fix my text <span class="my-inline">စာသားပြင်ဆင်ရန်</span>',
      'Check & fix English spelling, punctuation, and grammar',
      `
        <textarea id="fixTextInput" class="tool-textarea" placeholder="Type or paste your English text here... (e.g. i am a studnet and i dont like grammer mistakes)"></textarea>
        <div class="tool-btn-row">
          <button type="button" id="runFixTextBtn" class="primary-btn">Fix My Text (ပြင်ဆင်မည်)</button>
          <button type="button" id="fixSampleBtn" class="secondary-btn">Sample</button>
          <button type="button" id="fixClearBtn" class="secondary-btn">Clear</button>
        </div>
        <div id="fixTextOutput"></div>
      `
    );

    $('fixSampleBtn').addEventListener('click', () => {
      $('fixTextInput').value = 'i am a studnet and my techer said i dont need to worry becuase grammer is easy';
    });
    $('fixClearBtn').addEventListener('click', () => {
      $('fixTextInput').value = '';
      $('fixTextOutput').innerHTML = '';
    });
    $('runFixTextBtn').addEventListener('click', async () => {
      const raw = $('fixTextInput').value.trim();
      if (!raw) { showToast('အင်္ဂလိပ်စာသား အရင်ရိုက်ထည့်ပါ။'); return; }
      $('fixTextOutput').innerHTML = '<div class="tool-result-box">Checking text... (စစ်ဆေးနေပါသည်...)</div>';

      let { fixed, notes } = offlineFixEnglish(raw);
      // Try online LanguageTool grammar check if internet is available
      try {
        const res = await fetch('https://api.languagetool.org/v2/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'language=en-GB&text=' + encodeURIComponent(fixed)
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.matches) && data.matches.length > 0) {
            let updated = fixed;
            const sorted = [...data.matches].sort((a, b) => b.offset - a.offset);
            sorted.forEach((m) => {
              if (m.replacements && m.replacements[0] && m.replacements[0].value) {
                const orig = updated.slice(m.offset, m.offset + m.length);
                const rep = m.replacements[0].value;
                updated = updated.slice(0, m.offset) + rep + updated.slice(m.offset + m.length);
                notes.push(`"${orig}" -> "${rep}" (${m.shortMessage || m.message})`);
              }
            });
            fixed = updated;
          }
        }
      } catch {}

      let myTrans = '';
      try {
        const tr = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=my&dt=t&q=${encodeURIComponent(fixed)}`);
        if (tr.ok) {
          const tj = await tr.json();
          myTrans = (tj[0] || []).map((s) => s[0]).join('');
        }
      } catch {}

      $('fixTextOutput').innerHTML = `
        <div class="tool-result-box">
          <strong>Corrected Text (ပြင်ဆင်ပြီးစာသား):</strong>
          <p style="margin:8px 0 10px;font-weight:600;">${escapeHtml(fixed)}</p>
          <div class="tool-btn-row">
            <button type="button" id="fixListenBtn" class="primary-btn">Listen UK</button>
            <button type="button" id="fixCopyBtn" class="secondary-btn">Copy</button>
          </div>
          ${notes.length > 0 ? `<div style="margin-top:10px;font-size:12.5px;color:var(--text-muted);"><strong>Changes:</strong> ${notes.map((n) => escapeHtml(n)).join(' &middot; ')}</div>` : '<div style="margin-top:8px;font-size:12.5px;color:var(--success);">Looks great! စာလုံးပေါင်းနှင့် သဒ္ဒါ ကောင်းမွန်ပါသည်။</div>'}
        </div>
        ${myTrans ? `<div class="tool-result-box my-box"><strong>မြန်မာဘာသာပြန်:</strong><p style="margin:6px 0 0;">${escapeHtml(myTrans)}</p></div>` : ''}
      `;
      $('fixListenBtn').addEventListener('click', () => speakBritish(fixed));
      $('fixCopyBtn').addEventListener('click', () => copyToClipboard(fixed, 'Corrected text copied!'));
    });
  }

  // ---- 2. Meaning in context ----
  function openMeaningInContextModal() {
    openToolModal(
      'Meaning in context <span class="my-inline">ဝါကျအလိုက် အဓိပ္ပာယ်</span>',
      'Paste an English sentence and tap any word to see its meaning & UK pronunciation',
      `
        <textarea id="ctxSentenceInput" class="tool-textarea" placeholder="Paste or type an English sentence... (e.g. Good teachers encourage fluency and accuracy in language learning.)"></textarea>
        <div class="tool-btn-row">
          <button type="button" id="ctxAnalyzeBtn" class="primary-btn">Analyze Sentence (ခွဲခြမ်းကြည့်မည်)</button>
          <button type="button" id="ctxSampleBtn" class="secondary-btn">Sample</button>
        </div>
        <div id="ctxWordsContainer"></div>
        <div id="ctxDetailBox"></div>
      `
    );

    $('ctxSampleBtn').addEventListener('click', () => {
      $('ctxSentenceInput').value = 'Good teachers encourage fluency, vocabulary, and accurate pronunciation in every student.';
      $('ctxAnalyzeBtn').click();
    });

    $('ctxAnalyzeBtn').addEventListener('click', async () => {
      const sentence = $('ctxSentenceInput').value.trim();
      if (!sentence) { showToast('အင်္ဂလိပ်ဝါကျ အရင်ထည့်ပါ။'); return; }
      const words = sentence.match(/[A-Za-z'-]+/g) || [];
      $('ctxWordsContainer').innerHTML = `
        <div style="margin-top:14px;font-size:12.5px;color:var(--text-muted);">Tap any word below (စကားလုံးတစ်ခုကို နှိပ်ကြည့်ပါ):</div>
        <div class="context-words-wrap">
          ${words.map((w) => `<button type="button" class="context-word-chip" data-w="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}
        </div>
        <div id="ctxSentenceMy" class="tool-result-box my-box hidden"></div>
      `;

      // Translate full sentence in context if online
      fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=my&dt=t&q=${encodeURIComponent(sentence)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((tj) => {
          if (tj && tj[0]) {
            const tr = tj[0].map((s) => s[0]).join('');
            const box = $('ctxSentenceMy');
            if (box) {
              box.innerHTML = `<strong>ဝါကျတစ်ခုလုံး၏ မြန်မာအဓိပ္ပာယ်:</strong><p style="margin:6px 0 0;">${escapeHtml(tr)}</p>`;
              box.classList.remove('hidden');
            }
          }
        }).catch(() => {});

      $('ctxWordsContainer').querySelectorAll('.context-word-chip').forEach((chip) => {
        chip.addEventListener('click', async () => {
          $('ctxWordsContainer').querySelectorAll('.context-word-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          const word = chip.dataset.w;
          const offline = DICT_MAP.get(word.toLowerCase());
          if (offline) {
            $('ctxDetailBox').innerHTML = `
              <div class="tool-result-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong>${escapeHtml(offline.word)} <span style="color:var(--accent);font-style:italic;">${escapeHtml(offline.pos)}</span></strong>
                  <button type="button" id="ctxSpeakWordBtn" class="mini-action-btn">🔊 Listen UK</button>
                </div>
                <p style="margin:8px 0;">${escapeHtml(offline.definition.slice(0, 320))}</p>
                <p style="margin:8px 0 0;font-family:var(--font-myanmar);color:var(--text-primary);">${escapeHtml(offline.myanmar)}</p>
              </div>
            `;
            $('ctxSpeakWordBtn').addEventListener('click', () => speakBritish(word));
          } else {
            $('ctxDetailBox').innerHTML = `<div class="tool-result-box">Looking up "${escapeHtml(word)}"...</div>`;
            let myW = '';
            let enDef = '';
            try {
              const [r1, r2] = await Promise.allSettled([
                fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`).then((r) => (r.ok ? r.json() : null)),
                fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=my&dt=t&q=${encodeURIComponent(word)}`).then((r) => (r.ok ? r.json() : null))
              ]);
              if (r1.status === 'fulfilled' && r1.value && r1.value[0]?.meanings?.[0]?.definitions?.[0]) {
                enDef = r1.value[0].meanings[0].definitions[0].definition;
              }
              if (r2.status === 'fulfilled' && r2.value && r2.value[0]) {
                myW = r2.value[0].map((s) => s[0]).join('');
              }
            } catch {}
            $('ctxDetailBox').innerHTML = `
              <div class="tool-result-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong>${escapeHtml(word)}</strong>
                  <button type="button" id="ctxSpeakWordBtn" class="mini-action-btn">🔊 Listen UK</button>
                </div>
                ${enDef ? `<p style="margin:8px 0;">${escapeHtml(enDef)}</p>` : ''}
                <p style="margin:8px 0 0;font-family:var(--font-myanmar);">${escapeHtml(myW || 'အင်တာနက်ချိတ်ဆက်ပြီး ကြည့်ရှုနိုင်ပါသည်။')}</p>
              </div>
            `;
            $('ctxSpeakWordBtn').addEventListener('click', () => speakBritish(word));
          }
        });
      });
    });
  }

  // ---- 3. Send feedback ----
  function openFeedbackModal() {
    let rating = 5;
    openToolModal(
      'Send feedback <span class="my-inline">အကြံပြုချက် ပေးပို့ရန်</span>',
      'Share your suggestions to improve AGX English- Myanmar Dictionary',
      `
        <div>
          <label style="font-size:13px;font-weight:700;">Rating (အဆင့်သတ်မှတ်ချက်)</label>
          <div class="star-row" id="fbStarRow">
            ${[1,2,3,4,5].map((n) => `<button type="button" class="star-btn active" data-star="${n}">&#9733;</button>`).join('')}
          </div>
          <label style="font-size:13px;font-weight:700;display:block;margin-bottom:6px;">Your Feedback (သင့်အကြံပြုချက်)</label>
          <textarea id="fbMessageInput" class="tool-textarea" placeholder="Write your feedback, word request, or issue here..."></textarea>
          <div class="tool-btn-row">
            <button type="button" id="fbSendBtn" class="primary-btn">Save &amp; Send Feedback</button>
            <button type="button" id="fbCopyBtn" class="secondary-btn">Copy Message</button>
          </div>
        </div>
      `
    );

    $('fbStarRow').querySelectorAll('.star-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        rating = Number(btn.dataset.star);
        $('fbStarRow').querySelectorAll('.star-btn').forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.star) <= rating);
        });
      });
    });

    $('fbSendBtn').addEventListener('click', () => {
      const msg = $('fbMessageInput').value.trim();
      if (!msg) { showToast('အကြံပြုချက် စာသားရေးထည့်ပေးပါ။'); return; }
      try {
        const list = JSON.parse(localStorage.getItem('agx_dict_feedback_v1') || '[]');
        list.unshift({ rating, message: msg, ts: new Date().toISOString() });
        localStorage.setItem('agx_dict_feedback_v1', JSON.stringify(list));
      } catch {}
      showToast('အကြံပြုချက်အတွက် ကျေးဇူးတင်ပါသည်! ★');
      closeToolModal();
    });

    $('fbCopyBtn').addEventListener('click', () => {
      const msg = $('fbMessageInput').value.trim();
      if (!msg) { showToast('ကူးယူရန် စာသားမရှိသေးပါ။'); return; }
      copyToClipboard(`[AGX Dictionary Feedback - ${rating}/5]\n${msg}`, 'Feedback copied!');
    });
  }

  // ---- 4. About ----
  function openAboutModal() {
    openToolModal(
      'About <span class="my-inline">အက်ပ်အကြောင်း</span>',
      'AGX English- Myanmar Dictionary',
      `
        <div class="about-logo-center">
          <img src="icons/app-logo.png" alt="AGX Eng-Myan Dictionary" />
          <h3 style="margin:4px 0 0;">AGX English- Myanmar Dictionary</h3>
          <span class="pos-pill">Version 3.0.0 &middot; iPhone &amp; Android</span>
        </div>
        <div class="tool-result-box my-box">
          <p style="margin:0 0 8px;"><strong>AGX English- Myanmar Dictionary</strong> သည် အင်္ဂလိပ်စကားလုံးများကို အင်္ဂလိပ်လိုရော မြန်မာလိုပါ ပြည့်ပြည့်စုံစုံ ရှင်းလင်းဖော်ပြပေးပြီး <strong>British (UK) &amp; American (USA)</strong> အသံထွက်ဖြင့် နားထောင်နိုင်သော အဘိဓာန်ဖြစ်ပါသည်။</p>
          <p style="margin:0;">&bull; Dictionary Mode: <strong>Offline &amp; Online Universal Search</strong><br/>
          &bull; Saved Favorites: <strong>${state.saved.length}</strong> word(s)<br/>
          &bull; Voice Engine: British (UK) &amp; American (USA) HD Voices</p>
        </div>
      `
    );
  }

  // ---- 5. Restore ----
  function openRestoreModal() {
    openToolModal(
      'Restore <span class="my-inline">ဒေတာ ပြန်လည်ရယူရန်</span>',
      'Backup, restore your saved words, or reset default settings',
      `
        <div class="tool-result-box">
          <strong>Saved Words &amp; Notes Backup (သိမ်းထားသော စကားလုံးများ)</strong>
          <p style="margin:6px 0 12px;font-size:13px;color:var(--text-muted);">Currently saved: <strong>${state.saved.length}</strong> word(s).</p>
          <div class="tool-btn-row">
            <button type="button" id="restoreImportBtn" class="primary-btn">Restore from Backup (JSON)</button>
            <button type="button" id="restoreExportBtn" class="secondary-btn">Create Backup (Export)</button>
          </div>
        </div>
        <div class="tool-result-box">
          <strong>Restore Default Settings (မူလဆက်တင် ပြန်ထားရန်)</strong>
          <p style="margin:6px 0 12px;font-size:13px;color:var(--text-muted);">Resets theme, font size, and British voice speed/pitch back to default without deleting saved words.</p>
          <button type="button" id="restoreDefaultsBtn" class="danger-outline-btn">Restore Default Settings</button>
        </div>
      `
    );

    $('restoreImportBtn').addEventListener('click', () => {
      closeToolModal();
      els.importFileInput.click();
    });
    $('restoreExportBtn').addEventListener('click', () => els.exportSavedBtn.click());
    $('restoreDefaultsBtn').addEventListener('click', () => {
      els.resetSettingsBtn.click();
      closeToolModal();
    });
  }

  // ---- 6. FAQ ----
  function openFaqModal() {
    openToolModal(
      'FAQ <span class="my-inline">အမေးများသော မေးခွန်းများ</span>',
      'Frequently Asked Questions',
      `
        <details class="faq-item" open>
          <summary>၁။ အင်တာနက်မရှိဘဲ Offline သုံးလို့ရပါသလား?</summary>
          <p>ရပါသည်။ အင်္ဂလိပ်-မြန်မာ အဘိဓာန်စကားလုံးများစွာ၏ အင်္ဂလိပ် + မြန်မာ ရှင်းလင်းချက်နှင့် British/American အသံထွက်တို့ကို အင်တာနက်မလိုဘဲ Offline အပြည့်အစုံ အသုံးပြုနိုင်ပြီး အင်တာနက်ချိတ်ဆက်ထားပါက မည်သည့်စကားလုံးနှင့် ဝါကျကိုမဆို ရှာဖွေနိုင်ပါသည်။</p>
        </details>
        <details class="faq-item">
          <summary>၂။ စကားလုံးတစ်လုံးတည်း British အသံထွက် ဘယ်လိုနားထောင်မလဲ?</summary>
          <p>Search Bar တွင် စကားလုံး (ဥပမာ Student, teacher) ရိုက်ထည့်ပြီး Search Bar ဘေးရှိ Speaker ခလုတ် (🔊) သို့မဟုတ် စကားလုံးစာမျက်နှာရှိ <strong>Listen UK</strong> ခလုတ်ကို နှိပ်ရုံဖြင့် ထိုစကားလုံးတစ်လုံးတည်းကို British English (en-GB) အသံထွက်ဖြင့် နားထောင်နိုင်ပါသည်။</p>
        </details>
        <details class="faq-item">
          <summary>၃။ ကြိုက်တဲ့စကားလုံးတွေကို ဘယ်လိုသိမ်းမလဲ?</summary>
          <p>စကားလုံးတစ်ခုချင်းစီရှိ <strong>Save (သိမ်းမည်)</strong> ခလုတ်ကို နှိပ်ပြီး သိမ်းထားနိုင်ပါသည်။ သိမ်းထားသော စကားလုံးများကို Menu (☰) → <strong>Favorite</strong> သို့မဟုတ် အောက်ခြေ <strong>သိမ်းထား</strong> Tab တွင် ပြန်လည်ကြည့်ရှုနိုင်ပါသည်။</p>
        </details>
        <details class="faq-item">
          <summary>၄။ Fix my text နှင့် Meaning in context ဘာအတွက်သုံးတာလဲ?</summary>
          <p><strong>Fix my text</strong> သည် အင်္ဂလိပ်စာ စာလုံးပေါင်းနှင့် သဒ္ဒါအမှားများကို ပြင်ဆင်ပေးပြီး <strong>Meaning in context</strong> သည် ဝါကျတစ်ကြောင်းထဲမှ မည်သည့်စကားလုံးကိုမဆို တစ်ချက်နှိပ်၍ အဓိပ္ပာယ်နှင့် အသံထွက် ချက်ချင်းကြည့်နိုင်သော လုပ်ဆောင်ချက်ဖြစ်ပါသည်။</p>
        </details>
        <details class="faq-item">
          <summary>၅။ အသံအမြန်နှုန်းနဲ့ Dark Mode ဘယ်မှာပြောင်းမလဲ?</summary>
          <p>ဘယ်ဘက်အပေါ်ရှိ မျဉ်းကြောင်း ၃ ကြောင်း (☰) → <strong>Setting</strong> ထဲတွင် Theme (Light / Sepia / Dark)၊ စာလုံးအရွယ်အစားနှင့် British Voice အမြန်နှုန်းတို့ကို စိတ်ကြိုက်ချိန်ညှိနိုင်ပါသည်။</p>
        </details>
      `
    );
  }

  function openSettings() {
    applySettingsToDOM();
    renderVoiceDropdown();
    els.settingsModal.classList.remove('hidden');
  }

  function closeSettings() {
    els.settingsModal.classList.add('hidden');
  }

  function syncTabUI() {
    document.querySelectorAll('.sidebar-tab').forEach((btn) => {
      const active = btn.dataset.tab === state.tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (els.mobileBottomNav) {
      els.mobileBottomNav.querySelectorAll('.mob-nav-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mobTab === state.tab);
      });
    }
  }

  // =========================================================================
  // Events
  // =========================================================================
  function bindEvents() {
    if (els.brandHomeBtn) {
      els.brandHomeBtn.addEventListener('click', () => {
        closeDrawer();
        showHomeView();
      });
    }

    // 3-line Hamburger Menu & Left Navigation Drawer
    if (els.menuToggleBtn) els.menuToggleBtn.addEventListener('click', openDrawer);
    if (els.closeDrawerBtn) els.closeDrawerBtn.addEventListener('click', closeDrawer);
    if (els.navDrawerBackdrop) els.navDrawerBackdrop.addEventListener('click', closeDrawer);
    if (els.navDrawer) {
      els.navDrawer.querySelectorAll('.drawer-item[data-drawer-action]').forEach((item) => {
        item.addEventListener('click', () => handleDrawerAction(item.dataset.drawerAction));
      });
    }
    if (els.drawerGenderGroup) {
      els.drawerGenderGroup.querySelectorAll('[data-drawer-gender]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = btn.dataset.drawerGender;
          updateSetting('voiceGender', g);
          showToast(g === 'male' ? 'Male Voice (ယောကျာ်းအသံ) ရွေးပြီးပါပြီ' : 'Female Voice (မိန်းကလေးအသံ) ရွေးပြီးပါပြီ');
        });
      });
    }
    if (els.drawerSaveCurrentBtn) {
      els.drawerSaveCurrentBtn.addEventListener('click', () => {
        const active = getActiveEntry();
        if (active) {
          toggleSaveWord(active);
          syncDrawerCurrentWordSave(active);
        }
      });
    }
    if (els.closeToolModalBtn) els.closeToolModalBtn.addEventListener('click', closeToolModal);
    if (els.toolModal) {
      els.toolModal.addEventListener('click', (e) => {
        if (e.target === els.toolModal) closeToolModal();
      });
    }

    // Search Input
    els.searchInput.addEventListener('input', () => {
      state.query = els.searchInput.value;
      state.listLimit = 80;
      state.dropdownIndex = -1;
      const hasText = state.query.trim().length > 0;
      els.clearSearchBtn.classList.toggle('hidden', state.query.length === 0);
      if (els.searchSpeakBtn) {
        els.searchSpeakBtn.classList.toggle('hidden', !hasText || !/[a-zA-Z]/.test(state.query));
      }
      // On phone, typing a new search immediately returns from word detail to live matching word list
      document.body.classList.remove('mobile-detail-open');
      state.tab = 'browse';
      syncTabUI();
      renderDropdown();
      renderSidebarList();
    });

    if (els.searchSpeakBtn) {
      els.searchSpeakBtn.addEventListener('click', () => {
        const w = els.searchInput.value.trim();
        if (w) speakBritish(w);
      });
    }

    els.searchInput.addEventListener('keydown', (e) => {
      const items = els.searchDropdown.querySelectorAll('.dropdown-item');
      if (e.key === 'ArrowDown' && !els.searchDropdown.classList.contains('hidden')) {
        e.preventDefault();
        state.dropdownIndex = Math.min(state.dropdownIndex + 1, items.length - 1);
        updateDropdownHighlight(items);
      } else if (e.key === 'ArrowUp' && !els.searchDropdown.classList.contains('hidden')) {
        e.preventDefault();
        state.dropdownIndex = Math.max(state.dropdownIndex - 1, 0);
        updateDropdownHighlight(items);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        els.searchDropdown.classList.add('hidden');
        const q = els.searchInput.value.trim();
        if (!q) return;
        if (state.dropdownIndex >= 0 && items[state.dropdownIndex]) {
          items[state.dropdownIndex].click();
          return;
        }
        const exactOffline = DICT_MAP.get(q.toLowerCase());
        if (exactOffline) {
          selectEntry(exactOffline);
        } else if (/[\u1000-\u109F]/.test(q)) {
          const revHits = getFilteredEntries(q, 'ALL');
          if (revHits.length > 0) selectEntry(revHits[0]);
          else lookupWordOnline(q);
        } else {
          lookupWordOnline(q);
        }
      } else if (e.key === 'Escape') {
        els.searchDropdown.classList.add('hidden');
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrapper')) {
        els.searchDropdown.classList.add('hidden');
      }
    });

    // Press "/" anywhere to focus search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        els.searchInput.focus();
      } else if (e.key === 'Escape') {
        if (els.navDrawer && els.navDrawer.classList.contains('open')) closeDrawer();
        else if (!els.toolModal.classList.contains('hidden')) closeToolModal();
        else if (!els.settingsModal.classList.contains('hidden')) closeSettings();
      }
    });

    els.clearSearchBtn.addEventListener('click', () => {
      els.searchInput.value = '';
      state.query = '';
      document.body.classList.remove('mobile-detail-open');
      els.wordDetailView.classList.add('hidden');
      els.clearSearchBtn.classList.add('hidden');
      if (els.searchSpeakBtn) els.searchSpeakBtn.classList.add('hidden');
      els.searchDropdown.classList.add('hidden');
      renderSidebarList();
      els.searchInput.focus();
    });

    // Sidebar Tabs
    document.querySelectorAll('.sidebar-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tab = btn.dataset.tab;
        state.listLimit = 80;
        syncTabUI();
        renderSidebarList();
      });
    });

    els.savedSortSelect.addEventListener('change', () => {
      state.savedSort = els.savedSortSelect.value;
      renderSidebarList();
    });

    els.clearHistoryQuickBtn.addEventListener('click', clearHistory);

    // Quick Theme Toggle (inside drawer footer)
    els.quickThemeBtn.addEventListener('click', () => {
      const next = state.settings.theme === 'dark' ? 'light' : 'dark';
      updateSetting('theme', next);
    });

    // Random Word
    els.randomWordBtn.addEventListener('click', () => {
      if (DICT.length === 0) return;
      const rand = DICT[Math.floor(Math.random() * DICT.length)];
      selectEntry(rand);
    });

    // Settings Modal
    els.closeSettingsBtn.addEventListener('click', closeSettings);
    els.settingsModal.addEventListener('click', (e) => {
      if (e.target === els.settingsModal) closeSettings();
    });

    els.voiceSelect.addEventListener('change', () => {
      updateSetting('voiceURI', els.voiceSelect.value);
      renderVoiceDropdown();
    });

    els.speechRateRange.addEventListener('input', () => {
      updateSetting('speechRate', parseFloat(els.speechRateRange.value));
    });

    els.speechPitchRange.addEventListener('input', () => {
      updateSetting('speechPitch', parseFloat(els.speechPitchRange.value));
    });

    els.autoSpeakToggle.addEventListener('change', () => {
      updateSetting('autoSpeak', els.autoSpeakToggle.checked);
    });

    if (els.accentSegmented) {
      els.accentSegmented.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => updateSetting('voiceAccent', btn.dataset.accentChoice));
      });
    }

    if (els.genderSegmented) {
      els.genderSegmented.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => updateSetting('voiceGender', btn.dataset.genderChoice));
      });
    }

    document.querySelectorAll('.test-profile-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const acc = btn.dataset.testAccent;
        const gen = btn.dataset.testGender;
        const label = (acc === 'us' ? 'American' : 'British') + ' ' + (gen === 'male' ? 'male' : 'female');
        speakBritish(`Hello! This is a clear ${label} voice pronunciation test for AGX English Myanmar Dictionary.`, null, acc, gen);
      });
    });

    els.themeSegmented.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => updateSetting('theme', btn.dataset.themeChoice));
    });

    els.fontSizeSegmented.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => updateSetting('fontSize', btn.dataset.fontChoice));
    });

    els.displayModeSelect.addEventListener('change', () => {
      updateSetting('displayMode', els.displayModeSelect.value);
    });

    els.showCrossRefToggle.addEventListener('change', () => {
      updateSetting('showCrossRef', els.showCrossRefToggle.checked);
    });

    els.onlineFallbackToggle.addEventListener('change', () => {
      updateSetting('onlineFallback', els.onlineFallbackToggle.checked);
    });

    // Data Export / Import / Clear
    els.exportSavedBtn.addEventListener('click', () => {
      const payload = {
        app: 'AGX English- Myanmar Dictionary',
        exportedAt: new Date().toISOString(),
        saved: state.saved,
        notes: state.notes
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'agx-dictionary-saved-words.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Saved words exported! (သိမ်းထားသော စကားလုံးများ ထုတ်ယူပြီးပါပြီ)');
    });

    els.importSavedBtn.addEventListener('click', () => els.importFileInput.click());
    els.importFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (Array.isArray(data.saved)) {
            const existing = new Set(state.saved.map((s) => s.id));
            data.saved.forEach((item) => {
              if (!existing.has(item.id)) state.saved.push(item);
            });
            saveStorage(STORAGE_KEYS.SAVED, state.saved);
          }
          if (data.notes && typeof data.notes === 'object') {
            state.notes = { ...state.notes, ...data.notes };
            saveStorage(STORAGE_KEYS.NOTES, state.notes);
          }
          renderStats();
          renderSidebarList();
          showToast('Saved words imported successfully!');
        } catch {
          showToast('Invalid JSON backup file.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    els.clearHistoryBtn.addEventListener('click', clearHistory);

    els.clearSavedBtn.addEventListener('click', () => {
      if (state.saved.length === 0) return;
      if (!confirm('သိမ်းဆည်းထားသော စကားလုံးအားလုံးကို ဖျက်ပစ်မည်လား? (Clear all saved words?)')) return;
      state.saved = [];
      saveStorage(STORAGE_KEYS.SAVED, state.saved);
      renderStats();
      renderSidebarList();
      if (state.selectedId !== null) {
        const current = state.activeOnlineEntry || DICT.find((d) => d.id === state.selectedId);
        if (current) renderWordDetail(current);
      }
      showToast('All saved words cleared.');
    });

    els.resetSettingsBtn.addEventListener('click', () => {
      state.settings = { ...DEFAULT_SETTINGS };
      saveStorage(STORAGE_KEYS.SETTINGS, state.settings);
      applySettingsToDOM();
      renderVoiceDropdown();
      showToast('Settings reset to defaults.');
    });
  }

  function clearHistory() {
    state.history = [];
    saveStorage(STORAGE_KEYS.HISTORY, state.history);
    renderSidebarList();
    showToast('Search history cleared.');
  }

  function updateDropdownHighlight(items) {
    items.forEach((el, idx) => el.classList.toggle('active', idx === state.dropdownIndex));
    if (items[state.dropdownIndex]) items[state.dropdownIndex].scrollIntoView({ block: 'nearest' });
  }

  // =========================================================================
  // Formatting & Helpers
  // =========================================================================
  function formatEnglishDefinition(text) {
    if (!text) return '<p>No English definition available.</p>';
    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    return lines
      .map((ln) => {
        const escaped = escapeHtml(ln);
        // Highlight numbered senses like "1 ...", "2 ..."
        const withSense = escaped.replace(/^(\d+)\s+/, '<span class="sense-num">$1</span>');
        return `<p>${withSense}</p>`;
      })
      .join('');
  }

  function formatMyanmarDefinition(text) {
    if (!text) return '<p>မြန်မာလို ရှင်းလင်းချက် မရှိသေးပါ။</p>';
    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    return lines.map((ln) => `<p>${escapeHtml(ln)}</p>`).join('');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    const q = query.trim();
    if (!q) return safe;
    const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escapedQ})`, 'ig'), '<mark>$1</mark>');
  }

  function copyToClipboard(text, message) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(message)).catch(() => fallbackCopy(text, message));
    } else {
      fallbackCopy(text, message);
    }
  }

  function fallbackCopy(text, message) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(message); } catch {}
    document.body.removeChild(ta);
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2600);
  }

  // Start app once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
