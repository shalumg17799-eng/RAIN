// All copy for the package. Lines marked VERBATIM come word-for-word from
// spec Section 11.1. Everything else is short supporting copy written at a
// grade 6-8 reading level, taxpayer-first, inside the real-fact table (Sec. 2).
import { HUB_LABEL } from './brand.mjs';

// ---------------------------------------------------------------- 1 Web article
export const WEB = {
  en: {
    lang: 'en',
    title: 'Maryland Tax Connect: your state taxes, all in one place.', // VERBATIM headline
    kicker: 'Individual taxes',
    dek: 'Every Maryland filer can now file, pay, and track state taxes in one free, secure online account.',
    meta: '3-minute read',
    nav: ['Individuals', 'Businesses', 'Tax Professionals', 'Forms', 'Contact Us'],
    crumbs: ['Home', 'News', 'Maryland Tax Connect'],
    lead: [
      'Since September 1, 2026, Maryland Tax Connect has been open to every individual filer in the state. It is a free, secure online portal for your Maryland state taxes.',
      'Things you used to do in different places now live in one account. You can file, pay, and check where you stand, any time, from a computer or a phone.',
    ],
    sections: [
      { h: 'What is Tax Connect?', p: [
        'Tax Connect is the new online system for Maryland state taxes. It replaced a computer system that was more than 30 years old.',
        'To make the switch, more than 4 billion records moved to a modern system. Your information is now in one place, so you get clearer answers, faster.',
        'Instead of calling or writing to ask where you stand, you can often sign in and see it for yourself.',
      ], fact: true },
      { h: 'Who can use it?', p: [
        'Tax Connect is for every Maryland individual filer. That includes people who file on their own, families, retirees, and people who make estimated payments during the year.',
        'Many Maryland businesses already use Tax Connect. More than 160,000 businesses are registered. Now individual filers have the same tools.',
      ], source: 'budget' },
      { h: 'What you can do in Tax Connect', list: [
        ['File your return.', 'File your Maryland return online, step by step.'],
        ['Pay estimated taxes.', 'Make estimated payments during the year, on your schedule.'],
        ['Set up a payment plan.', 'If you can’t pay all at once, set up a plan to pay over time.'],
        ['See your balance and history in real time.', 'Check what you owe and what you’ve paid. Look back at past returns and payments whenever you need to.'],
      ] },
      { h: 'Pay for free with eCheck', p: [
        'When you pay straight from your bank account with eCheck, it costs you nothing. Marylanders have already made 40,231 free eCheck payments and saved about $780,000.',
        'You can use eCheck to pay a balance or to make an estimated payment. Just have your bank routing and account numbers ready.',
      ], source: 'may20' },
      { h: 'How to create your account', steps: [
        ['Go to the Individual Tax Hub.', `Visit ${HUB_LABEL}.`],
        ['Open Maryland Tax Connect.', 'Choose the link to Tax Connect and start a new account.'],
        ['Confirm who you are.', 'Follow the steps on screen to confirm your identity and set a password.'],
        ['Sign in and look around.', 'Check your balance and history. Then you’re ready when filing season opens.'],
      ], after: 'Tip: create your account before filing season, so you aren’t rushing when it’s time to file.' },
      { h: 'Prefer paper? That still works.', p: [
        'You do not have to file online. Paper returns are still accepted by mail. This season, 65,705 paper returns have been processed.',
        'Filing on paper? You can still create a free account to check your balance and history online.',
      ], source: 'may20' },
      { h: 'A note about the switch', p: [
        'Tax systems were offline from August 21 to 31, 2026, while records moved to Tax Connect. No penalties applied to deadlines in that window.',
      ], source: 'june15' },
      { h: 'Help in your language', p: [
        'Step-by-step guides are available in English, Spanish, and Chinese on the Individual Tax Hub.',
        'Need more help? Visit the Service Portal or any branch office. Our team is glad to walk you through it.',
      ] },
    ],
    fact: { big: '4 billion+', label: 'records moved to a modern system', note: 'Source: Comptroller of Maryland news release, June 15, 2026' },
    cta: { h: 'Get ready before filing season', p: 'Create your free Maryland Tax Connect account today. It only takes a few minutes.', btn: 'Visit the Individual Tax Hub' },
    sourcesH: 'Sources',
    share: 'Share this article',
    footer: { tag: 'Serving Marylanders with fair, accurate, and timely tax administration.', links: ['Accessibility', 'Privacy', 'Terms of Use'], draft: 'Illustrative draft prepared for review. Not an official publication.' },
    sourceLabel: 'Source',
  },
  es: {
    lang: 'es',
    title: 'Maryland Tax Connect: sus impuestos estatales, todo en un solo lugar.',
    kicker: 'Impuestos individuales',
    dek: 'Ahora todos los contribuyentes de Maryland pueden declarar, pagar y revisar sus impuestos estatales en una sola cuenta en línea, gratuita y segura.',
    meta: 'Lectura de 3 minutos',
    nav: ['Personas', 'Empresas', 'Profesionales', 'Formularios', 'Contáctenos'],
    crumbs: ['Inicio', 'Noticias', 'Maryland Tax Connect'],
    lead: [
      'Desde el 1 de septiembre de 2026, Maryland Tax Connect está disponible para todas las personas que declaran impuestos en el estado. Es un portal en línea gratuito y seguro para sus impuestos estatales de Maryland.',
      'Lo que antes hacía en distintos lugares ahora está en una sola cuenta. Puede declarar, pagar y ver su situación cuando quiera, desde una computadora o un teléfono.',
    ],
    sections: [
      { h: '¿Qué es Tax Connect?', p: [
        'Tax Connect es el nuevo sistema en línea para los impuestos estatales de Maryland. Reemplazó un sistema informático de más de 30 años.',
        'Para hacer el cambio, más de 4 mil millones de registros pasaron a un sistema moderno. Ahora su información está en un solo lugar, para que reciba respuestas más claras y rápidas.',
        'En lugar de llamar o escribir para preguntar por su situación, muchas veces puede iniciar sesión y verla usted mismo.',
      ], fact: true },
      { h: '¿Quién puede usarlo?', p: [
        'Tax Connect es para todas las personas que declaran impuestos en Maryland. Eso incluye a quienes declaran por su cuenta, a las familias, a los jubilados y a quienes hacen pagos estimados durante el año.',
        'Muchas empresas de Maryland ya usan Tax Connect. Hay más de 160,000 empresas registradas. Ahora las personas tienen las mismas herramientas.',
      ], source: 'budget' },
      { h: 'Lo que puede hacer en Tax Connect', list: [
        ['Presentar su declaración.', 'Presente su declaración de Maryland en línea, paso a paso.'],
        ['Pagar impuestos estimados.', 'Haga pagos estimados durante el año, cuando le convenga.'],
        ['Establecer un plan de pagos.', 'Si no puede pagar todo de una vez, establezca un plan para pagar poco a poco.'],
        ['Ver su saldo e historial en tiempo real.', 'Revise cuánto debe y cuánto ha pagado. Consulte sus declaraciones y pagos anteriores cuando lo necesite.'],
      ] },
      { h: 'Pague gratis con eCheck', p: [
        'Cuando paga directamente desde su cuenta bancaria con eCheck, no le cuesta nada. Los residentes de Maryland ya han hecho 40,231 pagos gratuitos con eCheck y han ahorrado unos $780,000.',
        'Puede usar eCheck para pagar un saldo o para hacer un pago estimado. Solo tenga a mano el número de ruta y el número de su cuenta bancaria.',
      ], source: 'may20' },
      { h: 'Cómo crear su cuenta', steps: [
        ['Vaya al Centro de Impuestos Individuales.', `Visite ${HUB_LABEL}.`],
        ['Abra Maryland Tax Connect.', 'Elija el enlace a Tax Connect y cree una cuenta nueva.'],
        ['Confirme su identidad.', 'Siga los pasos en pantalla para confirmar quién es y crear una contraseña.'],
        ['Inicie sesión y explore.', 'Revise su saldo y su historial. Así estará listo cuando empiece la temporada de impuestos.'],
      ], after: 'Consejo: cree su cuenta antes de la temporada de impuestos, para no tener prisa cuando llegue el momento de declarar.' },
      { h: '¿Prefiere el papel? Todavía puede usarlo.', p: [
        'No está obligado a declarar en línea. Todavía se aceptan declaraciones en papel por correo. En esta temporada se han procesado 65,705 declaraciones en papel.',
        '¿Declara en papel? Aun así puede crear una cuenta gratuita para ver su saldo y su historial en línea.',
      ], source: 'may20' },
      { h: 'Una nota sobre el cambio', p: [
        'Los sistemas de impuestos estuvieron fuera de línea del 21 al 31 de agosto de 2026, mientras los registros pasaban a Tax Connect. No se aplicaron multas a las fechas límite de ese periodo.',
      ], source: 'june15' },
      { h: 'Ayuda en su idioma', p: [
        'Hay guías paso a paso en inglés, español y chino en el Centro de Impuestos Individuales (Individual Tax Hub).',
        '¿Necesita más ayuda? Visite el Service Portal o cualquier oficina local. Nuestro equipo con gusto le ayudará.',
      ] },
    ],
    fact: { big: '4 mil millones+', label: 'de registros pasaron a un sistema moderno', note: 'Fuente: comunicado de prensa de la Contraloría de Maryland, 15 de junio de 2026' },
    cta: { h: 'Prepárese antes de la temporada de impuestos', p: 'Cree hoy su cuenta gratuita de Maryland Tax Connect. Solo toma unos minutos.', btn: 'Visite el Individual Tax Hub' },
    sourcesH: 'Fuentes',
    share: 'Compartir este artículo',
    footer: { tag: 'Al servicio de los residentes de Maryland con una administración tributaria justa, precisa y oportuna.', links: ['Accesibilidad', 'Privacidad', 'Términos de uso'], draft: 'Borrador ilustrativo preparado para revisión. No es una publicación oficial.' },
    sourceLabel: 'Fuente',
  },
};

