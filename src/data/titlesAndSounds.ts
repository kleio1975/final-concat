export type TitleCategory =
  | 'Todos'
  | 'Básicos'
  | 'Construcciones In/Out'
  | 'Tercios inferiores'
  | 'Créditos'
  | 'Social y Dinámicos'
  | '3D y Cinematográfico';

export interface TitlePreset {
  id: string;
  name: string;
  category: Exclude<TitleCategory, 'Todos'>;
  description: string;
  content: string;
  fontSize: number;
  color: string;
  fontWeight: number;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: number;
  lineHeight?: number;
  offsetX?: number;
  offsetY?: number;
  background?: string;
  shadow?: boolean;
  fontFamily?: string;
  fadeIn?: number;
  fadeOut?: number;
  duration?: number;
}

export const TITLE_CATEGORIES: TitleCategory[] = [
  'Todos',
  'Básicos',
  'Construcciones In/Out',
  'Tercios inferiores',
  'Créditos',
  'Social y Dinámicos',
  '3D y Cinematográfico',
];

export const TITLE_PRESETS: TitlePreset[] = [
  // Básicos
  {
    id: 'title.basic',
    name: 'Título básico',
    category: 'Básicos',
    description: 'Texto limpio centrado sobre la imagen',
    content: 'TÍTULO',
    fontSize: 64,
    color: '#FFFFFF',
    fontWeight: 700,
    align: 'center',
    offsetY: 0,
    shadow: true,
    fadeIn: 0.25,
    fadeOut: 0.25,
  },
  {
    id: 'title.basic-lower',
    name: 'Tercios inferiores',
    category: 'Básicos',
    description: 'Título sencillo en la zona inferior',
    content: 'Nombre · Director',
    fontSize: 40,
    color: '#FFCC00',
    fontWeight: 600,
    align: 'center',
    offsetY: 0.32,
    shadow: true,
    fadeIn: 0.2,
    fadeOut: 0.2,
  },
  {
    id: 'title.custom',
    name: 'Personalizado',
    category: 'Básicos',
    description: 'Tipografía configurable de peso medio',
    content: 'TEXTO PERSONALIZADO',
    fontSize: 52,
    color: '#F5F5F7',
    fontWeight: 500,
    align: 'center',
    letterSpacing: 3,
    offsetY: 0,
    shadow: true,
  },
  {
    id: 'title.top-headline',
    name: 'Titular superior',
    category: 'Básicos',
    description: 'Encabezado destacado en la banda superior',
    content: 'FINAL CUT PRO',
    fontSize: 54,
    color: '#5AC8FA',
    fontWeight: 700,
    align: 'center',
    offsetY: -0.26,
    shadow: true,
  },
  {
    id: 'title.centered-minimal',
    name: 'Centrado minimalista',
    category: 'Básicos',
    description: 'Letras ligeras y espaciadas con aire',
    content: 'HISTORIA EN PROGRESO',
    fontSize: 44,
    color: '#EBEBF0',
    fontWeight: 400,
    align: 'center',
    letterSpacing: 6,
    offsetY: 0,
    shadow: true,
    fadeIn: 0.4,
    fadeOut: 0.4,
  },
  {
    id: 'title.subtitle-clean',
    name: 'Subtítulo editorial',
    category: 'Básicos',
    description: 'Subtítulo de lectura clara sobre fondo oscuro',
    content: 'Escena grabada en exteriores · 2026',
    fontSize: 34,
    color: '#FFFFFF',
    fontWeight: 500,
    align: 'center',
    offsetY: 0.34,
    background: 'rgba(12,12,15,0.72)',
    shadow: false,
  },

  // Construcciones In/Out
  {
    id: 'title.fade-drift',
    name: 'Aparición suave',
    category: 'Construcciones In/Out',
    description: 'Entrada y salida gradual de cine',
    content: 'PRÓXIMAMENTE',
    fontSize: 58,
    color: '#FFFFFF',
    fontWeight: 600,
    align: 'center',
    letterSpacing: 5,
    offsetY: 0,
    shadow: true,
    fadeIn: 0.75,
    fadeOut: 0.75,
    duration: 4.0,
  },
  {
    id: 'title.typewriter',
    name: 'Máquina de escribir',
    category: 'Construcciones In/Out',
    description: 'Estilo monoespaciado de expediente o código',
    content: 'ARCHIVO // 01:42:18',
    fontSize: 42,
    color: '#30D158',
    fontWeight: 600,
    align: 'center',
    letterSpacing: 2,
    offsetY: 0.22,
    background: 'rgba(8,12,10,0.82)',
    fontFamily: '"JetBrains Mono", monospace',
    shadow: false,
    fadeIn: 0.15,
    fadeOut: 0.25,
  },
  {
    id: 'title.snap-zoom',
    name: 'Impacto rápido',
    category: 'Construcciones In/Out',
    description: 'Titular en negrita pensado para cortes veloces',
    content: '¡ATENCIÓN!',
    fontSize: 76,
    color: '#CBF53F',
    fontWeight: 800,
    align: 'center',
    offsetY: 0,
    shadow: true,
    fadeIn: 0.08,
    fadeOut: 0.12,
    duration: 1.8,
  },
  {
    id: 'title.slide-drop',
    name: 'Entrada superior',
    category: 'Construcciones In/Out',
    description: 'Etiqueta moderna en la zona superior',
    content: 'CAPÍTULO 01',
    fontSize: 48,
    color: '#FFFFFF',
    fontWeight: 700,
    align: 'center',
    letterSpacing: 4,
    offsetY: -0.28,
    background: 'rgba(10,132,255,0.86)',
    fadeIn: 0.3,
    fadeOut: 0.3,
  },
  {
    id: 'title.spotlight',
    name: 'Foco central',
    category: 'Construcciones In/Out',
    description: 'Titular luminoso con entrada pausada',
    content: 'MOMENTO CLAVE',
    fontSize: 60,
    color: '#FFE66D',
    fontWeight: 700,
    align: 'center',
    letterSpacing: 3,
    offsetY: 0,
    shadow: true,
    fadeIn: 0.5,
    fadeOut: 0.5,
  },

  // Tercios inferiores
  {
    id: 'title.lt-modern',
    name: 'Tercio moderno azul',
    category: 'Tercios inferiores',
    description: 'Rótulo de entrevista con pastilla azul FCP',
    content: 'Elena Navarro\nDirectora de Fotografía',
    fontSize: 36,
    color: '#FFFFFF',
    fontWeight: 600,
    align: 'left',
    offsetX: -0.24,
    offsetY: 0.31,
    background: 'rgba(28,62,130,0.88)',
    shadow: true,
    fadeIn: 0.25,
    fadeOut: 0.25,
    duration: 4.0,
  },
  {
    id: 'title.lt-news',
    name: 'Informativo / Noticias',
    category: 'Tercios inferiores',
    description: 'Banda roja inferior estilo telediario',
    content: 'ÚLTIMA HORA · DIRECTO',
    fontSize: 36,
    color: '#FFFFFF',
    fontWeight: 800,
    align: 'center',
    letterSpacing: 1.5,
    offsetY: 0.34,
    background: 'rgba(215,28,36,0.92)',
    shadow: true,
    fadeIn: 0.15,
    fadeOut: 0.2,
  },
  {
    id: 'title.lt-minimal',
    name: 'Tercio minimalista',
    category: 'Tercios inferiores',
    description: 'Texto discreto alineado a la izquierda',
    content: 'Madrid, España\n14:30 CET',
    fontSize: 32,
    color: '#F2F2F7',
    fontWeight: 500,
    align: 'left',
    offsetX: -0.28,
    offsetY: 0.3,
    shadow: true,
    fadeIn: 0.35,
    fadeOut: 0.35,
  },
  {
    id: 'title.lt-right',
    name: 'Tercio derecho',
    category: 'Tercios inferiores',
    description: 'Crédito de invitado alineado a la derecha',
    content: 'Carlos Méndez\nDiseño Sonoro',
    fontSize: 34,
    color: '#FFCC00',
    fontWeight: 600,
    align: 'right',
    offsetX: 0.26,
    offsetY: 0.31,
    background: 'rgba(18,18,22,0.78)',
    shadow: true,
  },
  {
    id: 'title.lt-podcast',
    name: 'Podcast / Invitado',
    category: 'Tercios inferiores',
    description: 'Etiqueta contrastada para charlas y entrevistas',
    content: 'EPISODIO 12 · ENTREVISTA',
    fontSize: 32,
    color: '#111113',
    fontWeight: 700,
    align: 'center',
    offsetY: 0.33,
    background: 'rgba(255,204,0,0.95)',
    shadow: false,
  },
  {
    id: 'title.lt-location',
    name: 'Ubicación / Fecha',
    category: 'Tercios inferiores',
    description: 'Marcador limpio de lugar y hora',
    content: '📍 PIRINEOS · 2.840 M',
    fontSize: 30,
    color: '#5AC8FA',
    fontWeight: 700,
    align: 'left',
    letterSpacing: 1.5,
    offsetX: -0.24,
    offsetY: -0.34,
    background: 'rgba(10,12,16,0.78)',
    shadow: false,
  },

  // Créditos
  {
    id: 'title.credits-scroll',
    name: 'Créditos de cierre',
    category: 'Créditos',
    description: 'Bloque de reparto y equipo técnico',
    content: 'DIRECCIÓN\nMarcos Grima\n\nMONTAJE\nEstudio Final Cut',
    fontSize: 36,
    color: '#EBEBF0',
    fontWeight: 500,
    lineHeight: 1.35,
    align: 'center',
    offsetY: 0,
    shadow: true,
    fadeIn: 0.6,
    fadeOut: 0.6,
    duration: 5.0,
  },
  {
    id: 'title.end-card',
    name: 'Tarjeta final',
    category: 'Créditos',
    description: 'Cierre elegante en centro de pantalla',
    content: 'FIN',
    fontSize: 82,
    color: '#FFFFFF',
    fontWeight: 300,
    letterSpacing: 14,
    align: 'center',
    offsetY: 0,
    shadow: true,
    fadeIn: 0.8,
    fadeOut: 0.8,
    duration: 4.0,
  },
  {
    id: 'title.credits-music',
    name: 'Banda sonora / Música',
    category: 'Créditos',
    description: 'Crédito musical en la zona inferior',
    content: 'Música original · Estudio 118 BPM',
    fontSize: 30,
    color: '#AEAEB2',
    fontWeight: 500,
    align: 'center',
    offsetY: 0.34,
    shadow: true,
    fadeIn: 0.4,
    fadeOut: 0.4,
  },
  {
    id: 'title.thanks',
    name: 'Agradecimientos',
    category: 'Créditos',
    description: 'Cierre de agradecimientos con tipografía clásica',
    content: 'GRACIAS POR VERLO',
    fontSize: 48,
    color: '#F5F5F7',
    fontWeight: 600,
    letterSpacing: 5,
    align: 'center',
    offsetY: 0,
    shadow: true,
    fadeIn: 0.5,
    fadeOut: 0.5,
  },

  // Social y Dinámicos
  {
    id: 'title.social-neon',
    name: 'Neón Lima (Reels/Shorts)',
    category: 'Social y Dinámicos',
    description: 'Tipografía vibrante para vídeos verticales',
    content: 'EL SECRETO DEL MONTAJE',
    fontSize: 58,
    color: '#CBF53F',
    fontWeight: 800,
    align: 'center',
    offsetY: -0.05,
    shadow: true,
  },
  {
    id: 'title.social-handle',
    name: 'Usuario @Redes',
    category: 'Social y Dinámicos',
    description: 'Insignia de perfil para redes sociales',
    content: '@tu_canal_creativo',
    fontSize: 36,
    color: '#FFFFFF',
    fontWeight: 700,
    align: 'center',
    offsetY: 0.32,
    background: 'rgba(207,90,153,0.88)',
    shadow: true,
  },
  {
    id: 'title.social-hook',
    name: 'Gancho XL (Hook)',
    category: 'Social y Dinámicos',
    description: 'Titular enorme para captar atención inicial',
    content: 'NO TE PIERDAS\nESTE PLANO',
    fontSize: 70,
    color: '#FFFFFF',
    fontWeight: 900,
    align: 'center',
    offsetY: -0.1,
    background: 'rgba(0,0,0,0.75)',
    shadow: true,
    duration: 2.2,
  },
  {
    id: 'title.social-pill',
    name: 'Etiqueta cápsula',
    category: 'Social y Dinámicos',
    description: 'Etiqueta limpia en caja oscura redondeada',
    content: 'NUEVO VÍDEO · 4K 60FPS',
    fontSize: 32,
    color: '#5AC8FA',
    fontWeight: 700,
    align: 'center',
    letterSpacing: 1.5,
    offsetY: -0.32,
    background: 'rgba(20,20,24,0.88)',
    shadow: true,
  },
  {
    id: 'title.social-quote',
    name: 'Cita destacada',
    category: 'Social y Dinámicos',
    description: 'Frase inspiradora centrada en cursiva/serif',
    content: '«La edición es donde la película\ncobra vida de verdad.»',
    fontSize: 42,
    color: '#FFF6D6',
    fontWeight: 500,
    align: 'center',
    offsetY: 0,
    fontFamily: 'Georgia, serif',
    shadow: true,
    fadeIn: 0.4,
    fadeOut: 0.4,
  },
  {
    id: 'title.social-subscribe',
    name: 'Suscríbete / CTA',
    category: 'Social y Dinámicos',
    description: 'Llamada a la acción inferior con contraste alto',
    content: 'SUSCRÍBETE Y ACTIVA LA CAMPANA',
    fontSize: 34,
    color: '#FFFFFF',
    fontWeight: 800,
    align: 'center',
    offsetY: 0.35,
    background: 'rgba(255,59,48,0.94)',
    shadow: true,
  },

  // 3D y Cinematográfico
  {
    id: 'title.cinema-epic',
    name: 'Épico Cinematográfico',
    category: '3D y Cinematográfico',
    description: 'Mayúsculas doradas con espaciado amplio de tráiler',
    content: 'HORIZONTE',
    fontSize: 74,
    color: '#F5D07A',
    fontWeight: 700,
    letterSpacing: 12,
    align: 'center',
    offsetY: 0,
    fontFamily: 'Georgia, serif',
    shadow: true,
    fadeIn: 0.7,
    fadeOut: 0.7,
    duration: 4.5,
  },
  {
    id: 'title.3d-steel',
    name: '3D Metálico',
    category: '3D y Cinematográfico',
    description: 'Bloque sólido plateado de alto relieve',
    content: 'IMPACTO',
    fontSize: 78,
    color: '#E5E5EA',
    fontWeight: 900,
    letterSpacing: 6,
    align: 'center',
    offsetY: 0,
    shadow: true,
    fadeIn: 0.3,
    fadeOut: 0.35,
  },
  {
    id: 'title.3d-trailer',
    name: 'Tráiler / Estreno',
    category: '3D y Cinematográfico',
    description: 'Texto ancho estilo cartelera de cine',
    content: 'SOLO EN CINES',
    fontSize: 56,
    color: '#FFFFFF',
    fontWeight: 700,
    letterSpacing: 10,
    align: 'center',
    offsetY: 0.04,
    shadow: true,
    fadeIn: 0.6,
    fadeOut: 0.6,
  },
  {
    id: 'title.cinema-doc',
    name: 'Documental clásico',
    category: '3D y Cinematográfico',
    description: 'Rótulo sereno en tipografía serif cálida',
    content: 'CRÓNICAS DEL NORTE',
    fontSize: 50,
    color: '#F7EFE2',
    fontWeight: 600,
    letterSpacing: 4,
    align: 'center',
    offsetY: 0.24,
    fontFamily: 'Georgia, serif',
    shadow: true,
    fadeIn: 0.5,
    fadeOut: 0.5,
  },
  {
    id: 'title.cinema-noir',
    name: 'Noir / Suspense',
    category: '3D y Cinematográfico',
    description: 'Contraste blanco sobre caja negra tajante',
    content: 'MEDIA NOCHE',
    fontSize: 60,
    color: '#FFFFFF',
    fontWeight: 800,
    letterSpacing: 7,
    align: 'center',
    offsetY: 0,
    background: 'rgba(0,0,0,0.88)',
    shadow: true,
    fadeIn: 0.45,
    fadeOut: 0.45,
  },
  {
    id: 'title.cinema-scifi',
    name: 'Sci-Fi / Futurista',
    category: '3D y Cinematográfico',
    description: 'Estética tecnológica en cian eléctrico',
    content: 'SECTOR · 09',
    fontSize: 62,
    color: '#32ADE6',
    fontWeight: 700,
    letterSpacing: 9,
    align: 'center',
    offsetY: 0,
    fontFamily: '"JetBrains Mono", monospace',
    shadow: true,
    fadeIn: 0.3,
    fadeOut: 0.3,
  },
];

