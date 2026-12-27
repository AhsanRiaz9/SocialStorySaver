import { EXTRA_TOOLS, TR_BUNDLE, type ExtraToolSlug } from './i18n-extra.ts';

/**
 * Temporarily set to false during domain re-indexing recovery so non-English
 * translated routes carry `noindex, follow` and stay out of sitemap-0.xml
 * until the English core hubs are stably indexed.
 */
export const INDEXABLE_LOCALES_ENABLED = false;

export type Locale = 'en' | 'es' | 'pt' | 'de' | 'hi' | 'ur' | 'ar' | 'tr';
export type NonDefaultLocale = Exclude<Locale, 'en'>;

export const NON_DEFAULT_LOCALES: readonly NonDefaultLocale[] = [
  'es',
  'pt',
  'de',
  'hi',
  'ur',
  'ar',
  'tr',
] as const;
export const ALL_LOCALES: readonly Locale[] = ['en', 'es', 'pt', 'de', 'hi', 'ur', 'ar', 'tr'] as const;

export const LOCALE_META: Record<
  Locale,
  { code: Locale; label: string; nativeName: string; ogLocale: string; dir: 'ltr' | 'rtl' }
> = {
  en: { code: 'en', label: 'EN', nativeName: 'English', ogLocale: 'en_US', dir: 'ltr' },
  es: { code: 'es', label: 'ES', nativeName: 'Español', ogLocale: 'es_ES', dir: 'ltr' },
  pt: { code: 'pt', label: 'PT', nativeName: 'Português', ogLocale: 'pt_BR', dir: 'ltr' },
  de: { code: 'de', label: 'DE', nativeName: 'Deutsch', ogLocale: 'de_DE', dir: 'ltr' },
  hi: { code: 'hi', label: 'HI', nativeName: 'हिन्दी', ogLocale: 'hi_IN', dir: 'ltr' },
  ur: { code: 'ur', label: 'UR', nativeName: 'اردو', ogLocale: 'ur_PK', dir: 'rtl' },
  ar: { code: 'ar', label: 'AR', nativeName: 'العربية', ogLocale: 'ar_AR', dir: 'rtl' },
  tr: { code: 'tr', label: 'TR', nativeName: 'Türkçe', ogLocale: 'tr_TR', dir: 'ltr' },
};

export type CoreLocalizedToolSlug =
  | 'instagram-story-saver'
  | 'tiktok-video-downloader'
  | 'facebook-video-downloader'
  | 'snapchat-story-saver'
  | 'youtube-shorts-downloader';

export type LocalizedToolSlug = CoreLocalizedToolSlug | ExtraToolSlug;

export const LOCALIZED_TOOL_SLUGS: readonly LocalizedToolSlug[] = [
  'instagram-video-downloader',
  'instagram-story-saver',
  'tiktok-video-downloader',
  'facebook-video-downloader',
  'snapchat-story-saver',
  'youtube-shorts-downloader',
] as const;

export interface LocalizedPageCopy {
  title: string;
  description: string;
  badge: string;
  h1Prefix: string;
  h1Accent: string;
  subtitle: string;
  placeholder: string;
  buttonLabel: string;
  howToHeading: string;
  seoHeading: string;
  seoIntro: string;
  features: Array<{ title: string; body: string }>;
  faqs: Array<{ question: string; answer: string }>;
}

export interface LocaleBundle {
  homeLabel: string;
  guidesLabel: string;
  platformsHeading: string;
  platformsIntro: string;
  relatedHeading: string;
  steps: Array<{ title: string; body: string }>;
  home: LocalizedPageCopy;
  tools: Record<
    LocalizedToolSlug,
    LocalizedPageCopy & {
      platform: 'all' | 'instagram' | 'tiktok' | 'facebook' | 'snapchat' | 'youtube';
      allowUsername: boolean;
      ogImage: string;
      shortLabel: string;
      gradientBg: string;
    }
  >;
}

const TOOL_SHARED_META: Record<
  CoreLocalizedToolSlug,
  {
    platform: 'all' | 'instagram' | 'tiktok' | 'facebook' | 'snapchat' | 'youtube';
    allowUsername: boolean;
    ogImage: string;
    gradientBg: string;
  }
> = {
  'instagram-story-saver': {
    platform: 'instagram',
    allowUsername: true,
    ogImage: '/images/instagram-story-saver-guide.png',
    gradientBg: 'from-pink-50/70 via-white to-white dark:from-pink-950/20',
  },
  'tiktok-video-downloader': {
    platform: 'tiktok',
    allowUsername: false,
    ogImage: '/images/tiktok-no-watermark-guide.png',
    gradientBg: 'from-indigo-50/70 via-white to-white dark:from-indigo-950/20',
  },
  'facebook-video-downloader': {
    platform: 'facebook',
    allowUsername: false,
    ogImage: '/images/facebook-video-downloader-guide.png',
    gradientBg: 'from-blue-50/70 via-white to-white dark:from-blue-950/20',
  },
  'snapchat-story-saver': {
    platform: 'snapchat',
    allowUsername: true,
    ogImage: '/images/snapchat-story-saver-guide.png',
    gradientBg: 'from-amber-50/70 via-white to-white dark:from-amber-950/20',
  },
  'youtube-shorts-downloader': {
    platform: 'youtube',
    allowUsername: false,
    ogImage: '/images/youtube-shorts-downloader-guide.png',
    gradientBg: 'from-rose-50/70 via-white to-white dark:from-rose-950/20',
  },
};

type BaseLocale = Exclude<NonDefaultLocale, 'tr'>;
type BaseLocaleBundle = Omit<LocaleBundle, 'tools'> & {
  tools: Record<CoreLocalizedToolSlug, LocaleBundle['tools'][CoreLocalizedToolSlug]>;
};

