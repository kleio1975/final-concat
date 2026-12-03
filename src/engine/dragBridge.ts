import type { SoundEffectPreset, TitlePreset } from '../data/titlesAndSounds';
import type { MediaInfo, PackageInfo } from '../types/concat';

export type DragPayload =
  | { kind: 'sfx'; data: SoundEffectPreset }
  | { kind: 'title'; data: TitlePreset }
  | { kind: 'media'; data: MediaInfo }
  | { kind: 'package'; data: PackageInfo };

let currentDrag: DragPayload | null = null;

export function setActiveDrag(payload: DragPayload) {
  currentDrag = payload;
}

export function getActiveDrag(): DragPayload | null {
  return currentDrag;
}

export function clearActiveDrag() {
  currentDrag = null;
}

export function writeDragData(dt: DataTransfer, payload: DragPayload) {
  setActiveDrag(payload);
  dt.effectAllowed = 'copy';
  const mime =
    payload.kind === 'sfx'
      ? 'application/x-concat-sfx'
      : payload.kind === 'title'
      ? 'application/x-concat-title'
      : payload.kind === 'media'
      ? 'application/x-concat-media'
      : 'application/x-concat-package';
  const raw = JSON.stringify(payload.data);
  try {
    dt.setData(mime, raw);
  } catch {
    // ignore unsupported custom MIME in restricted environments
  }
  try {
    dt.setData('text/plain', JSON.stringify({ __concatDrag: payload.kind, data: payload.data }));
  } catch {
    // ignore
  }
}

export function hasConcatDrag(dt: DataTransfer | null | undefined): boolean {
  if (currentDrag) return true;
  if (!dt?.types) return false;
  const types = Array.from(dt.types);
  return (
    types.includes('application/x-concat-sfx') ||
    types.includes('application/x-concat-title') ||
    types.includes('application/x-concat-media') ||
    types.includes('application/x-concat-package') ||
    types.includes('text/plain')
  );
}

export function getConcatDragKind(dt: DataTransfer | null | undefined): DragPayload['kind'] | null {
  if (currentDrag) return currentDrag.kind;
  if (!dt?.types) return null;
  const types = Array.from(dt.types);
  if (types.includes('application/x-concat-sfx')) return 'sfx';
  if (types.includes('application/x-concat-title')) return 'title';
  if (types.includes('application/x-concat-package')) return 'package';
  if (types.includes('application/x-concat-media')) return 'media';
  return null;
}

export function readDragPayload(dt: DataTransfer | null | undefined): DragPayload | null {
  if (dt) {
    const pairs: Array<[string, DragPayload['kind']]> = [
      ['application/x-concat-package', 'package'],
      ['application/x-concat-title', 'title'],
      ['application/x-concat-sfx', 'sfx'],
      ['application/x-concat-media', 'media'],
    ];
    for (const [mime, kind] of pairs) {
      try {
        const raw = dt.getData(mime);
        if (raw) {
          return { kind, data: JSON.parse(raw) } as DragPayload;
        }
      } catch {
        // try next
      }
    }
    try {
      const plain = dt.getData('text/plain');
      if (plain && plain.includes('__concatDrag')) {
        const parsed = JSON.parse(plain) as { __concatDrag?: DragPayload['kind']; data?: unknown };
        if (parsed.__concatDrag && parsed.data) {
          return { kind: parsed.__concatDrag, data: parsed.data } as DragPayload;
        }
      }
    } catch {
      // fall through to in-memory drag
    }
  }
  return currentDrag;
}
