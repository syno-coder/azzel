import React, { createContext, useContext, useState, useEffect } from 'react';

export type LanguageCode = 'en' | 'es' | 'pt' | 'fr' | 'de';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
];

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    es: string;
    pt: string;
    fr: string;
    de: string;
  };
}

export const TRANSLATIONS: TranslationDictionary = {
  // Sidebar Navigation
  'nav.overview': {
    en: 'Overview Metrics',
    es: 'Métricas de resumen',
    pt: 'Métricas de visão geral',
    fr: 'Mesures de synthèse',
    de: 'Übersichtsmetriken',
  },
  'nav.campaigns': {
    en: 'DM Campaigns',
    es: 'Campañas de DM',
    pt: 'Campanhas de DM',
    fr: 'Campagnes DM',
    de: 'DM-Kampagnen',
  },
  'nav.linkpleaser': {
    en: 'LinkPleaser Builder',
    es: 'Creador LinkPleaser',
    pt: 'Visualizador LinkPleaser',
    fr: 'Générateur LinkPleaser',
    de: 'LinkPleaser-Ersteller',
  },
  'nav.sandbox': {
    en: 'Trigger Sandbox',
    es: 'Pruebas de disparadores',
    pt: 'Simulador de gatilho',
    fr: 'Simulateur de déclenchement',
    de: 'Trigger-Sandbox',
  },
  'nav.crm': {
    en: 'Subscribers CRM',
    es: 'CRM de suscriptores',
    pt: 'CRM de assinantes',
    fr: 'CRM des abonnés',
    de: 'Abonnenten-CRM',
  },
  'nav.logs': {
    en: 'Real-time DM Logs',
    es: 'Registros de DM',
    pt: 'Logs de DM em tempo real',
    fr: 'Journaux DM en temps réel',
    de: 'Echtzeit-DM-Protokolle',
  },
  'nav.link': {
    en: 'Link Instagram',
    es: 'Vincular Instagram',
    pt: 'Vincular Instagram',
    fr: 'Associer Instagram',
    de: 'Instagram verknüpfen',
  },
  'nav.setup': {
    en: 'Setup Manual',
    es: 'Manual de configuración',
    pt: 'Manual de configuração',
    fr: 'Manuel de configuration',
    de: 'Setup-Handbuch',
  },
  'nav.billing': {
    en: 'SaaS Billing',
    es: 'Facturación SaaS',
    pt: 'Faturamento SaaS',
    fr: 'Facturation SaaS',
    de: 'SaaS-Abrechnung',
  },
  'nav.admin': {
    en: 'System Admin Core',
    es: 'Núcleo de administración',
    pt: 'Núcleo de administração',
    fr: 'Administration système',
    de: 'System-Admin-Kern',
  },
  'nav.signout': {
    en: 'Secure Sign Out',
    es: 'Cerrar sesión de forma segura',
    pt: 'Desconectar com segurança',
    fr: 'Déconnexion sécurisée',
    de: 'Sicher abmelden',
  },
  // Header Navbar
  'header.workspace': {
    en: 'WORKSPACE',
    es: 'ÁREA DE TRABAJO',
    pt: 'ÁREA DE TRABALHO',
    fr: 'ESPACE DE TRAVAIL',
    de: 'ARBEITSBEREICH',
  },
  'header.webhook': {
    en: 'Meta Webhook:',
    es: 'Webhook de Meta:',
    pt: 'Meta Webhook:',
    fr: 'Webhook Meta :',
    de: 'Meta-Webhook:',
  },
  'header.home': {
    en: 'Home Portal View',
    es: 'Vista del portal',
    pt: 'Visualizar portal',
    fr: 'Vue du portail',
    de: 'Portal-Ansicht',
  },
  // Sub-headers or CRM/Logs headings
  'crm.title': {
    en: 'Subscribers CRM Database',
    es: 'Base de datos CRM de suscriptores',
    pt: 'Banco de dados CRM de assinantes',
    fr: 'Base de données CRM des abonnés',
    de: 'Abonnenten-CRM-Datenbank',
  },
  'crm.subtitle': {
    en: 'Manage all prospects that commented or sent keywords to your business pages.',
    es: 'Administre todos los prospectos que comentaron o enviaron palabras clave a sus páginas comerciales.',
    pt: 'Gerencie todos os clientes em potencial que comentaram ou enviaram palavras-chave para suas páginas comerciais.',
    fr: 'Gérez tous les prospects qui ont commenté ou envoyé des mots-clés à vos pages professionnelles.',
    de: 'Verwalten Sie alle potenziellen Kunden, die Ihre geschäftlichen Seiten kommentiert oder Keywords gesendet haben.',
  },
  'crm.export': {
    en: 'Export CSV Database',
    es: 'Exportar base de datos CSV',
    pt: 'Exportar banco de dados CSV',
    fr: 'Exporter la base de données CSV',
    de: 'CSV-Datenbank exportieren',
  },
  'crm.search': {
    en: 'Search subscribers username, active tags, or categories...',
    es: 'Buscar nombre de usuario de suscriptores, etiquetas activas o categorías...',
    pt: 'Pesquisar nome de usuário de assinantes, tags ativas ou categorias...',
    fr: 'Rechercher un nom d\'utilisateur, des balises actives ou des catégories d\'abonnés...',
    de: 'Abonnenten-Benutzernamen, aktive Tags oder Kategorien suchen...',
  },
  'logs.title': {
    en: 'DM Interaction Logging Console',
    es: 'Consola de registro de interacción de DM',
    pt: 'Console de registro de interação de DM',
    fr: 'Console de journalisation des interactions DM',
    de: 'DM-Interaktions-Protokollierungskonsole',
  },
  'logs.subtitle': {
    en: 'Comprehensive debugger log for verification match cycles and client status codes.',
    es: 'Registro de depuración completo para ciclos de coincidencia de verificación y códigos de estado del cliente.',
    pt: 'Log de depuração abrangente para ciclos de correspondência de verificação e códigos de status do cliente.',
    fr: 'Journal de débogage complet pour les cycles de correspondance de vérification et les codes d\'état du client.',
    de: 'Umfassendes Debugger-Protokoll für Verifizierungsabgleichszyklen und Client-Statuscodes.',
  },
  'logs.search': {
    en: 'Search recipient handles or keyword inputs...',
    es: 'Buscar identificadores de destinatario o entradas de palabras clave...',
    pt: 'Pesquisar identificadores de destinatários ou entradas de palavras-chave...',
    fr: 'Rechercher des pseudos de destinataires ou des mots-clés d\'entrée...',
    de: 'Empfänger-Handles oder Keyword-Eingaben suchen...',
  },
  // Campaign Lists
  'campaigns.title': {
    en: 'DM Automation Campaigns',
    es: 'Campañas de automatización de DM',
    pt: 'Campanhas de automação de DM',
    fr: 'Campagnes d\'automatisation DM',
    de: 'DM-Automatisierungskampagnen',
  },
  'campaigns.subtitle': {
    en: 'Configure trigger parameters, follow-gates, e-book giveaways, and public auto-replies.',
    es: 'Configure parámetros de activación, puertas de seguimiento, obsequios de libros electrónicos y respuestas automáticas públicas.',
    pt: 'Configure parâmetros de gatilho, portões de seguidor, distribuição de e-books e respostas automáticas públicas.',
    fr: 'Configurez les paramètres de déclenchement, les barrières de suivi, les cadeaux d\'ebooks et les réponses automatiques publiques.',
    de: 'Konfigurieren Sie Trigger-Parameter, Follow-Sperren, E-Book-Giveaways und öffentliche automatische Antworten.',
  },
  'campaigns.create': {
    en: 'Create Campaign',
    es: 'Crear campaña',
    pt: 'Criar campanha',
    fr: 'Créer une campagne',
    de: 'Kampagne erstellen',
  },
  'campaigns.search': {
    en: 'Search campaigns by name, keyword triggers, or message content...',
    es: 'Buscar campañas por nombre, activadores de palabras clave o contenido del mensaje...',
    pt: 'Pesquisar campanhas por nome, gatilhos de palavras-chave ou conteúdo da mensagem...',
    fr: 'Rechercher des campagnes par nom, déclencheurs de mots-clés ou contenu de message...',
    de: 'Kampagnen nach Namen, Keyword-Triggern oder Nachrichteninhalt suchen...',
  },
};