export type SoundCategory =
  | 'Todos'
  | 'Transiciones y Whoosh'
  | 'Impactos y Golpes'
  | 'Interfaz y UI'
  | 'Foley y Cotidiano'
  | 'Ambientes y Naturaleza'
  | 'Música y Acentos'
  | 'Radio y Señales';

export interface SoundEffectPreset {
  id: string;
  name: string;
  category: Exclude<SoundCategory, 'Todos'>;
  duration: number;
  description: string;
  synth:
    | 'whoosh-fast'
    | 'whoosh-deep'
    | 'whistle-air'
    | 'riser'
    | 'suckback'
    | 'glitch-sfx'
    | 'tape-rewind'
    | 'boom'
    | 'hit-punch'
    | 'sub-drop'
    | 'metal-clang'
    | 'taiko'
    | 'reverse-cymbal'
    | 'ui-click'
    | 'ui-chime'
    | 'ui-success'
    | 'ui-pop'
    | 'ui-error'
    | 'ui-scan'
    | 'type-key'
    | 'camera-shutter'
    | 'footsteps'
    | 'page-turn'
    | 'doorbell'
    | 'clock-tick'
    | 'coin-clink'
    | 'cork-pop'
    | 'rain'
    | 'wind'
    | 'ocean-waves'
    | 'thunder'
    | 'forest-crickets'
    | 'fireplace'
    | 'chord-positive'
    | 'chord-suspense'
    | 'drum-roll'
    | 'applause'
    | 'heartbeat'
    | 'laser'
    | 'radio-static'
    | 'censor-beep'
    | 'countdown'
    | 'siren';
}

