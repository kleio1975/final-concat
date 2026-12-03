import { SOUND_EFFECT_PRESETS } from '../data/titlesAndSounds';
import { browserMedia } from './browserMedia';
import type { AppliedEffect, Clip, ProjectView } from '../types/concat';
import { clamp } from '../utils/timecode';

interface ActiveBufferVoice {
  source: AudioBufferSourceNode;
  gain: GainNode;
  startedAtCtx: number;
  clipId: string;
}

class ConcatAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private demoBeatBuffer: AudioBuffer | null = null;
  private mediaSources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();
  private mediaFxChains = new WeakMap<
    HTMLMediaElement,
    { input: GainNode; filter: BiquadFilterNode; filter2: BiquadFilterNode; shaper: WaveShaperNode; delay: DelayNode; delayGain: GainNode; out: GainNode }
  >();
  private activeDemoVoices = new Map<string, ActiveBufferVoice>();
  private sfxAudioBuffers = new Map<string, AudioBuffer>();
  private distortionCurves = new Map<number, Float32Array<ArrayBuffer>>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.92;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private getDistortionCurve(drive: number): Float32Array<ArrayBuffer> {
    const key = Math.round(drive);
    const cached = this.distortionCurves.get(key);
    if (cached) return cached;
    const n = 256;
    const curve = new Float32Array(new ArrayBuffer(n * 4));
    const k = Math.max(1, drive);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    this.distortionCurves.set(key, curve);
    return curve;
  }

  private getDemoBeatBuffer(ctx: AudioContext): AudioBuffer {
    if (this.demoBeatBuffer) return this.demoBeatBuffer;
    const sr = ctx.sampleRate;
    const dur = 8.5;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(2, len, sr);
    const L = buf.getChannelData(0);
    const R = buf.getChannelData(1);

    // 118 BPM musical groove: warm electric piano chords + kick + hi-hat pulse
    const beatSec = 60 / 118;
    const chords = [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
    ];

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const beatIdx = Math.floor(t / beatSec);
      const beatPos = (t % beatSec) / beatSec;

      // Chord pad
      const chord = chords[Math.floor(beatIdx / 4) % chords.length];
      let pad = 0;
      for (let c = 0; c < chord.length; c++) {
        pad += Math.sin(2 * Math.PI * chord[c] * t) * (0.048 / (c * 0.2 + 1));
      }
      const padEnv = 0.72 + 0.28 * Math.sin(2 * Math.PI * (t / (beatSec * 2)));

      // Soft kick on beats
      const kickEnv = Math.exp(-beatPos * 11);
      const kickFreq = 48 + 95 * Math.exp(-beatPos * 24);
      const kick = Math.sin(2 * Math.PI * kickFreq * t) * kickEnv * 0.24;

      // Crisp offbeat pulse
      const eighthPos = ((t + beatSec * 0.5) % beatSec) / beatSec;
      const hatEnv = Math.exp(-eighthPos * 26) * 0.045;
      const hat = (Math.sin(t * 7821) + Math.cos(t * 5319)) * hatEnv;

      // Subtle stereo shimmer
      const fade = Math.min(1, t * 4, (dur - t) * 3);
      L[i] = clamp((pad * padEnv + kick + hat * 0.9) * fade, -0.85, 0.85);
      R[i] = clamp((pad * padEnv * 0.96 + kick + hat * 1.1) * fade, -0.85, 0.85);
    }

    this.demoBeatBuffer = buf;
    return buf;
  }

  private getSfxAudioBuffer(ctx: AudioContext, sfxId: string): AudioBuffer | null {
    const cached = this.sfxAudioBuffers.get(sfxId);
    if (cached) return cached;
    const preset = SOUND_EFFECT_PRESETS.find((s) => s.id === sfxId);
    if (!preset) return null;
    const sr = ctx.sampleRate || 44100;
    const { samples } = browserMedia.getSfxSamples(preset, sr);
    const buf = ctx.createBuffer(1, samples.length, sr);
    buf.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);
    this.sfxAudioBuffers.set(sfxId, buf);
    return buf;
  }

  private applyFxToNodes(
    ctx: AudioContext,
    effects: AppliedEffect[],
    filter: BiquadFilterNode,
    filter2: BiquadFilterNode,
    shaper: WaveShaperNode,
    delay: DelayNode,
    delayGain: GainNode
  ) {
    // Neutral defaults
    filter.type = 'allpass';
    filter.frequency.setTargetAtTime(1000, ctx.currentTime, 0.02);
    filter.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    filter2.type = 'allpass';
    filter2.frequency.setTargetAtTime(1000, ctx.currentTime, 0.02);
    filter2.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    shaper.curve = null;
    delay.delayTime.setTargetAtTime(0.01, ctx.currentTime, 0.02);
    delayGain.gain.setTargetAtTime(0, ctx.currentTime, 0.02);

    for (const fx of effects) {
      if (!fx.enabled) continue;
      const id = fx.packageId.replace(/^concat\./, '');
      const gainDb = typeof fx.params.gain === 'number' ? fx.params.gain : 6;
      const amt = typeof fx.params.amount === 'number' ? fx.params.amount / 100 : 0.6;

      if (id === 'bass') {
        filter.type = 'lowshelf';
        filter.frequency.setTargetAtTime(190, ctx.currentTime, 0.02);
        filter.gain.setTargetAtTime(gainDb, ctx.currentTime, 0.02);
      } else if (id === 'bright' || id === 'treble' || id === 'sweet') {
        filter.type = 'highshelf';
        filter.frequency.setTargetAtTime(3400, ctx.currentTime, 0.02);
        filter.gain.setTargetAtTime(gainDb, ctx.currentTime, 0.02);
      } else if (id === 'telephone' || id === 'radio' || id === 'megaphone') {
        filter.type = 'bandpass';
        filter.frequency.setTargetAtTime(id === 'telephone' ? 1450 : id === 'radio' ? 1100 : 1750, ctx.currentTime, 0.02);
        filter.Q.setTargetAtTime(2.6, ctx.currentTime, 0.02);
        if (id === 'megaphone') {
          shaper.curve = this.getDistortionCurve(25);
        }
      } else if (id === 'underwater' || id === 'lofi' || id === 'vinyl') {
        filter.type = 'lowpass';
        filter.frequency.setTargetAtTime(id === 'underwater' ? 460 : id === 'lofi' ? 1800 : 2800, ctx.currentTime, 0.02);
      } else if (id === 'denoise' || id === 'enhance-voice' || id === 'whisper') {
        filter.type = 'highpass';
        filter.frequency.setTargetAtTime(id === 'whisper' ? 420 : 140, ctx.currentTime, 0.02);
        filter2.type = 'peaking';
        filter2.frequency.setTargetAtTime(2800, ctx.currentTime, 0.02);
        filter2.gain.setTargetAtTime(4.5 * amt, ctx.currentTime, 0.02);
      } else if (id === 'distorted') {
        const drv = typeof fx.params.drive === 'number' ? fx.params.drive : 45;
        shaper.curve = this.getDistortionCurve(drv);
      } else if (id === 'echo' || id === 'hall' || id === 'cathedral' || id === 'room' || id === 'stadium' || id === 'plate') {
        const dt =
          typeof fx.params.delay === 'number'
            ? fx.params.delay
            : id === 'room'
            ? 0.08
            : id === 'plate'
            ? 0.14
            : id === 'hall'
            ? 0.24
            : id === 'cathedral'
            ? 0.38
            : id === 'stadium'
            ? 0.48
            : 0.25;
        const dec =
          typeof fx.params.decay === 'number'
            ? fx.params.decay
            : typeof fx.params.size === 'number'
            ? clamp(fx.params.size / 140, 0.15, 0.72)
            : 0.42;
        delay.delayTime.setTargetAtTime(clamp(dt, 0.03, 0.9), ctx.currentTime, 0.02);
        delayGain.gain.setTargetAtTime(clamp(dec, 0.1, 0.75), ctx.currentTime, 0.02);
      } else if (id === 'robot') {
        delay.delayTime.setTargetAtTime(0.018, ctx.currentTime, 0.02);
        delayGain.gain.setTargetAtTime(0.72, ctx.currentTime, 0.02);
      } else if (id === 'loudness') {
        filter2.type = 'lowshelf';
        filter2.frequency.setTargetAtTime(120, ctx.currentTime, 0.02);
        filter2.gain.setTargetAtTime(3.5, ctx.currentTime, 0.02);
      }
    }
  }

  private ensureMediaChain(ctx: AudioContext, el: HTMLMediaElement) {
    let chain = this.mediaFxChains.get(el);
    if (!chain && this.masterGain) {
      try {
        let src = this.mediaSources.get(el);
        if (!src) {
          src = ctx.createMediaElementSource(el);
          this.mediaSources.set(el, src);
        }
        const input = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const filter2 = ctx.createBiquadFilter();
        const shaper = ctx.createWaveShaper();
        const delay = ctx.createDelay(1.2);
        const delayGain = ctx.createGain();
        const out = ctx.createGain();

        src.connect(input);
        input.connect(filter);
        filter.connect(filter2);
        filter2.connect(shaper);
        shaper.connect(out);
        // Parallel wet delay feedback loop
        shaper.connect(delay);
        delay.connect(delayGain);
        delayGain.connect(delay);
        delayGain.connect(out);

        out.connect(this.masterGain);
        chain = { input, filter, filter2, shaper, delay, delayGain, out };
        this.mediaFxChains.set(el, chain);
      } catch {
        // Fallback: native HTMLMediaElement output still works when unmuted
      }
    }
    return chain;
  }

  private computeClipGain(clip: Clip, position: number): number {
    const localT = clamp(position - clip.start, 0, clip.duration);
    let vol = clamp(clip.volume, 0, 2);
    if (clip.fadeIn > 0 && localT < clip.fadeIn) {
      vol *= clamp(localT / clip.fadeIn, 0, 1);
    }
    if (clip.fadeOut > 0 && clip.duration - localT < clip.fadeOut) {
      vol *= clamp((clip.duration - localT) / clip.fadeOut, 0, 1);
    }
    return vol;
  }

  stopAll() {
    for (const v of this.activeDemoVoices.values()) {
      try {
        v.source.stop();
        v.source.disconnect();
        v.gain.disconnect();
      } catch {
        // ignore
      }
    }
    this.activeDemoVoices.clear();
    browserMedia.pauseAllMedia();
  }

  syncPlayback(playing: boolean, position: number, project: ProjectView | null) {
    if (!playing || !project) {
      this.stopAll();
      return;
    }

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const activeVoiceIds = new Set<string>();
    const playableClips: Clip[] = [];
    for (const c of project.clips) {
      if (c.disabled) continue;
      if (c.compoundClips && c.compoundClips.length > 0) {
        const outerTrack = project.tracks.find((t) => t.id === c.trackId);
        if (outerTrack?.muted || outerTrack?.hidden) continue;
        const speedScale = Math.max(0.25, Math.abs(c.speed));
        for (const sub of c.compoundClips) {
          if (sub.disabled) continue;
          const worldStart = c.start + sub.start / speedScale;
          const maxRemain = Math.max(0, c.start + c.duration - worldStart);
          const worldDur = Math.min(sub.duration / speedScale, maxRemain);
          if (worldDur <= 0.01) continue;
          playableClips.push({
            ...sub,
            id: `${c.id}::${sub.id}`,
            start: worldStart,
            duration: worldDur,
            volume: sub.volume * c.volume,
            speed: sub.speed * speedScale,
            muted: Boolean(c.muted || sub.muted),
            audioEffects: [...(sub.audioEffects ?? []), ...(c.audioEffects ?? [])],
          });
        }
      } else {
        playableClips.push(c);
      }
    }

    for (const clip of playableClips) {
      const isAudioClip = clip.kind === 'audio' || clip.kind === 'soundLayer' || clip.kind === 'video';
      if (!isAudioClip) continue;

      const track = project.tracks.find((t) => t.id === clip.trackId);
      const muted = Boolean(clip.muted || track?.muted || track?.hidden);
      const active = position >= clip.start && position <= clip.start + clip.duration;
      const effVol = muted ? 0 : this.computeClipGain(clip, position);

      const mediaInfo = project.media.find((m) => m.id === clip.mediaId);
      const sfxId =
        clip.mediaId?.startsWith('sfx_')
          ? clip.mediaId.slice(4)
          : mediaInfo?.path?.startsWith('sfx://')
          ? mediaInfo.path.slice(6)
          : null;

      // Sample-accurate Web Audio playback for demo beat and synthesized 43 SFX clips
      if (ctx && this.masterGain && (clip.mediaId === 'demo_audio_1' || sfxId)) {
        if (active && !muted) {
          const isDemoBeat = clip.mediaId === 'demo_audio_1';
          const buf = isDemoBeat ? this.getDemoBeatBuffer(ctx) : this.getSfxAudioBuffer(ctx, sfxId!);
          if (buf) {
            const rawOffset = clip.sourceStart + (position - clip.start) * Math.abs(clip.speed);
            if (isDemoBeat || rawOffset < buf.duration - 0.02) {
              activeVoiceIds.add(clip.id);
              let voice = this.activeDemoVoices.get(clip.id);
              if (!voice) {
                const src = ctx.createBufferSource();
                src.buffer = buf;
                src.loop = isDemoBeat;

                const filter = ctx.createBiquadFilter();
                const filter2 = ctx.createBiquadFilter();
                const shaper = ctx.createWaveShaper();
                const delay = ctx.createDelay(1.2);
                const delayGain = ctx.createGain();
                const gain = ctx.createGain();

                this.applyFxToNodes(ctx, clip.audioEffects ?? [], filter, filter2, shaper, delay, delayGain);
                gain.gain.value = clamp(effVol, 0, 1.5);

                src.connect(filter);
                filter.connect(filter2);
                filter2.connect(shaper);
                shaper.connect(gain);
                shaper.connect(delay);
                delay.connect(delayGain);
                delayGain.connect(delay);
                delayGain.connect(gain);
                gain.connect(this.masterGain);

                const offset = isDemoBeat
                  ? ((rawOffset % buf.duration) + buf.duration) % buf.duration
                  : clamp(rawOffset, 0, Math.max(0, buf.duration - 0.02));
                src.playbackRate.value = clamp(Math.abs(clip.speed), 0.25, 4);
                src.start(0, offset);
                voice = { source: src, gain, startedAtCtx: ctx.currentTime, clipId: clip.id };
                this.activeDemoVoices.set(clip.id, voice);
              } else {
                voice.gain.gain.setTargetAtTime(clamp(effVol, 0, 1.5), ctx.currentTime, 0.03);
              }
            }
          }
        }
        continue;
      }

      const asset = browserMedia.getAsset(clip.mediaId);
      const mediaEl = asset?.audioEl ?? asset?.videoEl;

      if (mediaEl) {
        if (active && !muted) {
          mediaEl.muted = false;
          mediaEl.volume = clamp(effVol, 0, 1);
          const rate = clamp(Math.abs(clip.speed), 0.25, 4);
          if (Math.abs(mediaEl.playbackRate - rate) > 0.05) {
            mediaEl.playbackRate = rate;
          }
          if (ctx) {
            const chain = this.ensureMediaChain(ctx, mediaEl);
            if (chain) {
              this.applyFxToNodes(
                ctx,
                clip.audioEffects ?? [],
                chain.filter,
                chain.filter2,
                chain.shaper,
                chain.delay,
                chain.delayGain
              );
              chain.out.gain.setTargetAtTime(clamp(effVol, 0, 1.8), ctx.currentTime, 0.02);
            }
          }
          const targetT = clip.sourceStart + (position - clip.start) * rate;
          if (Math.abs(mediaEl.currentTime - targetT) > 0.35) {
            try {
              mediaEl.currentTime = targetT;
            } catch {
              // ignore
            }
          }
          if (mediaEl.paused) {
            mediaEl.play().catch(() => {});
          }
        } else if (!mediaEl.paused) {
          mediaEl.pause();
        }
      }
    }

    // Stop demo voices that are no longer active
    for (const [id, voice] of this.activeDemoVoices.entries()) {
      if (!activeVoiceIds.has(id)) {
        try {
          voice.source.stop();
          voice.source.disconnect();
          voice.gain.disconnect();
        } catch {
          // ignore
        }
        this.activeDemoVoices.delete(id);
      }
    }
  }

  getLiveAnalyserLevel(): number | null {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const norm = (data[i] - 128) / 128;
      sum += norm * norm;
    }
    const rms = Math.sqrt(sum / data.length);
    return rms > 0.005 ? clamp(rms * 2.8, 0.05, 0.98) : null;
  }
}

export const concatAudioEngine = new ConcatAudioEngine();
