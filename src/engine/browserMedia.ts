import type { SoundEffectPreset } from '../data/titlesAndSounds';
import type { MediaInfo } from '../types/concat';
import { clamp, generateId } from '../utils/timecode';

export interface LoadedMediaAsset {
  id: string;
  url: string;
  kind: 'video' | 'image' | 'audio';
  file?: File;
  videoEl?: HTMLVideoElement;
  imageEl?: HTMLImageElement;
  audioEl?: HTMLAudioElement;
  frames?: string[];
  lastFrameCanvas?: HTMLCanvasElement;
}

class BrowserMediaStore {
  private assets = new Map<string, LoadedMediaAsset>();
  private thumbnailImages = new Map<string, HTMLImageElement | 'loading' | 'error'>();
  private audioCtx: AudioContext | null = null;
  private frameListeners = new Set<() => void>();
  private offscreenHost: HTMLDivElement | null = null;
  private sfxWavCache = new Map<string, { blob: Blob; peaks: number[] }>();
  private activeSfxPreviewAudio: HTMLAudioElement | null = null;
  private activeSfxPreviewSource: AudioBufferSourceNode | null = null;
  private activeSfxPreviewTimer: number | null = null;
  private activeSfxPreviewId: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.preloadSampleAsset('demo_media_1', '/assets/fcp_sample_a.jpg');
      this.preloadSampleAsset('demo_media_2', '/assets/fcp_sample_b.jpg');
    }
  }

  private ensureOffscreenHost(): HTMLDivElement | null {
    if (typeof document === 'undefined') return null;
    if (this.offscreenHost && document.body.contains(this.offscreenHost)) {
      return this.offscreenHost;
    }
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.position = 'fixed';
    host.style.left = '-9999px';
    host.style.top = '0';
    host.style.width = '4px';
    host.style.height = '4px';
    host.style.opacity = '0.001';
    host.style.pointerEvents = 'none';
    host.style.overflow = 'hidden';
    document.body.appendChild(host);
    this.offscreenHost = host;
    return host;
  }

  private preloadSampleAsset(id: string, url: string) {
    const img = new Image();
    img.onload = () => {
      this.assets.set(id, { id, url, kind: 'image', imageEl: img, frames: [url] });
      this.thumbnailImages.set(url, img);
      this.notifyFrameReady();
    };
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      this.assets.set(id, { id, url, kind: 'image', imageEl: img, frames: [url] });
      this.thumbnailImages.set(url, img);
    }
  }

  /**
   * Synchronously returns a ready HTMLImageElement for a thumbnail/data URL if loaded,
   * or begins loading it and triggers notifyFrameReady() once complete.
   */
  getThumbnailImage(url?: string): HTMLImageElement | null {
    if (!url || typeof window === 'undefined') return null;
    const cached = this.thumbnailImages.get(url);
    if (cached && cached !== 'loading' && cached !== 'error') {
      return cached.complete && cached.naturalWidth > 0 ? cached : null;
    }
    if (cached === 'loading' || cached === 'error') return null;

    this.thumbnailImages.set(url, 'loading');
    const img = new Image();
    img.onload = () => {
      this.thumbnailImages.set(url, img);
      this.notifyFrameReady();
    };
    img.onerror = () => {
      this.thumbnailImages.set(url, 'error');
    };
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      this.thumbnailImages.set(url, img);
      return img;
    }
    return null;
  }

  /**
   * Caches the last successfully decoded video frame to an offscreen canvas so
   * scrubbing or seeking never flickers black while readyState briefly drops.
   */
  cacheVideoFrame(asset: LoadedMediaAsset): HTMLCanvasElement | undefined {
    const vid = asset.videoEl;
    if (!vid || vid.readyState < 2 || vid.videoWidth <= 0 || vid.videoHeight <= 0) {
      return asset.lastFrameCanvas;
    }
    try {
      let c = asset.lastFrameCanvas;
      if (!c) {
        c = document.createElement('canvas');
        asset.lastFrameCanvas = c;
      }
      const targetW = Math.min(960, vid.videoWidth);
      const targetH = Math.max(1, Math.round((targetW * vid.videoHeight) / vid.videoWidth));
      if (c.width !== targetW || c.height !== targetH) {
        c.width = targetW;
        c.height = targetH;
      }
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.drawImage(vid, 0, 0, targetW, targetH);
      }
      return c;
    } catch {
      return asset.lastFrameCanvas;
    }
  }

  subscribeFrameReady(cb: () => void): () => void {
    this.frameListeners.add(cb);
    return () => {
      this.frameListeners.delete(cb);
    };
  }

  notifyFrameReady() {
    for (const cb of this.frameListeners) cb();
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }
    return this.audioCtx;
  }

  getAsset(mediaId?: string): LoadedMediaAsset | undefined {
    if (!mediaId) return undefined;
    return this.assets.get(mediaId);
  }

  async importFile(file: File): Promise<MediaInfo> {
    const id = generateId('media');
    const url = URL.createObjectURL(file);
    const mime = file.type.toLowerCase();
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

    let kind: 'video' | 'image' | 'audio' = 'video';
    if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
      kind = 'image';
    } else if (mime.startsWith('audio/') || ['mp3', 'wav', 'm4a', 'ogg', 'aac', 'flac'].includes(ext)) {
      kind = 'audio';
    }

    if (kind === 'image') {
      const img = await this.loadImage(url);
      const thumbnail = this.renderImageThumb(img, 240, 240);
      this.thumbnailImages.set(thumbnail, img);
      this.assets.set(id, { id, url, kind, file, imageEl: img, frames: [thumbnail] });
      this.notifyFrameReady();
      return {
        id,
        name: file.name,
        path: url,
        kind: 'image',
        duration: 4.0,
        width: img.naturalWidth || 1080,
        height: img.naturalHeight || 1920,
        hasAudio: false,
        thumbnail,
      };
    }

    if (kind === 'audio') {
      const audio = await this.loadAudio(url);
      const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 5.0;
      const peaks = await this.extractAudioPeaks(file, 48);
      this.assets.set(id, { id, url, kind, file, audioEl: audio });
      return {
        id,
        name: file.name,
        path: url,
        kind: 'audio',
        duration,
        width: 0,
        height: 0,
        hasAudio: true,
        peaks,
      };
    }

    // Video
    const video = await this.loadVideo(url);
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 6.0;
    const width = video.videoWidth || 1080;
    const height = video.videoHeight || 1920;
    const thumbnail = await this.captureVideoFrame(video, Math.min(0.25, duration * 0.1));
    const peaks = await this.extractAudioPeaks(file, 48).catch(() => this.fallbackPeaks(48));

    const asset: LoadedMediaAsset = {
      id,
      url,
      kind: 'video',
      file,
      videoEl: video,
      frames: thumbnail ? [thumbnail] : [],
    };
    this.cacheVideoFrame(asset);
    this.assets.set(id, asset);
    this.notifyFrameReady();

    return {
      id,
      name: file.name,
      path: url,
      kind: 'video',
      duration,
      width,
      height,
      hasAudio: true,
      peaks,
      thumbnail,
    };
  }

  async importAudioBlob(blob: Blob, name: string, durationHint?: number): Promise<MediaInfo> {
    const id = generateId('media');
    const url = URL.createObjectURL(blob);
    const audio = await this.loadAudio(url).catch(() => null);
    const duration =
      audio && Number.isFinite(audio.duration) && audio.duration > 0 && audio.duration !== Infinity
        ? audio.duration
        : durationHint ?? 3.0;
    const peaks = await this.extractAudioPeaks(blob, 40).catch(() => this.fallbackPeaks(40));
    if (audio) {
      this.assets.set(id, { id, url, kind: 'audio', audioEl: audio });
    } else {
      const el = new Audio(url);
      this.assets.set(id, { id, url, kind: 'audio', audioEl: el });
    }
    return {
      id,
      name,
      path: url,
      kind: 'audio',
      duration,
      width: 0,
      height: 0,
      hasAudio: true,
      peaks,
    };
  }

  private buildSfxSamples(preset: SoundEffectPreset, sampleRate = 22050): { samples: Float32Array; peaks: number[] } {
    const dur = Math.max(0.2, preset.duration);
    const len = Math.floor(sampleRate * dur);
    const out = new Float32Array(len);

    // Deterministic PRNG for repeatable filtered noise textures
    let seed = 1337;
    for (let i = 0; i < preset.id.length; i++) seed = (seed * 31 + preset.id.charCodeAt(i)) | 0;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) | 0;
      return ((seed >>> 0) / 4294967296) * 2 - 1;
    };

    let lp = 0;
    let lp2 = 0;
    const kind = preset.synth;

    for (let i = 0; i < len; i++) {
      const t = i / sampleRate;
      const p = t / dur;
      const noise = rand();
      let v = 0;

      if (kind === 'whoosh-fast' || kind === 'whoosh-deep' || kind === 'whistle-air') {
        const env = Math.sin(Math.PI * Math.pow(p, 0.72));
        const cutoff =
          kind === 'whoosh-deep'
            ? 0.04 + 0.16 * env
            : kind === 'whistle-air'
            ? 0.22 + 0.48 * env
            : 0.08 + 0.35 * env;
        lp += cutoff * (noise - lp);
        const body = Math.sin(2 * Math.PI * (kind === 'whoosh-deep' ? 75 + 90 * env : 180 + 220 * env) * t) * 0.18;
        v = (lp * 1.45 + body) * env;
      } else if (kind === 'riser' || kind === 'suckback' || kind === 'reverse-cymbal') {
        const ramp = Math.pow(p, 2.2);
        const freq = kind === 'suckback' ? 110 + 780 * ramp : 120 + 1100 * ramp;
        lp += (0.08 + 0.42 * ramp) * (noise - lp);
        const tone = kind === 'reverse-cymbal' ? 0 : Math.sin(2 * Math.PI * freq * t) * 0.42;
        v = (tone + lp * (kind === 'reverse-cymbal' ? 1.4 : 0.7)) * ramp * Math.min(1, (1 - p) * 24);
      } else if (kind === 'glitch-sfx') {
        const step = Math.floor(t * 28);
        const f = 180 + ((step * 173) % 1400);
        const sq = Math.sin(2 * Math.PI * f * t) > 0 ? 0.5 : -0.5;
        v = (sq * 0.55 + noise * 0.45) * (step % 3 === 0 ? 0.2 : 0.85) * (1 - p);
      } else if (kind === 'tape-rewind') {
        const sweep = 420 + 680 * Math.abs(Math.sin(t * 14));
        const sq = Math.sin(2 * Math.PI * sweep * t) * 0.45 + Math.sin(2 * Math.PI * sweep * 1.5 * t) * 0.22;
        lp += 0.3 * (noise - lp);
        v = (sq + lp * 0.35) * Math.sin(Math.PI * p);
      } else if (kind === 'boom' || kind === 'taiko' || kind === 'sub-drop') {
        const startF = kind === 'taiko' ? 155 : kind === 'sub-drop' ? 115 : 135;
        const endF = kind === 'taiko' ? 58 : 34;
        const freq = endF + (startF - endF) * Math.exp(-t * (kind === 'sub-drop' ? 1.4 : 4.2));
        const sub = Math.sin(2 * Math.PI * freq * t);
        const punch = kind === 'sub-drop' ? 0 : noise * Math.exp(-t * 28) * 0.7;
        const env = Math.exp(-t * (kind === 'sub-drop' ? 1.2 : 2.1));
        v = (sub * 0.85 + punch) * env;
      } else if (kind === 'hit-punch') {
        const freq = 45 + 220 * Math.exp(-t * 18);
        const thump = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 7);
        const snap = noise * Math.exp(-t * 36) * 0.85;
        v = thump + snap;
      } else if (kind === 'metal-clang' || kind === 'coin-clink') {
        const base = kind === 'coin-clink' ? 1318.5 : 320;
        const ratios = kind === 'coin-clink' ? [1, 1.5, 2.02] : [1, 1.47, 2.09, 2.86, 3.71];
        let sum = 0;
        for (let r = 0; r < ratios.length; r++) {
          sum += Math.sin(2 * Math.PI * base * ratios[r] * t) * Math.exp(-t * (2.6 + r * 0.8));
        }
        v = (sum / ratios.length) * 1.3 + noise * Math.exp(-t * 45) * 0.35;
      } else if (kind === 'ui-click' || kind === 'type-key' || kind === 'camera-shutter') {
        if (kind === 'camera-shutter') {
          const second = t > 0.11 ? Math.exp(-(t - 0.11) * 65) : 0;
          const first = Math.exp(-t * 70);
          v = noise * (first * 0.85 + second * 0.7) + Math.sin(2 * Math.PI * 1200 * t) * first * 0.3;
        } else {
          const f = kind === 'type-key' ? 920 : 1450;
          v = (Math.sin(2 * Math.PI * f * t) * 0.6 + noise * 0.5) * Math.exp(-t * 65);
        }
      } else if (kind === 'ui-chime' || kind === 'ui-success' || kind === 'doorbell') {
        const notes =
          kind === 'ui-success'
            ? [523.25, 659.25, 783.99, 1046.5]
            : kind === 'doorbell'
            ? [659.25, 523.25]
            : [880, 1318.5];
        const slot = dur / notes.length;
        let sum = 0;
        notes.forEach((f, idx) => {
          const lt = t - idx * slot * 0.65;
          if (lt >= 0) {
            sum += Math.sin(2 * Math.PI * f * lt) * Math.exp(-lt * 4.2) * 0.45;
          }
        });
        v = sum;
      } else if (kind === 'ui-pop') {
        const f = 320 + 520 * Math.pow(p, 0.8);
        v = Math.sin(2 * Math.PI * f * t) * Math.sin(Math.PI * p) * 0.8;
      } else if (kind === 'ui-error') {
        const hit1 = t < 0.22 ? Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 8) : 0;
        const hit2 = t > 0.25 ? Math.sin(2 * Math.PI * 185 * (t - 0.25)) * Math.exp(-(t - 0.25) * 7) : 0;
        v = (hit1 + hit2) * 0.75;
      } else if (kind === 'ui-scan' || kind === 'laser') {
        const f = kind === 'laser' ? 1400 * Math.exp(-t * 6.5) + 140 : 480 + 360 * Math.sin(t * 22);
        v = (Math.sin(2 * Math.PI * f * t) * 0.7 + Math.sin(2 * Math.PI * f * 2 * t) * 0.2) * (1 - p);
      } else if (kind === 'footsteps') {
        const stepPos = (t * 2.1) % 1;
        const stepEnv = Math.exp(-stepPos * 22);
        lp += 0.18 * (noise - lp);
        v = (lp * 1.4 + Math.sin(2 * Math.PI * 95 * stepPos) * 0.35) * stepEnv;
      } else if (kind === 'page-turn') {
        lp += 0.35 * (noise - lp);
        v = (noise - lp) * Math.sin(Math.PI * p) * 0.9;
      } else if (kind === 'clock-tick') {
        const half = (t * 2) % 1;
        const tickIdx = Math.floor(t * 2);
        const f = tickIdx % 2 === 0 ? 1900 : 1550;
        v = (Math.sin(2 * Math.PI * f * half) * 0.55 + noise * 0.45) * Math.exp(-half * 65);
      } else if (kind === 'cork-pop') {
        const pop = t < 0.14 ? Math.sin(2 * Math.PI * (340 + t * 2400) * t) * Math.exp(-t * 22) : 0;
        const fizz = t > 0.16 ? (noise - lp) * Math.exp(-(t - 0.16) * 2.4) * 0.55 : 0;
        lp += 0.25 * (noise - lp);
        v = pop + fizz;
      } else if (kind === 'rain' || kind === 'wind' || kind === 'ocean-waves' || kind === 'fireplace') {
        lp += (kind === 'wind' ? 0.045 : kind === 'ocean-waves' ? 0.07 : 0.2) * (noise - lp);
        lp2 += 0.03 * (lp - lp2);
        const env =
          kind === 'ocean-waves'
            ? 0.25 + 0.75 * Math.pow(0.5 - 0.5 * Math.cos((t / dur) * Math.PI * 2), 1.4)
            : kind === 'wind'
            ? 0.35 + 0.65 * Math.sin(t * 1.8) * Math.sin(t * 1.8)
            : 0.7;
        const crackle = kind === 'fireplace' && Math.abs(noise) > 0.985 ? noise * 0.8 : 0;
        v = (lp2 * 1.6 + crackle) * env * Math.min(1, t * 4, (dur - t) * 4);
      } else if (kind === 'thunder') {
        lp += 0.04 * (noise - lp);
        lp2 += 0.02 * (lp - lp2);
        const crack = Math.exp(-t * 5) * 0.8 + Math.exp(-Math.max(0, t - 0.55) * 0.9) * 0.75;
        v = (lp2 * 2.4 + Math.sin(2 * Math.PI * 42 * t) * 0.22) * crack;
      } else if (kind === 'forest-crickets') {
        lp += 0.05 * (noise - lp);
        const chirp = Math.max(0, Math.sin(t * 9)) * Math.max(0, Math.sin(t * 62));
        const cricket = Math.sin(2 * Math.PI * 4150 * t) * chirp * 0.28;
        v = (lp * 0.4 + cricket) * Math.min(1, t * 4, (dur - t) * 4);
      } else if (kind === 'chord-positive' || kind === 'chord-suspense') {
        const freqs = kind === 'chord-positive' ? [261.63, 329.63, 392.0, 523.25] : [220.0, 233.08, 311.13, 440.0];
        let sum = 0;
        for (const f of freqs) sum += Math.sin(2 * Math.PI * f * t);
        v = (sum / freqs.length) * Math.exp(-t * 1.1) * Math.min(1, t * 18);
      } else if (kind === 'drum-roll') {
        const hitRate = 16;
        const subP = (t * hitRate) % 1;
        const build = t < dur * 0.78 ? Math.pow(t / (dur * 0.78), 1.3) : 0;
        const hit = t >= dur * 0.78 ? Math.exp(-(t - dur * 0.78) * 3.5) : 0;
        lp += 0.35 * (noise - lp);
        v = (lp * Math.exp(-subP * 14) * build * 0.9 + (noise * 0.7 + Math.sin(2 * Math.PI * 110 * t) * 0.4) * hit);
      } else if (kind === 'applause') {
        lp += 0.32 * (noise - lp);
        const env = Math.sin(Math.PI * Math.pow(p, 0.7)) * (0.65 + 0.35 * Math.sin(t * 11));
        v = lp * 1.2 * env;
      } else if (kind === 'heartbeat') {
        const cycle = t % 1.05;
        const lub = Math.exp(-cycle * 18) * Math.sin(2 * Math.PI * 52 * cycle);
        const dub = cycle > 0.24 ? Math.exp(-(cycle - 0.24) * 20) * Math.sin(2 * Math.PI * 46 * (cycle - 0.24)) * 0.85 : 0;
        v = (lub + dub) * 1.1;
      } else if (kind === 'radio-static') {
        const squelch = t < 0.08 || t > dur - 0.08 ? Math.sin(2 * Math.PI * 1750 * t) * 0.35 : 0;
        lp += 0.42 * (noise - lp);
        v = ((noise - lp) * 0.65 + squelch) * Math.min(1, t * 25, (dur - t) * 25);
      } else if (kind === 'censor-beep') {
        v = Math.sin(2 * Math.PI * 1000 * t) * 0.45 * Math.min(1, t * 40, (dur - t) * 40);
      } else if (kind === 'countdown') {
        const sec = Math.floor(t);
        const frac = t - sec;
        const isLast = sec >= 2;
        const f = isLast ? 1318.5 : 880;
        const beepLen = isLast ? 0.65 : 0.18;
        v = frac < beepLen ? Math.sin(2 * Math.PI * f * frac) * 0.55 * Math.min(1, frac * 40, (beepLen - frac) * 25) : 0;
      } else if (kind === 'siren') {
        const f = 620 + 280 * Math.sin(2 * Math.PI * 1.15 * t);
        v = (Math.sin(2 * Math.PI * f * t) * 0.5 + Math.sin(2 * Math.PI * f * 2 * t) * 0.15) * Math.min(1, t * 10, (dur - t) * 10);
      }

      out[i] = clamp(v * 0.85, -0.95, 0.95);
    }

    const peakCount = 36;
    const step = Math.max(1, Math.floor(len / peakCount));
    const peaks: number[] = [];
    for (let b = 0; b < peakCount; b++) {
      let mx = 0;
      const start = b * step;
      const end = Math.min(len, start + step);
      for (let j = start; j < end; j += Math.max(1, Math.floor(step / 16))) {
        const av = Math.abs(out[j]);
        if (av > mx) mx = av;
      }
      peaks.push(clamp(Number((mx * 1.3).toFixed(2)), 0.12, 1));
    }
    return { samples: out, peaks };
  }

  getSfxSamples(preset: SoundEffectPreset, sampleRate = 22050): { samples: Float32Array; peaks: number[] } {
    return this.buildSfxSamples(preset, sampleRate);
  }

  private getOrBuildSfx(preset: SoundEffectPreset): { blob: Blob; peaks: number[] } {
    const cached = this.sfxWavCache.get(preset.id);
    if (cached) return cached;
    const sampleRate = 22050;
    const { samples, peaks } = this.buildSfxSamples(preset, sampleRate);
    const blob = this.encodeWav(samples, sampleRate);
    const entry = { blob, peaks };
    this.sfxWavCache.set(preset.id, entry);
    return entry;
  }

  stopSoundPreview() {
    if (this.activeSfxPreviewTimer !== null) {
      window.clearTimeout(this.activeSfxPreviewTimer);
      this.activeSfxPreviewTimer = null;
    }
    if (this.activeSfxPreviewSource) {
      try {
        this.activeSfxPreviewSource.onended = null;
        this.activeSfxPreviewSource.stop();
        this.activeSfxPreviewSource.disconnect();
      } catch {
        // ignore
      }
      this.activeSfxPreviewSource = null;
    }
    if (this.activeSfxPreviewAudio) {
      try {
        this.activeSfxPreviewAudio.pause();
        this.activeSfxPreviewAudio.src = '';
      } catch {
        // ignore
      }
      this.activeSfxPreviewAudio = null;
    }
    this.activeSfxPreviewId = null;
  }

  previewSoundEffect(preset: SoundEffectPreset, onEnded?: () => void): boolean {
    if (this.activeSfxPreviewId === preset.id) {
      this.stopSoundPreview();
      return false;
    }
    this.stopSoundPreview();
    this.activeSfxPreviewId = preset.id;

    const ctx = this.getAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      try {
        const sr = ctx.sampleRate || 44100;
        const { samples } = this.buildSfxSamples(preset, sr);
        const buf = ctx.createBuffer(1, samples.length, sr);
        buf.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        gain.gain.value = 0.85;
        src.buffer = buf;
        src.connect(gain);
        gain.connect(ctx.destination);
        this.activeSfxPreviewSource = src;
        src.onended = () => {
          if (this.activeSfxPreviewId === preset.id) {
            this.activeSfxPreviewId = null;
            this.activeSfxPreviewSource = null;
            onEnded?.();
          }
          try {
            gain.disconnect();
          } catch {
            // ignore
          }
        };
        src.start(0);
        this.activeSfxPreviewTimer = window.setTimeout(() => {
          if (this.activeSfxPreviewId === preset.id) {
            this.activeSfxPreviewId = null;
            this.activeSfxPreviewSource = null;
            onEnded?.();
          }
        }, Math.ceil(preset.duration * 1000) + 120);
        return true;
      } catch {
        // fall through to HTMLAudioElement fallback
      }
    }

    const { blob } = this.getOrBuildSfx(preset);
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.volume = 0.85;
    this.activeSfxPreviewAudio = audio;
    audio.onended = () => {
      if (this.activeSfxPreviewId === preset.id) {
        this.activeSfxPreviewId = null;
        this.activeSfxPreviewAudio = null;
      }
      URL.revokeObjectURL(url);
      onEnded?.();
    };
    audio.play().catch(() => {});
    return true;
  }

  async synthesizeSoundEffect(preset: SoundEffectPreset): Promise<MediaInfo> {
    const id = `sfx_${preset.id}`;
    const { blob, peaks } = this.getOrBuildSfx(preset);
    if (!this.assets.has(id)) {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.preload = 'auto';
      this.assets.set(id, { id, url, kind: 'audio', audioEl: audio });
    }
    return {
      id,
      name: preset.name,
      path: `sfx://${preset.id}`,
      kind: 'audio',
      duration: Math.max(0.25, preset.duration),
      width: 0,
      height: 0,
      hasAudio: true,
      peaks,
    };
  }

  async synthesizeSpeechAudio(text: string): Promise<{ media: MediaInfo; duration: number }> {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const duration = Math.max(1.5, Math.min(20, words * 0.42 + 0.6));
    const sampleRate = 22050;
    const numSamples = Math.floor(sampleRate * duration);
    const samples = new Float32Array(numSamples);

    const syllableRate = 3.8;
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const env = Math.max(0, Math.sin(Math.PI * syllableRate * t)) * 0.22;
      const fade = Math.min(1, t * 8, (duration - t) * 8);
      const pitch = 195 + 30 * Math.sin(t * 2.4);
      const wave =
        0.65 * Math.sin(2 * Math.PI * pitch * t) +
        0.25 * Math.sin(2 * Math.PI * pitch * 2 * t) +
        0.1 * Math.sin(2 * Math.PI * pitch * 3 * t);
      samples[i] = wave * env * fade;
    }

    const wavBlob = this.encodeWav(samples, sampleRate);
    const media = await this.importAudioBlob(wavBlob, `Voz: ${text.slice(0, 22)}`, duration);
    return { media, duration };
  }

  private encodeWav(samples: Float32Array, sampleRate: number): Blob {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (offset: number, s: string) => {
      for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, samples.length * 2, true);
    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  private loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = url;
    });
  }

  private loadAudio(url: string): Promise<HTMLAudioElement> {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.preload = 'metadata';
      const done = () => resolve(audio);
      audio.onloadedmetadata = done;
      audio.onerror = done;
      audio.src = url;
      setTimeout(done, 1200);
    });
  }

  private loadVideo(url: string): Promise<HTMLVideoElement> {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'auto';
      video.muted = true;
      video.playsInline = true;
      video.style.width = '4px';
      video.style.height = '4px';

      const host = this.ensureOffscreenHost();
      if (host) host.appendChild(video);

      video.addEventListener('canplay', () => this.notifyFrameReady());
      video.addEventListener('loadeddata', () => this.notifyFrameReady());
      video.addEventListener('seeked', () => this.notifyFrameReady());
      video.addEventListener('timeupdate', () => this.notifyFrameReady());

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        // Prime first frame decoder quietly
        video
          .play()
          .then(() => {
            video.pause();
            this.notifyFrameReady();
          })
          .catch(() => {
            this.notifyFrameReady();
          });
        resolve(video);
      };

      video.onloadeddata = finish;
      video.onloadedmetadata = () => {
        if (video.readyState >= 2) finish();
      };
      video.onerror = finish;
      video.src = url;
      video.load();
      setTimeout(finish, 2400);
    });
  }

  private renderImageThumb(img: HTMLImageElement, maxW: number, maxH: number): string {
    const canvas = document.createElement('canvas');
    const ratio = Math.min(maxW / (img.naturalWidth || 100), maxH / (img.naturalHeight || 100), 1);
    canvas.width = Math.max(40, Math.round((img.naturalWidth || maxW) * ratio));
    canvas.height = Math.max(40, Math.round((img.naturalHeight || maxH) * ratio));
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  }

  private captureVideoFrame(video: HTMLVideoElement, seekTime: number): Promise<string | undefined> {
    return new Promise((resolve) => {
      if (!video.videoWidth || !video.videoHeight) {
        resolve(undefined);
        return;
      }
      let resolved = false;
      const grab = () => {
        if (resolved) return;
        resolved = true;
        try {
          const canvas = document.createElement('canvas');
          const ratio = Math.min(320 / video.videoWidth, 320 / video.videoHeight, 1);
          canvas.width = Math.max(64, Math.round(video.videoWidth * ratio));
          canvas.height = Math.max(64, Math.round(video.videoHeight * ratio));
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        } catch {
          resolve(undefined);
        }
      };

      if (seekTime <= 0.02 && video.readyState >= 2) {
        grab();
        return;
      }
      video.addEventListener('seeked', grab, { once: true });
      try {
        video.currentTime = seekTime;
      } catch {
        grab();
      }
      setTimeout(grab, 900);
    });
  }

  private async extractAudioPeaks(blob: Blob, count: number): Promise<number[]> {
    const ctx = this.getAudioContext();
    if (!ctx) return this.fallbackPeaks(count);
    try {
      const buf = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(buf.slice(0));
      const chan = decoded.getChannelData(0);
      const step = Math.max(1, Math.floor(chan.length / count));
      const peaks: number[] = [];
      for (let i = 0; i < count; i++) {
        let max = 0;
        const start = i * step;
        const end = Math.min(chan.length, start + step);
        for (let j = start; j < end; j += Math.max(1, Math.floor(step / 32))) {
          const v = Math.abs(chan[j]);
          if (v > max) max = v;
        }
        peaks.push(Math.max(0.12, Math.min(1, max * 1.4)));
      }
      return peaks;
    } catch {
      return this.fallbackPeaks(count);
    }
  }

  fallbackPeaks(count = 40): number[] {
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const v = 0.25 + 0.55 * Math.abs(Math.sin(i * 0.48) * Math.cos(i * 0.19));
      out.push(Number(v.toFixed(2)));
    }
    return out;
  }

  pauseAllMedia() {
    for (const asset of this.assets.values()) {
      if (asset.videoEl && !asset.videoEl.paused) {
        asset.videoEl.pause();
      }
      if (asset.audioEl && !asset.audioEl.paused) {
        asset.audioEl.pause();
      }
    }
  }
}

export const browserMedia = new BrowserMediaStore();
