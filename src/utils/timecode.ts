import type { AspectPreset, ClipKind, ExportPreset, StickerLook } from '../types/concat';

export function formatSmpteTimecode(seconds: number, fps = 30): string {
  const s = Math.max(0, seconds);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = Math.floor(s % 60);
  const frames = Math.floor((s % 1) * fps) % fps;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

export function formatTimecode(seconds: number): string {
  const s = Math.max(0, seconds);
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  const tenths = Math.floor((s % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function formatShortTimecode(seconds: number): string {
  const s = Math.max(0, seconds);
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatSecondsLabel(seconds: number): string {
  if (seconds < 10) return `${seconds.toFixed(1)}s`;
  return `${Math.round(seconds)}s`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function formatRelativeDate(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Ahora mismo';
  if (mins < 60) return `Hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Hace ${hrs} h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `Hace ${days} d`;
  return new Date(timestamp).toLocaleDateString('es-ES');
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;
}

export interface KindPalette {
  color: string;
  well: string;
  label: string;
}

export const KIND_COLORS: Record<ClipKind | 'filter' | 'effect', KindPalette> = {
  video: { color: '#3568A4', well: '#234B7A', label: 'Vídeo' },
  audio: { color: '#279B61', well: '#165536', label: 'Audio' },
  soundLayer: { color: '#279B61', well: '#165536', label: 'Audio' },
  image: { color: '#3B7EA1', well: '#1F4961', label: 'Imagen' },
  text: { color: '#8944C2', well: '#5A2D82', label: 'Título' },
  filter: { color: '#5E5CE6', well: '#2A2959', label: 'Color' },
  effect: { color: '#FF9F0A', well: '#4A310A', label: 'Efecto' },
  layer: { color: '#BF5AF2', well: '#48215E', label: 'Ajuste' },
  transition: { color: '#8E8E93', well: '#3A3A3F', label: 'Transición' },
  shape: { color: '#32ADE6', well: '#1B4961', label: 'Generador' },
};

export const ASPECT_PRESETS: AspectPreset[] = [
  { id: '9:16', label: '9:16', ratio: 'Vertical', width: 1080, height: 1920 },
  { id: '16:9', label: '16:9', ratio: 'Panorámico', width: 1920, height: 1080 },
  { id: '1:1', label: '1:1', ratio: 'Cuadrado', width: 1080, height: 1080 },
  { id: '4:5', label: '4:5', ratio: 'Retrato', width: 1080, height: 1350 },
  { id: '21:9', label: '21:9', ratio: 'Cine', width: 2560, height: 1080 },
];

export const EXPORT_PRESETS: ExportPreset[] = [
  { id: '720p', label: '720p HD', sublabel: 'Rápido y ligero', scale: 720, fps: 30, bitrate: 5_000_000 },
  { id: '1080p', label: '1080p Full HD', sublabel: 'Equilibrio óptimo', scale: 1080, fps: 30, bitrate: 10_000_000 },
  { id: '4k', label: '4K Ultra HD', sublabel: 'Máxima nitidez', scale: 2160, fps: 60, bitrate: 24_000_000 },
];

export const BACKGROUND_SWATCHES = [
  '#000000',
  '#141418',
  '#1F2430',
  '#2D1B2E',
  '#102A26',
  '#2B1D14',
  '#FFFFFF',
  '#CBF53F',
  '#3373D1',
  '#CF5A99',
];

export const TEXT_COLOR_SWATCHES = [
  '#FFFFFF',
  '#000000',
  '#CBF53F',
  '#FF453A',
  '#FFB340',
  '#30D158',
  '#3373D1',
  '#CF5A99',
  '#9F63D6',
  '#5AC8FA',
];

// 15 SVG sticker/shape paths on a 24x24 viewBox matching Stickers.kt
export const STICKER_LOOKS: StickerLook[] = [
  { id: 'square', name: 'Cuadrado', path: 'M4 4 H20 V20 H4 Z', fill: true },
  { id: 'rounded', name: 'Redondeado', path: 'M7 4 H17 A3 3 0 0 1 20 7 V17 A3 3 0 0 1 17 20 H7 A3 3 0 0 1 4 17 V7 A3 3 0 0 1 7 4 Z', fill: true },
  { id: 'circle', name: 'Círculo', path: 'M12 3 A9 9 0 1 1 11.99 3 Z', fill: true },
  { id: 'ring', name: 'Anillo', path: 'M12 3 A9 9 0 1 1 11.99 3 Z', stroke: true },
  { id: 'triangle', name: 'Triángulo', path: 'M12 3 L21 19 H3 Z', fill: true },
  { id: 'pentagon', name: 'Pentágono', path: 'M12 3 L20.6 9.2 L17.3 19.3 H6.7 L3.4 9.2 Z', fill: true },
  { id: 'polygon', name: 'Hexágono', path: 'M12 2.5 L20.2 7.25 V16.75 L12 21.5 L3.8 16.75 V7.25 Z', fill: true },
  { id: 'star', name: 'Estrella', path: 'M12 2.5 L14.9 8.4 L21.4 9.3 L16.7 13.9 L17.8 20.4 L12 17.3 L6.2 20.4 L7.3 13.9 L2.6 9.3 L9.1 8.4 Z', fill: true },
  { id: 'heart', name: 'Corazón', path: 'M12 20.5 C12 20.5 3.5 14.8 3.5 8.8 C3.5 5.9 5.8 3.8 8.4 3.8 C10.1 3.8 11.4 4.7 12 6 C12.6 4.7 13.9 3.8 15.6 3.8 C18.2 3.8 20.5 5.9 20.5 8.8 C20.5 14.8 12 20.5 12 20.5 Z', fill: true },
  { id: 'pill', name: 'Cápsula', path: 'M7 6 H17 A6 6 0 0 1 17 18 H7 A6 6 0 0 1 7 6 Z', fill: true },
  { id: 'parallelogram', name: 'Inclinado', path: 'M7 5 H21 L17 19 H3 Z', fill: true },
  { id: 'trapezoid', name: 'Trapecio', path: 'M7 5 H17 L21 19 H3 Z', fill: true },
  { id: 'line', name: 'Línea', path: 'M3 12 H21', stroke: true },
  { id: 'arrow', name: 'Flecha', path: 'M3 12 H19 M14 7 L20 12 L14 17', stroke: true },
  { id: 'double-arrow', name: 'Doble flecha', path: 'M4 12 H20 M8 7 L3 12 L8 17 M16 7 L21 12 L16 17', stroke: true },
];
