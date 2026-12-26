import type { HeroId, Language } from './types';

export interface HeroLocale {
  name: string;
  role: string;
  description: string;
  specialName: string;
}

export interface LevelLocale {
  title: string;
  subtitle: string;
  objective: string;
}

export interface TourStepText {
  id: 'welcome' | 'move' | 'jump' | 'punch' | 'kick' | 'special' | 'block' | 'interact' | 'hud';
  title: string;
  badge: string;
  desktopKey: string;
  mobileLabel: string;
  description: string;
  tip: string;
}

export interface TranslationPack {
  gameTitle: string;
  gameSubtitle: string;
  langLabel: string;
  playAs: (name: string) => string;
  continueLevel: (level: number) => string;
  levelSelect: string;
  heroDetails: string;
  settings: string;
  tourGuide: string;
  selectLevelTitle: string;
  selectHeroTitle: string;
  settingsTitle: string;
  pausedTitle: string;
  victoryTitle: string;
  levelCompleteTitle: (level: number) => string;
  defeatedTitle: string;
  victoryBody: string;
  resume: string;
  restartLevel: string;
  mainMenu: string;
  nextLevel: string;
  playAgain: string;
  retryLevel: string;
  close: string;
  best: string;
  specialLabel: string;
  power: string;
  speed: string;
  defense: string;
  musicVolume: string;
  sfxVolume: string;
  audioMute: string;
  muted: string;
  soundOn: string;
  languageLabel: string;
  heroStyleLabel: string;
  artMode: string;
  pixelMode: string;
  touchControls: string;
  touchModes: { auto: string; on: string; off: string };
  resetProgress: string;
  replayTour: string;
  score: string;
  coins: string;
  defeated: string;
  maxCombo: string;
  levelLabel: (n: number) => string;
  leftLabel: (n: number) => string;
  readyL: string;
  combo: string;
  advance: string;
  enraged: string;
  unmuteAudio: string;
  muteAudio: string;
  pauseGame: string;
  openTour: string;
  touch: {
    punch: string;
    kick: string;
    jump: string;
    block: string;
    special: string;
    interact: string;
    move: string;
  };
  controlsSummary: Array<{ keys: string; action: string }>;
  heroes: Record<HeroId, HeroLocale>;
  levels: Record<number, LevelLocale>;
  tutorialSigns: Record<string, string>;
  bannerTranslations: Record<string, string>;
  dialogueTranslations: Record<string, string>;
  interactLabels: Record<string, string>;
  engineCallouts: {
    areaCleared: string;
    blocked: string;
    enraged: string;
    parry: string;
    fullHealth: string;
    spiritFull: string;
    victoryBanner: string;
    stageClearBanner: string;
    defeatFirst: string;
    hpShort: string;
  };
  tour: {
    title: string;
    subtitle: string;
    desktopTab: string;
    mobileTab: string;
    back: string;
    next: string;
    skip: string;
    finish: string;
    stepOf: (curr: number, total: number) => string;
    steps: TourStepText[];
  };
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  en: {
    gameTitle: 'Pahlevan',
    gameSubtitle: 'پهلوانان',
    langLabel: 'Language',
    playAs: (name) => `Play as ${name}`,
    continueLevel: (level) => `Continue · Level ${level}`,
    levelSelect: 'Level Select',
    heroDetails: 'Hero Details',
    settings: 'Settings',
    tourGuide: 'Button Guide',
    selectLevelTitle: 'Select Level',
    selectHeroTitle: 'Select Hero',
    settingsTitle: 'Settings',
    pausedTitle: 'Paused',
    victoryTitle: 'Legend of Pahlevanan',
    levelCompleteTitle: (level) => `Level ${level} Complete`,
    defeatedTitle: 'Defeated',
    victoryBody: 'The Iron Div falls before the Stone Lion Throne. The people of the city celebrate their beloved Pahlevan!',
    resume: 'Resume',
    restartLevel: 'Restart Level',
    mainMenu: 'Main Menu',
    nextLevel: 'Next Level',
    playAgain: 'Play Again',
    retryLevel: 'Retry Level',
    close: 'Close',
    best: 'Best',
    specialLabel: 'Special',
    power: 'Power',
    speed: 'Speed',
    defense: 'Defense',
    musicVolume: 'Music Volume (Tombak & Tar)',
    sfxVolume: 'Sound Effects Volume',
    audioMute: 'Audio Mute',
    muted: 'Muted',
    soundOn: 'Sound On',
    languageLabel: 'Language',
    heroStyleLabel: 'Hero Style',
    artMode: 'Art Design',
    pixelMode: 'Pixel',
    touchControls: 'Mobile Touch Controls',
    touchModes: { auto: 'Auto', on: 'On', off: 'Off' },
    resetProgress: 'Reset Saved Progress',
    replayTour: 'Open Button Guide',
    score: 'Score',
    coins: 'Coins',
    defeated: 'Defeated',
    maxCombo: 'Max Combo',
    levelLabel: (n) => `Level ${n}`,
    leftLabel: (n) => `${n} Left`,
    readyL: 'L Ready',
    combo: 'Combo',
    advance: 'Advance',
    enraged: 'Enraged',
    unmuteAudio: 'Unmute audio',
    muteAudio: 'Mute audio',
    pauseGame: 'Pause game',
    openTour: 'Open button guide',
    touch: {
      punch: 'PUNCH',
      kick: 'KICK',
      jump: 'JUMP',
      block: 'BLOCK',
      special: 'SPECIAL',
      interact: 'Interact',
      move: 'MOVE',
    },
    controlsSummary: [
      { keys: 'A / D', action: 'Move & Run' },
      { keys: 'W', action: 'Jump / Double Jump' },
      { keys: 'J', action: '3-Hit Punch Combo' },
      { keys: 'K', action: 'High Sweeping Kick' },
      { keys: 'L', action: 'Special Attack' },
      { keys: 'Space', action: 'Block / Timed Parry' },
      { keys: 'E', action: 'Interact / Open Gates' },
      { keys: 'Esc / P', action: 'Pause Game' },
    ],
    heroes: {
      porya: {
        name: 'Porya',
        role: 'Balanced Master',
        description: 'The wise elder master of the Zurkhaneh in his lavender qaba and plum sash. Strong fundamentals and a golden spinning slam.',
        specialName: 'Fan-e Pahlevani',
      },
      mofrad: {
        name: 'Mofrad',
        role: 'Swift Striker',
        description: 'Quick, clever youth in a golden tunic, crimson vest, and rust scarf. Darts past foes, chains fast combos, and builds spirit rapidly.',
        specialName: 'Gardbad-e Mofrad',
      },
      safi: {
        name: 'Safi',
        role: 'Sturdy Defender',
        description: 'Broad, powerful brawler in a striped khaki vest and crimson sash. High toughness, dependable parries, and heavy ground slams.',
        specialName: 'Koub-e Safi',
      },
      yavar: {
        name: 'Yavar',
        role: 'Heavy Champion',
        description: 'Bold champion in a teal tunic, ochre belt, and jade stone pendant. Unmatched raw strength that breaks right through enemy shields.',
        specialName: 'Zarbat-e Yavar',
      },
    },
    levels: {
      1: {
        title: 'Traditional Bazaar',
        subtitle: 'Clear the bazaar troublemakers and defend the spice merchants.',
        objective: 'Defeat the Bazaar thugs and open the old gate',
      },
      2: {
        title: 'Old Neighborhood',
        subtitle: 'Cross the mudbrick rooftops and drive out the prowlers.',
        objective: 'Fight across the old alleys and rooftops',
      },
      3: {
        title: 'Wrestling Arena',
        subtitle: 'Honor the Zurkhaneh bell and defeat Pahlevan Sangin.',
        objective: 'Ring the Zang bell and defeat Pahlevan Sangin',
      },
      4: {
        title: 'Historical Fortress',
        subtitle: 'Storm the stone battlements and defeat Captain Darogheh.',
        objective: 'Breach the fortress and defeat Captain Darogheh',
      },
      5: {
        title: 'Final Challenge',
        subtitle: 'Face the mighty Iron Div before the Stone Lion Throne.',
        objective: 'Defeat the Iron Div and restore peace to the realm',
      },
    },
    tutorialSigns: {
      Move: 'Move',
      Jump: 'Jump',
      'Punch · Kick': 'Punch · Kick',
      Block: 'Block',
      Special: 'Special',
    },
    bannerTranslations: {
      'Traditional Bazaar': 'Traditional Bazaar',
      'Old Neighborhood': 'Old Neighborhood',
      'Wrestling Arena': 'Wrestling Arena',
      'Historical Fortress': 'Historical Fortress',
      'Final Challenge': 'Final Challenge',
      'Bazaar Ambush!': 'Bazaar Ambush!',
      'Protect the Merchants': 'Protect the Merchants',
      'Bazaar Gatekeepers': 'Bazaar Gatekeepers',
      'Alleyway Raiders': 'Alleyway Raiders',
      'Shield Wall!': 'Shield Wall!',
      'Neighborhood Boss Squad': 'Neighborhood Boss Squad',
      'Arena Warm-Up': 'Arena Warm-Up',
      'Mini-Boss: Pahlevan Sangin!': 'Mini-Boss: Pahlevan Sangin!',
      'Fortress Garrison': 'Fortress Garrison',
      'Rampart Defenders': 'Rampart Defenders',
      'Boss: Captain Darogheh!': 'Boss: Captain Darogheh!',
      'Final Battle: The Iron Div!': 'Final Battle: The Iron Div!',
    },
    dialogueTranslations: {},
    interactLabels: {},
    engineCallouts: {
      areaCleared: 'Area Cleared!',
      blocked: 'Blocked!',
      enraged: 'Enraged!',
      parry: 'PARRY!',
      fullHealth: 'Full Health!',
      spiritFull: 'Spirit Full!',
      victoryBanner: 'Victory for Pahlevanan!',
      stageClearBanner: 'Stage Clear!',
      defeatFirst: 'Defeat the remaining challengers before exiting!',
      hpShort: 'HP',
    },
    tour: {
      title: 'Button & Action Guide',
      subtitle: 'Learn what every button does before entering the arena.',
      desktopTab: 'Keyboard',
      mobileTab: 'Touch Buttons',
      back: 'Back',
      next: 'Next',
      skip: 'Skip',
      finish: 'Start Playing',
      stepOf: (curr, total) => `Step ${curr} of ${total}`,
      steps: [
        {
          id: 'welcome',
          title: 'Welcome, Pahlevan!',
          badge: 'Quick Tour',
          desktopKey: 'A D W J K L',
          mobileLabel: 'All Controls',
          description: 'Walk through every movement, combat, and menu button so you can fight like a true Zurkhaneh champion.',
          tip: 'You can reopen this guide anytime using the ? button at the top corner.',
        },
        {
          id: 'move',
          title: 'Move & Sprint',
          badge: 'Movement',
          desktopKey: 'A / D',
          mobileLabel: 'Left Joystick',
          description: 'Walk left or right through bazaars, rooftops, and fortresses. Hold either direction to break into a fast sprint.',
          tip: 'Sprinting lets you close gaps quickly and dodge incoming stones.',
        },
        {
          id: 'jump',
          title: 'Jump & Double Jump',
          badge: 'Mobility',
          desktopKey: 'W',
          mobileLabel: 'Arrow Up (↑)',
          description: 'Tap once to hop onto awnings, rooftops, or over floor spikes. Tap again mid-air for a double jump.',
          tip: 'Jump behind Shield Guards to hit them where their shield cannot block.',
        },
        {
          id: 'punch',
          title: '3-Hit Punch Combo',
          badge: 'Primary Attack',
          desktopKey: 'J',
          mobileLabel: 'Beveled Punch Key',
          description: 'Press repeatedly to unleash a quick 3-hit boxing combo ending in a launching uppercut.',
          tip: 'Every landed punch fills your Spirit bar for your Special move.',
        },
        {
          id: 'kick',
          title: 'High Sweeping Kick',
          badge: 'Heavy Strike',
          desktopKey: 'K',
          mobileLabel: 'Kick Key',
          description: 'Long-reach kick that knocks enemies back, breaks ceramic jars and crates, and interrupts wind-up attacks.',
          tip: 'Use Kick to create breathing room when surrounded by brawlers.',
        },
        {
          id: 'special',
          title: 'Special Wrestling Attack',
          badge: 'Signature Move',
          desktopKey: 'L',
          mobileLabel: 'Diamond Special Key',
          description: 'Unleash your hero’s unique spinning wrestling attack with a shockwave ring once Spirit reaches 35% (soft amber glow).',
          tip: 'Each of the 4 heroes has their own distinct Special move and aura!',
        },
        {
          id: 'block',
          title: 'Block & Timed Parry',
          badge: 'Defense',
          desktopKey: 'SPACE',
          mobileLabel: 'Shield Crest Key',
          description: 'Hold to reduce incoming damage. Tap right before a strike lands to trigger a golden PARRY that stuns the enemy!',
          tip: 'Bosses telegraph big swings with a red ring — great time to parry.',
        },
        {
          id: 'interact',
          title: 'Interact & Open Gates',
          badge: 'Exploration',
          desktopKey: 'E',
          mobileLabel: 'Interact Button',
          description: 'Talk to merchants for saffron tea, ring the Zurkhaneh Zang bell to heal, or open the exit gate once a stage is clear.',
          tip: 'On mobile, the Interact button appears automatically when near something.',
        },
        {
          id: 'hud',
          title: 'Top Bar & Menu Buttons',
          badge: 'Interface',
          desktopKey: 'ESC / P',
          mobileLabel: 'Top Right Icons',
          description: 'Top-left tracks Health (red) and Spirit (teal/gold). Top-right holds Sound Mute, this Help Guide (?), and Pause.',
          tip: 'You can switch between English and فارسی anytime on the Title screen or Settings.',
        },
      ],
    },
  },
  fa: {
    gameTitle: 'پهلوانان',
    gameSubtitle: 'افسانه زورخانه',
    langLabel: 'زبان',
    playAs: (name) => `شروع با ${name}`,
    continueLevel: (level) => `ادامه · مرحله ${level}`,
    levelSelect: 'انتخاب مرحله',
    heroDetails: 'مشخصات پهلوان',
    settings: 'تنظیمات',
    tourGuide: 'راهنمای دکمه‌ها',
    selectLevelTitle: 'انتخاب مرحله',
    selectHeroTitle: 'انتخاب پهلوان',
    settingsTitle: 'تنظیمات',
    pausedTitle: 'توقف',
    victoryTitle: 'افسانه پهلوانان',
    levelCompleteTitle: (level) => `مرحله ${level} تمام شد`,
    defeatedTitle: 'شکست خوردی',
    victoryBody: 'دیو آهنین در برابر تخت شیر سنگی شکست خورد. مردم شهر پیروزی پهلوان محبوبشان را جشن می‌گیرند!',
    resume: 'ادامه بازی',
    restartLevel: 'شروع دوباره مرحله',
    mainMenu: 'منوی اصلی',
    nextLevel: 'مرحله بعد',
    playAgain: 'بازی دوباره',
    retryLevel: 'تلاش دوباره',
    close: 'بستن',
    best: 'بهترین',
    specialLabel: 'فن ویژه',
    power: 'قدرت',
    speed: 'سرعت',
    defense: 'دفاع',
    musicVolume: 'صدای موسیقی (تنبک و تار)',
    sfxVolume: 'صدای افکت‌ها',
    audioMute: 'قطع صدا',
    muted: 'بی‌صدا',
    soundOn: 'صدا روشن',
    languageLabel: 'زبان بازی',
    heroStyleLabel: 'سبک شخصیت',
    artMode: 'طرح هنری',
    pixelMode: 'پیکسلی',
    touchControls: 'دکمه‌های لمسی موبایل',
    touchModes: { auto: 'خودکار', on: 'روشن', off: 'خاموش' },
    resetProgress: 'پاک کردن پیشرفت ذخیره شده',
    replayTour: 'نمایش راهنمای دکمه‌ها',
    score: 'امتیاز',
    coins: 'سکه',
    defeated: 'شکست داده شده',
    maxCombo: 'بیشترین کمبو',
    levelLabel: (n) => `مرحله ${n}`,
    leftLabel: (n) => `${n} باقی‌مانده`,
    readyL: 'L آماده',
    combo: 'کمبو',
    advance: 'پیشروی',
    enraged: 'خشمگین',
    unmuteAudio: 'روشن کردن صدا',
    muteAudio: 'قطع صدا',
    pauseGame: 'توقف بازی',
    openTour: 'باز کردن راهنمای دکمه‌ها',
    touch: {
      punch: 'مشت',
      kick: 'لگد',
      jump: 'پرش',
      block: 'دفاع',
      special: 'ویژه',
      interact: 'تعامل',
      move: 'حرکت',
    },
    controlsSummary: [
      { keys: 'A / D', action: 'حرکت و دویدن' },
      { keys: 'W', action: 'پرش و پرش دوبل' },
      { keys: 'J', action: 'کمبوی ۳ ضربه مشت' },
      { keys: 'K', action: 'لگد بلند چرخشی' },
      { keys: 'L', action: 'فن ویژه پهلوانی' },
      { keys: 'Space', action: 'دفاع / ضدحمله به‌موقع' },
      { keys: 'E', action: 'تعامل و باز کردن در' },
      { keys: 'Esc / P', action: 'توقف بازی' },
    ],
    heroes: {
      porya: {
        name: 'پوریا',
        role: 'استاد متعادل',
        description: 'استاد حکیم زورخانه با قبای یاسی و شال ارغوانی. مهارت کامل در فنون کشتی و ضربه چرخشی طلایی.',
        specialName: 'فن پهلوانی',
      },
      mofrad: {
        name: 'مفرد',
        role: 'جنگجوی چابک',
        description: 'جوان تیزهوش و سریع با پیراهن طلایی، جلیقه سرخ و شال گردن نارنجی. سریع می‌دود، کمبوهای پی‌درپی می‌زند و قدرت ویژه را زود پر می‌کند.',
        specialName: 'گردباد مفرد',
      },
      safi: {
        name: 'صفی',
        role: 'مدافع قدرتمند',
        description: 'پهلوان چهارشانه با جلیقه راه‌راه خاکی و شال قرمز. جان بالا، دفاع مطمئن و کوبش‌های سنگین زمین.',
        specialName: 'کوب صفی',
      },
      yavar: {
        name: 'یاور',
        role: 'قهرمان سنگین‌وزن',
        description: 'قهرمان دلیر با قبای فیروزه‌ای، کمربند خردلی و گردنبند سنگ یشم. قدرت بی‌رقیب که سپر دشمنان را می‌شکند.',
        specialName: 'ضربت یاور',
      },
    },
    levels: {
      1: {
        title: 'بازار سنتی',
        subtitle: 'مزاحمان بازار را بیرون بران و از بازاریان و عطاران دفاع کن.',
        objective: 'شلوغ‌گرهای بازار را شکست بده و دروازه قدیمی را باز کن',
      },
      2: {
        title: 'محله قدیمی',
        subtitle: 'از پشت‌بام‌های کاه‌گلی بگذر و راهزنان محله را فراری بده.',
        objective: 'در کوچه‌ها و پشت‌بام‌های قدیمی بجنگ',
      },
      3: {
        title: 'زورخانه',
        subtitle: 'زنگ زورخانه را به صدا درآور و پهلوان سنگین را شکست بده.',
        objective: 'زنگ زورخانه را بزن و پهلوان سنگین را شکست بده',
      },
      4: {
        title: 'دژ تاریخی',
        subtitle: 'به باروهای سنگی یورش ببر و داروغه دژ را مغلوب کن.',
        objective: 'وارد دژ شو و داروغه دژ را شکست بده',
      },
      5: {
        title: 'میدان شاهی',
        subtitle: 'در برابر تخت شیر سنگی با دیو آهنین روبرو شو.',
        objective: 'دیو آهنین را شکست بده و آرامش را بازگردان',
      },
    },
    tutorialSigns: {
      Move: 'حرکت',
      Jump: 'پرش',
      'Punch · Kick': 'مشت · لگد',
      Block: 'دفاع',
      Special: 'ویژه',
    },
    bannerTranslations: {
      'Traditional Bazaar': 'بازار سنتی',
      'Old Neighborhood': 'محله قدیمی',
      'Wrestling Arena': 'زورخانه',
      'Historical Fortress': 'دژ تاریخی',
      'Final Challenge': 'میدان شاهی',
      'Bazaar Ambush!': 'کمین در بازار!',
      'Protect the Merchants': 'از بازاریان دفاع کن',
      'Bazaar Gatekeepers': 'نگهبانان دروازه بازار',
      'Alleyway Raiders': 'مهاجمان کوچه',
      'Shield Wall!': 'دیوار سپر!',
      'Neighborhood Boss Squad': 'گروه گردن‌کلفت‌های محله',
      'Arena Warm-Up': 'گرم کردن در گود زورخانه',
      'Mini-Boss: Pahlevan Sangin!': 'غول مرحله: پهلوان سنگین!',
      'Fortress Garrison': 'پادگان دژ',
      'Rampart Defenders': 'مدافعان بارو',
      'Boss: Captain Darogheh!': 'رئیس دژ: داروغه!',
      'Final Battle: The Iron Div!': 'نبرد نهایی: دیو آهنین!',
    },
    dialogueTranslations: {
      'Pahlevan! Ruffians are harassing our stalls. Teach them respect with J & K, and press L when your spirit shines!':
        'پهلوان! اوباش به مغازه‌های ما حمله کرده‌اند. با مشت (J) و لگد (K) ادبشان کن و وقتی قدرتت پر شد دکمه L را بزن!',
      'Fresh saffron tea for our hero! Rest easy and strike down the Bazaar enforcers ahead.':
        'چای زعفرانی تازه برای پهلوان ما! نفسی تازه کن و اوباش جلوتر را شکست بده.',
      'The Bazaar is safe once more! Onward to the Old Neighborhood.':
        'بازار دوباره امن شد! پیش به سوی محله قدیمی.',
      'Old Quarter Way — Mind the spiked barriers and shield-bearing guards!':
        'مسیر محله قدیمی — مراقب خارهای زمینی و نگهبانان سپربه‌دست باش!',
      'The grand dome of the Zurkhaneh awaits your strength!':
        'گنبد باشکوه زورخانه منتظر زور بازوی توست!',
      'Ya Ali! Step into the sacred pit with honor. Ring the brass bell before facing Pahlevan Sangin!':
        'یا علی! با مردانگی وارد گود شو. پیش از روبرو شدن با پهلوان سنگین، زنگ برنجی را به صدا درآور!',
      'The Zang rings across the dome! Your strength and spirit surge.':
        'صدای زنگ در گنبد پیچید! جان و قدرت پهلوانی‌ات دوچندان شد.',
      'The spectators roar your name! Next: the Historical Fortress.':
        'تماشاگران نام تو را فریاد می‌زنند! مقصد بعدی: دژ تاریخی.',
      'Captain Darogheh commands the stone gate. Use Space to parry his heavy blade strikes!':
        'داروغه نگهبان دروازه سنگی است. با Space ضربه‌های سنگین شمشیرش را ضدحمله بزن!',
      'Darogheh yields! Only the Iron Div remains in the Royal Hall.':
        'داروغه تسلیم شد! تنها دیو آهنین در تالار شاهی باقی مانده است.',
      'For the people! May the strength of Pahlevanan guide your hands.':
        'برای مردم! باشد که زور پهلوانان یار بازویت باشد.',
    },
    interactLabels: {
      'Speak to Merchant': 'صحبت با بازاری',
      'Accept Tea': 'نوشیدن چای',
      'Exit Bazaar': 'خروج از بازار',
      'Read Sign': 'خواندن تابلو',
      'Enter Zurkhaneh': 'ورود به زورخانه',
      'Hear the Morshed': 'شنیدن سخن مرشد',
      'Ring Zurkhaneh Bell': 'زدن زنگ زورخانه',
      'March to Fortress': 'حرکت به سوی دژ',
      'Fortress Notice': 'اعلان دژ',
      'Enter Royal Hall': 'ورود به تالار شاهی',
      'Ring Battle Bell': 'زدن زنگ نبرد',
    },
    engineCallouts: {
      areaCleared: 'منطقه پاک شد!',
      blocked: 'دفاع شد!',
      enraged: 'خشمگین شد!',
      parry: 'ضدحمله!',
      fullHealth: 'جان کامل!',
      spiritFull: 'قدرت کامل!',
      victoryBanner: 'پیروزی پهلوانان!',
      stageClearBanner: 'مرحله پاک شد!',
      defeatFirst: 'ابتدا حریفان باقی‌مانده را شکست بده!',
      hpShort: 'جان',
    },
    tour: {
      title: 'راهنمای کامل دکمه‌ها',
      subtitle: 'پیش از ورود به میدان، کار هر دکمه را یاد بگیر.',
      desktopTab: 'صفحه‌کلید',
      mobileTab: 'دکمه‌های لمسی',
      back: 'قبلی',
      next: 'بعدی',
      skip: 'رد کردن',
      finish: 'شروع بازی',
      stepOf: (curr, total) => `مرحله ${curr} از ${total}`,
      steps: [
        {
          id: 'welcome',
          title: 'خوش آمدی پهلوان!',
          badge: 'راهنمای سریع',
          desktopKey: 'A D W J K L',
          mobileLabel: 'همه دکمه‌ها',
          description: 'در این راهنمای کوتاه با کاربرد تمام دکمه‌های حرکت، مبارزه و منو آشنا می‌شوی تا مثل یک پهلوان واقعی بجنگی.',
          tip: 'هر زمان خواستی با دکمه ؟ در گوشه بالای صفحه می‌توانی این راهنما را دوباره باز کنی.',
        },
        {
          id: 'move',
          title: 'حرکت و دویدن',
          badge: 'جابجایی',
          desktopKey: 'A / D',
          mobileLabel: 'جوی‌استیک چپ',
          description: 'به چپ و راست در بازار، کوچه‌ها و دژ حرکت کن. نگه داشتن دکمه باعث دویدن سریع می‌شود.',
          tip: 'با دویدن می‌توانی سریع به دشمن نزدیک شوی یا از سنگ‌ها جاخالی بدهی.',
        },
        {
          id: 'jump',
          title: 'پرش و پرش دوبل',
          badge: 'چابکی',
          desktopKey: 'W',
          mobileLabel: 'دکمه پرش (↑)',
          description: 'یک‌بار بزن تا روی سایه‌بان و پشت‌بام بپری یا از روی خارها رد شوی. در هوا دوباره بزن تا پرش دوبل انجام شود.',
          tip: 'از پشت سر نگهبانان سپربه‌دست بپر تا راحت به آن‌ها ضربه بزنی.',
        },
        {
          id: 'punch',
          title: 'کمبوی ۳ ضربه مشت',
          badge: 'حمله اصلی',
          desktopKey: 'J',
          mobileLabel: 'دکمه مشت',
          description: 'پشت سر هم بزن تا سه مشت سریع و یک آپرکات پرتاب‌کننده به حریف بزنی.',
          tip: 'هر مشت موفق، نوار قدرت ویژه را پر می‌کند.',
        },
        {
          id: 'kick',
          title: 'لگد بلند چرخشی',
          badge: 'ضربه سنگین',
          desktopKey: 'K',
          mobileLabel: 'دکمه لگد',
          description: 'لگد با برد زیاد که دشمنان را عقب می‌راند، کوزه‌ها و جعبه‌ها را می‌شکند و حمله دشمن را قطع می‌کند.',
          tip: 'وقتی چند دشمن دورت را گرفتند از لگد برای باز کردن فضا استفاده کن.',
        },
        {
          id: 'special',
          title: 'فن ویژه پهلوانی',
          badge: 'حرکت مخصوص',
          desktopKey: 'L',
          mobileLabel: 'دکمه لوزی ویژه',
          description: 'وقتی نوار قدرت به ۳۵٪ برسد (هاله کهربایی ملایم)، فن ویژه و موج ضربه‌ای منحصر‌به‌فرد پهلوانت را اجرا کن.',
          tip: 'هر کدام از ۴ پهلوان (پوریا، مفرد، صفی، یاور) فن ویژه خاص خودشان را دارند!',
        },
        {
          id: 'block',
          title: 'دفاع و ضدحمله به‌موقع',
          badge: 'محافظت',
          desktopKey: 'SPACE',
          mobileLabel: 'دکمه سپر دفاع',
          description: 'برای کم کردن آسیب نگه دار. درست لحظه برخورد ضربه دشمن بزن تا ضدحمله طلایی (PARRY) شود و دشمن گیج گردد!',
          tip: 'رئیس‌های مرحله قبل از ضربه سنگین حلقه قرمز نشان می‌دهند؛ بهترین لحظه برای دفاع!',
        },
        {
          id: 'interact',
          title: 'تعامل و باز کردن دروازه‌ها',
          badge: 'کاوش',
          desktopKey: 'E',
          mobileLabel: 'دکمه تعامل',
          description: 'با بازاری‌ها صحبت کن و چای بگیر، زنگ زورخانه را برای پر شدن جان بزن و پس از پایان مبارزه دروازه خروج را باز کن.',
          tip: 'در موبایل دکمه تعامل کنار اشیای قابل استفاده به‌صورت خودکار ظاهر می‌شود.',
        },
        {
          id: 'hud',
          title: 'نوار بالا و دکمه‌های منو',
          badge: 'رابط کاربری',
          desktopKey: 'ESC / P',
          mobileLabel: 'آیکون‌های بالا',
          description: 'نوار قرمز جان و نوار آبی/طلایی قدرت ویژه است. دکمه‌های گوشه بالا برای قطع صدا، باز کردن همین راهنما (؟) و توقف بازی هستند.',
          tip: 'هر زمان می‌توانی زبان بازی را بین فارسی و انگلیسی در صفحه اول یا تنظیمات تغییر بدهی.',
        },
      ],
    },
  },
};

export function getTranslations(lang: Language): TranslationPack {
  return TRANSLATIONS[lang] || TRANSLATIONS.en;
}
