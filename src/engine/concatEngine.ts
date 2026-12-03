import { CATALOGUE_PACKAGES } from '../data/catalogue';
import type {
  AppliedEffect,
  CaptionSegment,
  Clip,
  ClipKind,
  CoverConfig,
  MediaInfo,
  ModelInfo,
  PackageInfo,
  PackageKind,
  ProjectSummary,
  ProjectView,
  TimelineBackground,
  Track,
} from '../types/concat';
import { clamp, generateId } from '../utils/timecode';

const STORAGE_PROJECTS_KEY = 'concat_web_projects_v1';
const STORAGE_MODELS_KEY = 'concat_web_models_v1';

const DEFAULT_MODELS: ModelInfo[] = [
  {
    id: 'whisper-tiny.en',
    name: 'Subtítulos · Rápido (Ligero)',
    group: 'captions',
    sizeBytes: 78_000_000,
    description: 'Reconocimiento de voz rápido en dispositivo para cortes preliminares.',
    installed: true,
  },
  {
    id: 'whisper-base',
    name: 'Subtítulos · Base (Multilingüe)',
    group: 'captions',
    sizeBytes: 148_000_000,
    description: 'Equilibrio entre velocidad y precisión en más de 90 idiomas incluido español.',
    installed: false,
  },
  {
    id: 'whisper-small',
    name: 'Subtítulos · Alta precisión',
    group: 'captions',
    sizeBytes: 488_000_000,
    description: 'Puntuación precisa y mejor detección en clips con ruido ambiente.',
    installed: false,
  },
  {
    id: 'tts-system',
    name: 'Locución · Voz Estudio Clara',
    group: 'speech',
    sizeBytes: 42_000_000,
    description: 'Voz narrativa lista al instante sin descargas previas.',
    installed: true,
  },
  {
    id: 'tts-chatterbox',
    name: 'Locución · Expresiva Pro',
    group: 'speech',
    sizeBytes: 620_000_000,
    description: 'Cadencia natural y presencia cálida de estudio para locuciones.',
    installed: false,
  },
];

function computeDuration(clips: Clip[]): number {
  let maxEnd = 0;
  for (const c of clips) {
    maxEnd = Math.max(maxEnd, c.start + c.duration);
  }
  return maxEnd;
}

function makeDefaultParams(pkg: PackageInfo): Record<string, number | boolean | string> {
  const params: Record<string, number | boolean | string> = {};
  for (const p of pkg.params) {
    if (p.default !== undefined) {
      params[p.key] = p.default;
    } else if (p.type === 'bool') {
      params[p.key] = false;
    } else if (p.type === 'enum' && p.values && p.values.length > 0) {
      params[p.key] = p.values[0];
    } else if (p.min !== undefined && p.max !== undefined) {
      params[p.key] = (p.min + p.max) / 2;
    } else {
      params[p.key] = 0.5;
    }
  }
  if (params.intensity === undefined && pkg.intensity) {
    params.intensity = 1.0;
  }
  return params;
}

export function createStarterDemoProject(): ProjectView {
  const id = generateId('proj');
  const mainTrackId = generateId('trk');
  const overlayTrackId = generateId('trk');
  const audioTrackId = generateId('trk');

  const m1: MediaInfo = {
    id: 'demo_media_1',
    name: 'Cañón Dorado.mp4',
    path: 'demo://city-dusk',
    kind: 'video',
    duration: 4.5,
    width: 1920,
    height: 1080,
    hasAudio: true,
    thumbnail: '/assets/fcp_sample_a.jpg',
    peaks: Array.from({ length: 32 }, (_, i) => Number((0.25 + 0.55 * Math.abs(Math.sin(i * 0.45))).toFixed(2))),
  };
  const m2: MediaInfo = {
    id: 'demo_media_2',
    name: 'Cima Alpina.mp4',
    path: 'demo://neon-rooftop',
    kind: 'video',
    duration: 4.0,
    width: 1920,
    height: 1080,
    hasAudio: true,
    thumbnail: '/assets/fcp_sample_b.jpg',
    peaks: Array.from({ length: 32 }, (_, i) => Number((0.3 + 0.5 * Math.abs(Math.cos(i * 0.37))).toFixed(2))),
  };
  const m3: MediaInfo = {
    id: 'demo_audio_1',
    name: 'Ritmo Base 118bpm.wav',
    path: 'demo://pulse-beat',
    kind: 'audio',
    duration: 8.5,
    width: 0,
    height: 0,
    hasAudio: true,
    peaks: Array.from({ length: 48 }, (_, i) =>
      Number((i % 4 === 0 ? 0.92 : 0.35 + 0.3 * Math.abs(Math.sin(i * 0.7))).toFixed(2))
    ),
  };

  const clips: Clip[] = [
    {
      id: generateId('clip'),
      trackId: mainTrackId,
      mediaId: m1.id,
      name: 'Cañón Dorado',
      kind: 'video',
      start: 0,
      duration: 4.5,
      sourceStart: 0,
      volume: 1,
      speed: 1,
      opacity: 1,
      muted: false,
      flipH: false,
      fadeIn: 0.3,
      fadeOut: 0,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      videoEffects: [],
      filters: [],
      audioEffects: [],
      masks: [],
      keys: [],
    },
    {
      id: generateId('clip'),
      trackId: mainTrackId,
      mediaId: m2.id,
      name: 'Cima Alpina',
      kind: 'video',
      start: 4.5,
      duration: 4.0,
      sourceStart: 0,
      volume: 1,
      speed: 1,
      opacity: 1,
      muted: false,
      flipH: false,
      fadeIn: 0,
      fadeOut: 0.4,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      videoEffects: [],
      filters: [],
      audioEffects: [],
      masks: [],
      keys: [],
    },
    {
      id: generateId('clip'),
      trackId: overlayTrackId,
      name: 'FINAL CUT PRO',
      kind: 'text',
      start: 0.6,
      duration: 3.4,
      sourceStart: 0,
      volume: 1,
      speed: 1,
      opacity: 1,
      muted: false,
      flipH: false,
      fadeIn: 0.25,
      fadeOut: 0.25,
      scale: 1,
      offsetX: 0,
      offsetY: -0.18,
      rotation: 0,
      text: {
        content: 'FINAL CUT PRO',
        fontSize: 64,
        color: '#CBF53F',
        fontWeight: 700,
        align: 'center',
        shadow: true,
      },
      videoEffects: [],
      filters: [],
      masks: [],
      keys: [],
    },
    {
      id: generateId('clip'),
      trackId: audioTrackId,
      mediaId: m3.id,
      name: 'Ritmo Base 118bpm',
      kind: 'audio',
      start: 0,
      duration: 8.5,
      sourceStart: 0,
      volume: 0.72,
      speed: 1,
      opacity: 1,
      muted: false,
      flipH: false,
      fadeIn: 0.2,
      fadeOut: 0.6,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      videoEffects: [],
      filters: [],
      audioEffects: [],
      masks: [],
      keys: [],
    },
  ];

  return {
    id,
    path: `concat://${id}`,
    name: 'Proyecto sin título',
    width: 1920,
    height: 1080,
    rateNum: 30,
    rateDen: 1,
    canUndo: false,
    canRedo: false,
    media: [m1, m2, m3],
    tracks: [
      { id: audioTrackId, name: 'Audio', kind: 'audio', muted: false, locked: false, hidden: false },
      { id: mainTrackId, name: 'Vídeo principal', kind: 'video', muted: false, locked: false, hidden: false },
      { id: overlayTrackId, name: 'Títulos', kind: 'text', muted: false, locked: false, hidden: false },
    ],
    clips,
    timelineId: generateId('tl'),
    background: { kind: 'color', color: '#000000' },
    cover: { kind: 'frame', time: 1.2 },
    duration: computeDuration(clips),
    updatedAt: Date.now(),
  };
}