// ---------------------------------------------------------------- 2 Video
// [start, end] seconds. The 16:9 cut shows `title` lines on screen; SRT cues
// split the long script lines into readable caption chunks on the same beats.
export const VIDEO_SCRIPT = [ // VERBATIM, spec 11.1
  { t: 0, line: 'Your Maryland taxes, all in one place.' },
  { t: 6, line: 'Meet Maryland Tax Connect.' },
  { t: 10, line: 'File your return. Make a payment, free with eCheck. Set up a payment plan.' },
  { t: 22, line: 'See your balance and your filing history, any time.' },
  { t: 32, line: 'More than 4 billion records moved to a modern system, so you get clearer answers, faster.' },
  { t: 42, line: 'Create your free account before filing season.' },
  { t: 50, line: 'MarylandComptroller.gov/IndividualTaxHub. Guides in English, Spanish and Chinese.' },
];
export const CAPTIONS = {
  en: [
    [0.3, 5.7, 'Your Maryland taxes,\nall in one place.'],
    [6.2, 9.8, 'Meet Maryland Tax Connect.'],
    [10.2, 13.9, 'File your return.'],
    [14.0, 17.9, 'Make a payment, free with eCheck.'],
    [18.0, 21.8, 'Set up a payment plan.'],
    [22.2, 31.7, 'See your balance and\nyour filing history, any time.'],
    [32.2, 36.9, 'More than 4 billion records moved\nto a modern system,'],
    [37.0, 41.7, 'so you get clearer answers, faster.'],
    [42.2, 49.7, 'Create your free account\nbefore filing season.'],
    [50.2, 52.9, 'MarylandComptroller.gov/IndividualTaxHub.'],
    [53.0, 55.8, 'Guides in English, Spanish and Chinese.'],
    [56.2, 59.8, 'Maryland Tax Connect.\nComptroller of Maryland.'],
  ],
  es: [
    [0.3, 5.7, 'Sus impuestos de Maryland,\ntodo en un solo lugar.'],
    [6.2, 9.8, 'Le presentamos Maryland Tax Connect.'],
    [10.2, 13.9, 'Presente su declaración.'],
    [14.0, 17.9, 'Haga un pago, gratis con eCheck.'],
    [18.0, 21.8, 'Establezca un plan de pagos.'],
    [22.2, 31.7, 'Consulte su saldo y su historial\nde declaraciones cuando quiera.'],
    [32.2, 36.9, 'Más de 4 mil millones de registros\npasaron a un sistema moderno,'],
    [37.0, 41.7, 'para que reciba respuestas\nmás claras y rápidas.'],
    [42.2, 49.7, 'Cree su cuenta gratuita antes\nde la temporada de impuestos.'],
    [50.2, 52.9, 'MarylandComptroller.gov/IndividualTaxHub.'],
    [53.0, 55.8, 'Guías en inglés, español y chino.'],
    [56.2, 59.8, 'Maryland Tax Connect.\nContraloría de Maryland.'],
  ],
};