export const SOUND_CATEGORIES: SoundCategory[] = [
  'Todos',
  'Transiciones y Whoosh',
  'Impactos y Golpes',
  'Interfaz y UI',
  'Foley y Cotidiano',
  'Ambientes y Naturaleza',
  'Música y Acentos',
  'Radio y Señales',
];

export const SOUND_EFFECT_PRESETS: SoundEffectPreset[] = [
  // Transiciones y Whoosh
  {
    id: 'sfx.whoosh-fast',
    name: 'Barrido rápido (Whoosh)',
    category: 'Transiciones y Whoosh',
    duration: 1.1,
    description: 'Paso de aire ágil para cortes y títulos',
    synth: 'whoosh-fast',
  },
  {
    id: 'sfx.whoosh-deep',
    name: 'Whoosh cinematográfico',
    category: 'Transiciones y Whoosh',
    duration: 1.6,
    description: 'Barrido grave con cola amplia de sala',
    synth: 'whoosh-deep',
  },
  {
    id: 'sfx.whistle-air',
    name: 'Silbido de aire corto',
    category: 'Transiciones y Whoosh',
    duration: 0.7,
    description: 'Movimiento veloz de cámara o flecha',
    synth: 'whistle-air',
  },
  {
    id: 'sfx.riser',
    name: 'Riser ascendente (Tensión)',
    category: 'Transiciones y Whoosh',
    duration: 2.8,
    description: 'Subida progresiva hasta el punto de corte',
    synth: 'riser',
  },
  {
    id: 'sfx.suckback',
    name: 'Barrido inverso (Suckback)',
    category: 'Transiciones y Whoosh',
    duration: 1.3,
    description: 'Aspiración inversa previa a un impacto',
    synth: 'suckback',
  },
  {
    id: 'sfx.glitch',
    name: 'Glitch digital corto',
    category: 'Transiciones y Whoosh',
    duration: 0.6,
    description: 'Interferencia electrónica rápida para transiciones',
    synth: 'glitch-sfx',
  },
  {
    id: 'sfx.tape-rewind',
    name: 'Cinta rebobinada',
    category: 'Transiciones y Whoosh',
    duration: 1.4,
    description: 'Efecto clásico de rebobinado de casete o VHS',
    synth: 'tape-rewind',
  },

  // Impactos y Golpes
  {
    id: 'sfx.boom',
    name: 'Impacto cinematográfico (Boom)',
    category: 'Impactos y Golpes',
    duration: 2.4,
    description: 'Golpe grave de tráiler con caída subgrave',
    synth: 'boom',
  },
  {
    id: 'sfx.hit-punch',
    name: 'Golpe seco de transición',
    category: 'Impactos y Golpes',
    duration: 0.8,
    description: 'Pegada contundente para cambios de plano',
    synth: 'hit-punch',
  },
  {
    id: 'sfx.sub-drop',
    name: 'Caída subgrave (Sub Drop)',
    category: 'Impactos y Golpes',
    duration: 2.2,
    description: 'Descenso limpio de bajas frecuencias',
    synth: 'sub-drop',
  },
  {
    id: 'sfx.metal-clang',
    name: 'Golpe metálico',
    category: 'Impactos y Golpes',
    duration: 1.5,
    description: 'Resonancia metálica percusiva',
    synth: 'metal-clang',
  },
  {
    id: 'sfx.taiko',
    name: 'Tambor taiko épico',
    category: 'Impactos y Golpes',
    duration: 1.8,
    description: 'Percusión profunda con cuerpo acústico',
    synth: 'taiko',
  },
  {
    id: 'sfx.reverse-cymbal',
    name: 'Plato invertido',
    category: 'Impactos y Golpes',
    duration: 2.0,
    description: 'Platillo en crescendo hacia el corte',
    synth: 'reverse-cymbal',
  },

  // Interfaz y UI
  {
    id: 'sfx.ui-click',
    name: 'Clic de botón limpio',
    category: 'Interfaz y UI',
    duration: 0.25,
    description: 'Toque sutil de interfaz o ratón',
    synth: 'ui-click',
  },
  {
    id: 'sfx.ui-chime',
    name: 'Notificación cristalina',
    category: 'Interfaz y UI',
    duration: 1.1,
    description: 'Campanilla suave de aviso en pantalla',
    synth: 'ui-chime',
  },
  {
    id: 'sfx.ui-success',
    name: 'Campanilla de éxito',
    category: 'Interfaz y UI',
    duration: 1.3,
    description: 'Arpegio ascendente luminoso de confirmación',
    synth: 'ui-success',
  },
  {
    id: 'sfx.ui-pop',
    name: 'Pop de burbuja',
    category: 'Interfaz y UI',
    duration: 0.35,
    description: 'Sonido simpático al aparecer gráficos o textos',
    synth: 'ui-pop',
  },
  {
    id: 'sfx.ui-error',
    name: 'Alerta de error',
    category: 'Interfaz y UI',
    duration: 0.6,
    description: 'Doble tono grave de advertencia',
    synth: 'ui-error',
  },
  {
    id: 'sfx.ui-scan',
    name: 'Escáner futurista',
    category: 'Interfaz y UI',
    duration: 1.4,
    description: 'Lectura biométrica o HUD tecnológico',
    synth: 'ui-scan',
  },
  {
    id: 'sfx.type-key',
    name: 'Tecla mecánica',
    category: 'Interfaz y UI',
    duration: 0.25,
    description: 'Pulsación táctil para animaciones de texto',
    synth: 'type-key',
  },

  // Foley y Cotidiano
  {
    id: 'sfx.camera-shutter',
    name: 'Obturador de cámara',
    category: 'Foley y Cotidiano',
    duration: 0.45,
    description: 'Disparo mecánico de cámara réflex',
    synth: 'camera-shutter',
  },
  {
    id: 'sfx.footsteps',
    name: 'Pasos sobre madera',
    category: 'Foley y Cotidiano',
    duration: 2.2,
    description: 'Secuencia rítmica de pisadas en interior',
    synth: 'footsteps',
  },
  {
    id: 'sfx.page-turn',
    name: 'Paso de página',
    category: 'Foley y Cotidiano',
    duration: 0.65,
    description: 'Roce suave de papel al pasar hoja',
    synth: 'page-turn',
  },
  {
    id: 'sfx.doorbell',
    name: 'Timbre de puerta',
    category: 'Foley y Cotidiano',
    duration: 1.6,
    description: 'Clásico ding-dong de entrada',
    synth: 'doorbell',
  },
  {
    id: 'sfx.clock-tick',
    name: 'Reloj tictac',
    category: 'Foley y Cotidiano',
    duration: 3.0,
    description: 'Segundero constante para escenas de espera',
    synth: 'clock-tick',
  },
  {
    id: 'sfx.coin-clink',
    name: 'Moneda metálica',
    category: 'Foley y Cotidiano',
    duration: 0.9,
    description: 'Brillo agudo de moneda o puntuación',
    synth: 'coin-clink',
  },
  {
    id: 'sfx.cork-pop',
    name: 'Descorche y burbujas',
    category: 'Foley y Cotidiano',
    duration: 1.2,
    description: 'Apertura festiva con efervescencia breve',
    synth: 'cork-pop',
  },

  // Ambientes y Naturaleza
  {
    id: 'sfx.rain',
    name: 'Lluvia suave',
    category: 'Ambientes y Naturaleza',
    duration: 4.0,
    description: 'Fondo continuo de lluvia fina',
    synth: 'rain',
  },
  {
    id: 'sfx.wind',
    name: 'Viento en montaña',
    category: 'Ambientes y Naturaleza',
    duration: 4.0,
    description: 'Ráfagas de viento atmosférico exterior',
    synth: 'wind',
  },
  {
    id: 'sfx.ocean',
    name: 'Olas del mar',
    category: 'Ambientes y Naturaleza',
    duration: 4.0,
    description: 'Vaivén suave de oleaje en la costa',
    synth: 'ocean-waves',
  },
  {
    id: 'sfx.thunder',
    name: 'Trueno lejano',
    category: 'Ambientes y Naturaleza',
    duration: 3.2,
    description: 'Estruendo atmosférico con eco grave',
    synth: 'thunder',
  },
  {
    id: 'sfx.forest',
    name: 'Noche en el bosque',
    category: 'Ambientes y Naturaleza',
    duration: 4.0,
    description: 'Grillos suaves y brisa nocturna',
    synth: 'forest-crickets',
  },
  {
    id: 'sfx.fireplace',
    name: 'Fuego de chimenea',
    category: 'Ambientes y Naturaleza',
    duration: 4.0,
    description: 'Crepitar cálido de madera encendida',
    synth: 'fireplace',
  },

  // Música y Acentos
  {
    id: 'sfx.chord-positive',
    name: 'Acorde de cierre positivo',
    category: 'Música y Acentos',
    duration: 2.2,
    description: 'Stinger armónico cálido para logotipos o finales',
    synth: 'chord-positive',
  },
  {
    id: 'sfx.chord-suspense',
    name: 'Acorde de suspense',
    category: 'Música y Acentos',
    duration: 2.6,
    description: 'Tensión sostenida menor para intriga',
    synth: 'chord-suspense',
  },
  {
    id: 'sfx.drum-roll',
    name: 'Redoble de caja y platillo',
    category: 'Música y Acentos',
    duration: 2.0,
    description: 'Redoble ascendente con remate final',
    synth: 'drum-roll',
  },
  {
    id: 'sfx.applause',
    name: 'Aplausos de público',
    category: 'Música y Acentos',
    duration: 3.5,
    description: 'Ovación de sala con textura densa',
    synth: 'applause',
  },
  {
    id: 'sfx.heartbeat',
    name: 'Latido de corazón',
    category: 'Música y Acentos',
    duration: 3.0,
    description: 'Pulsación doble dramática',
    synth: 'heartbeat',
  },
  {
    id: 'sfx.laser',
    name: 'Láser retro arcade',
    category: 'Música y Acentos',
    duration: 0.65,
    description: 'Disparo sintético de videojuego o ciencia ficción',
    synth: 'laser',
  },

  // Radio y Señales
  {
    id: 'sfx.radio-static',
    name: 'Estática de radio / Walkie',
    category: 'Radio y Señales',
    duration: 1.2,
    description: 'Chasquido de squelch y ruido de emisora',
    synth: 'radio-static',
  },
  {
    id: 'sfx.censor-beep',
    name: 'Bip de censura (1 kHz)',
    category: 'Radio y Señales',
    duration: 0.8,
    description: 'Tono puro estándar de televisión',
    synth: 'censor-beep',
  },
  {
    id: 'sfx.countdown',
    name: 'Pitido de cuenta atrás',
    category: 'Radio y Señales',
    duration: 3.0,
    description: 'Tres pulsos cortos más tono final largo',
    synth: 'countdown',
  },
  {
    id: 'sfx.siren',
    name: 'Sirena de emergencia',
    category: 'Radio y Señales',
    duration: 2.8,
    description: 'Oscilación modulada tipo alarma',
    synth: 'siren',
  },
];