const BASE_I18N: Record<BaseLocale, BaseLocaleBundle> = {
  es: {
    homeLabel: 'Inicio',
    guidesLabel: 'Guías',
    platformsHeading: 'Herramientas por Plataforma',
    platformsIntro:
      'Descarga historias, Reels, Spotlight y videos cortos en HD desde todas tus redes sociales en un solo lugar.',
    relatedHeading: 'Más Descargadores Gratuitos',
    steps: [
      {
        title: '1. Copia el enlace o @usuario',
        body: 'Abre Instagram, TikTok, Facebook, Snapchat o YouTube Shorts y copia el enlace público.',
      },
      {
        title: '2. Pégalo arriba',
        body: 'Usa el botón Pegar de 1 clic y presiona Descargar para obtener una vista previa al instante.',
      },
      {
        title: '3. Guarda en HD MP4 o MP3',
        body: 'Elige 1080p HD, 720p o audio MP3 sin marcas de agua ni botones de descarga falsos.',
      },
    ],
    home: {
      title: 'SocialStorySaver (SSS) — Descargar Historias de Instagram, TikTok y Videos HD Gratis',
      description:
        'Descargador gratis todo en uno para guardar historias de Instagram anónimamente, descargar videos de Instagram, TikTok sin marca de agua, Facebook Reels, Snapchat y YouTube Shorts en 1080p HD.',
      badge: 'Story Saver Todo-en-Uno • 100% Gratis • Con Anuncios',
      h1Prefix: 'Descarga Historias y',
      h1Accent: 'Videos en HD Gratis',
      subtitle:
        'Guarda historias de Instagram, Reels, TikTok sin marca de agua, Facebook, Snapchat y YouTube Shorts en MP4 1080p o MP3 directamente desde tu navegador.',
      placeholder: 'Pega un enlace de video o historia, o escribe @usuario...',
      buttonLabel: 'Descargar',
      howToHeading: 'Cómo descargar historias y videos en 3 pasos',
      seoHeading: 'Por qué elegir SocialStorySaver (SSS)',
      seoIntro:
        'Rápido, limpio y 100% gratis con anuncios ligeros: diseñado para móviles (iPhone y Android) y PC.',
      features: [
        {
          title: 'UX Limpia • Sin Botones Falsos',
          body: 'Experiencia limpia y segura sin redirecciones molestas ni botones falsos de descarga.',
        },
        {
          title: 'Calidad Original 1080p Full HD',
          body: 'Descarga MP4 nítidos con audio sincronizado o extrae audio MP3/M4A con un clic.',
        },
        {
          title: 'Sin Registro ni Instalación',
          body: 'Funciona al instante en Safari, Chrome y navegadores de escritorio sin crear cuenta.',
        },
        {
          title: 'Descarga Anónima de Historias',
          body: 'Guarda historias públicas de Instagram y Snapchat sin iniciar sesión.',
        },
      ],
      faqs: [
        {
          question: '¿SocialStorySaver es gratis y seguro?',
          answer:
            'Sí. Es 100% gratuito, funciona en el navegador sin instalar apps y no requiere contraseñas ni registro.',
        },
        {
          question: '¿Puedo descargar videos de TikTok sin marca de agua?',
          answer:
            'Sí. Pega cualquier enlace público de TikTok y descarga el video limpio en HD MP4 o el audio en MP3.',
        },
        {
          question: '¿Funciona en iPhone (iOS) y Android?',
          answer:
            'Sí. En iPhone guarda desde Safari Descargas a Fotos; en Android Chrome se guarda directo en tu Galería.',
        },
      ],
    },
    tools: {
      'instagram-story-saver': {
        ...TOOL_SHARED_META['instagram-story-saver'],
        shortLabel: 'Historias de Instagram',
        title: 'Descargar Historias de Instagram Anónimamente — Story Saver HD Gratis (SSS)',
        description:
          'Guarda historias, destacados y Reels públicos de Instagram en 1080p HD con música y sin iniciar sesión. Compatible con iPhone, Android y PC.',
        badge: 'Instagram Story Saver • Anónimo • HD 1080p',
        h1Prefix: 'Descargar Historias de',
        h1Accent: 'Instagram Gratis',
        subtitle:
          'Guarda historias, destacados y Reels públicos de Instagram en HD MP4 con música sin que lo sepan.',
        placeholder: 'Pega enlace de Instagram o escribe @usuario...',
        buttonLabel: 'Descargar IG',
        howToHeading: 'Cómo descargar historias de Instagram',
        seoHeading: 'Descargador de Historias y Reels de Instagram',
        seoIntro:
          'Guarda contenido público de Instagram antes de que desaparezca en 24 horas, sin instalar aplicaciones.',
        features: [
          {
            title: '100% Anónimo sin Cuenta',
            body: 'No necesitas iniciar sesión en Instagram para ver o guardar historias públicas.',
          },
          {
            title: 'Historias y Destacados con Música',
            body: 'Conserva el audio original y la resolución Full HD en formato MP4.',
          },
          {
            title: 'Compatible con Reels y Carruseles',
            body: 'Pega cualquier enlace público de Reel, Story o publicación para guardarlo al instante.',
          },
          {
            title: 'Directo a tu Galería',
            body: 'Funciona sin problemas en iPhone Safari, Android Chrome y navegadores de PC.',
          },
        ],
        faqs: [
          {
            question: '¿La persona sabrá si descargo su historia de Instagram?',
            answer:
              'No. Como no inicias sesión en tu cuenta de Instagram, tu nombre nunca aparece en la lista de vistas.',
          },
          {
            question: '¿Se pueden descargar historias de cuentas privadas?',
            answer:
              'No. Respetamos la privacidad y solo admitimos perfiles públicos de Instagram.',
          },
        ],
      },
      'tiktok-video-downloader': {
        ...TOOL_SHARED_META['tiktok-video-downloader'],
        shortLabel: 'Videos de TikTok',
        title: 'Descargar Videos de TikTok Sin Marca de Agua HD (MP4 y MP3 Gratis)',
        description:
          'Descarga videos de TikTok sin marca de agua en 1080p HD MP4 o convierte TikTok a MP3 online gratis sin instalar apps ni botones falsos.',
        badge: 'TikTok Sin Marca de Agua • HD MP4 y MP3',
        h1Prefix: 'Descargar TikTok',
        h1Accent: 'Sin Marca de Agua',
        subtitle:
          'Guarda cualquier video público de TikTok en calidad HD limpia (sin logo) o extrae el audio MP3 al instante.',
        placeholder: 'Pega el enlace del video de TikTok aquí...',
        buttonLabel: 'Descargar TikTok',
        howToHeading: 'Cómo descargar videos de TikTok sin marca de agua',
        seoHeading: 'El mejor descargador limpio de TikTok',
        seoIntro:
          'Interfaz limpia y sin botones falsos: guarda TikToks en MP4 sin marca de agua desde cualquier dispositivo.',
        features: [
          {
            title: 'Sin Logo ni Marca de Agua',
            body: 'Obtén el video original limpio listo para ver sin conexión en tu teléfono.',
          },
          {
            title: 'TikTok a MP3 en 1 Clic',
            body: 'Extrae canciones, audios virales y sonidos de TikTok en formato ligero.',
          },
          {
            title: 'Compatible con vm.tiktok.com',
            body: 'Acepta enlaces cortos móviles y URLs completas de TikTok sin errores.',
          },
          {
            title: 'Ultra Rápido en Móviles',
            body: 'Optimizado para iPhone Safari y Android Chrome con botón Pegar de un toque.',
          },
        ],
        faqs: [
          {
            question: '¿Cómo guardar un TikTok sin marca de agua en iPhone?',
            answer:
              'Copia el enlace en TikTok, pégalo arriba en Safari, toca Descargar HD y luego elige Compartir -> Guardar video desde Descargas.',
          },
          {
            question: '¿Puedo descargar solo el audio MP3 de TikTok?',
            answer:
              'Sí, en la tarjeta de vista previa elige la opción de Audio MP3.',
          },
        ],
      },
      'facebook-video-downloader': {
        ...TOOL_SHARED_META['facebook-video-downloader'],
        shortLabel: 'Videos de Facebook',
        title: 'Descargar Videos y Reels de Facebook HD 1080p Gratis Online',
        description:
          'Descarga videos públicos, FB Reels e historias de Facebook en 1080p Full HD MP4 gratis desde tu navegador en iPhone, Android y PC.',
        badge: 'Facebook Video & Reels • 1080p HD MP4',
        h1Prefix: 'Descargar Videos de',
        h1Accent: 'Facebook HD',
        subtitle:
          'Guarda Reels de Facebook, videos públicos y enlaces fb.watch en MP4 Full HD sin instalar software.',
        placeholder: 'Pega el enlace de Facebook Video o Reel...',
        buttonLabel: 'Descargar FB',
        howToHeading: 'Cómo descargar videos y Reels de Facebook',
        seoHeading: 'Descargador de Facebook Reels y Videos en HD',
        seoIntro:
          'Compatible con enlaces facebook.com/reel, facebook.com/share/r y fb.watch en cualquier navegador.',
        features: [
          {
            title: 'Facebook Reels en 1080p HD',
            body: 'Guarda Reels verticales y videos horizontales con audio original en MP4.',
          },
          {
            title: 'Admite enlaces fb.watch y /share/r/',
            body: 'Pega directamente el enlace copiado desde la app móvil de Facebook.',
          },
          {
            title: 'Sin Inicio de Sesión',
            body: 'Descarga contenido público de Facebook sin vincular tu cuenta.',
          },
          {
            title: 'UX Limpia sin Extensiones',
            body: 'Seguro y rápido directamente desde Safari, Chrome o Edge.',
          },
        ],
        faqs: [
          {
            question: '¿Puedo descargar Facebook Reels públicos en Android y iPhone?',
            answer:
              'Sí, copia el enlace del Reel público, pégalo arriba y selecciona la calidad HD MP4.',
          },
          {
            question: '¿Funciona con videos de grupos privados de Facebook?',
            answer:
              'No. Solo se pueden descargar videos y Reels públicos de Facebook.',
          },
        ],
      },
      'snapchat-story-saver': {
        ...TOOL_SHARED_META['snapchat-story-saver'],
        shortLabel: 'Historias de Snapchat',
        title: 'Descargar Historias de Snapchat y Spotlight Sin Marca de Agua Gratis',
        description:
          'Guarda historias públicas de Snapchat y videos de Spotlight en HD MP4 de forma anónima en iPhone, Android y PC sin instalar aplicaciones.',
        badge: 'Snapchat Story & Spotlight Saver • Anónimo',
        h1Prefix: 'Descargar Historias de',
        h1Accent: 'Snapchat Gratis',
        subtitle:
          'Guarda videos de Snapchat Spotlight e historias públicas de creadores en MP4 limpio sin cuenta.',
        placeholder: 'Pega enlace de Snapchat Spotlight o @usuario...',
        buttonLabel: 'Descargar Snap',
        howToHeading: 'Cómo descargar historias y Spotlight de Snapchat',
        seoHeading: 'Visor y Descargador Anónimo de Snapchat',
        seoIntro:
          'Guarda clips de Spotlight e historias públicas de Snapchat directamente en tu galería sin marcas de agua.',
        features: [
          {
            title: 'Descarga de Spotlight en MP4',
            body: 'Guarda videos de Snapchat Spotlight en formato MP4 compatible con cualquier dispositivo.',
          },
          {
            title: '100% Anónimo sin Cuenta',
            body: 'Ve y descarga historias públicas sin iniciar sesión en Snapchat.',
          },
          {
            title: 'Sin Instalar Apps',
            body: 'Funciona al instante desde el navegador en iOS, Android y PC.',
          },
          {
            title: 'Calidad Original',
            body: 'Conserva la resolución y el audio originales de cada Snap público.',
          },
        ],
        faqs: [
          {
            question: '¿Snapchat notifica si descargo una historia pública aquí?',
            answer:
              'No. Al no usar tu cuenta de Snapchat, no se envía ninguna notificación de captura ni visualización.',
          },
          {
            question: '¿Puedo descargar videos de Snapchat Spotlight?',
            answer:
              'Sí. Copia el enlace del Spotlight, pégalo arriba y guarda el archivo .mp4 al instante.',
          },
        ],
      },
      'youtube-shorts-downloader': {
        ...TOOL_SHARED_META['youtube-shorts-downloader'],
        shortLabel: 'YouTube Shorts',
        title: 'Descargar YouTube Shorts en 1080p HD MP4 y MP3 Gratis Online',
        description:
          'Convierte y descarga YouTube Shorts a MP4 1080p Full HD con sonido o extrae audio MP3 directamente a tu galería sin programas ni registro.',
        badge: 'YouTube Shorts HD • 1080p MP4 y MP3',
        h1Prefix: 'Descargar YouTube',
        h1Accent: 'Shorts en HD',
        subtitle:
          'Guarda YouTube Shorts en tu galería en 1080p Full HD MP4 con audio o conviértelos a MP3 gratis.',
        placeholder: 'Pega enlace de YouTube Shorts (youtube.com/shorts/...)...',
        buttonLabel: 'Descargar Short',
        howToHeading: 'Cómo descargar YouTube Shorts a tu galería',
        seoHeading: 'Convertidor rápido de YouTube Shorts a MP4 y MP3',
        seoIntro:
          'Descarga Shorts verticales en 1080p con audio sincronizado o extrae la música en un solo clic.',
        features: [
          {
            title: 'MP4 1080p Full HD con Sonido',
            body: 'Video H.264 + audio AAC sincronizado para reproducción perfecta en móvil y PC.',
          },
          {
            title: 'Convertir Shorts a MP3/M4A',
            body: 'Extrae el audio de cualquier Short público en segundos.',
          },
          {
            title: 'Admite youtube.com/shorts y youtu.be',
            body: 'Compatible con enlaces compartidos desde la app oficial de YouTube.',
          },
          {
            title: 'Sin Software ni Extensiones',
            body: '100% online, rápido y con una interfaz limpia sin botones de descarga falsos.',
          },
        ],
        faqs: [
          {
            question: '¿Los YouTube Shorts en 1080p se descargan con audio?',
            answer:
              'Sí. Unimos video y audio en un archivo MP4 estándar listo para reproducirse en Fotos o Galería.',
          },
          {
            question: '¿Es gratis convertir YouTube Shorts a MP3?',
            answer:
              'Sí, es completamente gratis y sin límite de registro.',
          },
        ],
      },
    },
  },

  pt: {
    homeLabel: 'Início',
    guidesLabel: 'Guias',
    platformsHeading: 'Ferramentas por Plataforma',
    platformsIntro:
      'Baixe stories, Reels, vídeos do TikTok, Snapchat e YouTube Shorts em HD em um só site.',
    relatedHeading: 'Mais Baixadores Gratuitos',
    steps: [
      {
        title: '1. Copie o link ou @usuário',
        body: 'Abra o Instagram, TikTok, Facebook, Snapchat ou YouTube Shorts e copie o link público.',
      },
      {
        title: '2. Cole acima',
        body: 'Clique no botão Colar com 1 toque e aperte Baixar para ver a prévia na hora.',
      },
      {
        title: '3. Salve em HD MP4 ou MP3',
        body: 'Escolha 1080p Full HD, 720p ou áudio MP3 sem marca d’água e sem botões de download falsos.',
      },
    ],
    home: {
      title: 'SocialStorySaver (SSS) — Baixar Stories do Instagram, TikTok e Vídeos HD Grátis',
      description:
        'Baixador gratuito tudo-em-um para salvar stories do Instagram anonimamente, vídeos do TikTok sem marca d’água, Reels do Facebook, Snapchat e YouTube Shorts em 1080p.',
      badge: 'Story Saver Tudo-em-Um • 100% Grátis • Com Anúncios',
      h1Prefix: 'Baixe Stories e',
      h1Accent: 'Vídeos em HD Grátis',
      subtitle:
        'Salve stories do Instagram, Reels, TikTok sem marca d’água, Facebook, Snapchat e YouTube Shorts em MP4 1080p ou MP3 direto no navegador.',
      placeholder: 'Cole o link do vídeo ou story, ou digite @usuário...',
      buttonLabel: 'Baixar',
      howToHeading: 'Como baixar stories e vídeos em 3 passos',
      seoHeading: 'Por que usar o SocialStorySaver (SSS)?',
      seoIntro:
        'Rápido, limpo e 100% grátis com anúncios leves — otimizado para iPhone, Android e computador.',
      features: [
        {
          title: 'UX Limpa • Sem Botões Falsos',
          body: 'Interface limpa sem janelas irritantes nem botões falsos de download.',
        },
        {
          title: 'Qualidade Original 1080p Full HD',
          body: 'Baixe vídeos MP4 nítidos com som ou extraia áudio MP3/M4A em um clique.',
        },
        {
          title: 'Sem Login ou Aplicativo',
          body: 'Funciona direto no Safari, Chrome e Edge sem criar conta.',
        },
        {
          title: 'Visualização e Download Anônimo',
          body: 'Salve stories públicos do Instagram e Snapchat sem aparecer nas visualizações.',
        },
      ],
      faqs: [
        {
          question: 'O SocialStorySaver é gratuito?',
          answer:
            'Sim, 100% grátis, sem cadastro e sem limite de uso no navegador.',
        },
        {
          question: 'Consigo baixar TikTok sem marca d’água?',
          answer:
            'Sim! Cole o link público do TikTok e baixe o MP4 limpo em HD ou o áudio MP3.',
        },
        {
          question: 'Funciona no iPhone (Safari) e Android (Chrome)?',
          answer:
            'Sim. No iPhone, abra em Downloads do Safari e toque em Salvar Vídeo; no Android, salva direto na Galeria.',
        },
      ],
    },
    tools: {
      'instagram-story-saver': {
        ...TOOL_SHARED_META['instagram-story-saver'],
        shortLabel: 'Stories do Instagram',
        title: 'Baixar Stories do Instagram Anonimamente — Story Saver HD Grátis (SSS)',
        description:
          'Baixe stories, destaques e Reels públicos do Instagram em 1080p HD com música, sem login e sem que a pessoa saiba. Funciona no iPhone, Android e PC.',
        badge: 'Instagram Story Saver • Anônimo • HD 1080p',
        h1Prefix: 'Baixar Stories do',
        h1Accent: 'Instagram Grátis',
        subtitle:
          'Salve stories, destaques e Reels públicos do Instagram em HD MP4 com música anonimamente.',
        placeholder: 'Cole o link do Instagram ou digite @usuário...',
        buttonLabel: 'Baixar IG',
        howToHeading: 'Como baixar stories do Instagram',
        seoHeading: 'Baixador de Stories, Destaques e Reels do Instagram',
        seoIntro:
          'Salve stories públicos antes que expirem em 24 horas diretamente para a galeria do celular.',
        features: [
          {
            title: '100% Anônimo e Sem Login',
            body: 'Nunca pedimos sua senha do Instagram e seu perfil não aparece nas visualizações.',
          },
          {
            title: 'Stories e Destaques com Música',
            body: 'Mantém o áudio original e a nitidez em Full HD.',
          },
          {
            title: 'Suporte a Reels e Vídeos',
            body: 'Baixe Reels públicos sem marca d’água em MP4.',
          },
          {
            title: 'Direto para a Galeria',
            body: 'Compatível com iOS Safari, Android Chrome e navegadores desktop.',
          },
        ],
        faqs: [
          {
            question: 'A pessoa fica sabendo que baixei o story?',
            answer:
              'Não. Como não há login na sua conta do Instagram, o acesso é totalmente anônimo.',
          },
          {
            question: 'Funciona em contas privadas do Instagram?',
            answer:
              'Não. Apenas stories e Reels de perfis públicos podem ser baixados.',
          },
        ],
      },
      'tiktok-video-downloader': {
        ...TOOL_SHARED_META['tiktok-video-downloader'],
        shortLabel: 'Vídeos do TikTok',
        title: 'Baixar Vídeo do TikTok Sem Marca d’Água HD (MP4 e MP3 Grátis)',
        description:
          'Baixe vídeos do TikTok sem marca d’água em 1080p HD MP4 ou converta TikTok para MP3 online grátis sem instalar aplicativos.',
        badge: 'TikTok Sem Marca d’Água • HD MP4 e MP3',
        h1Prefix: 'Baixar TikTok',
        h1Accent: 'Sem Marca d’Água',
        subtitle:
          'Salve qualquer vídeo público do TikTok limpo em HD MP4 ou extraia o áudio MP3 rapidamente.',
        placeholder: 'Cole o link do vídeo do TikTok aqui...',
        buttonLabel: 'Baixar TikTok',
        howToHeading: 'Como baixar vídeo do TikTok sem marca d’água',
        seoHeading: 'Baixador Rápido de TikTok HD e MP3',
        seoIntro:
          'Interface limpa e sem botões falsos: baixe vídeos limpos do TikTok direto para o seu celular ou PC.',
        features: [
          {
            title: 'Vídeo Limpo Sem Logo',
            body: 'Salve o MP4 original sem a marca d’água do TikTok.',
          },
          {
            title: 'Extrair Áudio MP3',
            body: 'Baixe músicas e áudios virais do TikTok em um clique.',
          },
          {
            title: 'Links Curtos vm.tiktok.com',
            body: 'Compatível com links copiados direto do aplicativo do TikTok.',
          },
          {
            title: 'Sem Instalar Nada',
            body: 'Funciona 100% no navegador no Android, iPhone e Windows.',
          },
        ],
        faqs: [
          {
            question: 'Como baixar TikTok sem marca d’água no iPhone?',
            answer:
              'Copie o link no app do TikTok, cole acima no Safari, clique em Baixar HD e salve em Fotos.',
          },
          {
            question: 'Posso baixar apenas o áudio MP3?',
            answer:
              'Sim, selecione a opção de áudio na prévia do vídeo.',
          },
        ],
      },
      'facebook-video-downloader': {
        ...TOOL_SHARED_META['facebook-video-downloader'],
        shortLabel: 'Vídeos do Facebook',
        title: 'Baixar Vídeos e Reels do Facebook HD 1080p Online Grátis',
        description:
          'Baixe vídeos públicos, Reels e stories do Facebook em 1080p Full HD MP4 grátis no iPhone, Android e PC sem instalar programas.',
        badge: 'Facebook Reels & Vídeos • 1080p HD',
        h1Prefix: 'Baixar Vídeos do',
        h1Accent: 'Facebook HD',
        subtitle:
          'Salve Reels do Facebook, vídeos públicos e links fb.watch em MP4 HD em poucos segundos.',
        placeholder: 'Cole o link do vídeo ou Reel do Facebook...',
        buttonLabel: 'Baixar FB',
        howToHeading: 'Como baixar vídeos e Reels do Facebook',
        seoHeading: 'Baixador Online de Vídeos do Facebook',
        seoIntro:
          'Suporta links facebook.com/reel, /share/r/ e fb.watch com download direto em MP4.',
        features: [
          {
            title: 'Reels e Vídeos em 1080p',
            body: 'Preserve a resolução máxima e o áudio original do vídeo.',
          },
          {
            title: 'Suporte a fb.watch e /share/r/',
            body: 'Basta copiar o link pelo botão Compartilhar do Facebook.',
          },
          {
            title: 'Sem Conta ou Senha',
            body: 'Funciona para qualquer vídeo público sem precisar fazer login.',
          },
          {
            title: 'Experiência Limpa',
            body: 'Interface limpa sem botões falsos nem extensões obrigatórias.',
          },
        ],
        faqs: [
          {
            question: 'Consigo baixar Reels públicos do Facebook na galeria?',
            answer:
              'Sim, copie o link do Reel público, cole acima e clique em Baixar HD MP4.',
          },
          {
            question: 'Funciona em vídeos de grupos privados?',
            answer:
              'Não, apenas vídeos públicos do Facebook são suportados.',
          },
        ],
      },
      'snapchat-story-saver': {
        ...TOOL_SHARED_META['snapchat-story-saver'],
        shortLabel: 'Stories do Snapchat',
        title: 'Baixar Stories do Snapchat e Vídeos Spotlight Grátis Sem Marca d’Água',
        description:
          'Baixe stories públicos do Snapchat e vídeos do Spotlight em HD MP4 anonimamente no iPhone, Android e PC sem precisar de app.',
        badge: 'Snapchat Story & Spotlight • Anônimo',
        h1Prefix: 'Baixar Stories do',
        h1Accent: 'Snapchat Grátis',
        subtitle:
          'Salve vídeos do Snapchat Spotlight e stories públicos em MP4 limpo sem fazer login.',
        placeholder: 'Cole o link do Snapchat Spotlight ou @usuário...',
        buttonLabel: 'Baixar Snap',
        howToHeading: 'Como baixar stories e Spotlight do Snapchat',
        seoHeading: 'Visualizador e Baixador Anônimo do Snapchat',
        seoIntro:
          'Baixe vídeos do Spotlight e stories públicos diretamente para o seu celular em MP4.',
        features: [
          {
            title: 'Spotlight em MP4 HD',
            body: 'Salve vídeos do Snapchat Spotlight em formato MP4 compatível com qualquer galeria.',
          },
          {
            title: '100% Anônimo',
            body: 'Sem login na sua conta do Snapchat e sem notificações de captura.',
          },
          {
            title: 'Sem Aplicativos Extras',
            body: 'Use direto no Safari, Chrome ou computador.',
          },
          {
            title: 'Qualidade Original',
            body: 'Vídeo e áudio preservados sem marca d’água.',
          },
        ],
        faqs: [
          {
            question: 'O Snapchat avisa quando eu baixo um story público aqui?',
            answer:
              'Não. Nenhuma notificação é enviada porque o acesso não usa sua conta.',
          },
          {
            question: 'Posso baixar vídeos do Snapchat Spotlight?',
            answer:
              'Sim, cole o link do Spotlight acima e salve o arquivo .mp4.',
          },
        ],
      },
      'youtube-shorts-downloader': {
        ...TOOL_SHARED_META['youtube-shorts-downloader'],
        shortLabel: 'YouTube Shorts',
        title: 'Baixar YouTube Shorts em 1080p HD MP4 e MP3 Online Grátis',
        description:
          'Baixe YouTube Shorts para a galeria em 1080p Full HD MP4 com áudio ou converta YT Shorts para MP3 online grátis sem programas.',
        badge: 'YouTube Shorts HD • 1080p MP4 e MP3',
        h1Prefix: 'Baixar YouTube',
        h1Accent: 'Shorts em HD',
        subtitle:
          'Salve YouTube Shorts na galeria em 1080p Full HD MP4 com som ou extraia o áudio em MP3 grátis.',
        placeholder: 'Cole o link do YouTube Shorts (youtube.com/shorts/...)...',
        buttonLabel: 'Baixar Short',
        howToHeading: 'Como baixar YouTube Shorts na galeria',
        seoHeading: 'Conversor de YouTube Shorts para MP4 e MP3',
        seoIntro:
          'Baixe Shorts verticais em 1080p com som sincronizado ou extraia apenas o áudio com 1 clique.',
        features: [
          {
            title: 'MP4 1080p Full HD com Som',
            body: 'Vídeo H.264 com áudio AAC sincronizado para tocar em qualquer celular.',
          },
          {
            title: 'YouTube Shorts para MP3/M4A',
            body: 'Baixe músicas e narrações de Shorts em arquivos leves.',
          },
          {
            title: 'Links youtube.com/shorts e youtu.be',
            body: 'Compatível com todos os links públicos compartilhados no app do YouTube.',
          },
          {
            title: '100% Online e UX Limpa',
            body: 'Rápido, limpo e gratuito no iPhone, Android e PC.',
          },
        ],
        faqs: [
          {
            question: 'O vídeo do YouTube Shorts em 1080p vem com som?',
            answer:
              'Sim! O vídeo e o áudio são combinados em um arquivo MP4 pronto para a galeria.',
          },
          {
            question: 'Posso converter YouTube Shorts para MP3?',
            answer:
              'Sim, basta escolher a opção de áudio na prévia após colar o link.',
          },
        ],
      },
    },
  },

  hi: {
    homeLabel: 'होम',
    guidesLabel: 'गाइड्स',
    platformsHeading: 'सभी सोशल मीडिया टूल्स',
    platformsIntro:
      'Instagram, TikTok, Facebook, Snapchat और YouTube Shorts के वीडियो और स्टोरीज़ एक ही जगह से HD में डाउनलोड करें।',
    relatedHeading: 'अन्य फ्री डाउनलोडर टूल्स',
    steps: [
      {
        title: '1. लिंक या @username कॉपी करें',
        body: 'Instagram, TikTok, Facebook, Snapchat या YouTube Shorts से पब्लिक लिंक कॉपी करें।',
      },
      {
        title: '2. ऊपर बॉक्स में पेस्ट करें',
        body: '1-क्लिक Paste बटन दबाएं और Download पर क्लिक करें—तुरंत प्रीव्यू दिखेगा।',
      },
      {
        title: '3. HD MP4 या MP3 सेव करें',
        body: 'बिना वॉटरमार्क और बिना फेक डाउनलोड बटन के सीधे अपनी फोन गैलरी में सेव करें।',
      },
    ],
    home: {
      title: 'SocialStorySaver (SSS) — Instagram Story, YouTube Shorts और Video Downloader फ्री',
      description:
        'फ्री ऑल-इन-वन स्टोरी सेवर और वीडियो डाउनलोडर। Instagram Story, Reels, TikTok (बिना वॉटरमार्क), Facebook, Snapchat और YouTube Shorts 1080p HD में डाउनलोड करें।',
      badge: 'ऑल-इन-वन स्टोरी सेवर • 100% फ्री • विज्ञापन समर्थित',
      h1Prefix: 'सोशल मीडिया स्टोरी और',
      h1Accent: 'HD वीडियो डाउनलोड करें',
      subtitle:
        'Instagram Stories, Reels, YouTube Shorts, Facebook, Snapchat और TikTok वीडियो 1080p MP4 या MP3 में सीधे ब्राउज़र से फ्री डाउनलोड करें।',
      placeholder: 'वीडियो या स्टोरी का लिंक पेस्ट करें, या @username लिखें...',
      buttonLabel: 'डाउनलोड करें',
      howToHeading: '3 आसान स्टेप्स में वीडियो और स्टोरी डाउनलोड करें',
      seoHeading: 'SocialStorySaver (SSS) क्यों इस्तेमाल करें?',
      seoIntro:
        'तेज़, सुरक्षित और साफ़ UX (कोई फेक डाउनलोड बटन नहीं)—Android, iPhone और PC के लिए बनाया गया।',
      features: [
        {
          title: 'साफ़ UX • कोई फेक डाउनलोड बटन नहीं',
          body: '100% फ्री और हल्के विज्ञापनों द्वारा समर्थित—कोई फेक डाउनलोड बटन नहीं।',
        },
        {
          title: '1080p Full HD MP4 और MP3',
          body: 'साफ आवाज़ के साथ Full HD वीडियो सेव करें या एक क्लिक में ऑडियो निकालें।',
        },
        {
          title: 'लॉगिन या ऐप की ज़रूरत नहीं',
          body: 'Chrome और Safari में सीधे चलता है—कोई पासवर्ड या APK डाउनलोड नहीं।',
        },
        {
          title: 'गुपचुप (Anonymous) स्टोरी सेवर',
          body: 'बिना अकाउंट लॉगिन किए पब्लिक Instagram और Snapchat स्टोरीज़ सेव करें।',
        },
      ],
      faqs: [
        {
          question: 'क्या SocialStorySaver बिल्कुल फ्री और सेफ है?',
          answer:
            'जी हाँ, यह 100% फ्री है और इसके लिए कोई लॉगिन या ऐप इंस्टॉल करने की ज़रूरत नहीं है।',
        },
        {
          question: 'क्या YouTube Shorts और Instagram Reels सीधे गैलरी में सेव होते हैं?',
          answer:
            'हाँ। Android Chrome में वीडियो सीधे Gallery/Downloads में सेव होता है, और iPhone Safari में Downloads से Save Video करके Photos में सेव कर सकते हैं।',
        },
        {
          question: 'क्या प्राइवेट अकाउंट के वीडियो डाउनलोड हो सकते हैं?',
          answer:
            'नहीं, हम प्राइवेसी का सम्मान करते हैं और केवल पब्लिक वीडियो व स्टोरीज़ को सपोर्ट करते हैं।',
        },
      ],
    },
    tools: {
      'instagram-story-saver': {
        ...TOOL_SHARED_META['instagram-story-saver'],
        shortLabel: 'Instagram स्टोरी सेवर',
        title: 'Instagram Story Saver — बिना लॉगिन Instagram स्टोरी और Reels डाउनलोड करें (HD)',
        description:
          'पब्लिक Instagram स्टोरी, हाइलाइट्स और Reels को म्यूज़िक के साथ 1080p HD MP4 में बिना लॉगिन किए फ्री डाउनलोड करें। Android और iPhone दोनों में काम करता है।',
        badge: 'Instagram Story Saver • Anonymous • 1080p HD',
        h1Prefix: 'Instagram स्टोरी',
        h1Accent: 'फ्री डाउनलोड करें',
        subtitle:
          'पब्लिक Instagram स्टोरीज़, हाइलाइट्स और Reels को म्यूज़िक के साथ HD MP4 में सीधे फोन गैलरी में सेव करें।',
        placeholder: 'Instagram लिंक पेस्ट करें या @username लिखें...',
        buttonLabel: 'IG डाउनलोड करें',
        howToHeading: 'Instagram स्टोरी कैसे डाउनलोड करें',
        seoHeading: 'बेस्ट Instagram Story, Highlights और Reels डाउनलोडर',
        seoIntro:
          '24 घंटे में गायब होने से पहले पब्लिक स्टोरीज़ को बिना किसी को पता चले HD में सेव करें।',
        features: [
          {
            title: 'बिना उन्हें पता चले (Anonymous)',
            body: 'लॉगिन की ज़रूरत नहीं, इसलिए आपका नाम व्यूअर लिस्ट में नहीं दिखता।',
          },
          {
            title: 'म्यूज़िक के साथ HD स्टोरी और हाइलाइट्स',
            body: 'ओरिजिनल ऑडियो और 1080p क्वालिटी के साथ MP4 सेव करें।',
          },
          {
            title: 'Instagram Reels डाउनलोडर',
            body: 'बिना वॉटरमार्क के पब्लिक Reels सीधे गैलरी में डाउनलोड करें।',
          },
          {
            title: 'Android और iPhone दोनों पर तेज़',
            body: 'किसी थर्ड-पार्टी ऐप के बिना सीधे ब्राउज़र में काम करता है।',
          },
        ],
        faqs: [
          {
            question: 'क्या स्टोरी डाउनलोड करने पर सामने वाले को पता चलेगा?',
            answer:
              'नहीं, क्योंकि आप अपने Instagram अकाउंट से लॉगिन नहीं करते, इसलिए कोई नोटिफिकेशन नहीं जाता।',
          },
          {
            question: 'क्या Instagram स्टोरी म्यूज़िक के साथ डाउनलोड होती है?',
            answer:
              'हाँ, वीडियो स्टोरी और हाइलाइट्स पूरे ऑडियो और म्यूज़िक के साथ MP4 में सेव होते हैं।',
          },
        ],
      },
      'tiktok-video-downloader': {
        ...TOOL_SHARED_META['tiktok-video-downloader'],
        shortLabel: 'TikTok डाउनलोडर',
        title: 'TikTok Video Downloader Without Watermark — HD MP4 और MP3 फ्री',
        description:
          'बिना वॉटरमार्क के TikTok वीडियो 1080p HD MP4 में डाउनलोड करें या TikTok ऑडियो को MP3 में बदलें—100% फ्री और साफ़ UX।',
        badge: 'TikTok बिना वॉटरमार्क • HD MP4 और MP3',
        h1Prefix: 'TikTok वीडियो',
        h1Accent: 'बिना वॉटरमार्क डाउनलोड करें',
        subtitle:
          'पब्लिक TikTok वीडियो को बिना लोगो के HD MP4 में सेव करें या एक क्लिक में MP3 ऑडियो निकालें।',
        placeholder: 'TikTok वीडियो का लिंक यहाँ पेस्ट करें...',
        buttonLabel: 'TikTok डाउनलोड करें',
        howToHeading: 'TikTok वीडियो बिना वॉटरमार्क कैसे डाउनलोड करें',
        seoHeading: 'साफ़ और तेज़ TikTok डाउनलोडर',
        seoIntro:
          'बिना किसी फेक डाउनलोड बटन के सीधे अपने मोबाइल या लैपटॉप पर TikTok वीडियो सेव करें।',
        features: [
          {
            title: 'बिना वॉटरमार्क क्लियर MP4',
            body: 'बिना TikTok लोगो के ओरिजिनल HD वीडियो डाउनलोड करें।',
          },
          {
            title: 'TikTok से MP3 ऑडियो',
            body: 'ट्रेंडिंग गाने और साउंड सीधे ऑडियो फॉर्मेट में सेव करें।',
          },
          {
            title: 'सभी TikTok लिंक सपोर्टेड',
            body: 'vm.tiktok.com और फुल वीडियो लिंक दोनों तुरंत काम करते हैं।',
          },
          {
            title: 'कोई ऐप नहीं चाहिए',
            body: 'मोबाइल और डेस्कटॉप ब्राउज़र में तुरंत चलता है।',
          },
        ],
        faqs: [
          {
            question: 'क्या TikTok वीडियो बिना वॉटरमार्क के सेव होगा?',
            answer:
              'हाँ, हमारा टूल क्लीन नो-वॉटरमार्क HD MP4 वर्ज़न देता है।',
          },
          {
            question: 'क्या सिर्फ ऑडियो MP3 डाउनलोड कर सकते हैं?',
            answer:
              'हाँ, प्रीव्यू कार्ड पर ऑडियो ऑप्शन चुनकर MP3/M4A सेव कर सकते हैं।',
          },
        ],
      },
      'facebook-video-downloader': {
        ...TOOL_SHARED_META['facebook-video-downloader'],
        shortLabel: 'Facebook डाउनलोडर',
        title: 'Facebook Video & Reels Downloader HD 1080p — फ्री ऑनलाइन',
        description:
          'पब्लिक Facebook वीडियो, FB Reels और स्टोरीज़ को 1080p Full HD MP4 में सीधे फोन गैलरी में फ्री डाउनलोड करें।',
        badge: 'Facebook Reels और वीडियो • 1080p HD',
        h1Prefix: 'Facebook वीडियो और',
        h1Accent: 'Reels HD डाउनलोड करें',
        subtitle:
          'Facebook Reels, पब्लिक वीडियो और fb.watch लिंक को सेकंडों में HD MP4 में सेव करें।',
        placeholder: 'Facebook वीडियो या Reel का लिंक पेस्ट करें...',
        buttonLabel: 'FB डाउनलोड करें',
        howToHeading: 'Facebook वीडियो और Reels कैसे डाउनलोड करें',
        seoHeading: 'फ्री Facebook Reels और वीडियो डाउनलोडर',
        seoIntro:
          'Android, iPhone और PC पर बिना किसी लॉगिन के पब्लिक Facebook वीडियो सेव करें।',
        features: [
          {
            title: '1080p HD क्वालिटी',
            body: 'साफ़ वीडियो और ओरिजिनल साउंड के साथ MP4 डाउनलोड करें।',
          },
          {
            title: 'fb.watch और /share/r/ लिंक',
            body: 'Facebook ऐप से Share -> Copy Link करके सीधे पेस्ट करें।',
          },
          {
            title: 'लॉगिन की ज़रूरत नहीं',
            body: 'पब्लिक वीडियो के लिए कोई Facebook पासवर्ड नहीं चाहिए।',
          },
          {
            title: 'तेज़ और सुरक्षित',
            body: 'साफ़ इंटरफ़ेस के साथ सीधे गैलरी में डाउनलोड।',
          },
        ],
        faqs: [
          {
            question: 'क्या Facebook Reels गैलरी में सेव हो जाएंगे?',
            answer:
              'हाँ, पब्लिक Facebook Reel का लिंक पेस्ट करें और HD MP4 डाउनलोड करें।',
          },
          {
            question: 'प्राइवेट ग्रुप के वीडियो क्यों डाउनलोड नहीं होते?',
            answer:
              'केवल पब्लिक Facebook वीडियो और Reels ही बिना लॉगिन के एक्सेस किए जा सकते हैं।',
          },
        ],
      },
      'snapchat-story-saver': {
        ...TOOL_SHARED_META['snapchat-story-saver'],
        shortLabel: 'Snapchat स्टोरी सेवर',
        title: 'Snapchat Story Saver & Spotlight Downloader — फ्री HD MP4',
        description:
          'पब्लिक Snapchat स्टोरीज़ और Spotlight वीडियो को बिना वॉटरमार्क के HD MP4 में सीधे फोन में सेव करें—बिना अकाउंट और बिना ऐप के।',
        badge: 'Snapchat Story & Spotlight • Anonymous',
        h1Prefix: 'Snapchat स्टोरी और',
        h1Accent: 'Spotlight डाउनलोड करें',
        subtitle:
          'पब्लिक Snapchat Spotlight वीडियो और क्रिएटर स्टोरीज़ को बिना लॉगिन के MP4 में फ्री डाउनलोड करें।',
        placeholder: 'Snapchat Spotlight लिंक या @username लिखें...',
        buttonLabel: 'Snap डाउनलोड करें',
        howToHeading: 'Snapchat Spotlight और स्टोरी कैसे डाउनलोड करें',
        seoHeading: 'फ्री Snapchat Story और Spotlight डाउनलोडर',
        seoIntro:
          'बिना किसी स्क्रीनशॉट नोटिफिकेशन के पब्लिक Snapchat वीडियो गैलरी में सेव करें।',
        features: [
          {
            title: 'Spotlight वीडियो MP4 में',
            body: 'हर Spotlight क्लिप स्टैंडर्ड .mp4 फॉर्मेट में सेव होती है।',
          },
          {
            title: '100% Anonymous',
            body: 'Snapchat अकाउंट लॉगिन नहीं करना पड़ता, कोई नोटिफिकेशन नहीं जाता।',
          },
          {
            title: 'बिना ऐप इंस्टॉल के',
            body: 'iPhone Safari और Android Chrome में सीधे चलता है।',
          },
          {
            title: 'ओरिजिनल HD क्वालिटी',
            body: 'साफ़ वीडियो और आवाज़ के साथ डाउनलोड करें।',
          },
        ],
        faqs: [
          {
            question: 'क्या Snapchat पर नोटिफिकेशन जाएगा?',
            answer:
              'नहीं, क्योंकि आप लॉगिन नहीं करते, इसलिए कोई व्यू या स्क्रीनशॉट नोटिफिकेशन नहीं जाता।',
          },
          {
            question: 'क्या Snapchat Spotlight वीडियो डाउनलोड हो सकते हैं?',
            answer:
              'हाँ, Spotlight का शेयर लिंक कॉपी करके ऊपर पेस्ट करें और MP4 सेव करें।',
          },
        ],
      },
      'youtube-shorts-downloader': {
        ...TOOL_SHARED_META['youtube-shorts-downloader'],
        shortLabel: 'YouTube Shorts डाउनलोडर',
        title: 'YouTube Shorts Downloader 1080p HD — गैलरी में MP4 और MP3 सेव करें',
        description:
          'YouTube Shorts वीडियो को 1080p Full HD MP4 (आवाज़ के साथ) सीधे फोन गैलरी में डाउनलोड करें या YT Shorts से MP3 ऑडियो निकालें—100% फ्री।',
        badge: 'YouTube Shorts HD • 1080p MP4 & MP3',
        h1Prefix: 'YouTube Shorts',
        h1Accent: 'गैलरी में डाउनलोड करें',
        subtitle:
          'पब्लिक YouTube Shorts को 1080p HD MP4 (साउंड के साथ) या MP3 ऑडियो में सीधे अपने फोन में सेव करें।',
        placeholder: 'YouTube Shorts का लिंक पेस्ट करें (youtube.com/shorts/...)...',
        buttonLabel: 'Short डाउनलोड करें',
        howToHeading: 'YouTube Shorts गैलरी में कैसे डाउनलोड करें',
        seoHeading: 'फ्री YouTube Shorts से MP4 और MP3 कन्वर्टर',
        seoIntro:
          'अगर YouTube Shorts डाउनलोड नहीं हो रहा या 1080p में आवाज़ नहीं आ रही, तो SocialStorySaver से क्लीन MP4 सेव करें।',
        features: [
          {
            title: '1080p Full HD (आवाज़ के साथ)',
            body: 'H.264 वीडियो और AAC ऑडियो सिंक होकर सीधे प्ले होने वाला MP4 मिलता है।',
          },
          {
            title: 'Shorts से MP3/M4A ऑडियो',
            body: 'किसी भी Short का म्यूज़िक या वॉइसओवर एक क्लिक में सेव करें।',
          },
          {
            title: 'youtube.com/shorts और youtu.be',
            body: 'YouTube ऐप से कॉपी किए गए सभी पब्लिक शेयर लिंक सपोर्टेड हैं।',
          },
          {
            title: 'बिना सॉफ्टवेयर और साफ़ UX',
            body: 'Android, iPhone और लैपटॉप पर तुरंत फ्री डाउनलोड।',
          },
        ],
        faqs: [
          {
            question: 'YouTube Shorts डाउनलोड नहीं हो रहा तो क्या करें?',
            answer:
              'सुनिश्चित करें कि वीडियो पब्लिक है (प्राइवेट या मेंबर-ओनली नहीं), Share -> Copy Link से लिंक कॉपी करें और ऊपर पेस्ट करें।',
          },
          {
            question: 'क्या 1080p YouTube Shorts में आवाज़ आएगी?',
            answer:
              'हाँ, हम वीडियो और ऑडियो को मिलाकर पूरा प्ले होने वाला MP4 देते हैं।',
          },
        ],
      },
    },
  },

  ar: {
    homeLabel: 'الرئيسية',
    guidesLabel: 'الأدلة',
    platformsHeading: 'أدوات التحميل حسب المنصة',
    platformsIntro:
      'حمّل ستوري انستقرام وسناب شات وفيديوهات تيك توك وفيسبوك ويوتيوب شورتس بجودة عالية من مكان واحد.',
    relatedHeading: 'أدوات تحميل مجانية أخرى',
    steps: [
      {
        title: '1. انسخ الرابط أو اسم المستخدم @',
        body: 'افتح انستقرام أو سناب شات أو تيك توك أو فيسبوك أو يوتيوب شورتس وانسخ الرابط العام.',
      },
      {
        title: '2. الصقه في الأعلى',
        body: 'اضغط على زر اللصق ثم اضغط تحميل لعرض المعاينة والجودات المتاحة فوراً.',
      },
      {
        title: '3. احفظ بصيغة MP4 أو MP3',
        body: 'اختر جودة 1080p HD أو الصوت MP3 بدون علامة مائية وبدون أزرار تحميل وهمية.',
      },
    ],
    home: {
      title: 'SocialStorySaver (SSS) — تحميل ستوري انستقرام وسناب شات وفيديوهات تيك توك HD مجاناً',
      description:
        'أداة مجانية شاملة لتحميل ستوري انستقرام وسناب شات بدون علمهم، وتحميل فيديوهات تيك توك بدون علامة مائية وريلز فيسبوك ويوتيوب شورتس بجودة 1080p HD.',
      badge: 'تحميل شامل للستوري والفيديو • مجاني 100% • مدعوم بالإعلانات',
      h1Prefix: 'حمّل الستوري و',
      h1Accent: 'الفيديوهات بجودة HD',
      subtitle:
        'احفظ ستوري انستقرام، سناب شات، تيك توك بدون علامة مائية، فيسبوك ريلز، ويوتيوب شورتس بصيغة MP4 أو MP3 مباشرة من المتصفح.',
      placeholder: 'الصق رابط الفيديو أو الستوري، أو اكتب @username...',
      buttonLabel: 'تحميل الآن',
      howToHeading: 'طريقة تحميل الستوري والفيديو في 3 خطوات',
      seoHeading: 'لماذا تختار SocialStorySaver (SSS)؟',
      seoIntro:
        'سريع ونظيف ومجاني 100% بدعم إعلانات خفيفة — مصمم للعمل بسلاسة على آيفون وأندرويد والكمبيوتر.',
      features: [
        {
          title: 'واجهة نظيفة • بدون أزرار تحميل وهمية',
          body: 'تجربة نظيفة وآمنة بدون تحويلات مزعجة أو أزرار تحميل وهمية.',
        },
        {
          title: 'جودة أصلية 1080p Full HD',
          body: 'حمّل فيديوهات MP4 واضحة مع الصوت أو استخرج الصوت بصيغة MP3/M4A بنقرة واحدة.',
        },
        {
          title: 'بدون تسجيل دخول أو تطبيقات',
          body: 'يعمل مباشرة على متصفح سفاري وكروم دون الحاجة لإنشاء حساب أو كلمة مرور.',
        },
        {
          title: 'تصفح وتحميل ستوري بشكل مجهول',
          body: 'شاهد وحمّل الستوري العام في انستقرام وسناب شات بدون ظهور اسمك.',
        },
      ],
      faqs: [
        {
          question: 'هل موقع SocialStorySaver مجاني وآمن؟',
          answer:
            'نعم، الموقع مجاني 100% ويعمل من المتصفح مباشرة بدون تسجيل دخول أو تثبيت برامج.',
        },
        {
          question: 'هل يمكنني حفظ الفيديوهات على آيفون وأندرويد؟',
          answer:
            'نعم. على آيفون احفظ الفيديو من تنزيلات سفاري إلى الصور، وعلى أندرويد يُحفظ مباشرة في المعرض.',
        },
        {
          question: 'هل يدعم الحسابات الخاصة؟',
          answer:
            'لا، نحن نحترم الخصوصية وندعم فقط المحتوى العام المتاح للجميع.',
        },
      ],
    },
    tools: {
      'instagram-story-saver': {
        ...TOOL_SHARED_META['instagram-story-saver'],
        shortLabel: 'ستوري انستقرام',
        title: 'تحميل ستوري انستقرام بدون علمهم — حفظ ستوري وريلز HD مجاناً (SSS)',
        description:
          'حمّل ستوري انستقرام والهايلايت والريلز العامة بجودة 1080p HD مع الصوت وبدون تسجيل دخول على آيفون وأندرويد مجاناً.',
        badge: 'تحميل ستوري انستقرام • بشكل مجهول • 1080p HD',
        h1Prefix: 'تحميل ستوري',
        h1Accent: 'انستقرام مجاناً',
        subtitle:
          'شاهد واحفظ ستوري انستقرام والهايلايت والريلز العامة بجودة HD مع الموسيقى بدون تسجيل دخول.',
        placeholder: 'الصق رابط انستقرام أو اكتب @username...',
        buttonLabel: 'تحميل انستقرام',
        howToHeading: 'طريقة تحميل ستوري انستقرام بدون علمهم',
        seoHeading: 'أفضل أداة لتحميل ستوري وهايلايت انستقرام',
        seoIntro:
          'احفظ الستوري العام قبل اختفائه خلال 24 ساعة مباشرة إلى معرض هاتفك.',
        features: [
          {
            title: 'تصفح وتحميل مجهول 100%',
            body: 'لا تحتاج لتسجيل الدخول، ولن يظهر اسمك في قائمة المشاهدين.',
          },
          {
            title: 'ستوري وهايلايت مع الموسيقى',
            body: 'يحافظ على الصوت الأصلي ودقة 1080p HD بصيغة MP4.',
          },
          {
            title: 'يدعم الريلز والفيديوهات',
            body: 'حمّل ريلز انستقرام العامة بدون علامة مائية.',
          },
          {
            title: 'متوافق مع آيفون وأندرويد',
            body: 'يعمل مباشرة في متصفح Safari وChrome بدون تطبيقات خارجية.',
          },
        ],
        faqs: [
          {
            question: 'هل سيعرف صاحب الحساب أنني حملت الستوري؟',
            answer:
              'لا، لأنك لا تسجل الدخول بحسابك في انستقرام، فلا يظهر اسمك أبداً في المشاهدات.',
          },
          {
            question: 'هل يمكن تحميل ستوري الحسابات الخاصة؟',
            answer:
              'لا، الأداة تدعم فقط الحسابات العامة في انستقرام.',
          },
        ],
      },
      'tiktok-video-downloader': {
        ...TOOL_SHARED_META['tiktok-video-downloader'],
        shortLabel: 'فيديو تيك توك',
        title: 'تحميل فيديو تيك توك بدون علامة مائية HD — MP4 و MP3 مجاناً',
        description:
          'حمّل فيديوهات تيك توك بدون علامة مائية بجودة 1080p HD MP4 أو حوّل تيك توك إلى صوت MP3 مجاناً بدون برامج أو أزرار وهمية.',
        badge: 'تيك توك بدون علامة مائية • HD MP4 و MP3',
        h1Prefix: 'تحميل تيك توك',
        h1Accent: 'بدون علامة مائية',
        subtitle:
          'احفظ أي فيديو عام من تيك توك بجودة عالية بدون شعار أو استخرج الصوت بصيغة MP3 فوراً.',
        placeholder: 'الصق رابط فيديو تيك توك هنا...',
        buttonLabel: 'تحميل تيك توك',
        howToHeading: 'طريقة تحميل فيديو تيك توك بدون علامة مائية',
        seoHeading: 'أداة تحميل تيك توك نظيفة وسريعة',
        seoIntro:
          'احفظ فيديوهات تيك توك مباشرة على هاتفك بواجهة نظيفة وبدون أزرار تحميل وهمية.',
        features: [
          {
            title: 'بدون شعار تيك توك',
            body: 'احصل على الفيديو الأصلي النظيف بجودة عالية.',
          },
          {
            title: 'استخراج صوت MP3',
            body: 'حمّل المقاطع الصوتية والأغاني من تيك توك بنقرة واحدة.',
          },
          {
            title: 'يدعم الروابط القصيرة vm.tiktok.com',
            body: 'انسخ الرابط من تطبيق تيك توك والصقه مباشرة.',
          },
          {
            title: 'سريع على الجوال والكمبيوتر',
            body: 'يعمل فوراً بدون تثبيت أي تطبيق.',
          },
        ],
        faqs: [
          {
            question: 'كيف أحفظ فيديو تيك توك بدون علامة مائية على آيفون؟',
            answer:
              'انسخ الرابط من تيك توك، الصقه في الأعلى عبر سفاري، اضغط تحميل HD ثم احفظ الفيديو في الصور.',
          },
          {
            question: 'هل يمكنني تحميل الصوت فقط بصيغة MP3؟',
            answer:
              'نعم، اختر زر الصوت من بطاقة المعاينة بعد جلب الرابط.',
          },
        ],
      },
      'facebook-video-downloader': {
        ...TOOL_SHARED_META['facebook-video-downloader'],
        shortLabel: 'فيديو فيسبوك',
        title: 'تحميل فيديوهات وريلز فيسبوك HD 1080p مجاناً أونلاين',
        description:
          'حمّل فيديوهات فيسبوك العامة وريلز فيسبوك بجودة 1080p Full HD MP4 مجاناً على آيفون وأندرويد والكمبيوتر بدون برامج.',
        badge: 'فيديوهات وريلز فيسبوك • 1080p HD',
        h1Prefix: 'تحميل فيديوهات',
        h1Accent: 'فيسبوك HD',
        subtitle:
          'احفظ ريلز فيسبوك والفيديوهات العامة وروابط fb.watch بصيغة MP4 عالية الجودة في ثوانٍ.',
        placeholder: 'الصق رابط فيديو أو ريلز فيسبوك هنا...',
        buttonLabel: 'تحميل فيسبوك',
        howToHeading: 'طريقة تحميل فيديوهات وريلز فيسبوك',
        seoHeading: 'أداة تحميل فيسبوك ريلز وفيديو HD',
        seoIntro:
          'يدعم روابط facebook.com/reel و /share/r/ و fb.watch مباشرة من المتصفح.',
        features: [
          {
            title: 'جودة 1080p HD',
            body: 'احفظ الريلز والفيديوهات بأعلى جودة متاحة مع الصوت الأصلي.',
          },
          {
            title: 'يدعم روابط المشاركة السريعة',
            body: 'يعمل مع روابط /share/r/ و fb.watch بكل سلاسة.',
          },
          {
            title: 'بدون تسجيل دخول',
            body: 'لا حاجة لربط حسابك في فيسبوك لتحميل المقاطع العامة.',
          },
          {
            title: 'مجاني 100% بواجهة نظيفة',
            body: 'واجهة نظيفة وسريعة على جميع الأجهزة.',
          },
        ],
        faqs: [
          {
            question: 'هل يمكنني تحميل ريلز فيسبوك العامة إلى المعرض؟',
            answer:
              'نعم، انسخ رابط الريل العام والصقه في الأعلى ثم اختر التحميل بجودة HD MP4.',
          },
          {
            question: 'هل يعمل مع فيديوهات المجموعات الخاصة؟',
            answer:
              'لا، الأداة تدعم الفيديوهات والريلز العامة فقط.',
          },
        ],
      },
      'snapchat-story-saver': {
        ...TOOL_SHARED_META['snapchat-story-saver'],
        shortLabel: 'ستوري سناب شات',
        title: 'تحميل ستوري سناب شات وفيديوهات الأضواء (Spotlight) بدون علامة مائية مجاناً',
        description:
          'شاهد وحمّل ستوري سناب شات العامة وفيديوهات منصة الأضواء Spotlight بجودة HD MP4 بشكل مجهول وبدون تطبيق على آيفون وأندرويد.',
        badge: 'ستوري سناب شات ومنصة الأضواء • بشكل مجهول',
        h1Prefix: 'تحميل ستوري',
        h1Accent: 'سناب شات مجاناً',
        subtitle:
          'احفظ فيديوهات سناب شات الأضواء (Spotlight) وستوري المشاهير العامة بصيغة MP4 بدون تسجيل دخول.',
        placeholder: 'الصق رابط سناب شات أو اكتب @username...',
        buttonLabel: 'تحميل سناب',
        howToHeading: 'طريقة تحميل ستوري ومنصة الأضواء في سناب شات',
        seoHeading: 'أداة عرض وتحميل سناب شات بشكل مجهول',
        seoIntro:
          'حمّل مقاطع Spotlight والستوري العام مباشرة إلى الاستوديو بدون إشعارات تصوير الشاشة.',
        features: [
          {
            title: 'تحميل منصة الأضواء (Spotlight) MP4',
            body: 'احفظ مقاطع Spotlight بصيغة .mp4 نظيفة جاهزة للتشغيل على أي جهاز.',
          },
          {
            title: 'مجهول 100% بدون حساب',
            body: 'لا يتم إرسال أي إشعار لصاحب الحساب عند المشاهدة أو التحميل.',
          },
          {
            title: 'بدون تطبيقات إضافية',
            body: 'يعمل مباشرة في Safari وChrome على آيفون وأندرويد.',
          },
          {
            title: 'جودة أصلية عالية',
            body: 'يحفظ الفيديو والصوت بنفس الجودة الأصلية.',
          },
        ],
        faqs: [
          {
            question: 'هل يرسل سناب شات إشعاراً عند التحميل من هنا؟',
            answer:
              'لا، لأن التحميل يتم خارج حسابك في سناب شات ولا يتم إرسال أي إشعار.',
          },
          {
            question: 'هل يمكن تحميل فيديوهات سناب شات Spotlight؟',
            answer:
              'نعم، انسخ رابط الفيديو من منصة الأضواء والصقه في الأعلى للتحميل الفوري.',
          },
        ],
      },
      'youtube-shorts-downloader': {
        ...TOOL_SHARED_META['youtube-shorts-downloader'],
        shortLabel: 'يوتيوب شورتس',
        title: 'تحميل يوتيوب شورتس 1080p HD بصيغة MP4 و MP3 مجاناً أونلاين',
        description:
          'حمّل فيديوهات يوتيوب شورتس إلى معرض الهاتف بجودة 1080p Full HD MP4 مع الصوت أو حوّل YouTube Shorts إلى MP3 مجاناً بدون برامج.',
        badge: 'يوتيوب شورتس HD • 1080p MP4 و MP3',
        h1Prefix: 'تحميل يوتيوب',
        h1Accent: 'شورتس بجودة HD',
        subtitle:
          'احفظ مقاطع يوتيوب شورتس في الاستوديو بجودة 1080p Full HD MP4 مع الصوت أو استخرج الصوت MP3 مجاناً.',
        placeholder: 'الصق رابط يوتيوب شورتس (youtube.com/shorts/...)...',
        buttonLabel: 'تحميل شورتس',
        howToHeading: 'طريقة تحميل يوتيوب شورتس إلى الاستوديو',
        seoHeading: 'محول يوتيوب شورتس إلى MP4 و MP3 مجاناً',
        seoIntro:
          'حمّل الشورتس العمودية بدقة 1080p مع صوت متزامن أو استخرج الصوت بنقرة واحدة.',
        features: [
          {
            title: 'جودة 1080p Full HD مع الصوت',
            body: 'فيديو H.264 مع صوت AAC متزامن يعمل على جميع الهواتف والأجهزة.',
          },
          {
            title: 'تحويل يوتيوب شورتس إلى MP3/M4A',
            body: 'استخرج الموسيقى أو التعليق الصوتي في ملف خفيف.',
          },
          {
            title: 'يدعم youtube.com/shorts و youtu.be',
            body: 'يعمل مع جميع روابط المشاركة العامة من تطبيق يوتيوب.',
          },
          {
            title: 'أونلاين 100% بواجهة نظيفة',
            body: 'سريع وآمن على آيفون وأندرويد والكمبيوتر.',
          },
        ],
        faqs: [
          {
            question: 'هل فيديو يوتيوب شورتس 1080p يحتوي على صوت؟',
            answer:
              'نعم، نقوم بدمج الفيديو والصوت في ملف MP4 قياسي يعمل مباشرة في المعرض.',
          },
          {
            question: 'هل تحويل يوتيوب شورتس إلى MP3 مجاني؟',
            answer:
              'نعم، مجاني بالكامل وبدون تسجيل.',
          },
        ],
      },
    },
  },

  de: {
    homeLabel: 'Startseite',
    guidesLabel: 'Ratgeber',
    platformsHeading: 'Downloader nach Plattform',
    platformsIntro:
      'Lade Stories, Reels, TikTok-Videos, Snapchat Spotlight und YouTube Shorts in Full HD an einem Ort herunter.',
    relatedHeading: 'Weitere kostenlose Downloader',
    steps: [
      {
        title: '1. Link oder @Benutzername kopieren',
        body: 'Öffne Instagram, TikTok, Facebook, Snapchat oder YouTube Shorts und kopiere den öffentlichen Link.',
      },
      {
        title: '2. Oben einfügen',
        body: 'Tippe auf den 1-Klick-Einfügen-Button und klicke auf Herunterladen für die sofortige Vorschau.',
      },
      {
        title: '3. In HD MP4 oder MP3 speichern',
        body: 'Wähle 1080p Full HD, 720p oder MP3-Audio ohne Wasserzeichen und ohne gefälschte Download-Buttons.',
      },
    ],
    home: {
      title: 'SocialStorySaver (SSS) — Instagram Story, TikTok & Video Downloader HD Kostenlos',
      description:
        'Kostenloser All-in-One Story Saver & Video Downloader. Lade öffentliche Instagram Stories anonym, TikTok ohne Wasserzeichen, Facebook Reels, Snapchat und YouTube Shorts in 1080p HD.',
      badge: 'All-in-One Story Saver • 100% Kostenlos • Werbefinanziert',
      h1Prefix: 'Stories & Videos in',
      h1Accent: 'Full HD Herunterladen',
      subtitle:
        'Speichere Instagram Stories, Reels, TikTok ohne Wasserzeichen, Facebook, Snapchat und YouTube Shorts als 1080p MP4 oder MP3 direkt im Browser.',
      placeholder: 'Video- oder Story-Link einfügen oder @Benutzername eingeben...',
      buttonLabel: 'Herunterladen',
      howToHeading: 'Stories & Videos in 3 Schritten herunterladen',
      seoHeading: 'Warum SocialStorySaver (SSS) nutzen?',
      seoIntro:
        'Schnell, sauber und 100% kostenlos (werbefinanziert) — optimiert für iPhone, Android, Windows und Mac.',
      features: [
        {
          title: 'Saubere UX • Keine gefälschten Buttons',
          body: '100% kostenlos und werbefinanziert mit sauberer Oberfläche und ohne gefälschte Download-Buttons.',
        },
        {
          title: 'Originalqualität 1080p Full HD',
          body: 'Lade gestochen scharfe MP4-Videos mit Ton oder extrahiere MP3/M4A-Audio mit einem Klick.',
        },
        {
          title: 'Kein Login & Keine App nötig',
          body: 'Funktioniert direkt in Safari, Chrome, Edge und Firefox ohne Registrierung.',
        },
        {
          title: 'Anonymes Story-Speichern',
          body: 'Speichere öffentliche Instagram- und Snapchat-Stories, ohne dich anzumelden.',
        },
      ],
      faqs: [
        {
          question: 'Ist SocialStorySaver kostenlos und sicher?',
          answer:
            'Ja. Der Dienst ist 100% kostenlos, läuft direkt im Browser und verlangt weder Login noch App-Installation.',
        },
        {
          question: 'Kann ich TikTok-Videos ohne Wasserzeichen speichern?',
          answer:
            'Ja. Füge einfach einen öffentlichen TikTok-Link ein und wähle HD MP4 ohne Wasserzeichen oder MP3-Audio.',
        },
        {
          question: 'Funktioniert es auf iPhone (iOS) und Android?',
          answer:
            'Ja. Auf dem iPhone speicherst du über Safari-Downloads in Fotos; auf Android landet die Datei direkt in der Galerie.',
        },
      ],
    },
    tools: {
      'instagram-story-saver': {
        ...TOOL_SHARED_META['instagram-story-saver'],
        shortLabel: 'Instagram Story Saver',
        title: 'Instagram Story Downloader Anonym — Stories, Highlights & Reels HD (SSS)',
        description:
          'Lade öffentliche Instagram Stories, Highlights und Reels anonym in 1080p HD mit Musik herunter — kostenlos auf iPhone, Android und PC ohne Login.',
        badge: 'Instagram Story Saver • Anonym • 1080p HD',
        h1Prefix: 'Instagram Stories',
        h1Accent: 'Anonym Herunterladen',
        subtitle:
          'Speichere öffentliche Instagram Stories, Highlights und Reels in Full HD mit Musik ohne Anmeldung.',
        placeholder: 'Instagram-Link einfügen oder @Benutzername eingeben...',
        buttonLabel: 'IG Laden',
        howToHeading: 'Wie man Instagram Stories speichert',
        seoHeading: 'Anonymer Instagram Story & Reels Downloader',
        seoIntro:
          'Sichere öffentliche Stories vor Ablauf der 24 Stunden direkt in deiner Galerie.',
        features: [
          {
            title: '100% Anonym ohne Konto',
            body: 'Kein Instagram-Login erforderlich — dein Name erscheint nicht in der Zuschauerliste.',
          },
          {
            title: 'Stories & Highlights mit Musik',
            body: 'Original-Audio und 1080p-Auflösung bleiben im MP4-Format vollständig erhalten.',
          },
          {
            title: 'Instagram Reels ohne Wasserzeichen',
            body: 'Öffentliche Reels schnell und sauber in HD herunterladen.',
          },
          {
            title: 'Direkt auf iPhone, Android & PC',
            body: 'Läuft im Browser ohne Drittanbieter-Apps oder Erweiterungen.',
          },
        ],
        faqs: [
          {
            question: 'Merkt jemand, wenn ich seine Instagram Story herunterlade?',
            answer:
              'Nein. Da du dich nicht bei Instagram anmeldest, taucht dein Konto nirgendwo auf.',
          },
          {
            question: 'Funktionieren private Instagram-Profile?',
            answer:
              'Nein. Aus Datenschutzgründen werden nur öffentliche Profile unterstützt.',
          },
        ],
      },
      'tiktok-video-downloader': {
        ...TOOL_SHARED_META['tiktok-video-downloader'],
        shortLabel: 'TikTok Downloader',
        title: 'TikTok Video Downloader Ohne Wasserzeichen — HD MP4 & MP3 Kostenlos',
        description:
          'Lade TikTok-Videos ohne Wasserzeichen in 1080p Full HD MP4 herunter oder konvertiere TikTok zu MP3 Audio kostenlos mit sauberer UX.',
        badge: 'TikTok Ohne Wasserzeichen • HD MP4 & MP3',
        h1Prefix: 'TikTok Videos',
        h1Accent: 'Ohne Wasserzeichen',
        subtitle:
          'Speichere öffentliche TikTok-Clips sauber in HD MP4 ohne Logo oder extrahiere den Sound als MP3.',
        placeholder: 'TikTok-Video-Link hier einfügen...',
        buttonLabel: 'TikTok Laden',
        howToHeading: 'TikTok ohne Wasserzeichen herunterladen',
        seoHeading: 'Schneller TikTok HD & MP3 Downloader',
        seoIntro:
          'Saubere Alternative ohne gefälschte Download-Buttons — unterstützt auch vm.tiktok.com Kurzlinks.',
        features: [
          {
            title: 'Kein TikTok-Logo',
            body: 'Saubere MP4-Datei ohne springendes Wasserzeichen.',
          },
          {
            title: 'TikTok zu MP3 Audio',
            body: 'Speichere Musik und Sounds mit einem Klick als Audiodatei.',
          },
          {
            title: 'Kurzlinks vm.tiktok.com',
            body: 'Direkt aus der TikTok-App über Teilen -> Link kopieren nutzbar.',
          },
          {
            title: 'Ohne App-Installation',
            body: 'Sofort einsatzbereit in Safari, Chrome und am Desktop.',
          },
        ],
        faqs: [
          {
            question: 'Wie speichere ich TikTok ohne Wasserzeichen auf dem iPhone?',
            answer:
              'Kopiere den Link in TikTok, füge ihn oben in Safari ein, tippe auf Download HD und speichere das Video in Fotos.',
          },
          {
            question: 'Kann ich nur den TikTok-Ton als MP3 laden?',
            answer:
              'Ja, wähle einfach die Audio-Option auf der Vorschaukarte.',
          },
        ],
      },
      'facebook-video-downloader': {
        ...TOOL_SHARED_META['facebook-video-downloader'],
        shortLabel: 'Facebook Downloader',
        title: 'Facebook Video & Reels Downloader HD 1080p — Kostenlos Online',
        description:
          'Lade öffentliche Facebook-Videos, FB Reels und fb.watch-Links in 1080p Full HD MP4 kostenlos auf iPhone, Android und PC herunter.',
        badge: 'Facebook Reels & Videos • 1080p HD',
        h1Prefix: 'Facebook Videos &',
        h1Accent: 'Reels in HD Laden',
        subtitle:
          'Speichere öffentliche Facebook Reels, Watch-Videos und fb.watch-Clips direkt als MP4 ohne Software.',
        placeholder: 'Öffentlichen Facebook Video- oder Reel-Link einfügen...',
        buttonLabel: 'FB Laden',
        howToHeading: 'Facebook Videos und Reels herunterladen',
        seoHeading: 'Schneller Facebook Reels & Video Saver',
        seoIntro:
          'Kompatibel mit facebook.com/reel, /share/r/ und fb.watch — ohne Facebook-Login.',
        features: [
          {
            title: '1080p Full HD MP4',
            body: 'Klare Videoqualität mit synchronisiertem Originalton.',
          },
          {
            title: 'fb.watch & /share/r/ Support',
            body: 'Füge einfach den geteilten Link aus der Facebook-App ein.',
          },
          {
            title: 'Kein Facebook-Login nötig',
            body: 'Alle öffentlichen Videos lassen sich direkt abrufen.',
          },
          {
            title: 'Sauber & Werbearm',
            body: 'Keine Erweiterungen und keine gefälschten Download-Buttons.',
          },
        ],
        faqs: [
          {
            question: 'Kann ich Facebook Reels auf Android und iPhone speichern?',
            answer:
              'Ja, kopiere den öffentlichen Reel-Link, füge ihn oben ein und wähle HD MP4.',
          },
          {
            question: 'Warum funktionieren private Facebook-Gruppen nicht?',
            answer:
              'Nur öffentlich geteilte Facebook-Videos und Reels sind ohne Login abrufbar.',
          },
        ],
      },
      'snapchat-story-saver': {
        ...TOOL_SHARED_META['snapchat-story-saver'],
        shortLabel: 'Snapchat Story Saver',
        title: 'Snapchat Story & Spotlight Downloader — Anonym & Ohne Wasserzeichen',
        description:
          'Öffentliche Snapchat Stories und Spotlight-Videos anonym in HD MP4 herunterladen — kostenlos im Browser auf iPhone, Android und PC.',
        badge: 'Snapchat Story & Spotlight • Anonym',
        h1Prefix: 'Snapchat Stories &',
        h1Accent: 'Spotlight Speichern',
        subtitle:
          'Speichere öffentliche Snapchat Spotlight-Clips und Creator-Stories sauber als MP4 ohne Konto.',
        placeholder: 'Snapchat Spotlight-Link oder @Benutzername einfügen...',
        buttonLabel: 'Snap Laden',
        howToHeading: 'Snapchat Spotlight & Stories herunterladen',
        seoHeading: 'Anonymer Snapchat Viewer & Downloader',
        seoIntro:
          'Lade öffentliche Spotlight-Videos ohne Screenshot-Benachrichtigung direkt als .mp4 herunter.',
        features: [
          {
            title: 'Spotlight als sauberes MP4',
            body: 'Standard-.mp4-Format für Galerie, iPhone Fotos und PC.',
          },
          {
            title: '100% Anonym',
            body: 'Kein Snapchat-Konto nötig, keine Benachrichtigung an den Ersteller.',
          },
          {
            title: 'Keine Zusatz-App',
            body: 'Läuft direkt in Safari, Chrome und Desktop-Browsern.',
          },
          {
            title: 'Originalqualität',
            body: 'Volle Auflösung und Ton ohne Wasserzeichen.',
          },
        ],
        faqs: [
          {
            question: 'Sendet Snapchat eine Benachrichtigung beim Herunterladen?',
            answer:
              'Nein. Da kein Login verwendet wird, erfährt niemand davon.',
          },
          {
            question: 'Kann ich Snapchat Spotlight-Videos herunterladen?',
            answer:
              'Ja, kopiere den Spotlight-Link und füge ihn oben für den sofortigen MP4-Download ein.',
          },
        ],
      },
      'youtube-shorts-downloader': {
        ...TOOL_SHARED_META['youtube-shorts-downloader'],
        shortLabel: 'YouTube Shorts',
        title: 'YouTube Shorts Downloader 1080p HD — MP4 & MP3 Kostenlos Online',
        description:
          'Lade YouTube Shorts in 1080p Full HD MP4 mit Ton direkt in die Galerie oder konvertiere YT Shorts kostenlos zu MP3 Audio.',
        badge: 'YouTube Shorts HD • 1080p MP4 & MP3',
        h1Prefix: 'YouTube Shorts in',
        h1Accent: '1080p HD Laden',
        subtitle:
          'Speichere vertikale YouTube Shorts in 1080p Full HD MP4 mit Ton oder extrahiere MP3-Audio kostenlos.',
        placeholder: 'YouTube Shorts-Link einfügen (youtube.com/shorts/...)...',
        buttonLabel: 'Short Laden',
        howToHeading: 'YouTube Shorts in die Galerie speichern',
        seoHeading: 'YouTube Shorts zu MP4 & MP3 Konverter',
        seoIntro:
          'Synchronisiertes H.264-Video + AAC-Audio in 1080p HD oder kompaktes Audio per Klick.',
        features: [
          {
            title: '1080p Full HD mit Ton',
            body: 'Vollständig abspielbare MP4-Datei mit synchronisiertem Audio.',
          },
          {
            title: 'Shorts zu MP3/M4A Audio',
            body: 'Extrahiere Musik und Sprachclips in Sekunden.',
          },
          {
            title: 'youtube.com/shorts & youtu.be',
            body: 'Alle öffentlichen YouTube-Share-Links werden unterstützt.',
          },
          {
            title: '100% Online & Saubere UX',
            body: 'Schnell, kostenlos und ohne Software auf Mobilgeräten und PC.',
          },
        ],
        faqs: [
          {
            question: 'Haben 1080p YouTube Shorts Downloads auch Ton?',
            answer:
              'Ja, Video und Audio werden sauber zu einer abspielbaren MP4-Datei kombiniert.',
          },
          {
            question: 'Ist die Umwandlung von YouTube Shorts zu MP3 kostenlos?',
            answer:
              'Ja, komplett kostenlos und ohne Anmeldung.',
          },
        ],
      },
    },
  },

  ur: {
    homeLabel: 'ہوم',
    guidesLabel: 'گائیڈز',
    platformsHeading: 'تمام سوشل میڈیا ڈاؤن لوڈرز',
    platformsIntro:
      'انسٹاگرام اسٹوریز، ریلز، ٹک ٹاک، فیس بک، اسنیپ چیٹ اور یوٹیوب شارٹس ایک ہی جگہ سے HD میں ڈاؤن لوڈ کریں۔',
    relatedHeading: 'مزید مفت ڈاؤن لوڈر ٹولز',
    steps: [
      {
        title: '1. لنک یا @یوزرنیم کاپی کریں',
        body: 'انسٹاگرام، ٹک ٹاک، فیس بک، اسنیپ چیٹ یا یوٹیوب شارٹس سے پبلک لنک کاپی کریں۔',
      },
      {
        title: '2. اوپر باکس میں پیسٹ کریں',
        body: 'ایک کلک میں Paste بٹن دبائیں اور Download پر کلک کریں تاکہ فوراً پریویو آ جائے۔',
      },
      {
        title: '3. HD MP4 یا MP3 محفوظ کریں',
        body: 'بغیر واٹر مارک اور بغیر جعلی ڈاؤن لوڈ بٹن کے سیدھا فون گیلری میں سیو کریں۔',
      },
    ],
    home: {
      title: 'SocialStorySaver (SSS) — انسٹاگرام اسٹوری، ٹک ٹاک اور یوٹیوب شارٹس ڈاؤن لوڈر مفت',
      description:
        'مفت آل ان ون اسٹوری سیور اور ویڈیو ڈاؤن لوڈر۔ انسٹاگرام اسٹوری، ریلز، ٹک ٹاک بغیر واٹر مارک، فیس بک، اسنیپ چیٹ اور یوٹیوب شارٹس 1080p HD میں ڈاؤن لوڈ کریں۔',
      badge: 'آل ان ون اسٹوری سیور • 100% مفت • اشتہارات کے ساتھ',
      h1Prefix: 'سوشل میڈیا اسٹوریز اور',
      h1Accent: 'HD ویڈیوز مفت ڈاؤن لوڈ کریں',
      subtitle:
        'انسٹاگرام اسٹوریز، ریلز، ٹک ٹاک بغیر واٹر مارک، فیس بک، اسنیپ چیٹ اور یوٹیوب شارٹس کو 1080p MP4 یا MP3 میں سیدھا براؤزر سے محفوظ کریں۔',
      placeholder: 'ویڈیو یا اسٹوری کا لنک پیسٹ کریں، یا @username لکھیں...',
      buttonLabel: 'ڈاؤن لوڈ کریں',
      howToHeading: '3 آسان مراحل میں ویڈیوز اور اسٹوریز ڈاؤن لوڈ کریں',
      seoHeading: 'SocialStorySaver (SSS) کیوں استعمال کریں؟',
      seoIntro:
        'تیز، صاف اور 100% مفت (ہلکے اشتہارات کے ساتھ) — آئی فون، اینڈرائیڈ اور کمپیوٹر کے لیے بہترین۔',
      features: [
        {
          title: 'صاف انٹرفیس • کوئی جعلی بٹن نہیں',
          body: '100% مفت اور ہلکے اشتہارات کے ساتھ صاف انٹرفیس — کوئی جعلی ڈاؤن لوڈ بٹن نہیں۔',
        },
        {
          title: 'اصل 1080p Full HD کوالٹی',
          body: 'صاف آواز کے ساتھ Full HD MP4 ویڈیوز محفوظ کریں یا ایک کلک میں MP3 آڈیو نکالیں۔',
        },
        {
          title: 'لاگ ان یا ایپ کی ضرورت نہیں',
          body: 'سفاری، کروم اور ایج میں سیدھا چلتا ہے — کوئی پاس ورڈ یا اکاؤنٹ نہیں چاہیے۔',
        },
        {
          title: 'خفیہ (Anonymous) اسٹوری سیور',
          body: 'بغیر اکاؤنٹ لاگ ان کیے پبلک انسٹاگرام اور اسنیپ چیٹ اسٹوریز محفوظ کریں۔',
        },
      ],
      faqs: [
        {
          question: 'کیا SocialStorySaver بالکل مفت اور محفوظ ہے؟',
          answer:
            'جی ہاں، یہ 100% مفت ہے اور اس کے لیے کسی لاگ ان یا ایپ انسٹال کرنے کی ضرورت نہیں۔',
        },
        {
          question: 'کیا ٹک ٹاک ویڈیوز بغیر واٹر مارک ڈاؤن لوڈ ہوتی ہیں؟',
          answer:
            'جی ہاں، پبلک ٹک ٹاک لنک پیسٹ کریں اور بغیر لوگو کے HD MP4 یا MP3 آڈیو حاصل کریں۔',
        },
        {
          question: 'کیا یہ آئی فون اور اینڈرائیڈ دونوں پر کام کرتا ہے؟',
          answer:
            'جی ہاں۔ اینڈرائیڈ کروم میں ویڈیو سیدھی گیلری میں سیو ہوتی ہے، اور آئی فون سفاری میں ڈاؤن لوڈز سے Save Video کر کے فوٹوز میں محفوظ کر سکتے ہیں۔',
        },
      ],
    },
    tools: {
      'instagram-story-saver': {
        ...TOOL_SHARED_META['instagram-story-saver'],
        shortLabel: 'انسٹاگرام اسٹوری سیور',
        title: 'انسٹاگرام اسٹوری ڈاؤن لوڈر — بغیر لاگ ان اسٹوری، ہائی لائٹس اور ریلز HD',
        description:
          'پبلک انسٹاگرام اسٹوریز، ہائی لائٹس اور ریلز کو میوزک کے ساتھ 1080p HD MP4 میں بغیر بتائے مفت ڈاؤن لوڈ کریں۔',
        badge: 'انسٹاگرام اسٹوری سیور • خفیہ • 1080p HD',
        h1Prefix: 'انسٹاگرام اسٹوری',
        h1Accent: 'مفت ڈاؤن لوڈ کریں',
        subtitle:
          'پبلک انسٹاگرام اسٹوریز، ہائی لائٹس اور ریلز کو میوزک کے ساتھ HD MP4 میں بغیر لاگ ان محفوظ کریں۔',
        placeholder: 'انسٹاگرام لنک پیسٹ کریں یا @username لکھیں...',
        buttonLabel: 'انسٹاگرام ڈاؤن لوڈ',
        howToHeading: 'انسٹاگرام اسٹوری کیسے ڈاؤن لوڈ کریں',
        seoHeading: 'بہترین انسٹاگرام اسٹوری اور ریلز ڈاؤن لوڈر',
        seoIntro:
          '24 گھنٹے میں ختم ہونے سے پہلے پبلک اسٹوریز کو سیدھا اپنی فون گیلری میں سیو کریں۔',
        features: [
          {
            title: '100% خفیہ (Anonymous)',
            body: 'انسٹاگرام لاگ ان کی ضرورت نہیں، آپ کا نام ویوز لسٹ میں نہیں آتا۔',
          },
          {
            title: 'میوزک کے ساتھ HD اسٹوریز',
            body: 'اصل آواز اور 1080p کوالٹی کے ساتھ MP4 ویڈیو محفوظ کریں۔',
          },
          {
            title: 'انسٹاگرام ریلز بغیر واٹر مارک',
            body: 'کسی بھی پبلک ریل کا لنک پیسٹ کریں اور فوراً گیلری میں سیو کریں۔',
          },
          {
            title: 'موبائل اور کمپیوٹر پر تیز',
            body: 'آئی فون سفاری، اینڈرائیڈ کروم اور پی سی پر بغیر ایپ چلتا ہے۔',
          },
        ],
        faqs: [
          {
            question: 'کیا اسٹوری ڈاؤن لوڈ کرنے پر سامنے والے کو پتا چلے گا؟',
            answer:
              'نہیں، کیونکہ آپ اپنا انسٹاگرام اکاؤنٹ لاگ ان نہیں کرتے اس لیے کوئی نوٹیفکیشن نہیں جاتا۔',
          },
          {
            question: 'کیا پرائیویٹ اکاؤنٹ کی اسٹوری ڈاؤن لوڈ ہو سکتی ہے؟',
            answer:
              'نہیں، ہم پرائیویسی کا احترام کرتے ہیں اور صرف پبلک اکاؤنٹس کو سپورٹ کرتے ہیں۔',
          },
        ],
      },
      'tiktok-video-downloader': {
        ...TOOL_SHARED_META['tiktok-video-downloader'],
        shortLabel: 'ٹک ٹاک ڈاؤن لوڈر',
        title: 'ٹک ٹاک ویڈیو ڈاؤن لوڈر بغیر واٹر مارک — HD MP4 اور MP3 مفت',
        description:
          'ٹک ٹاک ویڈیوز بغیر واٹر مارک کے 1080p HD MP4 میں ڈاؤن لوڈ کریں یا ٹک ٹاک آڈیو MP3 میں نکالیں — بالکل مفت اور صاف انٹرفیس کے ساتھ۔',
        badge: 'ٹک ٹاک بغیر واٹر مارک • HD MP4 اور MP3',
        h1Prefix: 'ٹک ٹاک ویڈیو',
        h1Accent: 'بغیر واٹر مارک ڈاؤن لوڈ کریں',
        subtitle:
          'پبلک ٹک ٹاک ویڈیوز بغیر لوگو کے HD MP4 میں محفوظ کریں یا ایک کلک میں MP3 آڈیو ڈاؤن لوڈ کریں۔',
        placeholder: 'ٹک ٹاک ویڈیو کا لنک یہاں پیسٹ کریں...',
        buttonLabel: 'ٹک ٹاک ڈاؤن لوڈ',
        howToHeading: 'ٹک ٹاک ویڈیو بغیر واٹر مارک کیسے ڈاؤن لوڈ کریں',
        seoHeading: 'صاف اور تیز ٹک ٹاک ڈاؤن لوڈر',
        seoIntro:
          'بغیر کسی جعلی ڈاؤن لوڈ بٹن کے سیدھا اپنے موبائل یا کمپیوٹر پر ٹک ٹاک ویڈیوز محفوظ کریں۔',
        features: [
          {
            title: 'بغیر واٹر مارک صاف MP4',
            body: 'ٹک ٹاک لوگو کے بغیر اصل HD ویڈیو حاصل کریں۔',
          },
          {
            title: 'ٹک ٹاک سے MP3 آڈیو',
            body: 'ٹرینڈنگ گانے اور ساؤنڈز ایک کلک میں آڈیو فارمیٹ میں سیو کریں۔',
          },
          {
            title: 'موبائل شارٹ لنکس سپورٹڈ',
            body: 'vm.tiktok.com اور مکمل ٹک ٹاک لنکس دونوں فوراً کام کرتے ہیں۔',
          },
          {
            title: 'کسی ایپ کی ضرورت نہیں',
            body: 'آئی فون، اینڈرائیڈ اور لیپ ٹاپ پر براؤزر میں فوراً چلتا ہے۔',
          },
        ],
        faqs: [
          {
            question: 'کیا ٹک ٹاک ویڈیو بغیر لوگو کے سیو ہوگی؟',
            answer:
              'جی ہاں، ہمارا ٹول اصل نو-واٹر مارک HD MP4 فائل دیتا ہے۔',
          },
          {
            question: 'کیا صرف MP3 آڈیو ڈاؤن لوڈ کر سکتے ہیں؟',
            answer:
              'جی ہاں، پریویو کارڈ پر آڈیو بٹن منتخب کر کے MP3/M4A محفوظ کریں۔',
          },
        ],
      },
      'facebook-video-downloader': {
        ...TOOL_SHARED_META['facebook-video-downloader'],
        shortLabel: 'فیس بک ڈاؤن لوڈر',
        title: 'فیس بک ویڈیو اور ریلز ڈاؤن لوڈر HD 1080p — مفت آن لائن',
        description:
          'پبلک فیس بک ویڈیوز، ریلز اور fb.watch لنکس کو 1080p Full HD MP4 میں سیدھا فون گیلری میں مفت ڈاؤن لوڈ کریں۔',
        badge: 'فیس بک ریلز اور ویڈیوز • 1080p HD',
        h1Prefix: 'فیس بک ویڈیوز اور',
        h1Accent: 'ریلز HD ڈاؤن لوڈ کریں',
        subtitle:
          'پبلک فیس بک ریلز، واچ ویڈیوز اور fb.watch لنکس کو چند سیکنڈ میں HD MP4 میں محفوظ کریں۔',
        placeholder: 'فیس بک ویڈیو یا ریل کا لنک پیسٹ کریں...',
        buttonLabel: 'فیس بک ڈاؤن لوڈ',
        howToHeading: 'فیس بک ویڈیوز اور ریلز کیسے ڈاؤن لوڈ کریں',
        seoHeading: 'مفت فیس بک ریلز اور ویڈیو ڈاؤن لوڈر',
        seoIntro:
          'اینڈرائیڈ، آئی فون اور کمپیوٹر پر بغیر کسی لاگ ان کے پبلک فیس بک ویڈیوز محفوظ کریں۔',
        features: [
          {
            title: '1080p Full HD کوالٹی',
            body: 'صاف ویڈیو اور اصل آواز کے ساتھ MP4 ڈاؤن لوڈ کریں۔',
          },
          {
            title: 'fb.watch اور /share/r/ لنکس',
            body: 'فیس بک ایپ سے Share -> Copy Link کر کے سیدھا پیسٹ کریں۔',
          },
          {
            title: 'لاگ ان کی ضرورت نہیں',
            body: 'پبلک ویڈیوز کے لیے فیس بک پاس ورڈ کی ضرورت نہیں۔',
          },
          {
            title: 'تیز اور محفوظ',
            body: 'صاف انٹرفیس کے ساتھ سیدھا گیلری میں ڈاؤن لوڈ۔',
          },
        ],
        faqs: [
          {
            question: 'کیا فیس بک ریلز گیلری میں سیو ہو جائیں گی؟',
            answer:
              'جی ہاں، پبلک فیس بک ریل کا لنک پیسٹ کریں اور HD MP4 ڈاؤن لوڈ کریں۔',
          },
          {
            question: 'پرائیویٹ گروپ کی ویڈیو کیوں ڈاؤن لوڈ نہیں ہوتی؟',
            answer:
              'صرف پبلک فیس بک ویڈیوز اور ریلز ہی بغیر لاگ ان کے دستیاب ہوتی ہیں۔',
          },
        ],
      },
      'snapchat-story-saver': {
        ...TOOL_SHARED_META['snapchat-story-saver'],
        shortLabel: 'اسنیپ چیٹ اسٹوری سیور',
        title: 'اسنیپ چیٹ اسٹوری سیور اور اسپاٹ لائٹ ڈاؤن لوڈر — مفت HD MP4',
        description:
          'پبلک اسنیپ چیٹ اسٹوریز اور اسپاٹ لائٹ ویڈیوز کو بغیر واٹر مارک کے HD MP4 میں سیدھا فون گیلری میں مفت محفوظ کریں۔',
        badge: 'اسنیپ چیٹ اسٹوری اور اسپاٹ لائٹ • خفیہ',
        h1Prefix: 'اسنیپ چیٹ اسٹوری اور',
        h1Accent: 'اسپاٹ لائٹ ڈاؤن لوڈ کریں',
        subtitle:
          'پبلک اسنیپ چیٹ اسپاٹ لائٹ ویڈیوز اور کریئیٹر اسٹوریز کو بغیر لاگ ان کے MP4 میں محفوظ کریں۔',
        placeholder: 'اسنیپ چیٹ اسپاٹ لائٹ لنک یا @username لکھیں...',
        buttonLabel: 'اسنیپ ڈاؤن لوڈ',
        howToHeading: 'اسنیپ چیٹ اسپاٹ لائٹ اور اسٹوری کیسے ڈاؤن لوڈ کریں',
        seoHeading: 'مفت اسنیپ چیٹ اسٹوری اور اسپاٹ لائٹ ڈاؤن لوڈر',
        seoIntro:
          'بغیر کسی اسکرین شاٹ نوٹیفکیشن کے پبلک اسنیپ چیٹ ویڈیوز گیلری میں سیو کریں۔',
        features: [
          {
            title: 'اسپاٹ لائٹ ویڈیوز MP4 میں',
            body: 'ہر اسپاٹ لائٹ کلپ معیاری .mp4 فارمیٹ میں محفوظ ہوتی ہے۔',
          },
          {
            title: '100% خفیہ (Anonymous)',
            body: 'اسنیپ چیٹ اکاؤنٹ لاگ ان نہیں کرنا پڑتا، کوئی نوٹیفکیشن نہیں جاتا۔',
          },
          {
            title: 'بغیر ایپ انسٹال کے',
            body: 'آئی فون سفاری اور اینڈرائیڈ کروم میں سیدھا چلتا ہے۔',
          },
          {
            title: 'اصل HD کوالٹی',
            body: 'صاف ویڈیو اور آواز کے ساتھ بغیر واٹر مارک ڈاؤن لوڈ۔',
          },
        ],
        faqs: [
          {
            question: 'کیا اسنیپ چیٹ پر نوٹیفکیشن جائے گا؟',
            answer:
              'نہیں، کیونکہ آپ لاگ ان نہیں کرتے، اس لیے کوئی نوٹیفکیشن نہیں جاتا۔',
          },
          {
            question: 'کیا اسنیپ چیٹ اسپاٹ لائٹ ویڈیوز ڈاؤن لوڈ ہو سکتی ہیں؟',
            answer:
              'جی ہاں، اسپاٹ لائٹ کا شیئر لنک کاپی کر کے اوپر پیسٹ کریں اور MP4 محفوظ کریں۔',
          },
        ],
      },
      'youtube-shorts-downloader': {
        ...TOOL_SHARED_META['youtube-shorts-downloader'],
        shortLabel: 'یوٹیوب شارٹس ڈاؤن لوڈر',
        title: 'یوٹیوب شارٹس ڈاؤن لوڈر 1080p HD — گیلری میں MP4 اور MP3 سیو کریں',
        description:
          'یوٹیوب شارٹس ویڈیوز کو 1080p Full HD MP4 (آواز کے ساتھ) سیدھا فون گیلری میں ڈاؤن لوڈ کریں یا MP3 آڈیو نکالیں — 100% مفت۔',
        badge: 'یوٹیوب شارٹس HD • 1080p MP4 اور MP3',
        h1Prefix: 'یوٹیوب شارٹس',
        h1Accent: 'گیلری میں ڈاؤن لوڈ کریں',
        subtitle:
          'پبلک یوٹیوب شارٹس کو 1080p HD MP4 (آواز کے ساتھ) یا MP3 آڈیو میں سیدھا اپنے فون میں سیو کریں۔',
        placeholder: 'یوٹیوب شارٹس کا لنک پیسٹ کریں (youtube.com/shorts/...)...',
        buttonLabel: 'شارٹ ڈاؤن لوڈ',
        howToHeading: 'یوٹیوب شارٹس گیلری میں کیسے ڈاؤن لوڈ کریں',
        seoHeading: 'مفت یوٹیوب شارٹس سے MP4 اور MP3 کنورٹر',
        seoIntro:
          'صاف آواز اور 1080p Full HD ریزولوشن کے ساتھ یوٹیوب شارٹس سیدھا فون یا کمپیوٹر میں محفوظ کریں۔',
        features: [
          {
            title: '1080p Full HD (آواز کے ساتھ)',
            body: 'H.264 ویڈیو اور AAC آڈیو کے ساتھ مکمل چلنے والی MP4 فائل۔',
          },
          {
            title: 'شارٹس سے MP3/M4A آڈیو',
            body: 'کسی بھی شارٹ کا میوزک یا وائس اوور ایک کلک میں محفوظ کریں۔',
          },
          {
            title: 'youtube.com/shorts اور youtu.be',
            body: 'یوٹیوب ایپ سے کاپی کیے گئے تمام پبلک لنکس سپورٹڈ ہیں۔',
          },
          {
            title: 'بغیر سافٹ ویئر اور صاف انٹرفیس',
            body: 'اینڈرائیڈ، آئی فون اور کمپیوٹر پر فوری مفت ڈاؤن لوڈ۔',
          },
        ],
        faqs: [
          {
            question: 'کیا 1080p یوٹیوب شارٹس میں آواز آئے گی؟',
            answer:
              'جی ہاں، ہم ویڈیو اور آڈیو کو جوڑ کر مکمل چلنے والی MP4 فائل دیتے ہیں۔',
          },
          {
            question: 'کیا یوٹیوب شارٹس سے MP3 نکالنا مفت ہے؟',
            answer:
              'جی ہاں، یہ بالکل مفت ہے اور کسی رجسٹریشن کی ضرورت نہیں۔',
          },
        ],
      },
    },
  },
};