// ---------------------------------------------------------------- 3 Social
export const SOCIAL = {
  linkedin: {
    en: 'Maryland Tax Connect is now open to every individual filer. Your clients and employees can file, make estimated payments, set up a payment plan, and see their balance in real time, all in one free, secure portal. Help them get ready before filing season: MarylandComptroller.gov/IndividualTaxHub', // VERBATIM
    es: 'Maryland Tax Connect ya está disponible para todas las personas que declaran impuestos. Sus clientes y empleados pueden declarar, hacer pagos estimados, establecer un plan de pagos y ver su saldo en tiempo real, todo en un portal gratuito y seguro. Ayúdelos a prepararse antes de la temporada de impuestos: MarylandComptroller.gov/IndividualTaxHub',
  },
  facebook: {
    en: 'Filing your Maryland taxes just got easier. With Maryland Tax Connect you can file, pay, and check your balance in one free, secure place. Create your account before filing season: MarylandComptroller.gov/IndividualTaxHub. Guides in English, Spanish and Chinese.', // VERBATIM
    es: 'Declarar sus impuestos de Maryland ahora es más fácil. Con Maryland Tax Connect puede declarar, pagar y revisar su saldo en un solo lugar, gratuito y seguro. Cree su cuenta antes de la temporada de impuestos: MarylandComptroller.gov/IndividualTaxHub. Guías en inglés, español y chino.',
  },
  instagram: {
    cards: {
      en: ['Your Maryland taxes, all in one place', 'File · Pay · Track your balance', 'Create your free account before filing season.'], // VERBATIM
      es: ['Sus impuestos de Maryland, todo en un solo lugar', 'Declare · Pague · Revise su saldo', 'Cree su cuenta gratuita antes de la temporada de impuestos.'],
    },
    en: 'One free, secure portal for your Maryland state taxes. Link in bio.', // VERBATIM
    es: 'Un portal gratuito y seguro para sus impuestos estatales de Maryland. Enlace en la biografía.',
  },
  x: {
    en: 'Maryland Tax Connect is live for every individual filer: file, pay, and see your balance in one free, secure portal. Create your account before filing season: MarylandComptroller.gov/IndividualTaxHub', // VERBATIM
    es: 'Maryland Tax Connect ya está disponible para todos los contribuyentes: declare, pague y vea su saldo en un portal gratuito y seguro. Cree su cuenta antes de la temporada de impuestos: MarylandComptroller.gov/IndividualTaxHub',
  },
};
export const SOCIAL_IMAGE_TEXT = {
  linkedin: { en: { eyebrow: 'Now open to every individual filer', h: 'One free, secure portal for Maryland state taxes', bullets: ['File returns', 'Make estimated payments', 'Set up a payment plan', 'See balances in real time'] } },
  facebook: { en: { eyebrow: 'Maryland Tax Connect', h: 'Filing your Maryland taxes just got easier', sub: 'File, pay, and check your balance in one free, secure place.', chips: ['File', 'Pay', 'Check your balance'] } },
  x: { en: { eyebrow: 'Live for every individual filer', h: 'File. Pay. See your balance.', sub: 'One free, secure portal for your Maryland state taxes.', chips: ['File your return', 'Pay, free with eCheck', 'See your balance'] } },
};
export const ALT = {
  linkedin: {
    en: 'Graphic with the Comptroller of Maryland name. Headline: One free, secure portal for Maryland state taxes. A list reads: File returns, Make estimated payments, Set up a payment plan, See balances in real time. An illustration shows a laptop and phone open to a Maryland Tax Connect account. Link: MarylandComptroller.gov/IndividualTaxHub.',
    es: 'Gráfico con el nombre de la Contraloría de Maryland. Título: Un portal gratuito y seguro para los impuestos estatales de Maryland. Una lista dice: Presentar declaraciones, Hacer pagos estimados, Establecer un plan de pagos, Ver saldos en tiempo real. Una ilustración muestra una computadora portátil y un teléfono con una cuenta de Maryland Tax Connect. Enlace: MarylandComptroller.gov/IndividualTaxHub.',
  },
  facebook: {
    en: 'Graphic with the headline: Filing your Maryland taxes just got easier. Text below: File, pay, and check your balance in one free, secure place. Three labels read File, Pay, and Check your balance. An illustration shows a laptop and phone open to a Maryland Tax Connect account. Link: MarylandComptroller.gov/IndividualTaxHub.',
    es: 'Gráfico con el título: Declarar sus impuestos de Maryland ahora es más fácil. Texto: Declare, pague y revise su saldo en un solo lugar, gratuito y seguro. Tres etiquetas dicen Declarar, Pagar y Revisar su saldo. Una ilustración muestra una computadora portátil y un teléfono con una cuenta de Maryland Tax Connect. Enlace: MarylandComptroller.gov/IndividualTaxHub.',
  },
  instagram1: {
    en: 'Card 1 of 3. Large text on a red background: Your Maryland taxes, all in one place. An illustration shows a laptop and phone open to a Maryland Tax Connect account.',
    es: 'Tarjeta 1 de 3. Texto grande sobre fondo rojo: Sus impuestos de Maryland, todo en un solo lugar. Una ilustración muestra una computadora portátil y un teléfono con una cuenta de Maryland Tax Connect.',
  },
  instagram2: {
    en: 'Card 2 of 3. Three icons with labels: File, Pay, and Track your balance. Each has a short line: File your return online, Pay estimated taxes free with eCheck, and See your balance and history in real time.',
    es: 'Tarjeta 2 de 3. Tres íconos con etiquetas: Declare, Pague y Revise su saldo. Cada uno tiene una frase corta: Presente su declaración en línea, Pague impuestos estimados gratis con eCheck y Vea su saldo e historial en tiempo real.',
  },
  instagram3: {
    en: 'Card 3 of 3. Text: Create your free account before filing season. Below it: MarylandComptroller.gov/IndividualTaxHub, and a note that guides are available in English, Spanish, and Chinese.',
    es: 'Tarjeta 3 de 3. Texto: Cree su cuenta gratuita antes de la temporada de impuestos. Debajo: MarylandComptroller.gov/IndividualTaxHub y una nota de que hay guías en inglés, español y chino.',
  },
  x: {
    en: 'Graphic with the headline: File. Pay. See your balance. Text below: One free, secure portal for your Maryland state taxes. Three labels read File your return, Pay, free with eCheck, and See your balance. An illustration shows a laptop and phone open to a Maryland Tax Connect account. Link: MarylandComptroller.gov/IndividualTaxHub.',
    es: 'Gráfico con el título: Declare. Pague. Vea su saldo. Texto: Un portal gratuito y seguro para sus impuestos estatales de Maryland. Tres etiquetas dicen Presente su declaración, Pague gratis con eCheck y Vea su saldo. Una ilustración muestra una computadora portátil y un teléfono con una cuenta de Maryland Tax Connect. Enlace: MarylandComptroller.gov/IndividualTaxHub.',
  },
};