// Default message translations
export const DEFAULT_RECIPE_MESSAGE = {
  en: "Here is your exclusive Free Recipe Booklet! 📖 Inside you'll find 15 quick dinner recipes under 30 minutes! Let me know what you think.",
  es: "¡Aquí tienes tu folleto de recetas exclusivo y gratuito! 📖 ¡Dentro encontrarás 15 recetas rápidas de cena en menos de 30 minutos! Cuéntame qué te parece.",
  pt: "Aqui está o seu e-book de receitas exclusivo e grátis! 📖 Aqui dentro você encontrará 15 receitas fáceis para o jantar em menos de 30 minutos! Me diz o que achou.",
  fr: "Voici votre livret de recettes gratuit et exclusif ! 📖 Vous y trouverez 15 recettes de dîner rapides en moins de 30 minutes ! Dites-moi ce que vous en pensez.",
  de: "Hier ist dein exklusives kostenloses Rezeptheft! 📖 Darin findest du 15 schnelle Abendessen-Rezepte in unter 30 Minuten! Lass mich wissen, wie es dir schmeckt."
};

export const STANDARD_TEMPLATES_TRANSLATED = [
  {
    id: "tpl_lead_magnet",
    name_translations: {
      en: "🎁 Lead Magnet Delivery",
      es: "🎁 Entrega de imán de prospectos",
      pt: "🎁 Entrega de recompensa digital",
      fr: "🎁 Envoi de l'aimant à prospects",
      de: "🎁 Lead-Magnet-Auslieferung"
    },
    content_translations: {
      en: "Hey {{username}}! Thanks for checking out our post. Here is your exclusive download link to the Guide: {{post_url}} 🚀 Let me know if you have any questions!",
      es: "¡Hola {{username}}! Gracias por el comentario en nuestra publicación. Aquí tienes tu enlace de descarga exclusivo para la Guía: {{post_url}} 🚀 ¡Escríbeme si tienes alguna pregunta!",
      pt: "Olá {{username}}! Obrigado por conferir nosso post. Aqui está o seu link de download exclusivo para o Guia: {{post_url}} 🚀 Qualquer dúvida é só chamar!",
      fr: "Salut {{username}} ! Merci d'avoir partagé notre publication. Voici votre lien de téléchargement exclusif pour le Guide : {{post_url}} 🚀 N'hésitez pas si vous avez des questions !",
      de: "Hallo {{username}}! Vielen Dank für dein Interesse an unserem Beitrag. Hier ist dein exklusiver Download-Link für den Leitfaden: {{post_url}} 🚀 Lass mich wissen, wenn du Fragen hast!"
    },
    category: "lead_magnet"
  },
  {
    id: "tpl_discount",
    name_translations: {
      en: "🏷️ Promo Code Discount",
      es: "🏷️ Código de promoción con descuento",
      pt: "🏷️ Cupom com código de desconto",
      fr: "🏷️ Code promo de réduction",
      de: "🏷️ Promo-Code-Rabatt"
    },
    content_translations: {
      en: "Woohoo! Here is your 15% discount code: EXTRA15. Use it at checkout to claim your deal! 🛍️ Click below to start shopping!",
      es: "¡Súper! Aquí tienes tu código de descuento del 15%: EXTRA15. ¡Úsalo al pagar para canjear tu oferta! 🛍️ ¡Haz clic a continuación para empezar a comprar!",
      pt: "Eba! Aqui está o seu cupom de 15% de desconto: EXTRA15. Use-o no checkout para aproveitar! 🛍️ Clique abaixo para começar a comprar!",
      fr: "Youpi ! Voici votre code de réduction de 15% : EXTRA15. Utilisez-le lors du paiement pour en profiter ! 🛍️ Cliquez ci-dessous pour faire vos achats !",
      de: "Wahnsinn! Hier ist dein 15%-Rabattcode: EXTRA15. Gib ihn beim Bezahlen ein, um deinen Rabatt zu sichern! 🛍️ Klicke unten, um loszushoppen!"
    },
    category: "promo"
  },
  {
    id: "tpl_booking",
    name_translations: {
      en: "📅 Booking consultation",
      es: "📅 Reserva de consulta",
      pt: "📅 Agendamento de consulta",
      fr: "📅 Prise de rendez-vous",
      de: "📅 Beratungsgespräch buchen"
    },
    content_translations: {
      en: "Hey {{first_name}}! Thanks for your interest. Let's get a call booked for us to chat. You can pick a slot that works best using our calendar!",
      es: "¡Hola {{first_name}}! Gracias por tu interés. Vamos a reservar una llamada para charlar. ¡Puedes elegir el horario que mejor te venga usando nuestro calendario!",
      pt: "Olá {{first_name}}! Obrigado pelo interesse. Vamos agendar uma chamada para conversar. Você pode escolher o melhor horário usando nosso calendário!",
      fr: "Salut {{first_name}} ! Merci pour votre intérêt. Prenons rendez-vous pour en discuter. Vous pouvez choisir le créneau qui vous convient le mieux sur notre calendrier !",
      de: "Hallo {{first_name}}! Vielen Dank für dein Interesse. Lass uns ein Beratungsgespräch vereinbaren. Wähle einfach einen passenden Termin in unserem Kalender aus!"
    },
    category: "booking"
  },
  {
    id: "tpl_follow_greeting",
    name_translations: {
      en: "👋 VIP Welcome greeting",
      es: "👋 Saludo de bienvenida VIP",
      pt: "👋 Boas-vindas VIP",
      fr: "👋 Message d'accueil VIP",
      de: "👋 VIP-Begrüßung"
    },
    content_translations: {
      en: "Hi {{first_name}}! Thanks so much for following our profile and hanging out with us. Check out some of our recent content at {{post_url}}!",
      es: "¡Hola {{first_name}}! Muchas gracias por seguir nuestro perfil e interactuar con nosotros. ¡Echa un vistazo a parte de nuestro contenido reciente en {{post_url}}!",
      pt: "Olá {{first_name}}! Muito obrigado por seguir o nosso perfil e nos acompanhar. Confira mais do nosso conteúdo recente em {{post_url}}!",
      fr: "Salut {{first_name}} ! Merci beaucoup de suivre notre profil et de faire partie de notre communauté. Découvrez nos publications récentes sur {{post_url}} !",
      de: "Hallo {{first_name}}! Vielen Dank, dass du unserem Profil folgst. Schau dir doch mal unsere neuesten Beiträge unter {{post_url}} an!"
    },
    category: "engagement"
  }
];

// Browser language API integration
export const getBrowserLanguage = (): LanguageCode => {
  if (typeof navigator === 'undefined') return 'en';
  const lang = navigator.language || (navigator as any).userLanguage || 'en';
  const short = lang.substring(0, 2).toLowerCase();
  if (['en', 'es', 'pt', 'fr', 'de'].includes(short)) {
    return short as LanguageCode;
  }
  return 'en';
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('azeel_language');
    if (saved && ['en', 'es', 'pt', 'fr', 'de'].includes(saved)) {
      return saved as LanguageCode;
    }
    return getBrowserLanguage();
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('azeel_language', lang);
  };

  const t = (key: string): string => {
    const entry = TRANSLATIONS[key];
    if (!entry) return key;
    return entry[language] || entry['en'] || key;
  };

  return (
    React.createElement(LanguageContext.Provider, { value: { language, setLanguage, t } }, children)
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