export const I18N: Record<NonDefaultLocale, LocaleBundle> = {
  es: {
    ...BASE_I18N.es,
    tools: { ...BASE_I18N.es.tools, ...EXTRA_TOOLS.es },
  },
  pt: {
    ...BASE_I18N.pt,
    tools: { ...BASE_I18N.pt.tools, ...EXTRA_TOOLS.pt },
  },
  de: {
    ...BASE_I18N.de,
    tools: { ...BASE_I18N.de.tools, ...EXTRA_TOOLS.de },
  },
  hi: {
    ...BASE_I18N.hi,
    tools: { ...BASE_I18N.hi.tools, ...EXTRA_TOOLS.hi },
  },
  ur: {
    ...BASE_I18N.ur,
    tools: { ...BASE_I18N.ur.tools, ...EXTRA_TOOLS.ur },
  },
  ar: {
    ...BASE_I18N.ar,
    tools: { ...BASE_I18N.ar.tools, ...EXTRA_TOOLS.ar },
  },
  tr: TR_BUNDLE,
};

export function isNonDefaultLocale(value: string): value is NonDefaultLocale {
  return (NON_DEFAULT_LOCALES as readonly string[]).includes(value);
}

/**
 * Strips any leading /es, /pt, /de, /hi, /ur, /ar, /tr prefix to obtain the base English route.
 */