// ---------------------------------------------------------------- 4 Email
export const EMAIL = {
  individuals: {
    en: {
      subjectA: 'Your Maryland taxes, now in one place.', // VERBATIM
      subjectB: 'Get ready for filing season with Maryland Tax Connect.', // VERBATIM
      preheader: 'File, pay, and track your balance in one free, secure portal.', // VERBATIM
      eyebrow: 'Maryland Tax Connect',
      h: 'Your Maryland taxes, now in one place.',
      intro: 'Maryland Tax Connect is open to every individual filer. It’s a free, secure online account for your state taxes. Here’s what you can do:',
      bullets: ['File your Maryland return online.', 'Pay estimated taxes on your schedule.', 'Set up a payment plan if you need one.', 'See your balance and filing history in real time.'],
      echeckH: 'Pay for free with eCheck',
      echeck: 'Pay straight from your bank account, at no cost. Marylanders have made 40,231 free eCheck payments so far.',
      echeckSrc: 'Source: Comptroller of Maryland news release, May 20, 2026.',
      btn: 'Create your account',
      btnNote: 'It takes a few minutes. Set it up before filing season.',
      lang: 'Guides are available in English, Spanish, and Chinese at MarylandComptroller.gov/IndividualTaxHub.',
      paper: 'Prefer paper? You can still file by mail.',
      sign: 'Comptroller of Maryland',
    },
    es: {
      subjectA: 'Sus impuestos de Maryland, ahora en un solo lugar.',
      subjectB: 'Prepárese para la temporada de impuestos con Maryland Tax Connect.',
      preheader: 'Declare, pague y revise su saldo en un portal gratuito y seguro.',
      eyebrow: 'Maryland Tax Connect',
      h: 'Sus impuestos de Maryland, ahora en un solo lugar.',
      intro: 'Maryland Tax Connect está disponible para todas las personas que declaran impuestos. Es una cuenta en línea gratuita y segura para sus impuestos estatales. Esto es lo que puede hacer:',
      bullets: ['Presentar su declaración de Maryland en línea.', 'Pagar impuestos estimados cuando le convenga.', 'Establecer un plan de pagos si lo necesita.', 'Ver su saldo y su historial de declaraciones en tiempo real.'],
      echeckH: 'Pague gratis con eCheck',
      echeck: 'Pague directamente desde su cuenta bancaria, sin costo. Los residentes de Maryland ya han hecho 40,231 pagos gratuitos con eCheck.',
      echeckSrc: 'Fuente: comunicado de prensa de la Contraloría de Maryland, 20 de mayo de 2026.',
      btn: 'Cree su cuenta',
      btnNote: 'Solo toma unos minutos. Créela antes de la temporada de impuestos.',
      lang: 'Hay guías en inglés, español y chino en MarylandComptroller.gov/IndividualTaxHub.',
      paper: '¿Prefiere el papel? Todavía puede declarar por correo.',
      sign: 'Contraloría de Maryland',
    },
  },
  business: {
    en: {
      subjectA: 'See your business tax balance in real time.', // VERBATIM
      subjectB: 'Maryland Tax Connect: faster filing for your business.', // VERBATIM
      preheader: 'One account for filing, payments, and your real-time balance.',
      eyebrow: 'Maryland Tax Connect for business',
      h: 'See your business tax balance in real time.',
      intro: 'Maryland Tax Connect gives your business one secure account for state taxes. Less time on paperwork, more time on your business.',
      bullets: [
        ['One account for filing and payments.', 'File returns and make payments in the same place.'],
        ['Real-time balance and history.', 'See what you owe and what you’ve paid, as it happens.'],
        ['Payment plans.', 'Need more time? Set up a plan to pay over time.'],
      ],
      also: 'Good to know: Tax Connect is now open to every individual filer, too. Your employees can create a free account at MarylandComptroller.gov/IndividualTaxHub.',
      btn: 'Sign in to Tax Connect',
      btnNote: 'Use the same sign-in you use today.',
      sign: 'Comptroller of Maryland',
    },
    es: {
      subjectA: 'Vea el saldo de impuestos de su empresa en tiempo real.',
      subjectB: 'Maryland Tax Connect: declaraciones más rápidas para su empresa.',
      preheader: 'Una sola cuenta para declarar, pagar y ver su saldo en tiempo real.',
      eyebrow: 'Maryland Tax Connect para empresas',
      h: 'Vea el saldo de impuestos de su empresa en tiempo real.',
      intro: 'Maryland Tax Connect le da a su empresa una cuenta segura para sus impuestos estatales. Menos tiempo en trámites y más tiempo para su negocio.',
      bullets: [
        ['Una cuenta para declarar y pagar.', 'Presente declaraciones y haga pagos en el mismo lugar.'],
        ['Saldo e historial en tiempo real.', 'Vea cuánto debe y cuánto ha pagado, al momento.'],
        ['Planes de pago.', '¿Necesita más tiempo? Establezca un plan para pagar poco a poco.'],
      ],
      also: 'Dato útil: Tax Connect ahora también está disponible para todas las personas que declaran impuestos. Sus empleados pueden crear una cuenta gratuita en MarylandComptroller.gov/IndividualTaxHub.',
      btn: 'Inicie sesión en Tax Connect',
      btnNote: 'Use los mismos datos de acceso que usa hoy.',
      sign: 'Contraloría de Maryland',
    },
  },
  footer: {
    en: { why: 'You’re getting this email because you signed up for tax updates from the Comptroller of Maryland.', unsub: 'Unsubscribe', prefs: 'Update your preferences', view: 'View in your browser', safe: 'We will never ask for your password or full Social Security number by email.' },
    es: { why: 'Recibe este correo porque se suscribió a las novedades de impuestos de la Contraloría de Maryland.', unsub: 'Cancelar la suscripción', prefs: 'Actualizar sus preferencias', view: 'Ver en el navegador', safe: 'Nunca le pediremos su contraseña ni su número de Seguro Social completo por correo electrónico.' },
  },
};

