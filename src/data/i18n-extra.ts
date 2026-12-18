import type { LocaleBundle, LocalizedPageCopy, NonDefaultLocale } from './i18n.ts';

export type ExtraToolSlug =
  | 'instagram-video-downloader'
  | 'instagram-reels-downloader'
  | 'instagram-story-viewer'
  | 'instagram-profile-viewer'
  | 'online-video-downloader';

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
  'instagram-reels-downloader': {
    platform: 'instagram',
    allowUsername: false,
    ogImage: '/images/instagram-story-saver-guide.png',
    gradientBg: 'from-indigo-50/60 via-white to-white dark:from-indigo-950/20',
  },
  'instagram-story-viewer': {
    platform: 'instagram',
    allowUsername: true,
    ogImage: '/images/instagram-story-saver-guide.png',
    gradientBg: 'from-pink-50/60 via-white to-white dark:from-pink-950/20',
  },
  'instagram-profile-viewer': {
    platform: 'instagram',
    allowUsername: true,
    ogImage: '/images/instagram-story-saver-guide.png',
    gradientBg: 'from-fuchsia-50/60 via-white to-white dark:from-fuchsia-950/20',
  },
  'online-video-downloader': {
    platform: 'all',
    allowUsername: true,
    ogImage: '/images/story-saver-hero-preview.png',
    gradientBg: 'from-indigo-50/70 via-white to-white dark:from-indigo-950/20',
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
        'Descargar videos de Instagram y descargar video Instagram en 1080p Full HD MP4 sin marca de agua ni registro. Alternativa limpia a SSSInstagram, iGram y FastDL.',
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
          title: 'Alternativa Limpia a SSSInstagram e iGram',
          body: 'Interfaz rápida sin botones de descarga falsos ni redirecciones molestas.',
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
    'instagram-reels-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-reels-downloader'],
      shortLabel: 'Descargar Reels de Instagram',
      title: 'Descargar Reels de Instagram HD Sin Marca de Agua — MP4 y MP3 Gratis',
      description:
        'Descarga Reels de Instagram en 1080p HD MP4 sin marca de agua o extrae audio MP3 gratis online en iPhone, Android y PC.',
      badge: 'Instagram Reels Downloader • Sin Marca de Agua • MP4 y MP3',
      h1Prefix: 'Descargar Reels de',
      h1Accent: 'Instagram en HD',
      subtitle:
        'Guarda Instagram Reels públicos en Full HD MP4 con sonido original o extrae el audio en MP3 al instante.',
      placeholder: 'Pega el enlace del Reel de Instagram...',
      buttonLabel: 'Descargar Reel',
      howToHeading: 'Cómo descargar Reels de Instagram gratis',
      seoHeading: 'Descargador de Instagram Reels Online',
      seoIntro:
        'Guarda tus Reels favoritos en calidad 1080p sin marcas de agua directamente desde el navegador.',
      features: [
        {
          title: 'Reels en 1080p HD Sin Marca de Agua',
          body: 'Conserva la resolución original y la fluidez del video sin logotipos encima.',
        },
        {
          title: 'Extraer Audio MP3 de Reels',
          body: 'Descarga la música o voz de cualquier Reel público en formato MP3 con un clic.',
        },
        {
          title: 'Rápido en iPhone y Android',
          body: 'Sin aplicaciones externas: pega el link del Reel y guarda directo en tu teléfono.',
        },
        {
          title: '100% Gratis y Sin Cuenta',
          body: 'No necesitas iniciar sesión en Instagram para descargar Reels públicos.',
        },
      ],
      faqs: [
        {
          question: '¿Cómo descargar Reels de Instagram con música?',
          answer:
            'Pega el enlace público del Reel arriba y elige Descargar HD MP4; el video se guarda con su audio original.',
        },
        {
          question: '¿Se puede descargar Reels de cuentas privadas?',
          answer:
            'No. Solo se admiten Reels públicos de Instagram.',
        },
      ],
    },
    'instagram-story-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-story-viewer'],
      shortLabel: 'Ver Historias de Instagram Anónimo',
      title: 'Ver Historias de Instagram Anónimamente — Instagram Story Viewer Gratis',
      description:
        'Visor anónimo de historias de Instagram (Instagram Story Viewer). Mira y descarga historias públicas de Instagram sin cuenta y sin que lo sepan.',
      badge: 'Instagram Story Viewer • 100% Anónimo • Sin Cuenta',
      h1Prefix: 'Ver Historias de Instagram',
      h1Accent: 'Anónimamente',
      subtitle:
        'Escribe cualquier @usuario público para ver y descargar historias de Instagram en HD sin iniciar sesión ni aparecer en las vistas.',
      placeholder: 'Escribe @usuario público o pega enlace de historia...',
      buttonLabel: 'Ver Historias',
      howToHeading: 'Cómo ver historias de Instagram sin que se den cuenta',
      seoHeading: 'Visor Anónimo de Historias de Instagram Gratis',
      seoIntro:
        'Mira historias activas de 24 horas en secreto desde tu navegador y guárdalas en 1080p HD.',
      features: [
        {
          title: 'Sin Dejar Rastro en Vistas',
          body: 'Al no iniciar sesión con tu cuenta, tu nombre nunca aparece en la lista de espectadores.',
        },
        {
          title: 'Búsqueda por @Usuario Público',
          body: 'Solo escribe el nombre de usuario público para cargar las historias activas.',
        },
        {
          title: 'Ver y Descargar en 1080p HD',
          body: 'Guarda fotos y videos de historias con música directamente en tu galería.',
        },
        {
          title: 'Alternativa Gratis a Inflact y Dolphin Radar',
          body: 'Sin suscripciones de pago ni límites diarios para perfiles públicos.',
        },
      ],
      faqs: [
        {
          question: '¿La persona sabrá si veo su historia con este visor?',
          answer:
            'No. Como no inicias sesión en Instagram, tu perfil nunca aparece en las vistas de la historia.',
        },
        {
          question: '¿Funciona para cuentas privadas de Instagram?',
          answer:
            'No. Solo los perfiles públicos de Instagram pueden verse de forma anónima.',
        },
      ],
    },
    'instagram-profile-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-profile-viewer'],
      shortLabel: 'Visor de Perfiles de Instagram',
      title: 'Instagram Profile Viewer — Ver Perfiles de Instagram Anónimamente Gratis',
      description:
        'Visor anónimo de perfiles y cuentas de Instagram (Instagram Profile Viewer). Explora perfiles públicos, historias activas y destacados sin cuenta ni inicio de sesión.',
      badge: 'Instagram Profile Viewer • Anónimo • Sin Login',
      h1Prefix: 'Visor Anónimo de',
      h1Accent: 'Perfiles de Instagram',
      subtitle:
        'Ingresa cualquier @usuario público de Instagram para ver historias activas, destacados y videos sin iniciar sesión.',
      placeholder: 'Escribe @usuario público o URL del perfil de Instagram...',
      buttonLabel: 'Ver Perfil',
      howToHeading: 'Cómo ver un perfil de Instagram sin cuenta',
      seoHeading: 'Visor de Cuentas de Instagram Gratis y Seguro',
      seoIntro:
        'Consulta contenido público de Instagram de forma privada desde iPhone, Android o PC.',
      features: [
        {
          title: 'Ver Perfiles Públicos Sin Cuenta',
          body: 'No necesitas tener cuenta de Instagram ni iniciar sesión para consultar perfiles públicos.',
        },
        {
          title: 'Historias y Destacados en HD',
          body: 'Visualiza y descarga historias activas y destacados públicos en calidad original.',
        },
        {
          title: '100% Privado en tu Navegador',
          body: 'Sin instalar extensiones ni aplicaciones en tu móvil o computadora.',
        },
        {
          title: 'Gratis Sin Suscripción',
          body: 'Alternativa gratuita a visores de pago para perfiles públicos de Instagram.',
        },
      ],
      faqs: [
        {
          question: '¿Puedo ver un perfil de Instagram sin tener cuenta?',
          answer:
            'Sí. Escribe el @usuario público arriba para ver historias y contenido público sin registrarte.',
        },
        {
          question: '¿Este visor abre perfiles privados?',
          answer:
            'No. Respetamos la privacidad y solo admitimos perfiles públicos de Instagram.',
        },
      ],
    },
    'online-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['online-video-downloader'],
      shortLabel: 'Descargador de Videos Online',
      title: 'Descargar Videos Online Gratis por Enlace — Video Downloader HD (SSS)',
      description:
        'Descargador de videos online gratis desde enlace (Online Video Downloader). Baja videos en 1080p HD MP4 y MP3 de Instagram, TikTok, Facebook, Snapchat y YouTube Shorts.',
      badge: 'Online Video Downloader • Desde Enlace • 1080p HD',
      h1Prefix: 'Descargar Videos',
      h1Accent: 'Online por Enlace',
      subtitle:
        'Pega el enlace de cualquier video público de Instagram, TikTok, Facebook, Snapchat o YouTube Shorts y guárdalo en HD MP4 o MP3.',
      placeholder: 'Pega el enlace del video aquí...',
      buttonLabel: 'Descargar Video',
      howToHeading: 'Cómo descargar un video desde un enlace',
      seoHeading: 'Descargador de Videos Online Todo-en-Uno',
      seoIntro:
        'Una sola herramienta rápida para bajar videos sin marca de agua desde tus redes sociales favoritas.',
      features: [
        {
          title: 'Descargar Video desde Link al Instante',
          body: 'Solo copia el enlace público, pégalo arriba y obtén tu archivo MP4 o MP3.',
        },
        {
          title: 'Calidad 1080p Full HD y Audio MP3',
          body: 'Elige entre video HD sin marca de agua o extracción directa de audio MP3.',
        },
        {
          title: '5 Plataformas en Un Solo Lugar',
          body: 'Compatible con Instagram, TikTok, Facebook, Snapchat y YouTube Shorts.',
        },
        {
          title: 'Sin Programas ni Botones Falsos',
          body: '100% online, rápido y seguro en móvil y escritorio.',
        },
      ],
      faqs: [
        {
          question: '¿Cómo descargar videos desde un enlace gratis?',
          answer:
            'Copia el enlace del video público, pégalo en el cuadro superior y pulsa Descargar Video para elegir MP4 HD o MP3.',
        },
        {
          question: '¿Funciona en todos los dispositivos?',
          answer:
            'Sí, funciona en iPhone, Android, Windows y Mac desde cualquier navegador moderno.',
        },
      ],
    },
  },

  pt: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'Baixar Vídeos do Instagram',
      title: 'Baixar Vídeos do Instagram HD Sem Marca d’Água — Instagram Video Downloader',
      description:
        'Baixe vídeos do Instagram em 1080p Full HD MP4 sem marca d’água e sem login. Alternativa limpa ao SSSInstagram, iGram e FastDL no iPhone, Android e PC.',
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
          title: 'Alternativa Limpa ao SSSInstagram e iGram',
          body: 'Sem botões falsos de download nem pop-ups irritantes.',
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
    'instagram-reels-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-reels-downloader'],
      shortLabel: 'Baixar Reels do Instagram',
      title: 'Baixar Reels do Instagram HD Sem Marca d’Água — MP4 e MP3 Grátis',
      description:
        'Baixe Reels do Instagram em 1080p HD MP4 sem marca d’água ou extraia o áudio MP3 online grátis no celular e PC.',
      badge: 'Instagram Reels Downloader • Sem Marca d’Água • MP4 e MP3',
      h1Prefix: 'Baixar Reels do',
      h1Accent: 'Instagram em HD',
      subtitle:
        'Salve Reels públicos do Instagram em Full HD MP4 com música original ou baixe apenas o áudio MP3.',
      placeholder: 'Cole o link do Reel do Instagram...',
      buttonLabel: 'Baixar Reel',
      howToHeading: 'Como baixar Reels do Instagram grátis',
      seoHeading: 'Downloader de Reels do Instagram Online',
      seoIntro:
        'Salve Reels em 1080p sem marca d’água diretamente no navegador, sem cadastro.',
      features: [
        {
          title: 'Reels em 1080p Sem Marca d’Água',
          body: 'Baixe vídeos limpos mantendo a qualidade e o áudio originais.',
        },
        {
          title: 'Extrair Áudio MP3 de Reels',
          body: 'Converta o som de qualquer Reel público em MP3 com um clique.',
        },
        {
          title: 'Direto para a Galeria',
          body: 'Compatível com iPhone Safari, Android Chrome e PC.',
        },
        {
          title: '100% Grátis Sem Login',
          body: 'Sem limite diário para links públicos do Instagram.',
        },
      ],
      faqs: [
        {
          question: 'Como baixar Reels do Instagram com música?',
          answer:
            'Cole o link público do Reel acima e toque em Baixar HD MP4; o vídeo já vem com o áudio original.',
        },
        {
          question: 'Funciona em contas privadas?',
          answer:
            'Não. Apenas Reels de contas públicas do Instagram são suportados.',
        },
      ],
    },
    'instagram-story-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-story-viewer'],
      shortLabel: 'Ver Stories do Instagram Anônimo',
      title: 'Ver Stories do Instagram Anonimamente — Instagram Story Viewer Grátis',
      description:
        'Visualizador anônimo de Stories do Instagram (Instagram Story Viewer). Veja e baixe stories públicos sem conta e sem aparecer na lista de visualizações.',
      badge: 'Instagram Story Viewer • 100% Anônimo • Sem Conta',
      h1Prefix: 'Ver Stories do Instagram',
      h1Accent: 'Anonimamente',
      subtitle:
        'Digite qualquer @usuário público para assistir e baixar stories do Instagram em 1080p HD sem fazer login.',
      placeholder: 'Digite @usuário público ou cole o link do story...',
      buttonLabel: 'Ver Stories',
      howToHeading: 'Como ver stories do Instagram sem a pessoa saber',
      seoHeading: 'Visualizador Anônimo de Stories do Instagram',
      seoIntro:
        'Assista a stories públicos de 24 horas em sigilo e salve fotos ou vídeos em HD.',
      features: [
        {
          title: 'Zero Rastro nas Visualizações',
          body: 'Sem login na sua conta, seu nome nunca aparece para o dono do perfil.',
        },
        {
          title: 'Busca por @Usuário Público',
          body: 'Basta digitar o @usuário público para carregar os stories ativos.',
        },
        {
          title: 'Salve em 1080p HD com Música',
          body: 'Baixe vídeos e fotos dos stories direto para o celular.',
        },
        {
          title: 'Alternativa Grátis ao Inflact e Dolphin Radar',
          body: 'Visualização anônima gratuita para perfis públicos sem assinatura.',
        },
      ],
      faqs: [
        {
          question: 'A pessoa vai saber se eu ver o story por aqui?',
          answer:
            'Não. Como você não faz login no Instagram, sua visualização permanece 100% anônima.',
        },
        {
          question: 'Posso ver stories de contas privadas?',
          answer:
            'Não. Apenas perfis públicos do Instagram são suportados.',
        },
      ],
    },
    'instagram-profile-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-profile-viewer'],
      shortLabel: 'Visualizador de Perfil do Instagram',
      title: 'Instagram Profile Viewer — Ver Perfil do Instagram Anonimamente Grátis',
      description:
        'Visualizador anônimo de perfis do Instagram (Instagram Profile Viewer). Veja perfis públicos, stories ativos e destaques sem ter conta ou fazer login.',
      badge: 'Instagram Profile Viewer • Anônimo • Sem Login',
      h1Prefix: 'Visualizador Anônimo de',
      h1Accent: 'Perfil do Instagram',
      subtitle:
        'Digite um @usuário público do Instagram para ver stories ativos, destaques e vídeos sem fazer login.',
      placeholder: 'Digite @usuário público ou URL do perfil...',
      buttonLabel: 'Ver Perfil',
      howToHeading: 'Como ver um perfil do Instagram sem conta',
      seoHeading: 'Visualizador de Contas do Instagram Online',
      seoIntro:
        'Explore conteúdo público do Instagram com privacidade no navegador do celular ou PC.',
      features: [
        {
          title: 'Sem Conta no Instagram',
          body: 'Veja stories e destaques públicos sem criar conta nem fazer login.',
        },
        {
          title: 'Download em Qualidade Original',
          body: 'Salve stories e vídeos públicos em 1080p Full HD.',
        },
        {
          title: '100% Online e Seguro',
          body: 'Sem instalar extensões ou aplicativos desconhecidos.',
        },
        {
          title: 'Totalmente Gratuito',
          body: 'Sem planos pagos para consultar perfis públicos.',
        },
      ],
      faqs: [
        {
          question: 'Consigo ver perfil do Instagram sem fazer login?',
          answer:
            'Sim. Digite o @usuário público acima para carregar stories e mídias públicas sem entrar na sua conta.',
        },
        {
          question: 'Funciona para perfis privados?',
          answer:
            'Não. Apenas perfis públicos são acessíveis.',
        },
      ],
    },
    'online-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['online-video-downloader'],
      shortLabel: 'Baixar Vídeos Online',
      title: 'Baixar Vídeos Online por Link Grátis — Online Video Downloader HD (SSS)',
      description:
        'Baixe vídeos online por link em 1080p HD MP4 ou MP3 grátis do Instagram, TikTok, Facebook, Snapchat e YouTube Shorts sem marca d’água.',
      badge: 'Online Video Downloader • Por Link • 1080p HD',
      h1Prefix: 'Baixar Vídeos',
      h1Accent: 'Online por Link',
      subtitle:
        'Cole qualquer link público de vídeo do Instagram, TikTok, Facebook, Snapchat ou YouTube Shorts e baixe em HD MP4 ou MP3.',
      placeholder: 'Cole o link do vídeo aqui...',
      buttonLabel: 'Baixar Vídeo',
      howToHeading: 'Como baixar vídeo por link em 3 passos',
      seoHeading: 'Downloader de Vídeos Online Tudo-em-Um',
      seoIntro:
        'Uma ferramenta rápida e limpa para baixar vídeos sem marca d’água de todas as principais redes.',
      features: [
        {
          title: 'Baixe Vídeo por Link Rapidamente',
          body: 'Cole a URL pública e receba o link direto em MP4 1080p ou MP3.',
        },
        {
          title: '5 Redes Sociais em Um Só Site',
          body: 'Instagram, TikTok, Facebook, Snapchat e YouTube Shorts.',
        },
        {
          title: 'Sem Marca d’Água e Sem App',
          body: 'Funciona no navegador do iPhone, Android, Windows e Mac.',
        },
        {
          title: 'Experiência Limpa',
          body: 'Sem botões falsos de download e 100% gratuito.',
        },
      ],
      faqs: [
        {
          question: 'Como baixar vídeo a partir de um link?',
          answer:
            'Copie o link público do vídeo, cole acima e clique em Baixar Vídeo para salvar em HD MP4 ou MP3.',
        },
        {
          question: 'Preciso instalar algum programa?',
          answer:
            'Não, tudo funciona diretamente no seu navegador.',
        },
      ],
    },
  },

  de: {
    'instagram-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-video-downloader'],
      shortLabel: 'Instagram Video Downloader',
      title: 'Instagram Video Downloader — Instagram Videos HD Ohne Wasserzeichen Herunterladen',
      description:
        'Kostenloser Instagram Video Downloader & Instagram Downloader (SSS). Lade öffentliche Instagram Videos & Reels in 1080p Full HD MP4 ohne Wasserzeichen herunter.',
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
          title: 'Saubere Alternative zu SSSInstagram & iGram',
          body: 'Schnelle Oberfläche ohne gefälschte Download-Buttons.',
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
    'instagram-reels-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-reels-downloader'],
      shortLabel: 'Instagram Reels Downloader',
      title: 'Instagram Reels Downloader — IG Reels HD Ohne Wasserzeichen Speichern (MP4/MP3)',
      description:
        'Instagram Reels herunterladen in 1080p Full HD MP4 ohne Wasserzeichen oder als MP3 Audio – 100% kostenlos ohne Anmeldung.',
      badge: 'Instagram Reels Downloader • Ohne Wasserzeichen • MP4 & MP3',
      h1Prefix: 'Instagram Reels',
      h1Accent: 'In HD Herunterladen',
      subtitle:
        'Speichere öffentliche Instagram Reels in 1080p HD MP4 mit Originalton oder extrahiere MP3-Audio in Sekunden.',
      placeholder: 'Instagram Reel-Link einfügen...',
      buttonLabel: 'Reel Laden',
      howToHeading: 'So speicherst du Instagram Reels kostenlos',
      seoHeading: 'Instagram Reel Downloader Ohne Wasserzeichen',
      seoIntro:
        'Direkter Browser-Download für öffentliche Instagram Reels auf Smartphone und PC.',
      features: [
        {
          title: 'Saubere 1080p HD Reels',
          body: 'Speichere Reels in höchster Qualität ohne störende Wasserzeichen.',
        },
        {
          title: 'Reels Audio als MP3',
          body: 'Extrahiere Musik und Sounds aus öffentlichen Reels mit einem Klick.',
        },
        {
          title: 'Ohne Software & Ohne Login',
          body: 'Sofort einsatzbereit auf iOS, Android, Windows und macOS.',
        },
        {
          title: '100% Kostenlos',
          body: 'Unbegrenzte Downloads für öffentliche Instagram Reels.',
        },
      ],
      faqs: [
        {
          question: 'Wie kann ich Instagram Reels mit Ton herunterladen?',
          answer:
            'Füge den öffentlichen Reel-Link oben ein und wähle 1080p HD MP4 – der Originalton bleibt erhalten.',
        },
        {
          question: 'Werden private Instagram Reels unterstützt?',
          answer:
            'Nein, nur öffentlich zugängliche Reels können heruntergeladen werden.',
        },
      ],
    },
    'instagram-story-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-story-viewer'],
      shortLabel: 'Anonymer IG Story Viewer',
      title: 'Instagram Story Viewer — Instagram Stories Anonym Anschauen & Speichern',
      description:
        'Kostenloser anonymer Instagram Story Viewer (SSS). Öffentliche IG Stories anonym ansehen ohne Account und in 1080p HD speichern.',
      badge: 'Instagram Story Viewer • 100% Anonym • Ohne Account',
      h1Prefix: 'Instagram Stories',
      h1Accent: 'Anonym Anschauen',
      subtitle:
        'Gib einen öffentlichen @Benutzernamen ein, um aktive Instagram Stories anonym anzusehen und in 1080p HD herunterzuladen.',
      placeholder: 'Öffentlichen @Benutzernamen oder Story-Link eingeben...',
      buttonLabel: 'Stories Ansehen',
      howToHeading: 'So schaust du Instagram Stories anonym an',
      seoHeading: 'Anonymer Instagram Story Viewer Kostenlos',
      seoIntro:
        'Sieh dir öffentliche 24-Stunden-Stories ohne Anmeldung an – dein Name erscheint nie in der Zuschauerliste.',
      features: [
        {
          title: 'Unsichtbar & Ohne Login',
          body: 'Kein Instagram-Account nötig – null Spuren in der Story-Ansichtsliste.',
        },
        {
          title: 'Suche per @Benutzername',
          body: 'Einfach den öffentlichen Benutzernamen eingeben und aktive Stories laden.',
        },
        {
          title: '1080p HD Download inklusive',
          body: 'Speichere Story-Videos mit Musik und Fotos in Originalauflösung.',
        },
        {
          title: 'Kostenlose Inflact & Dolphin Radar Alternative',
          body: 'Ohne Abo oder Paywall für öffentliche Instagram-Profile.',
        },
      ],
      faqs: [
        {
          question: 'Sieht die Person, dass ich ihre Story angeschaut habe?',
          answer:
            'Nein. Da du dich nicht mit deinem Instagram-Konto anmeldest, bleibst du komplett anonym.',
        },
        {
          question: 'Funktioniert der Story Viewer bei privaten Konten?',
          answer:
            'Nein, nur öffentliche Instagram-Profile werden unterstützt.',
        },
      ],
    },
    'instagram-profile-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-profile-viewer'],
      shortLabel: 'Instagram Profile Viewer',
      title: 'Instagram Profile Viewer — IG Profile Anonym Ohne Account Ansehen (SSS)',
      description:
        'Anonymer Instagram Profile Viewer & Account Viewer. Öffentliche Instagram Profile, aktive Stories und Highlights ohne Anmeldung ansehen und speichern.',
      badge: 'Instagram Profile Viewer • Anonym • Ohne Login',
      h1Prefix: 'Anonymer',
      h1Accent: 'Instagram Profile Viewer',
      subtitle:
        'Gib einen öffentlichen @Benutzernamen ein, um aktive Stories, Highlights und Medien ohne Instagram-Konto anzusehen.',
      placeholder: 'Öffentlichen @Benutzernamen oder Profil-URL eingeben...',
      buttonLabel: 'Profil Ansehen',
      howToHeading: 'So nutzt du den Instagram Profile Viewer',
      seoHeading: 'Öffentliche Instagram Profile Ohne Anmeldung Ansehen',
      seoIntro:
        'Schneller, kostenloser Browser-Viewer für öffentliche Instagram-Konten auf Handy und PC.',
      features: [
        {
          title: 'Ohne Instagram-Konto',
          body: 'Öffentliche Profile und Stories direkt im Browser ansehen ohne Login.',
        },
        {
          title: 'Stories & Highlights in HD',
          body: 'Alle geladenen öffentlichen Medien lassen sich in 1080p speichern.',
        },
        {
          title: 'Datenschutzfreundlich',
          body: 'Keine App-Installation und keine Speicherung deiner Daten.',
        },
        {
          title: '100% Kostenlos',
          body: 'Direkter Zugriff ohne kostenpflichtiges Abo.',
        },
      ],
      faqs: [
        {
          question: 'Kann ich ein Instagram Profil ohne Account ansehen?',
          answer:
            'Ja, gib einfach den öffentlichen @Benutzernamen oben ein.',
        },
        {
          question: 'Kann man private Instagram Profile öffnen?',
          answer:
            'Nein, private Konten sind geschützt und werden nicht unterstützt.',
        },
      ],
    },
    'online-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['online-video-downloader'],
      shortLabel: 'Online Video Downloader',
      title: 'Online Video Downloader — Video per Link Kostenlos in 1080p HD Laden (SSS)',
      description:
        'Kostenloser Online Video Downloader (SSS). Video per Link herunterladen in 1080p HD MP4 oder MP3 von Instagram, TikTok, Facebook, Snapchat & YouTube Shorts.',
      badge: 'Online Video Downloader • Per Link • 1080p HD',
      h1Prefix: 'Kostenloser',
      h1Accent: 'Online Video Downloader',
      subtitle:
        'Füge einen beliebigen öffentlichen Videolink von Instagram, TikTok, Facebook, Snapchat oder YouTube Shorts ein und lade ihn in HD MP4 oder MP3 herunter.',
      placeholder: 'Öffentlichen Videolink hier einfügen...',
      buttonLabel: 'Video Laden',
      howToHeading: 'So lädst du ein Video per Link herunter',
      seoHeading: 'All-in-One Video Downloader per Link',
      seoIntro:
        'Ein einziges schnelles Online-Tool für alle großen Social-Media-Plattformen.',
      features: [
        {
          title: 'Video per Link in Sekunden',
          body: 'Link kopieren, einfügen und sofort als 1080p MP4 oder MP3 speichern.',
        },
        {
          title: 'Ohne Wasserzeichen',
          body: 'Saubere Downloads für TikTok, Instagram Reels, Facebook und Snapchat.',
        },
        {
          title: 'Keine Software nötig',
          body: 'Läuft direkt im Browser auf iPhone, Android, Windows und Mac.',
        },
        {
          title: 'Saubere Oberfläche',
          body: 'Keine gefälschten Download-Buttons und 100% kostenlos.',
        },
      ],
      faqs: [
        {
          question: 'Wie lade ich ein Video über einen Link herunter?',
          answer:
            'Kopiere den öffentlichen Videolink, füge ihn oben ein und klicke auf Video Laden.',
        },
        {
          question: 'Welche Plattformen werden unterstützt?',
          answer:
            'Instagram, TikTok, Facebook, Snapchat und YouTube Shorts.',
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
        'फ्री Instagram Video Downloader & Instagram Downloader (SSS)। पब्लिक इंस्टाग्राम वीडियो और रील्स 1080p Full HD MP4 में बिना वॉटरमार्क और बिना लॉगिन डाउनलोड करें।',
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
          title: 'SSSInstagram, iGram और FastDL का साफ विकल्प',
          body: 'बिना नकली डाउनलोड बटन के तेज़ और 100% फ्री अनुभव।',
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
    'instagram-reels-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-reels-downloader'],
      shortLabel: 'इंस्टाग्राम रील्स डाउनलोडर',
      title: 'Instagram Reels Downloader — इंस्टाग्राम रील्स HD बिना वॉटरमार्क डाउनलोड करें',
      description:
        'फ्री Instagram Reels Download टूल (SSS)। पब्लिक इंस्टाग्राम रील्स को 1080p HD MP4 या MP3 ऑडियो में बिना वॉटरमार्क सेव करें।',
      badge: 'Instagram Reels Downloader • बिना वॉटरमार्क • MP4 & MP3',
      h1Prefix: 'इंस्टाग्राम रील्स',
      h1Accent: 'HD में डाउनलोड करें',
      subtitle:
        'पब्लिक Instagram Reels को ओरिजिनल म्यूजिक के साथ 1080p HD MP4 या MP3 ऑडियो में तुरंत सेव करें।',
      placeholder: 'Instagram Reel का लिंक पेस्ट करें...',
      buttonLabel: 'रील डाउनलोड करें',
      howToHeading: 'इंस्टाग्राम रील्स कैसे डाउनलोड करें',
      seoHeading: 'फ्री Instagram Reel Downloader ऑनलाइन',
      seoIntro:
        'बिना वॉटरमार्क और बिना ऐप के पब्लिक इंस्टाग्राम रील्स सीधे फोन में सेव करें।',
      features: [
        {
          title: '1080p HD बिना वॉटरमार्क रील्स',
          body: 'ओरिजिनल क्वालिटी और म्यूजिक के साथ साफ MP4 फाइल डाउनलोड करें।',
        },
        {
          title: 'रील्स से MP3 ऑडियो निकालें',
          body: 'किसी भी पब्लिक रील का ट्रेंडिंग गाना या ऑडियो MP3 में सेव करें।',
        },
        {
          title: 'iPhone और Android गैलरी रेडी',
          body: 'सीधे ब्राउज़र से फोन गैलरी में सेव करें।',
        },
        {
          title: '100% फ्री और अनलिमिटेड',
          body: 'कोई रजिस्ट्रेशन या रोज़ाना लिमिट नहीं।',
        },
      ],
      faqs: [
        {
          question: 'इंस्टाग्राम रील म्यूजिक के साथ कैसे सेव करें?',
          answer:
            'पब्लिक रील लिंक ऊपर पेस्ट करें और Download HD MP4 चुनें—म्यूजिक अपने आप वीडियो के साथ सेव होगा।',
        },
        {
          question: 'क्या प्राइवेट अकाउंट की रील्स डाउनलोड होंगी?',
          answer:
            'नहीं, केवल पब्लिक Instagram अकाउंट की रील्स सपोर्टेड हैं।',
        },
      ],
    },
    'instagram-story-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-story-viewer'],
      shortLabel: 'इंस्टाग्राम स्टोरी व्यूअर',
      title: 'Instagram Story Viewer — बिना पता चले इंस्टाग्राम स्टोरी देखें और सेव करें',
      description:
        'फ्री Anonymous Instagram Story Viewer & Insta Story Viewer (SSS)। बिना अकाउंट और बिना लॉगिन के पब्लिक IG स्टोरी देखें और 1080p HD में डाउनलोड करें।',
      badge: 'Instagram Story Viewer • 100% गुमनाम • बिना लॉगिन',
      h1Prefix: 'गुमनाम',
      h1Accent: 'Instagram Story Viewer',
      subtitle:
        'किसी भी पब्लिक @username को डालें और बिना लॉगिन किए इंस्टाग्राम स्टोरी देखें व 1080p HD में डाउनलोड करें।',
      placeholder: 'पब्लिक @username या स्टोरी लिंक डालें...',
      buttonLabel: 'स्टोरी देखें',
      howToHeading: 'बिना पता चले इंस्टाग्राम स्टोरी कैसे देखें',
      seoHeading: 'फ्री Anonymous IG Story Viewer ऑनलाइन',
      seoIntro:
        'पब्लिक 24-घंटे वाली इंस्टाग्राम स्टोरी चुपचाप देखें और सीधे फोन में सेव करें।',
      features: [
        {
          title: 'व्यूअर लिस्ट में नाम नहीं आएगा',
          body: 'लॉगिन न होने की वजह से स्टोरी डालने वाले को बिल्कुल पता नहीं चलता।',
        },
        {
          title: 'सिर्फ @username से स्टोरी लोड करें',
          body: 'पब्लिक यूज़रनेम डालें और सभी एक्टिव स्टोरी एक साथ देखें।',
        },
        {
          title: 'म्यूजिक के साथ 1080p HD डाउनलोड',
          body: 'देखते समय कोई भी स्टोरी फोटो या वीडियो तुरंत सेव करें।',
        },
        {
          title: 'Inflact और Dolphin Radar का फ्री विकल्प',
          body: 'बिना किसी पेड प्लान के 100% फ्री स्टोरी व्यूइंग।',
        },
      ],
      faqs: [
        {
          question: 'क्या स्टोरी देखने पर सामने वाले को पता चलेगा?',
          answer:
            'नहीं, क्योंकि आप अपने इंस्टाग्राम अकाउंट से लॉगिन नहीं करते, आपका नाम व्यू लिस्ट में नहीं दिखता।',
        },
        {
          question: 'क्या प्राइवेट अकाउंट की स्टोरी देख सकते हैं?',
          answer:
            'नहीं, केवल पब्लिक इंस्टाग्राम प्रोफाइल की स्टोरी उपलब्ध हैं।',
        },
      ],
    },
    'instagram-profile-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-profile-viewer'],
      shortLabel: 'इंस्टाग्राम प्रोफाइल व्यूअर',
      title: 'Instagram Profile Viewer — बिना अकाउंट इंस्टाग्राम प्रोफाइल देखें (SSS)',
      description:
        'फ्री Instagram Profile Viewer & Account Viewer। किसी भी पब्लिक इंस्टाग्राम प्रोफाइल, स्टोरी और हाइलाइट्स को बिना लॉगिन के देखें।',
      badge: 'Instagram Profile Viewer • गुमनाम • बिना अकाउंट',
      h1Prefix: 'फ्री ऑनलाइन',
      h1Accent: 'Instagram Profile Viewer',
      subtitle:
        'किसी भी पब्लिक Instagram @username से एक्टिव स्टोरी, हाइलाइट्स और वीडियो बिना लॉगिन देखें।',
      placeholder: 'पब्लिक @username या प्रोफाइल लिंक डालें...',
      buttonLabel: 'प्रोफाइल देखें',
      howToHeading: 'बिना अकाउंट इंस्टाग्राम प्रोफाइल कैसे देखें',
      seoHeading: 'पब्लिक Instagram Account Viewer ऑनलाइन',
      seoIntro:
        'मोबाइल और कंप्यूटर ब्राउज़र में पब्लिक इंस्टाग्राम प्रोफाइल व स्टोरी सुरक्षित तरीके से देखें।',
      features: [
        {
          title: 'बिना इंस्टाग्राम अकाउंट के देखें',
          body: 'कोई साइन-इन या पासवर्ड नहीं चाहिए।',
        },
        {
          title: 'स्टोरी और हाइलाइट्स HD में सेव करें',
          body: 'पब्लिक मीडिया को 1080p HD में तुरंत डाउनलोड करें।',
        },
        {
          title: '100% ब्राउज़र-बेस्ड',
          body: 'कोई ऐप या एक्सटेंशन इंस्टॉल करने की जरूरत नहीं।',
        },
        {
          title: 'बिल्कुल मुफ्त',
          body: 'पब्लिक प्रोफाइल्स के लिए अनलिमिटेड फ्री एक्सेस।',
        },
      ],
      faqs: [
        {
          question: 'क्या बिना अकाउंट के इंस्टाग्राम प्रोफाइल देख सकते हैं?',
          answer:
            'हाँ, ऊपर पब्लिक @username डालकर आप पब्लिक स्टोरी और मीडिया देख सकते हैं।',
        },
        {
          question: 'क्या प्राइवेट प्रोफाइल खुल सकता है?',
          answer:
            'नहीं, प्राइवेट अकाउंट प्राइवेसी के कारण सपोर्टेड नहीं हैं।',
        },
      ],
    },
    'online-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['online-video-downloader'],
      shortLabel: 'ऑनलाइन वीडियो डाउनलोडर',
      title: 'Online Video Downloader — लिंक से वीडियो फ्री HD डाउनलोड करें (SSS)',
      description:
        'फ्री Online Video Downloader (Download Video From Link)। Instagram, TikTok, Facebook, Snapchat और YouTube Shorts से 1080p HD MP4 या MP3 वीडियो डाउनलोड करें।',
      badge: 'Online Video Downloader • लिंक से डाउनलोड • 1080p HD',
      h1Prefix: 'फ्री',
      h1Accent: 'Online Video Downloader',
      subtitle:
        'किसी भी पब्लिक वीडियो लिंक को पेस्ट करें और Instagram, TikTok, Facebook, Snapchat व YouTube Shorts से HD MP4 या MP3 सेव करें।',
      placeholder: 'किसी भी पब्लिक वीडियो का लिंक पेस्ट करें...',
      buttonLabel: 'वीडियो डाउनलोड करें',
      howToHeading: 'लिंक से वीडियो कैसे डाउनलोड करें',
      seoHeading: 'ऑल-इन-वन वीडियो डाउनलोडर (लिंक से MP4/MP3)',
      seoIntro:
        'सभी बड़े सोशल मीडिया प्लेटफॉर्म के लिए एक ही तेज़ और साफ वीडियो डाउनलोडर।',
      features: [
        {
          title: 'लिंक पेस्ट करें और तुरंत डाउनलोड करें',
          body: 'बस पब्लिक लिंक पेस्ट करें और 1080p MP4 या MP3 चुनें।',
        },
        {
          title: 'बिना वॉटरमार्क वीडियो सेव',
          body: 'TikTok, Instagram Reels और Facebook वीडियो बिल्कुल साफ डाउनलोड होते हैं।',
        },
        {
          title: '5 बड़े प्लेटफॉर्म सपोर्टेड',
          body: 'Instagram, TikTok, Facebook, Snapchat और YouTube Shorts।',
        },
        {
          title: 'कोई ऐप नहीं, कोई नकली बटन नहीं',
          body: 'मोबाइल और पीसी ब्राउज़र पर 100% फ्री।',
        },
      ],
      faqs: [
        {
          question: 'लिंक से वीडियो कैसे डाउनलोड करें?',
          answer:
            'वीडियो का पब्लिक लिंक कॉपी करें, ऊपर बॉक्स में पेस्ट करें और वीडियो डाउनलोड करें पर क्लिक करें।',
        },
        {
          question: 'क्या यह वीडियो डाउनलोडर फ्री है?',
          answer:
            'हाँ, यह 100% फ्री है और बिना लॉगिन के काम करता है।',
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
        'مفت Instagram Video Downloader اور Instagram Downloader (SSS)۔ پبلک انسٹاگرام ویڈیوز اور ریلز 1080p Full HD MP4 میں بغیر واٹر مارک اور بغیر لاگ اِن ڈاؤن لوڈ کریں۔',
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
          title: 'SSSInstagram اور iGram کا صاف متبادل',
          body: 'بغیر جعلی ڈاؤن لوڈ بٹن کے تیز اور 100% مفت تجربہ۔',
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
    'instagram-reels-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-reels-downloader'],
      shortLabel: 'انسٹاگرام ریلز ڈاؤن لوڈر',
      title: 'Instagram Reels Downloader — انسٹاگرام ریلز HD بغیر واٹر مارک ڈاؤن لوڈ کریں',
      description:
        'مفت Instagram Reels Download ٹول (SSS)۔ پبلک انسٹاگرام ریلز کو 1080p HD MP4 یا MP3 آڈیو میں بغیر واٹر مارک محفوظ کریں۔',
      badge: 'Instagram Reels Downloader • بغیر واٹر مارک • MP4 اور MP3',
      h1Prefix: 'انسٹاگرام ریلز',
      h1Accent: 'HD میں ڈاؤن لوڈ کریں',
      subtitle:
        'پبلک انسٹاگرام ریلز کو اصل میوزک کے ساتھ 1080p HD MP4 یا MP3 آڈیو میں فوراً محفوظ کریں۔',
      placeholder: 'انسٹاگرام ریل کا لنک پیسٹ کریں...',
      buttonLabel: 'ریل ڈاؤن لوڈ کریں',
      howToHeading: 'انسٹاگرام ریلز کیسے ڈاؤن لوڈ کریں',
      seoHeading: 'مفت Instagram Reel Downloader آن لائن',
      seoIntro:
        'بغیر واٹر مارک اور بغیر ایپ کے پبلک انسٹاگرام ریلز سیدھا موبائل میں محفوظ کریں۔',
      features: [
        {
          title: '1080p HD بغیر واٹر مارک ریلز',
          body: 'اصل کوالٹی اور آواز کے ساتھ صاف MP4 فائل حاصل کریں۔',
        },
        {
          title: 'ریلز سے MP3 آڈیو نکالیں',
          body: 'کسی بھی پبلک ریل کا میوزک ایک کلک میں MP3 میں محفوظ کریں۔',
        },
        {
          title: 'آئی فون اور اینڈرائیڈ کے لیے تیار',
          body: 'سیدھا براؤزر سے فون گیلری میں سیو کریں۔',
        },
        {
          title: '100% مفت اور لا محدود',
          body: 'کوئی رجسٹریشن یا روزانہ حد نہیں۔',
        },
      ],
      faqs: [
        {
          question: 'انسٹاگرام ریل میوزک کے ساتھ کیسے محفوظ کریں؟',
          answer:
            'پبلک ریل لنک اوپر پیسٹ کریں اور Download HD MP4 منتخب کریں—آواز خود بخود ساتھ محفوظ ہوگی۔',
        },
        {
          question: 'کیا پرائیویٹ اکاؤنٹ کی ریلز ڈاؤن لوڈ ہوں گی؟',
          answer:
            'نہیں، صرف پبلک انسٹاگرام اکاؤنٹ کی ریلز سپورٹڈ ہیں۔',
        },
      ],
    },
    'instagram-story-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-story-viewer'],
      shortLabel: 'انسٹاگرام اسٹوری ویوئر',
      title: 'Instagram Story Viewer — خفیہ طور پر انسٹاگرام اسٹوری دیکھیں اور سیو کریں',
      description:
        'مفت Anonymous Instagram Story Viewer (SSS)۔ بغیر اکاؤنٹ اور بغیر پتا چلے پبلک انسٹاگرام اسٹوریز دیکھیں اور 1080p HD میں ڈاؤن لوڈ کریں۔',
      badge: 'Instagram Story Viewer • 100% خفیہ • بغیر لاگ اِن',
      h1Prefix: 'خفیہ',
      h1Accent: 'Instagram Story Viewer',
      subtitle:
        'کسی بھی پبلک @username کو لکھیں اور بغیر لاگ اِن کیے انسٹاگرام اسٹوریز دیکھیں اور 1080p HD میں محفوظ کریں۔',
      placeholder: 'پبلک @username یا اسٹوری لنک لکھیں...',
      buttonLabel: 'اسٹوری دیکھیں',
      howToHeading: 'بغیر پتا چلے انسٹاگرام اسٹوری کیسے دیکھیں',
      seoHeading: 'مفت Anonymous IG Story Viewer آن لائن',
      seoIntro:
        '24 گھنٹے کی پبلک انسٹاگرام اسٹوریز خفیہ طور پر دیکھیں اور فون میں محفوظ کریں۔',
      features: [
        {
          title: 'ویوئر لسٹ میں نام نہیں آتا',
          body: 'لاگ اِن نہ ہونے کی وجہ سے اکاؤنٹ مالک کو بالکل پتا نہیں چلتا۔',
        },
        {
          title: 'صرف @username سے اسٹوری لوڈ کریں',
          body: 'پبلک یوزرنیم لکھیں اور تمام ایکٹیو اسٹوریز ایک ساتھ دیکھیں۔',
        },
        {
          title: 'میوزک کے ساتھ 1080p HD ڈاؤن لوڈ',
          body: 'اسٹوری فوٹو یا ویڈیو فوراً گیلری میں محفوظ کریں۔',
        },
        {
          title: 'Inflact اور Dolphin Radar کا مفت متبادل',
          body: 'بغیر کسی پیڈ پلان کے 100% مفت اسٹوری ویوئنگ۔',
        },
      ],
      faqs: [
        {
          question: 'کیا اسٹوری دیکھنے پر سامنے والے کو پتا چلے گا؟',
          answer:
            'نہیں، کیونکہ آپ اپنے انسٹاگرام اکاؤنٹ سے لاگ اِن نہیں کرتے، آپ کا نام ویوز لسٹ میں نہیں آتا۔',
        },
        {
          question: 'کیا پرائیویٹ اکاؤنٹ کی اسٹوری دیکھ سکتے ہیں؟',
          answer:
            'نہیں، صرف پبلک انسٹاگرام پروفائلز کی اسٹوریز دیکھی جا سکتی ہیں۔',
        },
      ],
    },
    'instagram-profile-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-profile-viewer'],
      shortLabel: 'انسٹاگرام پروفائل ویوئر',
      title: 'Instagram Profile Viewer — بغیر اکاؤنٹ انسٹاگرام پروفائل دیکھیں (SSS)',
      description:
        'مفت Instagram Profile Viewer اور Account Viewer۔ کسی بھی پبلک انسٹاگرام پروفائل، اسٹوریز اور ہائی لائٹس کو بغیر لاگ اِن دیکھیں۔',
      badge: 'Instagram Profile Viewer • خفیہ • بغیر اکاؤنٹ',
      h1Prefix: 'مفت آن لائن',
      h1Accent: 'Instagram Profile Viewer',
      subtitle:
        'کسی بھی پبلک @username سے ایکٹیو اسٹوریز، ہائی لائٹس اور ویڈیوز بغیر لاگ اِن دیکھیں۔',
      placeholder: 'پبلک @username یا پروفائل لنک لکھیں...',
      buttonLabel: 'پروفائل دیکھیں',
      howToHeading: 'بغیر اکاؤنٹ انسٹاگرام پروفائل کیسے دیکھیں',
      seoHeading: 'پبلک Instagram Account Viewer آن لائن',
      seoIntro:
        'موبائل اور کمپیوٹر براؤزر میں پبلک انسٹاگرام پروفائلز محفوظ طریقے سے دیکھیں۔',
      features: [
        {
          title: 'بغیر انسٹاگرام اکاؤنٹ دیکھیں',
          body: 'کوئی سائن اِن یا پاس ورڈ درکار نہیں۔',
        },
        {
          title: 'اسٹوریز اور ہائی لائٹس HD میں سیو کریں',
          body: 'پبلک میڈیا کو 1080p HD میں فوراً ڈاؤن لوڈ کریں۔',
        },
        {
          title: '100% براؤزر پر مبنی',
          body: 'کسی ایپ یا ایکسٹینشن کی ضرورت نہیں۔',
        },
        {
          title: 'بالکل مفت',
          body: 'پبلک پروفائلز کے لیے لا محدود مفت رسائی۔',
        },
      ],
      faqs: [
        {
          question: 'کیا بغیر اکاؤنٹ کے انسٹاگرام پروفائل دیکھ سکتے ہیں؟',
          answer:
            'جی ہاں، اوپر پبلک @username لکھ کر پبلک اسٹوریز اور میڈیا دیکھ سکتے ہیں۔',
        },
        {
          question: 'کیا پرائیویٹ پروفائل کھل سکتا ہے؟',
          answer:
            'نہیں، پرائیویٹ اکاؤنٹس پرائیویسی کی وجہ سے سپورٹڈ نہیں ہیں۔',
        },
      ],
    },
    'online-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['online-video-downloader'],
      shortLabel: 'آن لائن ویڈیو ڈاؤن لوڈر',
      title: 'Online Video Downloader — لنک سے ویڈیو مفت HD ڈاؤن لوڈ کریں (SSS)',
      description:
        'مفت Online Video Downloader (لنک سے ویڈیو ڈاؤن لوڈ)۔ Instagram، TikTok، Facebook، Snapchat اور YouTube Shorts سے 1080p HD MP4 یا MP3 ویڈیو محفوظ کریں۔',
      badge: 'Online Video Downloader • لنک سے ڈاؤن لوڈ • 1080p HD',
      h1Prefix: 'مفت',
      h1Accent: 'Online Video Downloader',
      subtitle:
        'کسی بھی پبلک ویڈیو کا لنک پیسٹ کریں اور Instagram، TikTok، Facebook، Snapchat یا YouTube Shorts سے HD MP4 یا MP3 ڈاؤن لوڈ کریں۔',
      placeholder: 'کسی بھی پبلک ویڈیو کا لنک پیسٹ کریں...',
      buttonLabel: 'ویڈیو ڈاؤن لوڈ کریں',
      howToHeading: 'لنک سے ویڈیو کیسے ڈاؤن لوڈ کریں',
      seoHeading: 'آل اِن ون ویڈیو ڈاؤن لوڈر (لنک سے MP4/MP3)',
      seoIntro:
        'تمام بڑے سوشل میڈیا پلیٹ فارمز کے لیے ایک ہی تیز اور صاف ویڈیو ڈاؤن لوڈر۔',
      features: [
        {
          title: 'لنک پیسٹ کریں اور فوراً ڈاؤن لوڈ کریں',
          body: 'صرف پبلک لنک پیسٹ کریں اور 1080p MP4 یا MP3 منتخب کریں۔',
        },
        {
          title: 'بغیر واٹر مارک ویڈیو سیو',
          body: 'TikTok، Instagram Reels اور Facebook ویڈیوز صاف ڈاؤن لوڈ ہوتی ہیں۔',
        },
        {
          title: '5 بڑے پلیٹ فارمز سپورٹڈ',
          body: 'Instagram، TikTok، Facebook، Snapchat اور YouTube Shorts۔',
        },
        {
          title: 'بغیر ایپ اور بغیر جعلی بٹن',
          body: 'موبائل اور پی سی براؤزر پر 100% مفت۔',
        },
      ],
      faqs: [
        {
          question: 'لنک سے ویڈیو کیسے ڈاؤن لوڈ کریں؟',
          answer:
            'ویڈیو کا پبلک لنک کاپی کریں، اوپر پیسٹ کریں اور ویڈیو ڈاؤن لوڈ کریں پر کلک کریں۔',
        },
        {
          question: 'کیا یہ ویڈیو ڈاؤن لوڈر مفت ہے؟',
          answer:
            'جی ہاں، یہ 100% مفت ہے اور بغیر لاگ اِن کام کرتا ہے۔',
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
        'أداة تحميل فيديو انستقرام مجاناً بجودة 1080p Full HD MP4 بدون علامة مائية أو تسجيل دخول. بديل نظيف لـ SSSInstagram و iGram و FastDL.',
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
          title: 'بديل نظيف لـ SSSInstagram و iGram',
          body: 'تجربة سريعة بدون أزرار تحميل مزيفة أو نوافذ مزعجة.',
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
    'instagram-reels-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-reels-downloader'],
      shortLabel: 'تحميل ريلز انستقرام',
      title: 'تحميل ريلز انستقرام HD بدون علامة مائية — MP4 و MP3 مجاناً (SSS)',
      description:
        'تحميل ريلز انستقرام بجودة 1080p HD MP4 بدون علامة مائية أو استخراج صوت MP3 أونلاين مجاناً على الجوال والكمبيوتر.',
      badge: 'تحميل ريلز انستقرام • بدون علامة مائية • MP4 و MP3',
      h1Prefix: 'تحميل ريلز',
      h1Accent: 'انستقرام بجودة HD',
      subtitle:
        'احفظ ريلز انستقرام العامة بالصوت الأصلي بجودة 1080p HD MP4 أو حوّل الريلز إلى MP3 بضغطة زر.',
      placeholder: 'الصق رابط ريلز انستقرام هنا...',
      buttonLabel: 'تحميل الريلز',
      howToHeading: 'كيفية تحميل ريلز انستقرام مجاناً',
      seoHeading: 'أداة تحميل Instagram Reels أونلاين',
      seoIntro:
        'احفظ مقاطع الريلز العامة بأعلى دقة بدون علامة مائية أو تطبيقات.',
      features: [
        {
          title: 'ريلز 1080p بدون علامة مائية',
          body: 'حفظ نظيف بأعلى دقة مع الحفاظ على الموسيقى الأصلية.',
        },
        {
          title: 'استخراج صوت MP3 من الريلز',
          body: 'حمّل الصوت أو الموسيقى من أي ريلز عام بصيغة MP3.',
        },
        {
          title: 'سريع على آيفون وأندرويد',
          body: 'يعمل مباشرة داخل المتصفح دون الحاجة لأي برنامج.',
        },
        {
          title: 'مجاني بالكامل بدون حساب',
          body: 'تحميل غير محدود لجميع الروابط العامة.',
        },
      ],
      faqs: [
        {
          question: 'كيف أحفظ ريلز انستقرام مع الصوت؟',
          answer:
            'الصق رابط الريلز العام بالأعلى واختر تحميل HD MP4 وسيتم حفظ الفيديو مع صوته الأصلي.',
        },
        {
          question: 'هل يدعم الحسابات الخاصة؟',
          answer:
            'لا، ندعم الحسابات العامة فقط احتراماً للخصوصية.',
        },
      ],
    },
    'instagram-story-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-story-viewer'],
      shortLabel: 'مشاهدة ستوري انستقرام بدون علم',
      title: 'مشاهدة ستوري انستقرام بدون علم صاحبه — Instagram Story Viewer مجاناً',
      description:
        'أداة مشاهدة ستوري انستقرام بشكل مخفي (Instagram Story Viewer). شاهد وحمّل ستوريات انستقرام العامة بدون حساب وبجودة 1080p HD.',
      badge: 'Instagram Story Viewer • مخفي 100% • بدون حساب',
      h1Prefix: 'مشاهدة ستوري انستقرام',
      h1Accent: 'بشكل مخفي ومجاني',
      subtitle:
        'أدخل أي اسم مستخدم عام (@username) لمشاهدة وتحميل ستوريات انستقرام بجودة 1080p HD بدون تسجيل دخول.',
      placeholder: 'أدخل @اسم_المستخدم العام أو رابط الستوري...',
      buttonLabel: 'مشاهدة الستوري',
      howToHeading: 'كيف تشاهد ستوري انستقرام بدون أن يعلم صاحبه',
      seoHeading: 'عارض ستوري انستقرام المخفي المجاني',
      seoIntro:
        'تصفح ستوريات الـ 24 ساعة العامة بسرية تامة واحفظها على جهازك بجودة عالية.',
      features: [
        {
          title: 'بدون ظهور اسمك في المشاهدات',
          body: 'لا تحتاج لتسجيل الدخول، لذلك لن يظهر حسابك أبداً في قائمة المشاهدين.',
        },
        {
          title: 'البحث عبر @اسم_المستخدم',
          body: 'فقط اكتب اسم المستخدم العام لتحميل جميع الستوريات النشطة.',
        },
        {
          title: 'مشاهدة وتحميل بجودة 1080p HD',
          body: 'احفظ الصور والفيديوهات مع الموسيقى مباشرة على هاتفك.',
        },
        {
          title: 'بديل مجاني لـ Inflact و Dolphin Radar',
          body: 'بدون اشتراكات مدفوعة للحسابات العامة.',
        },
      ],
      faqs: [
        {
          question: 'هل سيعرف صاحب الحساب أنني شاهدت الستوري؟',
          answer:
            'لا. لأنك لا تسجل الدخول بحسابك، تبقى مشاهدتك مخفية 100%.',
        },
        {
          question: 'هل يمكن مشاهدة ستوري الحسابات الخاصة؟',
          answer:
            'لا، يمكن مشاهدة ستوريات الحسابات العامة فقط.',
        },
      ],
    },
    'instagram-profile-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-profile-viewer'],
      shortLabel: 'عارض بروفايل انستقرام',
      title: 'Instagram Profile Viewer — مشاهدة بروفايل انستقرام بدون حساب مجاناً',
      description:
        'عارض بروفايل وحسابات انستقرام المخفي (Instagram Profile Viewer). تصفح الحسابات العامة والستوريات والهايلايت بدون تسجيل دخول.',
      badge: 'Instagram Profile Viewer • مخفي • بدون تسجيل دخول',
      h1Prefix: 'عارض بروفايل',
      h1Accent: 'انستقرام بدون حساب',
      subtitle:
        'أدخل اسم أي حساب انستقرام عام (@username) لمشاهدة الستوريات النشطة والهايلايت والفيديوهات بدون تسجيل دخول.',
      placeholder: 'أدخل @اسم_المستخدم العام أو رابط البروفايل...',
      buttonLabel: 'عرض البروفايل',
      howToHeading: 'كيفية تصفح بروفايل انستقرام بدون حساب',
      seoHeading: 'تصفح حسابات انستقرام العامة بخصوصية',
      seoIntro:
        'شاهد واحفظ محتوى الحسابات العامة من متصفح هاتفك أو حاسوبك مجاناً.',
      features: [
        {
          title: 'بدون حساب انستقرام',
          body: 'تصفح الحسابات العامة دون الحاجة لتسجيل الدخول.',
        },
        {
          title: 'حفظ الستوري والهايلايت بجودة HD',
          body: 'تحميل مباشر للفيديوهات والصور بأعلى دقة.',
        },
        {
          title: 'يعمل من المتصفح مباشرة',
          body: 'لا يتطلب تنزيل أي تطبيقات أو إضافات.',
        },
        {
          title: 'مجاني 100%',
          body: 'وصول مجاني وسريع للحسابات العامة.',
        },
      ],
      faqs: [
        {
          question: 'هل يمكنني مشاهدة بروفايل انستقرام بدون حساب؟',
          answer:
            'نعم، أدخل @اسم_المستخدم العام بالأعلى لعرض الستوريات والمحتوى العام.',
        },
        {
          question: 'هل يفتح الحسابات الخاصة؟',
          answer:
            'لا، الحسابات الخاصة محمية ولا يمكن عرضها.',
        },
      ],
    },
    'online-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['online-video-downloader'],
      shortLabel: 'تحميل فيديو أونلاين',
      title: 'تحميل فيديو من الرابط أونلاين مجاناً — Online Video Downloader HD (SSS)',
      description:
        'أداة تحميل الفيديو أونلاين من الرابط بجودة 1080p HD MP4 أو MP3 من انستقرام وتيك توك وفيسبوك وسناب شات ويوتيوب شورتس بدون علامة مائية.',
      badge: 'Online Video Downloader • من الرابط • 1080p HD',
      h1Prefix: 'تحميل فيديو',
      h1Accent: 'أونلاين من الرابط',
      subtitle:
        'الصق رابط أي فيديو عام من انستقرام أو تيك توك أو فيسبوك أو سناب شات أو يوتيوب شورتس واحفظه بصيغة HD MP4 أو MP3.',
      placeholder: 'الصق رابط الفيديو العام هنا...',
      buttonLabel: 'تحميل الفيديو',
      howToHeading: 'كيفية تحميل فيديو من رابط في 3 خطوات',
      seoHeading: 'أداة تحميل الفيديوهات الشاملة من الرابط',
      seoIntro:
        'موقع واحد سريع ونظيف لتحميل الفيديوهات بدون علامة مائية من جميع المنصات الكبرى.',
      features: [
        {
          title: 'تحميل فوري من الرابط',
          body: 'انسخ الرابط العام والصقه بالأعلى للحصول على MP4 أو MP3 فوراً.',
        },
        {
          title: '5 منصات في مكان واحد',
          body: 'يدعم انستقرام، تيك توك، فيسبوك، سناب شات، ويوتيوب شورتس.',
        },
        {
          title: 'جودة 1080p HD بدون علامة مائية',
          body: 'فيديوهات نقية مع صوت متزامن جاهزة للمعرض.',
        },
        {
          title: 'بدون برامج أو أزرار مزيفة',
          body: 'مجاني 100% على الهاتف والكمبيوتر.',
        },
      ],
      faqs: [
        {
          question: 'كيف أحمّل فيديو من رابط مجاناً؟',
          answer:
            'انسخ رابط الفيديو العام، الصقه في الصندوق أعلاه واضغط تحميل الفيديو لاختيار HD MP4 أو MP3.',
        },
        {
          question: 'هل يعمل على آيفون وأندرويد؟',
          answer:
            'نعم، يعمل مباشرة عبر متصفح Safari و Chrome بدون تطبيقات.',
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
          title: 'SSSInstagram, iGram ve FastDL Alternatifi',
          body: 'Sahte indirme butonları olmadan temiz ve hızlı kullanıcı deneyimi.',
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
    'instagram-reels-downloader': {
      ...EXTRA_TOOL_SHARED_META['instagram-reels-downloader'],
      shortLabel: 'Instagram Reels İndir',
      title: 'Instagram Reels İndir — Filigransız 1080p HD Reels Video & MP3 İndirici',
      description:
        'Ücretsiz Instagram Reels indir (SSS). Herkese açık Instagram Reels videolarını filigransız 1080p HD MP4 veya MP3 ses olarak anında indir.',
      badge: 'Instagram Reels İndir • Filigransız • MP4 & MP3',
      h1Prefix: 'Instagram Reels',
      h1Accent: 'HD İndir',
      subtitle:
        'Herkese açık Instagram Reels videolarını filigransız 1080p Full HD MP4 veya MP3 ses olarak kaydedin.',
      placeholder: 'Instagram Reels bağlantısını yapıştırın...',
      buttonLabel: 'Reels İndir',
      howToHeading: 'Instagram Reels Nasıl İndirilir?',
      seoHeading: 'Filigransız Instagram Reels İndirici',
      seoIntro:
        'Trend Reels videolarını ve seslerini tarayıcınızdan tek tıkla ücretsiz kaydedin.',
      features: [
        {
          title: 'Filigransız 1080p HD Reels',
          body: 'Reels videolarını orijinal kalitede ve logosuz olarak indirin.',
        },
        {
          title: 'Reels Sesini MP3 İndir',
          body: 'Beğendiğiniz Reels müziklerini tek tıkla MP3 formatında çıkarın.',
        },
        {
          title: 'iPhone & Android Uyumlu',
          body: 'Uygulama yüklemeden doğrudan telefon galerinize kaydedin.',
        },
        {
          title: 'Sınırsız ve Ücretsiz',
          body: 'Kayıt veya günlük indirme limiti yoktur.',
        },
      ],
      faqs: [
        {
          question: 'Instagram Reels videoları müzikli iniyor mu?',
          answer:
            'Evet. 1080p HD MP4 seçeneği videoyu orijinal müziğiyle birlikte kaydeder.',
        },
        {
          question: 'Reels indirmek için hesap gerekiyor mu?',
          answer:
            'Hayır, hiçbir giriş gerekmeden herkese açık Reels videolarını indirebilirsiniz.',
        },
      ],
    },
    'instagram-story-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-story-viewer'],
      shortLabel: 'Anonim Hikaye İzleme',
      title: 'Instagram Hikaye İzleme Anonim — Gizli Instagram Story Viewer Ücretsiz',
      description:
        'Anonim Instagram hikaye izleme aracı (Instagram Story Viewer). Hesapsız ve giriş yapmadan herkese açık Instagram hikayelerini gizlice izle ve 1080p HD indir.',
      badge: 'Anonim Hikaye İzleme • 100% Gizli • Hesapsız',
      h1Prefix: 'Anonim',
      h1Accent: 'Instagram Hikaye İzleme',
      subtitle:
        'Herkese açık @kullanıcı adını yazın, giriş yapmadan Instagram hikayelerini gizlice izleyin ve 1080p HD kaydedin.',
      placeholder: 'Herkese açık @kullanıcı adı veya hikaye linki...',
      buttonLabel: 'Hikayeleri İzle',
      howToHeading: 'Instagram Hikayeleri Gizlice Nasıl İzlenir?',
      seoHeading: 'Ücretsiz Gizli Instagram Story Viewer',
      seoIntro:
        'Görüldü bırakmadan aktif 24 saatlik Instagram hikayelerini izleyin ve indirin.',
      features: [
        {
          title: 'Görüldü Bırakmadan İzle',
          body: 'Kendi hesabınızla giriş yapmadığınız için karşı taraf izlediğinizi görmez.',
        },
        {
          title: '@Kullanıcı Adı ile Anında Erişim',
          body: 'Sadece herkese açık kullanıcı adını girerek hikayeleri açın.',
        },
        {
          title: '1080p HD İndirme Desteği',
          body: 'İzlediğiniz hikaye fotoğraf ve videolarını tek tıkla kaydedin.',
        },
        {
          title: 'Ücretsiz Inflact & Dolphin Radar Alternatifi',
          body: 'Abonelik veya ücret olmadan herkese açık hesapları izleyin.',
        },
      ],
      faqs: [
        {
          question: 'Anonim hikaye izlediğimde karşı taraf anlar mı?',
          answer:
            'Hayır, hesabınızla giriş yapmadığınız için görüntüleyenler listesinde yer almazsınız.',
        },
        {
          question: 'Gizli hesap hikayeleri izlenebilir mi?',
          answer:
            'Hayır, yalnızca herkese açık Instagram hesapları desteklenir.',
        },
      ],
    },
    'instagram-profile-viewer': {
      ...EXTRA_TOOL_SHARED_META['instagram-profile-viewer'],
      shortLabel: 'Instagram Profil Görüntüleme',
      title: 'Instagram Profil Görüntüleme — Hesapsız Anonim Instagram Profile Viewer',
      description:
        'Ücretsiz anonim Instagram profil görüntüleme aracı (Instagram Profile Viewer). Giriş yapmadan herkese açık profilleri, hikayeleri ve öne çıkanları görüntüleyin.',
      badge: 'Instagram Profil Görüntüleme • Anonim • Girişsiz',
      h1Prefix: 'Anonim',
      h1Accent: 'Instagram Profil Görüntüleme',
      subtitle:
        'Instagram hesabı olmadan herkese açık @kullanıcı adlarının aktif hikayelerini, öne çıkanlarını ve videolarını görüntüleyin.',
      placeholder: 'Herkese açık @kullanıcı adı veya profil linki...',
      buttonLabel: 'Profili Gör',
      howToHeading: 'Hesapsız Instagram Profili Nasıl Görüntülenir?',
      seoHeading: 'Giriş Yapmadan Instagram Hesap Görüntüleyici',
      seoIntro:
        'Mobil ve masaüstü tarayıcıda herkese açık Instagram profillerini gizlice inceleyin.',
      features: [
        {
          title: 'Instagram Hesabı Gerekmez',
          body: 'Giriş yapmadan herkese açık profillerin hikayelerini görüntüleyin.',
        },
        {
          title: 'HD İndirme Seçeneği',
          body: 'Görüntülediğiniz tüm herkese açık medya dosyalarını 1080p kaydedin.',
        },
        {
          title: '100% Tarayıcı Tabanlı',
          body: 'Ek uygulama veya tarayıcı eklentisi gerektirmez.',
        },
        {
          title: 'Tamamen Ücretsiz',
          body: 'Üyelik veya ödeme olmadan sınırsız kullanım.',
        },
      ],
      faqs: [
        {
          question: 'Hesabım olmadan Instagram profili görebilir miyim?',
          answer:
            'Evet, yukarıya herkese açık @kullanıcı adını yazarak aktif hikayeleri ve medyaları görebilirsiniz.',
        },
        {
          question: 'Gizli Instagram profillerini açar mı?',
          answer:
            'Hayır, gizli hesaplar desteklenmemektedir.',
        },
      ],
    },
    'online-video-downloader': {
      ...EXTRA_TOOL_SHARED_META['online-video-downloader'],
      shortLabel: 'Online Video İndirici',
      title: 'Online Video İndir — Linkten Ücretsiz 1080p HD Video İndirici (SSS)',
      description:
        'Ücretsiz online video indirici (SSS). Instagram, TikTok, Facebook, Snapchat ve YouTube Shorts linklerinden filigransız 1080p HD MP4 veya MP3 indir.',
      badge: 'Online Video İndir • Linkten İndir • 1080p HD',
      h1Prefix: 'Ücretsiz',
      h1Accent: 'Online Video İndirici',
      subtitle:
        'Instagram, TikTok, Facebook, Snapchat veya YouTube Shorts video linkini yapıştırın ve 1080p HD MP4 ya da MP3 olarak indirin.',
      placeholder: 'Herhangi bir herkese açık video linkini yapıştırın...',
      buttonLabel: 'Video İndir',
      howToHeading: 'Linkten Video Nasıl İndirilir?',
      seoHeading: 'Hepsi Bir Arada Online Video İndirici',
      seoIntro:
        'Tüm popüler sosyal medya platformları için tek, hızlı ve temiz indirme aracı.',
      features: [
        {
          title: 'Linkten Anında Video İndir',
          body: 'Bağlantıyı yapıştırın ve saniyeler içinde HD MP4 veya MP3 alın.',
        },
        {
          title: '5 Büyük Platform Tek Yerde',
          body: 'Instagram, TikTok, Facebook, Snapchat ve YouTube Shorts desteklenir.',
        },
        {
          title: 'Filigransız 1080p HD',
          body: 'Temiz, yüksek kaliteli ve senkronize sesli videolar.',
        },
        {
          title: 'Programsız ve Ücretsiz',
          body: 'iPhone, Android, Windows ve Mac tarayıcılarında anında çalışır.',
        },
      ],
      faqs: [
        {
          question: 'Linkten video indirmek ücretsiz mi?',
          answer:
            'Evet, SocialStorySaver 100% ücretsizdir ve giriş gerektirmez.',
        },
        {
          question: 'Hangi formatlarda indirebilirim?',
          answer:
            '1080p HD MP4, 720p MP4 ve MP3 ses formatlarında indirebilirsiniz.',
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
        'Filigransız TikTok video indir (SSS). TikTok videolarını logosuz 1080p HD MP4 veya MP3 ses olarak ücretsiz indir — temiz SnapTik alternatifi.',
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
          title: 'Temiz SnapTik Alternatifi',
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
