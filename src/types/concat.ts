export type ClipKind =
  | 'video'
  | 'audio'
  | 'image'
  | 'text'
  | 'shape'
  | 'layer'
  | 'soundLayer'
  | 'transition';

export interface MediaInfo {
  id: string;
  name: string;
  path: string;
  kind: 'video' | 'image' | 'audio';
  duration: number;
  width: number;
  height: number;
  hasAudio: boolean;
  peaks?: number[];
  waveform?: number[];
  thumbnail?: string;
}

export interface Track {
  id: string;
  name?: string;
  kind: 'video' | 'audio' | 'text' | 'overlay' | 'effect';
  muted: boolean;
  locked: boolean;
  hidden: boolean;
  solo?: boolean;
}

export interface AppliedEffect {
  id: string;
  packageId: string;
  name: string;
  enabled: boolean;
  params: Record<string, number | boolean | string>;
}

export interface TextProperties {
  content: string;
  fontSize: number;
  color: string;
  fontWeight: number;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: number;
  lineHeight?: number;
  shadow?: boolean;
  background?: string;
  fontFamily?: string;
}

export interface ShapeProperties {
  kind: string;
  fill: string;
  width: number;
  stroke?: string;
  strokeWidth?: number;
}

export interface CropRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface MaskProperties {
  source: {
    kind: 'shape';
    shape: string;
  };
  feather: number;
  invert: boolean;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  rotation?: number;
}

export interface MotionAnim {
  packageId: string;
  duration: number;
}

export interface ClipMotion {
  in?: MotionAnim;
  out?: MotionAnim;
  loop?: MotionAnim;
}

export interface ClipKeyframe {
  property: string;
  at: number; // offset from clip start in seconds
  value: number;
  ease?: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';
}

export interface Clip {
  id: string;
  trackId: string;
  mediaId?: string;
  name: string;
  kind: ClipKind;
  start: number;
  duration: number;
  sourceStart: number;
  volume: number;
  speed: number;
  opacity: number;
  muted: boolean;
  flipH: boolean;
  fadeIn: number;
  fadeOut: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
  text?: TextProperties;
  shape?: ShapeProperties;
  videoEffects: AppliedEffect[];
  filters: AppliedEffect[];
  audioEffects?: AppliedEffect[];
  crop?: CropRect;
  masks: MaskProperties[];
  motion?: ClipMotion;
  keys: ClipKeyframe[];
  transitionPackageId?: string;
  disabled?: boolean;
  audioRole?: 'Diálogos' | 'Efectos' | 'Música';
  videoRole?: 'Vídeo' | 'Títulos';
  compoundClips?: Clip[];
  compoundType?: 'compound' | 'multicam';
}

export type TimelineBackground =
  | { kind: 'color'; color: string }
  | { kind: 'blur'; amount: number };

export type CoverConfig =
  | { kind: 'frame'; time: number }
  | { kind: 'picture'; path: string };

export interface ProjectView {
  id: string;
  path: string;
  name: string;
  width: number;
  height: number;
  rateNum: number;
  rateDen: number;
  canUndo: boolean;
  canRedo: boolean;
  media: MediaInfo[];
  tracks: Track[];
  clips: Clip[];
  timelineId: string;
  background: TimelineBackground;
  cover: CoverConfig;
  duration: number;
  updatedAt: number;
}

export interface ProjectSummary {
  id: string;
  path: string;
  name: string;
  width: number;
  height: number;
  duration: number;
  clipCount: number;
  updatedAt: number;
  thumbnail?: string;
}

export type PackageKind = 'effect' | 'filter' | 'audio' | 'transition';

export interface ParamInfo {
  key: string;
  label: string;
  type: 'float' | 'int' | 'bool' | 'enum' | 'color' | 'wheel' | 'curve' | string;
  min?: number;
  max?: number;
  default?: number | boolean | string;
  step?: number;
  unit?: string;
  values?: (string | number)[];
  labels?: string[];
}

export interface PackageInfo {
  id: string;
  name: string;
  kind: PackageKind;
  category: string;
  description: string;
  intensity: boolean | string;
  params: ParamInfo[];
}

export interface StickerLook {
  id: string;
  name: string;
  path: string;
  fill?: boolean;
  stroke?: boolean;
}

export interface ModelInfo {
  id: string;
  name: string;
  group: 'captions' | 'speech';
  sizeBytes: number;
  description: string;
  installed: boolean;
  downloading?: boolean;
  progress?: number;
}

export interface CaptionSegment {
  id: string;
  start: number;
  end: number;
  text: string;
}

export interface AspectPreset {
  id: string;
  label: string;
  ratio: string;
  width: number;
  height: number;
}

export interface ExportPreset {
  id: string;
  label: string;
  sublabel: string;
  scale: number;
  fps: number;
  bitrate: number;
}

export type EditorPanel =
  | 'none'
  | 'aspect'
  | 'background'
  | 'cover'
  | 'speed'
  | 'volume'
  | 'opacity'
  | 'fade'
  | 'crop'
  | 'mask'
  | 'animation'
  | 'text'
  | 'stickers'
  | 'filters'
  | 'effects'
  | 'audioEffects'
  | 'transitions'
  | 'captions'
  | 'speech'
  | 'voiceover';