// ---------------------------------------------------------------- 5 Mailer
export const MAILER = {
  en: {
    h: 'Your Maryland taxes are going online', // VERBATIM
    sub: 'File, pay, and track your balance in one free, secure place.', // VERBATIM
    product: 'Maryland Tax Connect',
    frontNote: 'Free · Secure · Open to every individual filer',
    stepsH: 'Get started in 3 steps', // VERBATIM
    steps: [
      ['Visit the Individual Tax Hub', HUB_LABEL, 'Or scan the code with your phone camera.'],
      ['Create your free account', 'It takes just a few minutes.'],
      ['File and pay online', 'Or set up a payment plan.'],
    ],
    paper: ['Prefer paper?', 'You can still file by mail.'], // VERBATIM
    help: ['Need help?', 'Visit the Service Portal or any branch office.'], // VERBATIM
    lang: 'Guides in English, Spanish, and Chinese.',
    langEs: 'Guías en español.',
    langZh: '提供中文指南。',
    scan: 'Scan to visit the Individual Tax Hub',
    ret: ['Comptroller of Maryland', '80 Calvert Street', 'Annapolis, MD 21401'],
    addr: ['[RECIPIENT NAME]', '[STREET ADDRESS]', '[CITY, STATE ZIP+4]'],
    addrLabel: 'Address block placeholder',
  },
  es: {
    h: 'Sus impuestos de Maryland, ahora en línea',
    sub: 'Declare, pague y revise su saldo en un solo lugar, gratuito y seguro.',
    product: 'Maryland Tax Connect',
    frontNote: 'Gratis · Seguro · Para todos los contribuyentes',
    stepsH: 'Comience en 3 pasos',
    steps: [
      ['Visite el Individual Tax Hub', HUB_LABEL, 'O escanee el código con la cámara de su teléfono.'],
      ['Cree su cuenta gratuita', 'Solo toma unos minutos.'],
      ['Declare y pague en línea', 'O establezca un plan de pagos.'],
    ],
    paper: ['¿Prefiere el papel?', 'Todavía puede declarar por correo.'],
    help: ['¿Necesita ayuda?', 'Visite el Service Portal o cualquier oficina local.'],
    lang: 'Guías en inglés, español y chino.',
    langEs: 'Guides in English.',
    langZh: '提供中文指南。',
    scan: 'Escanee para visitar el Individual Tax Hub',
    ret: ['Comptroller of Maryland', '80 Calvert Street', 'Annapolis, MD 21401'],
    addr: ['[NOMBRE DEL DESTINATARIO]', '[DIRECCIÓN]', '[CIUDAD, ESTADO CÓDIGO POSTAL+4]'],
    addrLabel: 'Espacio para la dirección',
  },
};

// ---------------------------------------------------------------- 6 Bulletin (VERBATIM core)
export const BULLETIN = {
  title: 'Maryland Tax Connect: what practitioners need to know before filing season',
  summary: 'Maryland Tax Connect is live for every individual filer. Here is what changes for your clients, and how to help them get set up.',
  canDo: ['File returns', 'Make estimated payments, including free eCheck', 'Set up payment plans', 'See balances and filing history in real time'],
  tell: ['Create an account before filing season', 'Paper filing remains available', 'Guides exist in English, Spanish and Chinese'],
  transition: 'Systems were offline August 21 to 31, 2026; no penalties applied to deadlines in that window.',
  resources: ['Individual Tax Hub link', 'Practitioner contact (placeholder)', 'FAQ link (placeholder)'],
  sourceNote: 'Figures from Comptroller releases, June 15 and May 20, 2026.',
};

// ---------------------------------------------------------------- 7 One-pager
export const ONEPAGER = {
  title: 'Maryland Tax Connect: what it means for your constituents.', // VERBATIM
  openApproved: 'Every filer in your district can now file, pay and track their Maryland taxes in one free, secure place.', // VERBATIM
  openDraft: 'The Comptroller has delivered a modern tax system for Maryland.', // title only, never a name
};