function loadStoredProjects(): Record<string, ProjectView> {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (!raw) {
      const starter = createStarterDemoProject();
      const map = { [starter.id]: starter };
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(map));
      return map;
    }
    const parsed = JSON.parse(raw) as Record<string, ProjectView>;
    if (!parsed || typeof parsed !== 'object') return {};
    // Ensure existing demo media items also show the real sample thumbnails
    for (const proj of Object.values(parsed)) {
      for (const m of proj.media ?? []) {
        if (m.id === 'demo_media_1' && !m.thumbnail) m.thumbnail = '/assets/fcp_sample_a.jpg';
        if (m.id === 'demo_media_2' && !m.thumbnail) m.thumbnail = '/assets/fcp_sample_b.jpg';
      }
    }
    return parsed;
  } catch {
    const starter = createStarterDemoProject();
    return { [starter.id]: starter };
  }
}

function saveStoredProjects(map: Record<string, ProjectView>) {
  try {
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export class ConcatEngine {
  private projects: Record<string, ProjectView>;
  private undoStack: string[] = [];
  private redoStack: string[] = [];

  constructor() {
    this.projects = loadStoredProjects();
  }

  listProjects(): ProjectSummary[] {
    return Object.values(this.projects)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((p) => {
        const firstThumb = p.media.find((m) => m.thumbnail)?.thumbnail;
        return {
          id: p.id,
          path: p.path,
          name: p.name,
          width: p.width,
          height: p.height,
          duration: p.duration,
          clipCount: p.clips.length,
          updatedAt: p.updatedAt,
          thumbnail: firstThumb,
        };
      });
  }

  getProject(id: string): ProjectView | null {
    const p = this.projects[id];
    if (!p) return null;
    return this.cloneWithStacks(p);
  }

  createProject(name: string, width: number, height: number): ProjectView {
    const id = generateId('proj');
    const audioTrackId = generateId('trk');
    const mainTrackId = generateId('trk');
    const overlayTrackId = generateId('trk');
    const proj: ProjectView = {
      id,
      path: `concat://${id}`,
      name: name.trim() || 'Proyecto sin título',
      width,
      height,
      rateNum: 30,
      rateDen: 1,
      canUndo: false,
      canRedo: false,
      media: [],
      tracks: [
        { id: audioTrackId, name: 'Audio', kind: 'audio', muted: false, locked: false, hidden: false },
        { id: mainTrackId, name: 'Vídeo principal', kind: 'video', muted: false, locked: false, hidden: false },
        { id: overlayTrackId, name: 'Títulos', kind: 'text', muted: false, locked: false, hidden: false },
      ],
      clips: [],
      timelineId: generateId('tl'),
      background: { kind: 'color', color: '#000000' },
      cover: { kind: 'frame', time: 0 },
      duration: 0,
      updatedAt: Date.now(),
    };
    this.projects[id] = proj;
    saveStoredProjects(this.projects);
    this.undoStack = [];
    this.redoStack = [];
    return this.cloneWithStacks(proj);
  }

  renameProject(id: string, name: string) {
    const p = this.projects[id];
    if (!p) return;
    p.name = name.trim() || p.name;
    p.updatedAt = Date.now();
    saveStoredProjects(this.projects);
  }

  duplicateProject(id: string): ProjectView | null {
    const src = this.projects[id];
    if (!src) return null;
    const copy = JSON.parse(JSON.stringify(src)) as ProjectView;
    const newId = generateId('proj');
    copy.id = newId;
    copy.path = `concat://${newId}`;
    copy.name = `${src.name} (Copia)`;
    copy.updatedAt = Date.now();
    copy.canUndo = false;
    copy.canRedo = false;
    this.projects[newId] = copy;
    saveStoredProjects(this.projects);
    return copy;
  }

  deleteProject(id: string) {
    delete this.projects[id];
    saveStoredProjects(this.projects);
  }

  resetHistory() {
    this.undoStack = [];
    this.redoStack = [];
  }

  private cloneWithStacks(p: ProjectView): ProjectView {
    const copy = JSON.parse(JSON.stringify(p)) as ProjectView;
    copy.canUndo = this.undoStack.length > 0;
    copy.canRedo = this.redoStack.length > 0;
    copy.duration = computeDuration(copy.clips);
    return copy;
  }

  private mutate(projectId: string, fn: (p: ProjectView) => void): ProjectView | null {
    const curr = this.projects[projectId];
    if (!curr) return null;
    this.undoStack.push(JSON.stringify(curr));
    if (this.undoStack.length > 60) this.undoStack.shift();
    this.redoStack = [];

    const next = JSON.parse(JSON.stringify(curr)) as ProjectView;
    fn(next);
    next.duration = computeDuration(next.clips);
    next.updatedAt = Date.now();
    this.projects[projectId] = next;
    saveStoredProjects(this.projects);
    return this.cloneWithStacks(next);
  }

  undo(projectId: string): ProjectView | null {
    const prevStr = this.undoStack.pop();
    if (!prevStr) return this.getProject(projectId);
    const curr = this.projects[projectId];
    if (curr) this.redoStack.push(JSON.stringify(curr));
    const restored = JSON.parse(prevStr) as ProjectView;
    restored.updatedAt = Date.now();
    this.projects[projectId] = restored;
    saveStoredProjects(this.projects);
    return this.cloneWithStacks(restored);
  }

  redo(projectId: string): ProjectView | null {
    const nextStr = this.redoStack.pop();
    if (!nextStr) return this.getProject(projectId);
    const curr = this.projects[projectId];
    if (curr) this.undoStack.push(JSON.stringify(curr));
    const restored = JSON.parse(nextStr) as ProjectView;
    restored.updatedAt = Date.now();
    this.projects[projectId] = restored;
    saveStoredProjects(this.projects);
    return this.cloneWithStacks(restored);
  }

  private ensureMainTrack(p: ProjectView): Track {
    let main = p.tracks.find((t) => t.kind === 'video');
    if (!main) {
      main = { id: generateId('trk'), name: 'Vídeo principal', kind: 'video', muted: false, locked: false, hidden: false };
      p.tracks.push(main);
    }
    return main;
  }

  private findOrCreateTrackAbove(p: ProjectView, kind: Track['kind']): Track {
    const existing = [...p.tracks].reverse().find((t) => t.kind === kind);
    if (existing) return existing;
    const t: Track = {
      id: generateId('trk'),
      name: kind === 'audio' ? 'Audio' : kind === 'text' ? 'Títulos' : 'Ajustes',
      kind,
      muted: false,
      locked: false,
      hidden: false,
    };
    if (kind === 'audio') {
      p.tracks.unshift(t);
    } else {
      p.tracks.push(t);
    }
    return t;
  }

  private nonOverlappingStart(clips: Clip[], trackId: string, desiredStart: number, duration: number): number {
    const onTrack = clips.filter((c) => c.trackId === trackId).sort((a, b) => a.start - b.start);
    let pos = Math.max(0, desiredStart);
    for (const c of onTrack) {
      if (pos + duration <= c.start + 0.001) break;
      if (pos < c.start + c.duration - 0.001) {
        pos = c.start + c.duration;
      }
    }
    return Number(pos.toFixed(3));
  }

  addClipsInSequence(projectId: string, mediaItems: MediaInfo[]): { project: ProjectView | null; lastClipId?: string } {
    let lastClipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const mainTrack = this.ensureMainTrack(p);
      for (const m of mediaItems) {
        if (!p.media.some((x) => x.id === m.id)) p.media.push(m);
        if (m.kind === 'audio') {
          const audTrack = this.findOrCreateTrackAbove(p, 'audio');
          const start = this.nonOverlappingStart(p.clips, audTrack.id, 0, m.duration);
          const clip = this.makeMediaClip(m, audTrack.id, start);
          p.clips.push(clip);
          lastClipId = clip.id;
        } else {
          const mainEnd = p.clips
            .filter((c) => c.trackId === mainTrack.id)
            .reduce((acc, c) => Math.max(acc, c.start + c.duration), 0);
          const clip = this.makeMediaClip(m, mainTrack.id, mainEnd);
          p.clips.push(clip);
          lastClipId = clip.id;
        }
      }
    });
    return { project, lastClipId };
  }

  insertClipInPrimary(projectId: string, media: MediaInfo, at: number): { project: ProjectView | null; clipId?: string } {
    let clipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      if (!p.media.some((x) => x.id === media.id)) p.media.push(media);
      if (media.kind === 'audio') {
        const audTrack = this.findOrCreateTrackAbove(p, 'audio');
        const start = this.nonOverlappingStart(p.clips, audTrack.id, Math.max(0, at), media.duration);
        const clip = this.makeMediaClip(media, audTrack.id, start);
        p.clips.push(clip);
        clipId = clip.id;
        return;
      }
      const mainTrack = this.ensureMainTrack(p);
      const insertAt = Math.max(0, Number(at.toFixed(3)));
      const newClip = this.makeMediaClip(media, mainTrack.id, insertAt);
      const shift = newClip.duration;
      // If insertAt falls inside an existing clip, split it first
      const splitTarget = p.clips.find(
        (c) => c.trackId === mainTrack.id && c.kind !== 'transition' && insertAt > c.start + 0.15 && insertAt < c.start + c.duration - 0.15
      );
      if (splitTarget) {
        const leftDur = Number((insertAt - splitTarget.start).toFixed(3));
        const right = JSON.parse(JSON.stringify(splitTarget)) as Clip;
        right.id = generateId('clip');
        right.start = insertAt;
        right.duration = Number((splitTarget.duration - leftDur).toFixed(3));
        right.sourceStart = Number((splitTarget.sourceStart + leftDur * Math.abs(splitTarget.speed)).toFixed(3));
        splitTarget.duration = leftDur;
        p.clips.push(right);
      }
      for (const c of p.clips) {
        if (c.trackId === mainTrack.id && c.start >= insertAt - 0.01) {
          c.start = Number((c.start + shift).toFixed(3));
        }
      }
      p.clips.push(newClip);
      clipId = newClip.id;
    });
    return { project, clipId };
  }

  overwriteClipInPrimary(projectId: string, media: MediaInfo, at: number): { project: ProjectView | null; clipId?: string } {
    let clipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      if (!p.media.some((x) => x.id === media.id)) p.media.push(media);
      const targetTrack = media.kind === 'audio' ? this.findOrCreateTrackAbove(p, 'audio') : this.ensureMainTrack(p);
      const start = Math.max(0, Number(at.toFixed(3)));
      const newClip = this.makeMediaClip(media, targetTrack.id, start);
      const end = start + newClip.duration;
      p.clips = p.clips.filter(
        (c) => !(c.trackId === targetTrack.id && c.kind !== 'transition' && c.start >= start - 0.05 && c.start + c.duration <= end + 0.05)
      );
      p.clips.push(newClip);
      clipId = newClip.id;
    });
    return { project, clipId };
  }

  addOverlayClip(projectId: string, media: MediaInfo, at: number): { project: ProjectView | null; clipId?: string } {
    let clipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      if (!p.media.some((x) => x.id === media.id)) p.media.push(media);
      const isAudio = media.kind === 'audio';
      const targetKind: Track['kind'] = isAudio ? 'audio' : 'overlay';
      // Find a track where it fits at `at` or create a new one
      const candidateTracks = p.tracks.filter((t) => t.kind === targetKind);
      let track = candidateTracks.find((t) => {
        const overlapping = p.clips.some(
          (c) => c.trackId === t.id && !(at + media.duration <= c.start + 0.01 || at >= c.start + c.duration - 0.01)
        );
        return !overlapping;
      });
      if (!track) {
        track = {
          id: generateId('trk'),
          name: isAudio ? 'Audio' : 'Superposición',
          kind: targetKind,
          muted: false,
          locked: false,
          hidden: false,
        };
        if (isAudio) {
          let insertIdx = 0;
          for (let i = 0; i < p.tracks.length; i++) {
            if (p.tracks[i].kind === 'audio') insertIdx = i + 1;
          }
          p.tracks.splice(insertIdx, 0, track);
        } else {
          p.tracks.push(track);
        }
      }
      const clip = this.makeMediaClip(media, track.id, Math.max(0, at));
      if (!isAudio) {
        clip.scale = 0.65;
      }
      p.clips.push(clip);
      clipId = clip.id;
    });
    return { project, clipId };
  }

  private makeMediaClip(m: MediaInfo, trackId: string, start: number): Clip {
    const kind: ClipKind = m.kind === 'audio' ? 'audio' : m.kind === 'image' ? 'image' : 'video';
    return {
      id: generateId('clip'),
      trackId,
      mediaId: m.id,
      name: m.name.replace(/\.[^/.]+$/, ''),
      kind,
      start: Number(start.toFixed(3)),
      duration: Math.max(0.5, Number(m.duration.toFixed(3))),
      sourceStart: 0,
      volume: 1,
      speed: 1,
      opacity: 1,
      muted: false,
      flipH: false,
      fadeIn: 0,
      fadeOut: 0,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      videoEffects: [],
      filters: [],
      audioEffects: [],
      masks: [],
      keys: [],
    };
  }

  addTextClip(
    projectId: string,
    at: number,
    content = 'Doble clic para editar',
    opts?: {
      name?: string;
      fontSize?: number;
      color?: string;
      fontWeight?: number;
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
  ): { project: ProjectView | null; clipId?: string } {
    let clipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const track = this.findOrCreateTrackAbove(p, 'text');
      const dur = opts?.duration ?? 3.0;
      const start = this.nonOverlappingStart(p.clips, track.id, at, dur);
      const clip: Clip = {
        id: generateId('clip'),
        trackId: track.id,
        name: opts?.name || content.split('\n')[0]?.slice(0, 24) || 'Título',
        kind: 'text',
        start,
        duration: dur,
        sourceStart: 0,
        volume: 1,
        speed: 1,
        opacity: 1,
        muted: false,
        flipH: false,
        fadeIn: opts?.fadeIn ?? 0.2,
        fadeOut: opts?.fadeOut ?? 0.2,
        scale: 1,
        offsetX: opts?.offsetX ?? 0,
        offsetY: opts?.offsetY ?? 0,
        rotation: 0,
        text: {
          content,
          fontSize: opts?.fontSize ?? 58,
          color: opts?.color ?? '#FFFFFF',
          fontWeight: opts?.fontWeight ?? 700,
          align: opts?.align ?? 'center',
          letterSpacing: opts?.letterSpacing,
          lineHeight: opts?.lineHeight,
          shadow: opts?.shadow ?? true,
          background: opts?.background,
          fontFamily: opts?.fontFamily,
        },
        videoEffects: [],
        filters: [],
        masks: [],
        keys: [],
      };
      p.clips.push(clip);
      clipId = clip.id;
    });
    return { project, clipId };
  }

  addStickerClip(projectId: string, at: number, shapeKind: string, fill = '#CBF53F'): { project: ProjectView | null; clipId?: string } {
    let clipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const track = this.findOrCreateTrackAbove(p, 'overlay');
      const dur = 3.0;
      const start = this.nonOverlappingStart(p.clips, track.id, at, dur);
      const clip: Clip = {
        id: generateId('clip'),
        trackId: track.id,
        name: shapeKind[0].toUpperCase() + shapeKind.slice(1),
        kind: 'shape',
        start,
        duration: dur,
        sourceStart: 0,
        volume: 1,
        speed: 1,
        opacity: 1,
        muted: false,
        flipH: false,
        fadeIn: 0,
        fadeOut: 0,
        scale: 0.45,
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        shape: {
          kind: shapeKind,
          fill,
          width: 420,
          stroke: fill,
          strokeWidth: 8,
        },
        videoEffects: [],
        filters: [],
        masks: [],
        keys: [],
      };
      p.clips.push(clip);
      clipId = clip.id;
    });
    return { project, clipId };
  }

  addAdjustmentLayer(projectId: string, at: number, pkg?: PackageInfo): { project: ProjectView | null; clipId?: string } {
    let clipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const track = this.findOrCreateTrackAbove(p, 'effect');
      const dur = 3.0;
      const start = this.nonOverlappingStart(p.clips, track.id, at, dur);
      const applied: AppliedEffect[] = pkg
        ? [
            {
              id: generateId('fx'),
              packageId: pkg.id,
              name: pkg.name,
              enabled: true,
              params: makeDefaultParams(pkg),
            },
          ]
        : [];
      const clip: Clip = {
        id: generateId('clip'),
        trackId: track.id,
        name: pkg?.name ?? 'Capa de ajuste',
        kind: 'layer',
        start,
        duration: dur,
        sourceStart: 0,
        volume: 1,
        speed: 1,
        opacity: 1,
        muted: false,
        flipH: false,
        fadeIn: 0,
        fadeOut: 0,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        videoEffects: pkg?.kind === 'effect' ? applied : [],
        filters: pkg?.kind === 'filter' ? applied : [],
        masks: [],
        keys: [],
      };
      p.clips.push(clip);
      clipId = clip.id;
    });
    return { project, clipId };
  }

  addTransitionClip(projectId: string, trackId: string, at: number, packageId = 'concat.dissolve'): { project: ProjectView | null; clipId?: string } {
    let clipId: string | undefined;
    const pkg = CATALOGUE_PACKAGES.find((x) => x.id === packageId && x.kind === 'transition')
      ?? CATALOGUE_PACKAGES.find((x) => x.kind === 'transition');
    const project = this.mutate(projectId, (p) => {
      const dur = 0.8;
      const start = Math.max(0, Number((at - dur / 2).toFixed(3)));
      // Remove any overlapping transition on this track
      p.clips = p.clips.filter(
        (c) => !(c.trackId === trackId && c.kind === 'transition' && Math.abs(c.start + c.duration / 2 - at) < 0.6)
      );
      const clip: Clip = {
        id: generateId('clip'),
        trackId,
        name: pkg?.name ?? 'Disolución',
        kind: 'transition',
        start,
        duration: dur,
        sourceStart: 0,
        volume: 1,
        speed: 1,
        opacity: 1,
        muted: false,
        flipH: false,
        fadeIn: 0,
        fadeOut: 0,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        transitionPackageId: pkg?.id ?? 'concat.dissolve',
        videoEffects: pkg
          ? [{ id: generateId('fx'), packageId: pkg.id, name: pkg.name, enabled: true, params: makeDefaultParams(pkg) }]
          : [],
        filters: [],
        masks: [],
        keys: [],
      };
      p.clips.push(clip);
      clipId = clip.id;
    });
    return { project, clipId };
  }

  splitClip(projectId: string, clipId: string, at: number): { project: ProjectView | null; rightId?: string } {
    let rightId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const idx = p.clips.findIndex((c) => c.id === clipId);
      if (idx === -1) return;
      const c = p.clips[idx];
      if (c.kind === 'transition') return;
      const minSeg = 0.15;
      if (at <= c.start + minSeg || at >= c.start + c.duration - minSeg) return;
      const leftDur = Number((at - c.start).toFixed(3));
      const rightDur = Number((c.duration - leftDur).toFixed(3));
      const right = JSON.parse(JSON.stringify(c)) as Clip;
      right.id = generateId('clip');
      right.start = Number(at.toFixed(3));
      right.duration = rightDur;
      right.sourceStart = Number((c.sourceStart + leftDur * c.speed).toFixed(3));
      right.fadeIn = 0;
      right.keys = right.keys
        .filter((k) => k.at >= leftDur)
        .map((k) => ({ ...k, at: Number((k.at - leftDur).toFixed(3)) }));

      if (c.compoundClips && c.compoundClips.length > 0) {
        const speedScale = Math.max(0.25, Math.abs(c.speed));
        const splitLocal = leftDur * speedScale;
        c.compoundClips = c.compoundClips
          .filter((sub) => sub.start < splitLocal - 0.02)
          .map((sub) => {
            const subEnd = Math.min(sub.start + sub.duration, splitLocal);
            return { ...sub, duration: Math.max(0.05, Number((subEnd - sub.start).toFixed(3))) };
          });
        right.compoundClips = right.compoundClips!
          .filter((sub) => sub.start + sub.duration > splitLocal + 0.02)
          .map((sub) => {
            const trimFront = Math.max(0, splitLocal - sub.start);
            return {
              ...sub,
              id: generateId('clip'),
              start: Math.max(0, Number((sub.start - splitLocal).toFixed(3))),
              duration: Math.max(0.05, Number((sub.duration - trimFront).toFixed(3))),
              sourceStart: Number((sub.sourceStart + trimFront * Math.abs(sub.speed)).toFixed(3)),
            };
          });
      }

      c.duration = leftDur;
      c.fadeOut = 0;
      c.keys = c.keys.filter((k) => k.at <= leftDur);

      p.clips.splice(idx + 1, 0, right);
      rightId = right.id;
    });
    return { project, rightId };
  }

  duplicateClip(projectId: string, clipId: string): { project: ProjectView | null; newId?: string } {
    let newId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c || c.kind === 'transition') return;
      const copy = JSON.parse(JSON.stringify(c)) as Clip;
      copy.id = generateId('clip');
      copy.start = this.nonOverlappingStart(p.clips, c.trackId, c.start + c.duration, c.duration);
      p.clips.push(copy);
      newId = copy.id;
    });
    return { project, newId };
  }

  duplicateClips(projectId: string, clipIds: string[]): { project: ProjectView | null; newIds: string[] } {
    const newIds: string[] = [];
    const idSet = new Set(clipIds);
    const project = this.mutate(projectId, (p) => {
      const targets = p.clips.filter((x) => idSet.has(x.id) && x.kind !== 'transition');
      for (const c of targets) {
        const copy = JSON.parse(JSON.stringify(c)) as Clip;
        copy.id = generateId('clip');
        copy.start = this.nonOverlappingStart(p.clips, c.trackId, c.start + c.duration, c.duration);
        p.clips.push(copy);
        newIds.push(copy.id);
      }
    });
    return { project, newIds };
  }

  removeClip(projectId: string, clipId: string, ripple = true): ProjectView | null {
    return this.removeClips(projectId, [clipId], ripple);
  }

  removeClips(projectId: string, clipIds: string[], ripple = true): ProjectView | null {
    const idSet = new Set(clipIds);
    if (idSet.size === 0) return this.getProject(projectId);
    return this.mutate(projectId, (p) => {
      const mainTrack = p.tracks.find((t) => t.kind === 'video');
      const removedMain = p.clips
        .filter((x) => idSet.has(x.id) && mainTrack && x.trackId === mainTrack.id && x.kind !== 'transition')
        .sort((a, b) => b.start - a.start);
      p.clips = p.clips.filter((x) => !idSet.has(x.id));
      if (ripple && mainTrack) {
        for (const rm of removedMain) {
          const gap = rm.duration;
          for (const other of p.clips) {
            if (other.trackId === mainTrack.id && other.start >= rm.start + gap - 0.02) {
              other.start = Math.max(0, Number((other.start - gap).toFixed(3)));
            }
          }
        }
      }
    });
  }

  moveClip(projectId: string, clipId: string, newStart: number, newTrackId?: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      c.start = Math.max(0, Number(newStart.toFixed(3)));
      if (newTrackId && p.tracks.some((t) => t.id === newTrackId)) {
        c.trackId = newTrackId;
      }
    });
  }

  moveClipsDelta(
    projectId: string,
    clipIds: string[],
    deltaTime: number,
    anchorClipId?: string,
    anchorNewTrackId?: string
  ): ProjectView | null {
    const idSet = new Set(clipIds);
    if (idSet.size === 0) return this.getProject(projectId);
    return this.mutate(projectId, (p) => {
      const targets = p.clips.filter((x) => idSet.has(x.id) && x.kind !== 'transition');
      if (targets.length === 0) return;
      const minStart = Math.min(...targets.map((c) => c.start));
      const effectiveDelta = Math.max(-minStart, deltaTime);
      for (const c of targets) {
        c.start = Math.max(0, Number((c.start + effectiveDelta).toFixed(3)));
      }
      if (anchorClipId && anchorNewTrackId && p.tracks.some((t) => t.id === anchorNewTrackId)) {
        const anchor = targets.find((c) => c.id === anchorClipId);
        if (anchor) anchor.trackId = anchorNewTrackId;
      }
    });
  }

  moveClipToNewTrack(projectId: string, clipId: string, above: boolean): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      const currIdx = p.tracks.findIndex((t) => t.id === c.trackId);
      const currTrack = p.tracks[currIdx];
      const newTrack: Track = {
        id: generateId('trk'),
        name: currTrack?.kind === 'audio' ? 'Audio' : 'Superposición',
        kind: currTrack?.kind ?? 'overlay',
        muted: false,
        locked: false,
        hidden: false,
      };
      if (above) {
        p.tracks.splice(Math.max(0, currIdx + 1), 0, newTrack);
      } else {
        p.tracks.splice(Math.max(0, currIdx), 0, newTrack);
      }
      c.trackId = newTrack.id;
    });
  }

  trimClip(projectId: string, clipId: string, newStart: number, newDuration: number, newSourceStart?: number): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      c.start = Math.max(0, Number(newStart.toFixed(3)));
      c.duration = Math.max(0.2, Number(newDuration.toFixed(3)));
      if (newSourceStart !== undefined) {
        c.sourceStart = Math.max(0, Number(newSourceStart.toFixed(3)));
      }
    });
  }

  setClipSpeed(projectId: string, clipId: string, speed: number): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      const clamped = clamp(speed, 0.25, 8.0);
      const ratio = c.speed / clamped;
      c.speed = Number(clamped.toFixed(2));
      c.duration = Math.max(0.25, Number((c.duration * ratio).toFixed(3)));
    });
  }

  updateClip(projectId: string, clipId: string, patch: Partial<Clip>): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      Object.assign(c, patch);
    });
  }

  toggleKeyframe(projectId: string, clipId: string, property: string, clipLocalAt: number, value: number): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      const t = clamp(Number(clipLocalAt.toFixed(2)), 0, c.duration);
      const existingIdx = c.keys.findIndex((k) => k.property === property && Math.abs(k.at - t) < 0.08);
      if (existingIdx !== -1) {
        c.keys.splice(existingIdx, 1);
      } else {
        c.keys.push({ property, at: t, value, ease: 'easeInOut' });
        c.keys.sort((a, b) => a.at - b.at);
      }
    });
  }

  toggleTrackMute(projectId: string, trackId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const t = p.tracks.find((x) => x.id === trackId);
      if (t) t.muted = !t.muted;
    });
  }

  toggleTrackLock(projectId: string, trackId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const t = p.tracks.find((x) => x.id === trackId);
      if (t) t.locked = !t.locked;
    });
  }

  toggleTrackHidden(projectId: string, trackId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const t = p.tracks.find((x) => x.id === trackId);
      if (t) t.hidden = !t.hidden;
    });
  }

  setAspect(projectId: string, width: number, height: number): ProjectView | null {
    return this.mutate(projectId, (p) => {
      p.width = width;
      p.height = height;
    });
  }

  setBackground(projectId: string, bg: TimelineBackground): ProjectView | null {
    return this.mutate(projectId, (p) => {
      p.background = bg;
    });
  }

  setCover(projectId: string, cover: CoverConfig): ProjectView | null {
    return this.mutate(projectId, (p) => {
      p.cover = cover;
    });
  }

  applyPackageToClip(projectId: string, clipId: string, pkg: PackageInfo): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      if (c.kind === 'transition') {
        c.name = pkg.name;
        c.transitionPackageId = pkg.id;
        c.videoEffects = [{ id: generateId('fx'), packageId: pkg.id, name: pkg.name, enabled: true, params: makeDefaultParams(pkg) }];
        return;
      }
      const applied: AppliedEffect = {
        id: generateId('fx'),
        packageId: pkg.id,
        name: pkg.name,
        enabled: true,
        params: makeDefaultParams(pkg),
      };
      if (pkg.kind === 'filter') {
        // Replace existing filter of same packageId or append
        const idx = c.filters.findIndex((f) => f.packageId === pkg.id);
        if (idx >= 0) c.filters[idx] = applied;
        else c.filters.push(applied);
      } else if (pkg.kind === 'audio') {
        if (!c.audioEffects) c.audioEffects = [];
        const idx = c.audioEffects.findIndex((f) => f.packageId === pkg.id);
        if (idx >= 0) c.audioEffects[idx] = applied;
        else c.audioEffects.push(applied);
      } else {
        const idx = c.videoEffects.findIndex((f) => f.packageId === pkg.id);
        if (idx >= 0) c.videoEffects[idx] = applied;
        else c.videoEffects.push(applied);
      }
    });
  }

  updatePackageParam(
    projectId: string,
    clipId: string,
    kind: PackageKind,
    appliedId: string,
    key: string,
    value: number | boolean | string
  ): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      const list = kind === 'filter' ? c.filters : kind === 'audio' ? c.audioEffects ?? [] : c.videoEffects;
      const target = list.find((x) => x.id === appliedId);
      if (target) {
        target.params[key] = value;
      }
    });
  }

  removePackageFromClip(projectId: string, clipId: string, kind: PackageKind, appliedId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      if (kind === 'filter') {
        c.filters = c.filters.filter((x) => x.id !== appliedId);
      } else if (kind === 'audio') {
        c.audioEffects = (c.audioEffects ?? []).filter((x) => x.id !== appliedId);
      } else {
        c.videoEffects = c.videoEffects.filter((x) => x.id !== appliedId);
      }
    });
  }

  freezeFrame(projectId: string, clipId: string, at: number): { project: ProjectView | null; freezeId?: string } {
    let freezeId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const idx = p.clips.findIndex((c) => c.id === clipId);
      if (idx === -1) return;
      const c = p.clips[idx];
      const freezeDur = 2.0;
      const insertAt = clamp(at, c.start, c.start + c.duration);
      const freezeClip: Clip = {
        ...JSON.parse(JSON.stringify(c)),
        id: generateId('clip'),
        name: `${c.name} (Freeze)`,
        kind: 'image',
        start: Number(insertAt.toFixed(3)),
        duration: freezeDur,
        sourceStart: Number((c.sourceStart + Math.max(0, insertAt - c.start) * c.speed).toFixed(3)),
        fadeIn: 0,
        fadeOut: 0,
        keys: [],
      };
      // Shift downstream clips on same track
      for (const other of p.clips) {
        if (other.trackId === c.trackId && other.start >= insertAt - 0.01) {
          other.start = Number((other.start + freezeDur).toFixed(3));
        }
      }
      p.clips.splice(idx + 1, 0, freezeClip);
      freezeId = freezeClip.id;
    });
    return { project, freezeId };
  }

  replaceClipMedia(projectId: string, clipId: string, media: MediaInfo): ProjectView | null {
    return this.mutate(projectId, (p) => {
      if (!p.media.some((m) => m.id === media.id)) p.media.push(media);
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      c.mediaId = media.id;
      c.name = media.name.replace(/\.[^/.]+$/, '');
      c.kind = media.kind === 'audio' ? 'audio' : media.kind === 'image' ? 'image' : 'video';
      c.sourceStart = 0;
    });
  }

  reverseClip(projectId: string, clipId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      c.speed = -Math.abs(c.speed);
      c.name = c.name.endsWith('(Rev)') ? c.name : `${c.name} (Rev)`;
    });
  }

  toggleClipDisabled(projectId: string, clipId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (c) c.disabled = !c.disabled;
    });
  }

  renameClip(projectId: string, clipId: string, name: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (c && name.trim()) {
        c.name = name.trim();
      }
    });
  }

  setClipDuration(projectId: string, clipId: string, duration: number): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      c.duration = Math.max(0.2, Number(duration.toFixed(3)));
    });
  }

  liftClipFromStoryline(projectId: string, clipId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c || c.kind === 'transition') return;
      const overlayTrack = this.findOrCreateTrackAbove(p, c.kind === 'text' ? 'text' : 'overlay');
      c.trackId = overlayTrack.id;
    });
  }

  overwriteClipToPrimary(projectId: string, clipId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c || c.kind === 'transition' || c.kind === 'audio') return;
      const mainTrack = this.ensureMainTrack(p);
      c.trackId = mainTrack.id;
      c.scale = 1;
      c.offsetX = 0;
      c.offsetY = 0;
    });
  }

  expandAudioClip(projectId: string, clipId: string): { project: ProjectView | null; audioClipId?: string } {
    let audioClipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c || c.kind !== 'video') return;
      const audTrack = this.findOrCreateTrackAbove(p, 'audio');
      const start = this.nonOverlappingStart(p.clips, audTrack.id, c.start, c.duration);
      const audioClip: Clip = {
        ...JSON.parse(JSON.stringify(c)),
        id: generateId('clip'),
        trackId: audTrack.id,
        kind: 'audio',
        name: `${c.name} (Audio)`,
        start,
        muted: false,
      };
      c.muted = true;
      p.clips.push(audioClip);
      audioClipId = audioClip.id;
    });
    return { project, audioClipId };
  }

  pasteEffectsToClip(
    projectId: string,
    targetClipId: string,
    filters: AppliedEffect[],
    videoEffects: AppliedEffect[],
    audioEffects: AppliedEffect[]
  ): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === targetClipId);
      if (!c) return;
      for (const f of filters) {
        c.filters.push({ ...JSON.parse(JSON.stringify(f)), id: generateId('fx') });
      }
      for (const fx of videoEffects) {
        c.videoEffects.push({ ...JSON.parse(JSON.stringify(fx)), id: generateId('fx') });
      }
      if (!c.audioEffects) c.audioEffects = [];
      for (const afx of audioEffects) {
        c.audioEffects.push({ ...JSON.parse(JSON.stringify(afx)), id: generateId('fx') });
      }
    });
  }

  clearClipEffects(projectId: string, clipId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const c = p.clips.find((x) => x.id === clipId);
      if (!c) return;
      c.filters = [];
      c.videoEffects = [];
      c.audioEffects = [];
    });
  }

  pasteClipAt(
    projectId: string,
    template: Clip,
    at: number,
    asConnected = false
  ): { project: ProjectView | null; clipId?: string } {
    let clipId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const copy = JSON.parse(JSON.stringify(template)) as Clip;
      copy.id = generateId('clip');
      if (asConnected || copy.kind === 'audio' || copy.kind === 'text' || copy.kind === 'layer') {
        const targetKind: Track['kind'] =
          copy.kind === 'audio' ? 'audio' : copy.kind === 'text' ? 'text' : copy.kind === 'layer' ? 'effect' : 'overlay';
        const tr = this.findOrCreateTrackAbove(p, targetKind);
        copy.trackId = tr.id;
        copy.start = this.nonOverlappingStart(p.clips, tr.id, Math.max(0, at), copy.duration);
      } else {
        const mainTrack = this.ensureMainTrack(p);
        copy.trackId = mainTrack.id;
        copy.start = this.nonOverlappingStart(p.clips, mainTrack.id, Math.max(0, at), copy.duration);
      }
      p.clips.push(copy);
      clipId = copy.id;
    });
    return { project, clipId };
  }

  toggleClipsDisabled(projectId: string, clipIds: string[], disabled?: boolean): ProjectView | null {
    const idSet = new Set(clipIds);
    return this.mutate(projectId, (p) => {
      for (const c of p.clips) {
        if (idSet.has(c.id)) {
          c.disabled = disabled !== undefined ? disabled : !c.disabled;
        }
      }
    });
  }

  setClipsMuted(projectId: string, clipIds: string[], muted: boolean): ProjectView | null {
    const idSet = new Set(clipIds);
    return this.mutate(projectId, (p) => {
      for (const c of p.clips) {
        if (idSet.has(c.id) && c.kind !== 'text' && c.kind !== 'transition') {
          c.muted = muted;
        }
      }
    });
  }

  setClipsAudioRole(projectId: string, clipIds: string[], audioRole: Clip['audioRole']): ProjectView | null {
    const idSet = new Set(clipIds);
    return this.mutate(projectId, (p) => {
      for (const c of p.clips) {
        if (idSet.has(c.id)) c.audioRole = audioRole;
      }
    });
  }

  setClipsSpeed(projectId: string, clipIds: string[], speed: number): ProjectView | null {
    const idSet = new Set(clipIds);
    return this.mutate(projectId, (p) => {
      const clamped = clamp(speed, 0.25, 8.0);
      for (const c of p.clips) {
        if (!idSet.has(c.id) || c.kind === 'transition') continue;
        const ratio = Math.abs(c.speed) / clamped;
        c.speed = Number((c.speed < 0 ? -clamped : clamped).toFixed(2));
        c.duration = Math.max(0.25, Number((c.duration * ratio).toFixed(3)));
      }
    });
  }

  reverseClips(projectId: string, clipIds: string[]): ProjectView | null {
    const idSet = new Set(clipIds);
    return this.mutate(projectId, (p) => {
      for (const c of p.clips) {
        if (!idSet.has(c.id) || c.kind === 'transition') continue;
        c.speed = -Math.abs(c.speed);
        if (!c.name.endsWith('(Rev)')) c.name = `${c.name} (Rev)`;
      }
    });
  }

  private buildCompoundClip(
    projectId: string,
    clipIds: string[],
    mode: 'compound' | 'multicam'
  ): { project: ProjectView | null; newId?: string } {
    const idSet = new Set(clipIds);
    let newId: string | undefined;
    const project = this.mutate(projectId, (p) => {
      const targets = p.clips.filter((x) => idSet.has(x.id) && x.kind !== 'transition');
      if (targets.length === 0) return;

      const minStart = Math.min(...targets.map((c) => c.start));
      const maxEnd = Math.max(...targets.map((c) => c.start + c.duration));
      const totalDuration = Math.max(0.25, Number((maxEnd - minStart).toFixed(3)));

      const mainTrack = p.tracks.find((t) => t.kind === 'video');
      const hasMainTarget = mainTrack && targets.some((c) => c.trackId === mainTrack.id);
      const firstVisual = targets.find((c) => c.kind === 'video' || c.kind === 'image' || c.kind === 'text' || c.kind === 'shape');
      const earliest = targets.slice().sort((a, b) => a.start - b.start)[0];
      const targetTrackId = hasMainTarget
        ? mainTrack!.id
        : firstVisual?.trackId ?? earliest.trackId;

      const innerClips: Clip[] = [];
      for (const c of targets) {
        if (c.compoundClips && c.compoundClips.length > 0) {
          for (const sub of c.compoundClips) {
            const clone = JSON.parse(JSON.stringify(sub)) as Clip;
            clone.start = Number((c.start - minStart + sub.start / Math.max(0.25, Math.abs(c.speed))).toFixed(3));
            if (c.disabled) clone.disabled = true;
            if (c.muted) clone.muted = true;
            innerClips.push(clone);
          }
        } else {
          const clone = JSON.parse(JSON.stringify(c)) as Clip;
          clone.start = Math.max(0, Number((c.start - minStart).toFixed(3)));
          innerClips.push(clone);
        }
      }

      // Remove selected clips (and any transitions strictly inside the replaced main-track span)
      p.clips = p.clips.filter((c) => {
        if (idSet.has(c.id)) return false;
        if (
          c.kind === 'transition' &&
          mainTrack &&
          c.trackId === mainTrack.id &&
          hasMainTarget &&
          c.start >= minStart - 0.05 &&
          c.start + c.duration <= maxEnd + 0.05
        ) {
          return false;
        }
        return true;
      });

      const existingCount = p.clips.filter((c) => c.compoundType === mode).length + 1;
      const baseLabel = mode === 'multicam' ? 'Clip multicámara' : 'Clip compuesto';
      const compoundName = existingCount > 1 ? `${baseLabel} ${existingCount}` : baseLabel;

      const compoundClip: Clip = {
        id: generateId('clip'),
        trackId: targetTrackId,
        mediaId: firstVisual?.mediaId ?? earliest.mediaId,
        name: compoundName,
        kind: firstVisual ? 'video' : 'audio',
        start: Math.max(0, Number(minStart.toFixed(3))),
        duration: totalDuration,
        sourceStart: 0,
        volume: 1,
        speed: 1,
        opacity: 1,
        muted: false,
        flipH: false,
        fadeIn: 0,
        fadeOut: 0,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        videoEffects: [],
        filters: [],
        audioEffects: [],
        masks: [],
        keys: [],
        compoundClips: innerClips,
        compoundType: mode,
      };

      p.clips.push(compoundClip);
      newId = compoundClip.id;
    });
    return { project, newId };
  }

  createCompoundClip(projectId: string, clipId: string): { project: ProjectView | null; newId?: string } {
    return this.createCompoundClips(projectId, [clipId]);
  }

  createCompoundClips(projectId: string, clipIds: string[]): { project: ProjectView | null; newId?: string } {
    return this.buildCompoundClip(projectId, clipIds, 'compound');
  }

  createMulticamClip(projectId: string, clipId: string): { project: ProjectView | null; newId?: string } {
    return this.createMulticamClips(projectId, [clipId]);
  }

  createMulticamClips(projectId: string, clipIds: string[]): { project: ProjectView | null; newId?: string } {
    return this.buildCompoundClip(projectId, clipIds, 'multicam');
  }

  breakApartCompoundClip(projectId: string, clipId: string): { project: ProjectView | null; restoredIds: string[] } {
    const restoredIds: string[] = [];
    const project = this.mutate(projectId, (p) => {
      const idx = p.clips.findIndex((x) => x.id === clipId);
      if (idx < 0) return;
      const compound = p.clips[idx];
      if (!compound.compoundClips || compound.compoundClips.length === 0) return;

      p.clips.splice(idx, 1);
      const speedScale = Math.max(0.25, Math.abs(compound.speed));

      for (const sub of compound.compoundClips) {
        const restored = JSON.parse(JSON.stringify(sub)) as Clip;
        restored.id = generateId('clip');
        restored.start = Math.max(0, Number((compound.start + sub.start / speedScale).toFixed(3)));
        if (!p.tracks.some((t) => t.id === restored.trackId)) {
          const fallbackKind: Track['kind'] =
            restored.kind === 'audio' || restored.kind === 'soundLayer'
              ? 'audio'
              : restored.kind === 'text'
              ? 'text'
              : restored.kind === 'layer'
              ? 'effect'
              : 'video';
          restored.trackId = this.findOrCreateTrackAbove(p, fallbackKind).id;
        }
        p.clips.push(restored);
        restoredIds.push(restored.id);
      }
    });
    return { project, restoredIds };
  }

  toggleStabilizeClip(projectId: string, clipId: string): { project: ProjectView | null; stabilized: boolean } {
    return this.toggleStabilizeClips(projectId, [clipId]);
  }

  toggleStabilizeClips(projectId: string, clipIds: string[]): { project: ProjectView | null; stabilized: boolean } {
    const idSet = new Set(clipIds);
    let stabilized = false;
    const project = this.mutate(projectId, (p) => {
      const targets = p.clips.filter((x) => idSet.has(x.id) && x.kind === 'video');
      if (targets.length === 0) return;
      const allStabilized = targets.every((c) => c.videoEffects.some((fx) => fx.packageId === 'concat.stabilize'));
      stabilized = !allStabilized;
      for (const c of targets) {
        const idx = c.videoEffects.findIndex((fx) => fx.packageId === 'concat.stabilize');
        if (!stabilized) {
          if (idx >= 0) c.videoEffects.splice(idx, 1);
          if (Math.abs(c.scale - 1.05) < 0.01) c.scale = 1;
        } else if (idx < 0) {
          c.videoEffects.push({
            id: generateId('fx'),
            packageId: 'concat.stabilize',
            name: 'Estabilización óptica',
            enabled: true,
            params: { intensity: 0.85, smoothness: 0.75 },
          });
          if (c.scale < 1.05) c.scale = 1.05;
        }
      }
    });
    return { project, stabilized };
  }

  removeMediaFromProject(projectId: string, mediaId: string): ProjectView | null {
    return this.mutate(projectId, (p) => {
      p.media = p.media.filter((m) => m.id !== mediaId);
    });
  }

  placeCaptions(projectId: string, segments: CaptionSegment[], color = '#FFFFFF'): ProjectView | null {
    return this.mutate(projectId, (p) => {
      const track = this.findOrCreateTrackAbove(p, 'text');
      for (const seg of segments) {
        const dur = Math.max(0.4, Number((seg.end - seg.start).toFixed(3)));
        const clip: Clip = {
          id: generateId('clip'),
          trackId: track.id,
          name: seg.text.slice(0, 22) || 'Subtítulo',
          kind: 'text',
          start: Number(seg.start.toFixed(3)),
          duration: dur,
          sourceStart: 0,
          volume: 1,
          speed: 1,
          opacity: 1,
          muted: false,
          flipH: false,
          fadeIn: 0.08,
          fadeOut: 0.08,
          scale: 1,
          offsetX: 0,
          offsetY: 0.3,
          rotation: 0,
          text: {
            content: seg.text,
            fontSize: 52,
            color,
            fontWeight: 700,
            align: 'center',
            shadow: true,
            background: 'rgba(14,14,16,0.72)',
          },
          videoEffects: [],
          filters: [],
          masks: [],
          keys: [],
        };
        p.clips.push(clip);
      }
    });
  }

  listModels(): ModelInfo[] {
    try {
      const raw = localStorage.getItem(STORAGE_MODELS_KEY);
      if (!raw) return DEFAULT_MODELS.map((m) => ({ ...m }));
      const installedIds = new Set(JSON.parse(raw) as string[]);
      return DEFAULT_MODELS.map((m) => ({ ...m, installed: installedIds.has(m.id) || m.id === 'whisper-tiny.en' || m.id === 'tts-system' }));
    } catch {
      return DEFAULT_MODELS.map((m) => ({ ...m }));
    }
  }

  setModelInstalled(id: string, installed: boolean): ModelInfo[] {
    const models = this.listModels().map((m) => (m.id === id ? { ...m, installed } : m));
    const installedIds = models.filter((m) => m.installed).map((m) => m.id);
    try {
      localStorage.setItem(STORAGE_MODELS_KEY, JSON.stringify(installedIds));
    } catch {
      // ignore
    }
    return models;
  }
}

export const concatEngine = new ConcatEngine();
