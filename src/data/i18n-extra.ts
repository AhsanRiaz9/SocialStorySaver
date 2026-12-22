import type { LocaleBundle, LocalizedPageCopy, NonDefaultLocale } from './i18n.ts';

export type ExtraToolSlug = 'instagram-video-downloader';

export type ExtraToolCopy = LocalizedPageCopy & {
  platform: 'all' | 'instagram' | 'tiktok' | 'facebook' | 'snapchat' | 'youtube';
  allowUsername: boolean;
  ogImage: string;
  shortLabel: string;
  gradientBg: string;
};

export const EXTRA_TOOL_SHARED_META: Record<
  ExtraToolSlug,
  {
    platform: 'all' | 'instagram' | 'tiktok' | 'facebook' | 'snapchat' | 'youtube';
    allowUsername: boolean;
    ogImage: string;
    gradientBg: string;
  }
> = {
  'instagram-video-downloader': {
    platform: 'instagram',
    allowUsername: true,
    ogImage: '/images/instagram-story-saver-guide.png',
    gradientBg: 'from-pink-50/70 via-white to-white dark:from-pink-950/20',
  },
};

type ExistingNonDefaultLocale = Exclude<NonDefaultLocale, 'tr'>;

export const EXTRA_TOOLS: Record<ExistingNonDefaultLocale, Record<ExtraToolSlug, ExtraToolCopy>> = {
  es: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'Descargar Videos de Instagram',
      title: 'Descargar Videos de Instagram Gratis HD Sin Marca de Agua (SSS)',
      description:
        'Descargar videos de Instagram y descargar video Instagram en 1080p Full HD MP4 sin marca de agua ni registro en iPhone, Android y PC.',
      badge: 'Instagram Video Downloader • Sin Marca de Agua • 1080p HD',
      h1Prefix: 'Descargar Videos de',
      h1Accent: 'Instagram Gratis HD',
      subtitle:
        'Guarda videos públicos de Instagram, Reels y carruseles en MP4 1080p sin marca de agua directamente en tu móvil o PC.',
      placeholder: 'Pega el enlace del video o Reel de Instagram...',
      buttonLabel: 'Descargar Video',
      howToHeading: 'Cómo descargar videos de Instagram en 3 pasos',
      seoHeading: 'Descargador de Videos de Instagram Rápido y Gratis',
      seoIntro:
        'Baja cualquier video público de Instagram en calidad original sin instalar apps ni iniciar sesión.',
      features: [
        {
          title: 'Videos de Instagram en 1080p Full HD',
          body: 'Descarga MP4 nítidos con audio original sincronizado listos para tu galería.',
        },
        {
          title: 'Sin Marca de Agua ni Registro',
          body: 'Guarda videos de Instagram limpios sin logotipos y sin pedir tu contraseña.',
        },
        {
          title: 'Compatible con iPhone, Android y PC',
          body: 'Funciona al instante en Safari, Chrome y Edge sin descargar programas.',
        },
        {
          title: 'UX Limpia Sin Botones Falsos',
          body: 'Interfaz rápida y directa en español sin redirecciones molestas.',
        },
      ],
      faqs: [
        {
          question: '¿Cómo descargar videos de Instagram sin marca de agua?',
          answer:
            'Copia el enlace del video público de Instagram, pégalo arriba y haz clic en Descargar Video para guardarlo en 1080p HD MP4.',
        },
        {
          question: '¿Puedo descargar video Instagram en iPhone y Android gratis?',
          answer:
            'Sí. Funciona 100% gratis desde Safari en iPhone y Chrome en Android sin instalar aplicaciones.',
        },
      ],
    },
  },

  pt: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'Baixar Vídeos do Instagram',
      title: 'Baixar Vídeos do Instagram HD Sem Marca d’Água — Video Downloader (SSS)',
      description:
        'Baixe vídeos do Instagram em 1080p Full HD MP4 sem marca d’água e sem login no iPhone, Android e PC.',
      badge: 'Instagram Video Downloader • Sem Marca d’Água • 1080p HD',
      h1Prefix: 'Baixar Vídeos do',
      h1Accent: 'Instagram Grátis HD',
      subtitle:
        'Salve vídeos públicos do Instagram, Reels e posts em MP4 1080p sem marca d’água direto no seu navegador.',
      placeholder: 'Cole o link do vídeo ou Reel do Instagram...',
      buttonLabel: 'Baixar Vídeo',
      howToHeading: 'Como baixar vídeos do Instagram em 3 passos',
      seoHeading: 'Downloader de Vídeos do Instagram Rápido e Grátis',
      seoIntro:
        'Salve qualquer vídeo público do Instagram em qualidade original sem instalar aplicativos.',
      features: [
        {
          title: 'Qualidade Original 1080p Full HD',
          body: 'Baixe vídeos MP4 nítidos com áudio sincronizado direto para a galeria.',
        },
        {
          title: 'Sem Marca d’Água e Sem Login',
          body: 'Seus vídeos do Instagram ficam limpos e você nunca precisa informar sua senha.',
        },
        {
          title: 'iPhone, Android e Computador',
          body: 'Funciona perfeitamente no Safari, Chrome e navegadores desktop.',
        },
        {
          title: 'Experiência Limpa Sem Botões Falsos',
          body: 'Sem botões falsos de download e 100% gratuito no navegador.',
        },
      ],
      faqs: [
        {
          question: 'Como baixar vídeo do Instagram sem marca d’água?',
          answer:
            'Copie o link do vídeo público no Instagram, cole acima e clique em Baixar Vídeo para salvar em 1080p HD MP4.',
        },
        {
          question: 'É grátis baixar vídeos do Instagram no iPhone e Android?',
          answer:
            'Sim, 100% gratuito e funciona direto pelo navegador sem instalar apps.',
        },
      ],
    },
  },

  de: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'Instagram Video Downloader',
      title: 'Instagram Video Downloader — Instagram Videos HD Ohne Wasserzeichen Laden',
      description:
        'Kostenloser Instagram Video Downloader (SSS). Lade öffentliche Instagram Videos & Reels in 1080p Full HD MP4 ohne Wasserzeichen herunter.',
      badge: 'Instagram Video Downloader • Ohne Wasserzeichen • 1080p HD',
      h1Prefix: 'Instagram Videos',
      h1Accent: 'Gratis Herunterladen',
      subtitle:
        'Speichere öffentliche Instagram Videos, Reels und Beiträge in 1080p Full HD MP4 ohne Wasserzeichen direkt im Browser.',
      placeholder: 'Instagram Video- oder Reel-Link einfügen...',
      buttonLabel: 'Video Laden',
      howToHeading: 'So lädst du Instagram Videos in 3 Schritten herunter',
      seoHeading: 'Schneller Instagram Video Downloader Online',
      seoIntro:
        'Lade öffentliche Instagram Videos in Originalqualität herunter – ohne Login und ohne App.',
      features: [
        {
          title: '1080p Full HD MP4 mit Ton',
          body: 'Gestochen scharfe Videos mit synchronisiertem Originalton für Handy und PC.',
        },
        {
          title: 'Ohne Wasserzeichen & Ohne Login',
          body: 'Keine Logos im Video und kein Instagram-Passwort erforderlich.',
        },
        {
          title: 'Für iPhone, Android & Desktop',
          body: 'Funktioniert direkt in Safari, Chrome, Firefox und Edge.',
        },
        {
          title: 'Klare Oberfläche Ohne Fake-Buttons',
          body: 'Schnelle, übersichtliche Bedienung ohne gefälschte Download-Buttons.',
        },
      ],
      faqs: [
        {
          question: 'Wie lade ich Instagram Videos ohne Wasserzeichen herunter?',
          answer:
            'Kopiere den öffentlichen Instagram-Videolink, füge ihn oben ein und klicke auf Video Laden für den 1080p MP4-Download.',
        },
        {
          question: 'Funktioniert der Instagram Downloader auf iPhone und Android?',
          answer:
            'Ja, direkt im mobilen Browser ohne App-Installation.',
        },
      ],
    },
  },

  hi: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'इंस्टाग्राम वीडियो डाउनलोडर',
      title: 'Instagram Video Downloader — इंस्टाग्राम वीडियो HD बिना वॉटरमार्क डाउनलोड करें',
      description:
        'फ्री Instagram Video Downloader (SSS)। पब्लिक इंस्टाग्राम वीडियो और रील्स 1080p Full HD MP4 में बिना वॉटरमार्क और बिना लॉगिन डाउनलोड करें।',
      badge: 'Instagram Video Downloader • बिना वॉटरमार्क • 1080p HD',
      h1Prefix: 'इंस्टाग्राम वीडियो',
      h1Accent: 'फ्री HD डाउनलोड करें',
      subtitle:
        'पब्लिक Instagram वीडियो, Reels और पोस्ट को बिना वॉटरमार्क 1080p HD MP4 में सीधे फोन गैलरी में सेव करें।',
      placeholder: 'Instagram वीडियो या Reel लिंक पेस्ट करें...',
      buttonLabel: 'वीडियो डाउनलोड करें',
      howToHeading: 'इंस्टाग्राम वीडियो डाउनलोड करने के 3 आसान स्टेप्स',
      seoHeading: 'फास्ट और फ्री Instagram Video Downloader',
      seoIntro:
        'बिना किसी ऐप या लॉगिन के पब्लिक इंस्टाग्राम वीडियो ओरिजिनल HD क्वालिटी में सेव करें।',
      features: [
        {
          title: '1080p Full HD MP4 क्वालिटी',
          body: 'ओरिजिनल ऑडियो के साथ साफ HD इंस्टाग्राम वीडियो सीधे गैलरी में सेव करें।',
        },
        {
          title: 'बिना वॉटरमार्क (No Watermark)',
          body: 'हर Insta video download बिल्कुल साफ मिलता है, बिना किसी लोगो के।',
        },
        {
          title: 'Android, iPhone और PC पर काम करे',
          body: 'Chrome और Safari ब्राउज़र में तुरंत चले—कोई ऐप इंस्टॉल नहीं करना।',
        },
        {
          title: 'तेज़ और 100% फ्री अनुभव',
          body: 'बिना नकली डाउनलोड बटन के साफ और सुरक्षित डाउनलोडिंग।',
        },
      ],
      faqs: [
        {
          question: 'इंस्टाग्राम वीडियो बिना वॉटरमार्क कैसे डाउनलोड करें?',
          answer:
            'किसी भी पब्लिक Instagram वीडियो का लिंक कॉपी करें, ऊपर बॉक्स में पेस्ट करें और वीडियो डाउनलोड करें पर क्लिक करें।',
        },
        {
          question: 'क्या इसके लिए इंस्टाग्राम लॉगिन जरूरी है?',
          answer:
            'नहीं, यह 100% फ्री और बिना लॉगिन के काम करता है।',
        },
      ],
    },
  },

  ur: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'انسٹاگرام ویڈیو ڈاؤن لوڈر',
      title: 'Instagram Video Downloader — انسٹاگرام ویڈیو HD بغیر واٹر مارک ڈاؤن لوڈ کریں',
      description:
        'مفت Instagram Video Downloader (SSS)۔ پبلک انسٹاگرام ویڈیوز اور ریلز 1080p Full HD MP4 میں بغیر واٹر مارک اور بغیر لاگ اِن ڈاؤن لوڈ کریں۔',
      badge: 'Instagram Video Downloader • بغیر واٹر مارک • 1080p HD',
      h1Prefix: 'انسٹاگرام ویڈیوز',
      h1Accent: 'مفت HD ڈاؤن لوڈ کریں',
      subtitle:
        'پبلک انسٹاگرام ویڈیوز، ریلز اور پوسٹس کو 1080p HD MP4 میں بغیر واٹر مارک سیدھا گیلری میں محفوظ کریں۔',
      placeholder: 'انسٹاگرام ویڈیو یا ریل لنک پیسٹ کریں...',
      buttonLabel: 'ویڈیو ڈاؤن لوڈ کریں',
      howToHeading: 'انسٹاگرام ویڈیو ڈاؤن لوڈ کرنے کے 3 آسان مراحل',
      seoHeading: 'تیز اور مفت Instagram Video Downloader',
      seoIntro:
        'بغیر کسی ایپ یا اکاؤنٹ کے پبلک انسٹاگرام ویڈیوز اصل HD کوالٹی میں محفوظ کریں۔',
      features: [
        {
          title: '1080p Full HD MP4 معیار',
          body: 'اصل آواز کے ساتھ صاف HD انسٹاگرام ویڈیوز سیدھا فون گیلری میں محفوظ کریں۔',
        },
        {
          title: 'بغیر واٹر مارک اور بغیر لاگ اِن',
          body: 'ہر انسٹاگرام ویڈیو بغیر کسی لوگو کے صاف ڈاؤن لوڈ ہوتی ہے۔',
        },
        {
          title: 'آئی فون، اینڈرائیڈ اور کمپیوٹر',
          body: 'Safari اور Chrome براؤزر میں فوراً چلتا ہے—کوئی ایپ انسٹال نہیں کرنی۔',
        },
        {
          title: 'تیز اور 100% مفت تجربہ',
          body: 'بغیر جعلی ڈاؤن لوڈ بٹن کے صاف اور محفوظ ڈاؤن لوڈنگ۔',
        },
      ],
      faqs: [
        {
          question: 'انسٹاگرام ویڈیو بغیر واٹر مارک کیسے ڈاؤن لوڈ کریں؟',
          answer:
            'کسی بھی پبلک انسٹاگرام ویڈیو کا لنک کاپی کریں، اوپر پیسٹ کریں اور ویڈیو ڈاؤن لوڈ کریں پر کلک کریں۔',
        },
        {
          question: 'کیا انسٹاگرام لاگ اِن ضروری ہے؟',
          answer:
            'نہیں، یہ مکمل طور پر مفت ہے اور بغیر لاگ اِن کام کرتا ہے۔',
        },
      ],
    },
  },

  ar: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'تحميل فيديو انستقرام',
      title: 'تحميل فيديو انستقرام HD بدون علامة مائية — Instagram Video Downloader (SSS)',
      description:
        'أداة تحميل فيديو انستقرام مجاناً بجودة 1080p Full HD MP4 بدون علامة مائية أو تسجيل دخول على الجوال والكمبيوتر.',
      badge: 'تحميل فيديو انستقرام • بدون علامة مائية • 1080p HD',
      h1Prefix: 'تحميل فيديو',
      h1Accent: 'انستقرام HD مجاناً',
      subtitle:
        'احفظ فيديوهات انستقرام العامة والريلز بجودة 1080p Full HD MP4 بدون علامة مائية مباشرة من المتصفح.',
      placeholder: 'الصق رابط فيديو أو ريلز انستقرام...',
      buttonLabel: 'تحميل الفيديو',
      howToHeading: 'كيفية تحميل فيديو انستقرام في 3 خطوات',
      seoHeading: 'أسرع أداة لتحميل فيديوهات انستقرام أونلاين',
      seoIntro:
        'نزّل أي فيديو انستقرام عام بالجودة الأصلية بدون برامج أو تسجيل دخول.',
      features: [
        {
          title: 'جودة أصلية 1080p Full HD',
          body: 'احصل على ملفات MP4 نقية مع الصوت الأصلي مباشرة إلى المعرض.',
        },
        {
          title: 'بدون علامة مائية أو تسجيل دخول',
          body: 'لا نطلب كلمة مرور حسابك ولا نضيف أي شعارات على الفيديو.',
        },
        {
          title: 'يدعم آيفون وأندرويد والكمبيوتر',
          body: 'يعمل فوراً على Safari و Chrome بدون تثبيت تطبيقات.',
        },
        {
          title: 'تجربة سريعة ونظيفة',
          body: 'بدون أزرار تحميل مزيفة ومجاني 100% عبر المتصفح.',
        },
      ],
      faqs: [
        {
          question: 'كيف أحمّل فيديو من انستقرام بدون علامة مائية؟',
          answer:
            'انسخ رابط الفيديو العام من انستقرام، الصقه بالأعلى واضغط تحميل الفيديو لحفظه بجودة 1080p MP4.',
        },
        {
          question: 'هل تحميل فيديو انستقرام مجاني على آيفون وأندرويد؟',
          answer:
            'نعم، مجاني 100% ويعمل مباشرة من المتصفح بدون تطبيقات.',
        },
      ],
    },
  },
};