export function stripLocalePrefix(pathname: string): { locale: Locale; basePath: string } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = clean.match(/^\/(es|pt|de|hi|ur|ar|tr)(\/.*)?$/);
  if (match) {
    const loc = match[1] as NonDefaultLocale;
    const rest = match[2] || '/';
    return { locale: loc, basePath: rest };
  }
  return { locale: 'en', basePath: clean };
}

/**
 * Checks whether a base English path has localized /es/, /pt/, /hi/, /ar/ counterparts.
 */
export function isLocalizedBasePath(basePath: string): boolean {
  const clean = basePath.replace(/\/+$/, '') || '/';
  if (clean === '/') return true;
  const slug = clean.replace(/^\//, '');
  return (LOCALIZED_TOOL_SLUGS as readonly string[]).includes(slug);
}

/**
 * Builds bidirectional hreflang alternate links (en, es, pt, hi, ar, x-default)
 * for any page that exists across all locales.
 */
export function getHreflangLinks(
  canonicalPath: string,
  siteOrigin = 'https://socialstorysaver.com'
): Array<{ hreflang: string; href: string }> {
  const origin = siteOrigin.replace(/\/$/, '');
  const { basePath } = stripLocalePrefix(canonicalPath);
  if (!isLocalizedBasePath(basePath)) return [];

  const suffix = basePath === '/' ? '/' : `${basePath}/`;
  const links: Array<{ hreflang: string; href: string }> = [
    { hreflang: 'x-default', href: `${origin}${suffix}` },
    { hreflang: 'en', href: `${origin}${suffix}` },
  ];

  for (const loc of NON_DEFAULT_LOCALES) {
    links.push({
      hreflang: loc,
      href: `${origin}/${loc}${suffix}`,
    });
  }

  return links;
}

/**
 * Returns the localized URL for switching to targetLocale from currentPath.
 * Falls back to `/{targetLocale}/` if the current page is English-only (e.g., /blog/...).
 */
export function getSwitchLocaleHref(targetLocale: Locale, currentPath: string): string {
  const { basePath } = stripLocalePrefix(currentPath);
  const localized = isLocalizedBasePath(basePath);
  if (targetLocale === 'en') {
    return localized ? (basePath === '/' ? '/' : `${basePath}/`) : '/';
  }
  if (!localized) {
    return `/${targetLocale}/`;
  }
  return basePath === '/' ? `/${targetLocale}/` : `/${targetLocale}${basePath}/`;
}