export const TR_BUNDLE: LocaleBundle = {
  homeLabel: 'Ana Sayfa',
  guidesLabel: 'Rehberler',
  platformsHeading: 'Platforma Göre İndirme Araçları',
  platformsIntro:
    'Instagram, TikTok, Facebook, Snapchat ve YouTube Shorts videolarını ve hikayelerini tek yerden 1080p HD olarak ücretsiz indirin.',
  relatedHeading: 'Diğer Ücretsiz İndirme Araçları',
  steps: [
    {
      title: '1. Bağlantıyı veya @kullanıcı adını kopyala',
      body: 'Instagram, TikTok, Facebook, Snapchat veya YouTube Shorts üzerinden herkese açık bağlantıyı kopyalayın.',
    },
    {
      title: '2. Yukarıya yapıştır',
      body: 'Tek tıkla Yapıştır butonunu kullanın ve anında önizleme için İndir butonuna basın.',
    },
    {
      title: '3. 1080p HD MP4 veya MP3 kaydet',
      body: 'Filigransız 1080p HD video veya MP3 ses dosyasını doğrudan cihazınıza indirin.',
    },
  ],
  home: {
    title: 'SocialStorySaver (SSS) — Instagram Video İndir, Hikaye ve TikTok İndirici HD',
    description:
      'Ücretsiz hepsi bir arada video indirici (SSS): Instagram video indir, anonim Instagram hikaye indir, filigransız TikTok video indir, Facebook, Snapchat ve YouTube Shorts 1080p HD.',
    badge: 'Hepsi Bir Arada Video & Hikaye İndirici • 100% Ücretsiz',
    h1Prefix: 'Instagram Video İndir &',
    h1Accent: 'HD Hikaye Kaydedici',
    subtitle:
      'Instagram videoları, hikayeler, Reels, filigransız TikTok, Facebook, Snapchat ve YouTube Shorts içeriklerini 1080p MP4 veya MP3 olarak tarayıcıdan ücretsiz indirin.',
    placeholder: 'Video/hikaye bağlantısı yapıştırın veya @kullanıcı adı yazın...',
    buttonLabel: 'İndir',
    howToHeading: '3 Adımda Video ve Hikaye Nasıl İndirilir',
    seoHeading: 'Neden SocialStorySaver (SSS)?',
    seoIntro:
      'Hızlı, temiz ve 100% ücretsiz: iPhone, Android ve PC tarayıcıları için giriş yapmadan anında indirme.',
    features: [
      {
        title: 'Instagram Video İndir (1080p Full HD)',
        body: 'Herkese açık Instagram videolarını, Reels ve gönderilerini filigransız orijinal kalitede kaydedin.',
      },
      {
        title: 'Anonim Hikaye İzleme ve İndirme',
        body: 'Instagram ve Snapchat hikayelerini giriş yapmadan gizlice izleyin ve kaydedin.',
      },
      {
        title: 'Filigransız TikTok & MP3 İndirici',
        body: 'TikTok videolarını logosuz 1080p MP4 olarak indirin veya MP3 ses çıkarın.',
      },
      {
        title: 'Uygulamasız ve Sahte Butonsuz UX',
        body: 'Safari, Chrome ve masaüstü tarayıcılarda temiz ve güvenli indirme deneyimi.',
      },
    ],
    faqs: [
      {
        question: 'SocialStorySaver ücretsiz ve güvenli mi?',
        answer:
          'Evet. 100% ücretsizdir, uygulama yüklemesi veya şifre/giriş gerektirmez.',
      },
      {
        question: 'Instagram video indir işlemi iPhone ve Android’de çalışır mı?',
        answer:
          'Evet. iPhone Safari ve Android Chrome üzerinden doğrudan galerinize 1080p HD MP4 kaydedebilirsiniz.',
      },
      {
        question: 'TikTok videolarını filigransız indirebilir miyim?',
        answer:
          'Evet. Herkese açık TikTok bağlantısını yapıştırarak logosuz HD MP4 veya MP3 indirebilirsiniz.',
      },
    ],
  },
  tools: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'Instagram Video İndir',
      title: 'Instagram Video İndir — Filigransız 1080p HD Instagram Video İndirici (SSS)',
      description:
        'Ücretsiz Instagram video indir ve Instagram video indirici (SSS). Herkese açık Instagram videolarını, Reels ve gönderileri filigransız 1080p HD MP4 olarak hemen indir.',
      badge: 'Instagram Video İndir • Filigransız • 1080p HD',
      h1Prefix: 'Instagram',
      h1Accent: 'Video İndir HD',
      subtitle:
        'Herkese açık Instagram videolarını, Reels ve gönderileri filigransız 1080p Full HD MP4 olarak ücretsiz indirin.',
      placeholder: 'Instagram video veya Reels bağlantısını yapıştırın...',
      buttonLabel: 'Video İndir',
      howToHeading: 'Instagram Video Nasıl İndirilir?',
      seoHeading: 'Hızlı ve Ücretsiz Instagram Video İndirici',
      seoIntro:
        'Uygulama yüklemeden ve giriş yapmadan Instagram videolarını orijinal HD kalitesinde telefonunuza kaydedin.',
      features: [
        {
          title: '1080p Full HD Instagram Video İndir',
          body: 'Orijinal sesli ve yüksek çözünürlüklü MP4 videoları saniyeler içinde indirin.',
        },
        {
          title: 'Filigransız ve Girişsiz',
          body: 'Instagram hesabınıza giriş yapmadan tamamen temiz videolar kaydedin.',
        },
        {
          title: 'iPhone, Android ve PC Uyumlu',
          body: 'Safari ve Chrome tarayıcılarda ek program olmadan sorunsuz çalışır.',
        },
        {
          title: 'Temiz ve Hızlı Arayüz',
          body: 'Sahte indirme butonları olmadan temiz ve güvenli kullanıcı deneyimi.',
        },
      ],
      faqs: [
        {
          question: 'Instagram video indir nasıl yapılır?',
          answer:
            'Instagram’da herkese açık videonun bağlantısını kopyalayın, yukarıdaki kutuya yapıştırın ve Video İndir butonuna tıklayın.',
        },
        {
          question: 'Gizli hesaplardan Instagram video indirilebilir mi?',
          answer:
            'Hayır. Gizliliğe saygı gereği yalnızca herkese açık Instagram hesapları desteklenir.',
        },
      ],
    },
    'instagram-story-saver': {
      platform: 'instagram',
      allowUsername: true,
      ogImage: '/images/instagram-story-saver-guide.png',
      gradientBg: 'from-pink-50/70 via-white to-white dark:from-pink-950/20',
      shortLabel: 'Instagram Hikaye İndir',
      title: 'Instagram Hikaye İndir — Anonim IG Story İndirici HD Ücretsiz (SSS)',
      description:
        'Instagram hikaye indir ve öne çıkanları müzikli 1080p HD kaydet. Giriş yapmadan anonim Instagram story saver (iPhone, Android, PC).',
      badge: 'Instagram Hikaye İndir • Anonim • 1080p HD',
      h1Prefix: 'Instagram',
      h1Accent: 'Hikaye İndir Ücretsiz',
      subtitle:
        'Herkese açık Instagram hikayelerini ve öne çıkanları müzikli 1080p HD MP4 olarak anonim şekilde kaydedin.',
      placeholder: 'Instagram hikaye linki veya @kullanıcı adı yazın...',
      buttonLabel: 'Hikaye İndir',
      howToHeading: 'Instagram Hikayeleri Nasıl İndirilir?',
      seoHeading: 'Ücretsiz Instagram Story İndirici',
      seoIntro:
        '24 saat dolmadan herkese açık Instagram hikayelerini giriş yapmadan cihazınıza kaydedin.',
      features: [
        {
          title: '100% Anonim ve Hesapsız',
          body: 'Instagram’a giriş yapmadığınız için karşı taraf hikayesini indirdiğinizi görmez.',
        },
        {
          title: 'Müzikli 1080p HD Hikayeler',
          body: 'Orijinal müzik ve tam HD video kalitesi korunarak MP4 indirilir.',
        },
        {
          title: '@Kullanıcı Adı ile Hızlı Arama',
          body: 'Sadece herkese açık @kullanıcı adını yazarak aktif hikayeleri listeleyin.',
        },
        {
          title: 'Doğrudan Galeriye Kayıt',
          body: 'iPhone Safari, Android Chrome ve PC’de uygulama gerektirmeden çalışır.',
        },
      ],
      faqs: [
        {
          question: 'Instagram hikaye indirince karşı tarafa bildirim gider mi?',
          answer:
            'Hayır. Hesabınıza giriş yapmadığınız için isminiz asla görüntüleyenler listesinde çıkmaz.',
        },
        {
          question: 'Öne çıkan hikayeleri (Highlights) indirebilir miyim?',
          answer:
            'Evet. Herkese açık öne çıkan bağlantısını veya @kullanıcı adını girerek indirebilirsiniz.',
        },
      ],
    },
    'tiktok-video-downloader': {
      platform: 'tiktok',
      allowUsername: false,
      ogImage: '/images/tiktok-no-watermark-guide.png',
      gradientBg: 'from-indigo-50/70 via-white to-white dark:from-indigo-950/20',
      shortLabel: 'TikTok Video İndir',
      title: 'TikTok Video İndir Filigransız — 1080p HD MP4 ve MP3 İndirici (SSS)',
      description:
        'Filigransız TikTok video indir (SSS). TikTok videolarını logosuz 1080p HD MP4 veya MP3 ses olarak ücretsiz indir.',
      badge: 'TikTok Video İndir • Filigransız • MP4 & MP3',
      h1Prefix: 'TikTok Video İndir',
      h1Accent: 'Filigransız HD',
      subtitle:
        'Herkese açık TikTok videolarını ve hikayelerini logosuz 1080p MP4 veya MP3 ses olarak anında kaydedin.',
      placeholder: 'TikTok video bağlantısını yapıştırın...',
      buttonLabel: 'TikTok İndir',
      howToHeading: 'TikTok Videosu Filigransız Nasıl İndirilir?',
      seoHeading: 'Ücretsiz Filigransız TikTok İndirici',
      seoIntro:
        'iPhone, Android ve PC’de uygulama yüklemeden temiz TikTok MP4 ve MP3 dosyaları indirin.',
      features: [
        {
          title: 'Logosuz 1080p Full HD',
          body: 'TikTok kullanıcı adı ve filigranı olmadan temiz MP4 indirin.',
        },
        {
          title: 'TikTok MP3 Ses İndir',
          body: 'Trend TikTok seslerini ve müziklerini tek tıkla MP3 kaydedin.',
        },
        {
          title: 'Temiz ve Güvenli Deneyim',
          body: 'Sahte indirme butonları olmadan hızlı ve güvenli deneyim.',
        },
        {
          title: 'iPhone & Android Hazır',
          body: 'Safari ve Chrome üzerinden doğrudan galeriye kaydedin.',
        },
      ],
      faqs: [
        {
          question: 'TikTok videosunu filigransız nasıl indiririm?',
          answer:
            'TikTok’ta Paylaş -> Bağlantıyı Kopyala yapın, yukarıya yapıştırın ve TikTok İndir’e basın.',
        },
        {
          question: 'TikTok sesini MP3 olarak indirebilir miyim?',
          answer:
            'Evet, önizleme kartından MP3 İndir seçeneğini kullanabilirsiniz.',
        },
      ],
    },
    'facebook-video-downloader': {
      platform: 'facebook',
      allowUsername: false,
      ogImage: '/images/facebook-video-downloader-guide.png',
      gradientBg: 'from-blue-50/70 via-white to-white dark:from-blue-950/20',
      shortLabel: 'Facebook Video İndir',
      title: 'Facebook Video İndir HD — Facebook Reels ve Video İndirici MP4 (SSS)',
      description:
        'Ücretsiz Facebook video indir (SSS). Herkese açık Facebook Watch videolarını, FB Reels ve hikayeleri 1080p HD MP4 veya MP3 olarak indir.',
      badge: 'Facebook Video İndir • 1080p HD • Reels & Watch',
      h1Prefix: 'Facebook',
      h1Accent: 'Video & Reels İndir',
      subtitle:
        'Herkese açık Facebook videolarını, Reels ve 24 saatlik hikayeleri 1080p HD MP4 veya MP3 olarak kaydedin.',
      placeholder: 'Facebook video veya Reels bağlantısını yapıştırın...',
      buttonLabel: 'FB İndir',
      howToHeading: 'Facebook Videosu Nasıl İndirilir?',
      seoHeading: 'Hızlı Facebook Video ve Reels İndirici',
      seoIntro:
        'fb.watch, Facebook Watch ve Reels bağlantılarından programsız HD MP4 indirin.',
      features: [
        {
          title: '1080p Full HD Facebook Videoları',
          body: 'Net görüntü ve orijinal ses ile MP4 formatında kaydedin.',
        },
        {
          title: 'Facebook Reels ve Hikayeler',
          body: 'Kısa Reels videolarını ve herkese açık hikayeleri kolayca indirin.',
        },
        {
          title: 'Facebook MP3 Dönüştürücü',
          body: 'Videolardan tek tıkla MP3 ses dosyası çıkarın.',
        },
        {
          title: 'Giriş Gerektirmez',
          body: 'Facebook hesabınıza giriş yapmadan güvenle kullanın.',
        },
      ],
      faqs: [
        {
          question: 'Facebook Reels videolarını nasıl indiririm?',
          answer:
            'Herkese açık Facebook Reels linkini kopyalayın, yukarıya yapıştırın ve HD MP4 indirin.',
        },
        {
          question: 'Özel grup videoları indirilebilir mi?',
          answer:
            'Hayır, yalnızca herkese açık Facebook videoları desteklenir.',
        },
      ],
    },
    'snapchat-story-saver': {
      platform: 'snapchat',
      allowUsername: true,
      ogImage: '/images/snapchat-story-saver-guide.png',
      gradientBg: 'from-amber-50/70 via-white to-white dark:from-amber-950/20',
      shortLabel: 'Snapchat Hikaye İndir',
      title: 'Snapchat Hikaye ve Spotlight İndir — Anonim Snapchat Story Saver HD (SSS)',
      description:
        'Ücretsiz Snapchat hikaye ve Spotlight video indirici (SSS). Herkese açık Snapchat hikayelerini ve Spotlight kliplerini filigransız MP4 olarak kaydet.',
      badge: 'Snapchat Story & Spotlight • Filigransız MP4',
      h1Prefix: 'Snapchat',
      h1Accent: 'Hikaye & Spotlight İndir',
      subtitle:
        'Herkese açık Snapchat Spotlight videolarını ve içerik üretici hikayelerini uygulama yüklemeden MP4 olarak indirin.',
      placeholder: 'Snapchat Spotlight linki veya herkese açık @kullanıcı adı...',
      buttonLabel: 'Snap İndir',
      howToHeading: 'Snapchat Hikaye ve Spotlight Nasıl İndirilir?',
      seoHeading: 'Ücretsiz Snapchat Story ve Spotlight İndirici',
      seoIntro:
        'Herkese açık Snapchat içeriklerini giriş yapmadan hızlıca telefonunuza kaydedin.',
      features: [
        {
          title: 'Filigransız Spotlight MP4',
          body: 'Spotlight videolarını standart MP4 olarak galerinize indirin.',
        },
        {
          title: '@Kullanıcı Adı ile Hikaye İndir',
          body: 'Herkese açık içerik üreticilerin aktif hikayelerini görüntüleyin ve kaydedin.',
        },
        {
          title: 'Anonim ve Hesapsız',
          body: 'Snapchat girişi gerekmez, bildirim gitmez.',
        },
        {
          title: 'Mobil ve Masaüstü Uyumlu',
          body: 'iPhone, Android ve PC tarayıcılarında sorunsuz çalışır.',
        },
      ],
      faqs: [
        {
          question: 'Snapchat Spotlight videolarını nasıl indiririm?',
          answer:
            'Spotlight paylaşım bağlantısını kopyalayın, yukarıya yapıştırın ve MP4 olarak indirin.',
        },
        {
          question: 'Özel arkadaş snapleri indirilebilir mi?',
          answer:
            'Hayır, yalnızca herkese açık Snapchat hikayeleri ve Spotlight videoları desteklenir.',
        },
      ],
    },
    'youtube-shorts-downloader': {
      platform: 'youtube',
      allowUsername: false,
      ogImage: '/images/youtube-shorts-downloader-guide.png',
      gradientBg: 'from-rose-50/70 via-white to-white dark:from-rose-950/20',
      shortLabel: 'YouTube Shorts İndir',
      title: 'YouTube Shorts İndir 1080p HD — Sesli MP4 ve MP3 İndirici (SSS)',
      description:
        'Ücretsiz YouTube Shorts indir (SSS). Dikey YouTube Shorts videolarını sesli 1080p Full HD MP4 veya MP3 ses olarak anında indir.',
      badge: 'YouTube Shorts İndir • 1080p HD Sesli MP4 & MP3',
      h1Prefix: 'YouTube Shorts',
      h1Accent: '1080p HD İndir',
      subtitle:
        'YouTube Shorts videolarını senkronize sesli 1080p Full HD MP4 veya MP3 ses olarak ücretsiz kaydedin.',
      placeholder: 'YouTube Shorts bağlantısını yapıştırın (youtube.com/shorts/...)...',
      buttonLabel: 'Shorts İndir',
      howToHeading: 'YouTube Shorts Nasıl İndirilir?',
      seoHeading: '1080p HD YouTube Shorts İndirici (MP4 & MP3)',
      seoIntro:
        'iPhone, Android ve PC’de tüm oynatıcılarla uyumlu H.264 MP4 + AAC sesli YouTube Shorts indirin.',
      features: [
        {
          title: 'Sesli 1080p Full HD MP4',
          body: 'Görüntü ve ses senkronize şekilde tek MP4 dosyasında indirilir.',
        },
        {
          title: 'YouTube Shorts MP3 Dönüştürücü',
          body: 'Kısa videolardan temiz MP3/M4A ses çıkarın.',
        },
        {
          title: 'Tüm Kısa Linkleri Destekler',
          body: 'youtube.com/shorts/ ve youtu.be/ bağlantıları anında çalışır.',
        },
        {
          title: 'Programsız ve 100% Ücretsiz',
          body: 'Kayıt olmadan sınırsız indirme.',
        },
      ],
      faqs: [
        {
          question: '1080p YouTube Shorts videolarında ses oluyor mu?',
          answer:
            'Evet, video ve ses birleştirilerek tam uyumlu MP4 olarak indirilir.',
        },
        {
          question: 'YouTube Shorts’tan MP3 indirmek ücretsiz mi?',
          answer:
            'Evet, tamamen ücretsizdir ve kayıt gerektirmez.',
        },
      ],
    },
  },
};
