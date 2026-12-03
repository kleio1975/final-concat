import React, { useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { TitlePreset } from '../data/titlesAndSounds';
import { browserMedia } from '../engine/browserMedia';
import type { AppliedEffect, Clip, MediaInfo, PackageInfo, ProjectView } from '../types/concat';
import { STICKER_LOOKS, clamp, formatSmpteTimecode } from '../utils/timecode';

function interpolateClipProp(clip: Clip, prop: string, localT: number, fallback: number): number {
  const keys = clip.keys.filter((k) => k.property === prop).sort((a, b) => a.at - b.at);
  if (keys.length === 0) return fallback;
  if (localT <= keys[0].at) return keys[0].value;
  if (localT >= keys[keys.length - 1].at) return keys[keys.length - 1].value;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (localT >= a.at && localT <= b.at) {
      const span = Math.max(0.0001, b.at - a.at);
      let t = (localT - a.at) / span;
      if (a.ease === 'easeInOut') t = t * t * (3 - 2 * t);
      else if (a.ease === 'easeIn') t = t * t;
      else if (a.ease === 'easeOut') t = 1 - (1 - t) * (1 - t);
      return a.value + (b.value - a.value) * t;
    }
  }
  return fallback;
}

function getNumericParam(fx: AppliedEffect, ...keys: string[]): number | undefined {
  for (const k of keys) {
    const v = fx.params[k];
    if (typeof v === 'number') return v;
  }
  return undefined;
}

function getIntensityScale(fx: AppliedEffect): number {
  const raw = getNumericParam(
    fx,
    'intensity',
    'amount',
    'strength',
    'depth',
    'tone',
    'glow',
    'water',
    'lights',
    'chill',
    'warmth',
    'heat',
    'contrast',
    'saturation',
    'blur',
    'radius',
    'grain',
    'dust',
    'lines'
  );
  if (raw === undefined) return 1;
  if (raw > 2) return clamp(raw / 70, 0.1, 2);
  return clamp(raw, 0, 2.5);
}

function makeHoverAppliedEffect(pkg: PackageInfo): AppliedEffect {
  const params: Record<string, number | boolean | string> = { intensity: 1 };
  for (const p of pkg.params) {
    if (p.default !== undefined) params[p.key] = p.default;
  }
  return {
    id: `hover_${pkg.id}`,
    packageId: pkg.id,
    name: pkg.name,
    enabled: true,
    params,
  };
}

function buildCssFilter(effects: AppliedEffect[], filters: AppliedEffect[], localT: number): string {
  const parts: string[] = [];
  const all = [...filters, ...effects].filter((e) => e.enabled);
  for (const fx of all) {
    const id = fx.packageId.replace(/^concat\./, '');
    const p = fx.params;
    const s = getIntensityScale(fx);

    if (id === 'adjust') {
      const exp = typeof p.exposure === 'number' ? p.exposure : 0;
      const br = typeof p.brightness === 'number' ? p.brightness : 0;
      const con = typeof p.contrast === 'number' ? p.contrast : 0;
      const sat = typeof p.saturation === 'number' ? p.saturation : 0;
      const temp = typeof p.temperature === 'number' ? p.temperature : 6500;
      const fade = typeof p.fade === 'number' ? p.fade : 0;
      const bVal = clamp(1 + exp * 0.25 + br / 100 + fade / 350, 0.2, 2.5);
      const cVal = clamp(1 + con / 100 - fade / 260, 0.2, 2.5);
      const sVal = clamp(1 + sat / 100, 0, 2.5);
      parts.push(`brightness(${bVal.toFixed(2)}) contrast(${cVal.toFixed(2)}) saturate(${sVal.toFixed(2)})`);
      if (Math.abs(temp - 6500) > 150) {
        if (temp > 6500) {
          parts.push(`sepia(${clamp((temp - 6500) / 14000, 0, 0.45).toFixed(2)})`);
        } else {
          parts.push(`hue-rotate(${Math.round(((temp - 6500) / 4500) * 20)}deg)`);
        }
      }
    } else if (id === 'exposure') {
      const stops = typeof p.stops === 'number' ? p.stops : 0;
      parts.push(`brightness(${clamp(Math.pow(2, stops * 0.45), 0.15, 3).toFixed(2)})`);
    } else if (id === 'contrast') {
      const amt = typeof p.amount === 'number' ? p.amount : 0;
      parts.push(`contrast(${clamp(1 + amt / 100, 0.2, 2.5).toFixed(2)})`);
    } else if (id === 'saturation') {
      const amt = typeof p.amount === 'number' ? p.amount : 0;
      parts.push(`saturate(${clamp(1 + amt / 100, 0, 2.5).toFixed(2)})`);
    } else if (id === 'white-balance') {
      const temp = typeof p.temperature === 'number' ? p.temperature : 6500;
      if (temp > 6500) parts.push(`sepia(${clamp((temp - 6500) / 12000, 0, 0.4).toFixed(2)})`);
      else if (temp < 6500) parts.push(`hue-rotate(${Math.round(((temp - 6500) / 4500) * 22)}deg)`);
    } else if (id === 'noir' || id === 'mono' || id === 'silver' || id === 'high-contrast-mono') {
      const con = id === 'high-contrast-mono' || id === 'noir' ? 1.35 : 1.12;
      parts.push(`grayscale(${clamp(s, 0, 1).toFixed(2)}) contrast(${con})`);
    } else if (id === 'bleach-bypass') {
      parts.push(`saturate(0.38) contrast(1.42) brightness(0.95)`);
    } else if (id === 'bronze' || id === 'vintage' || id === 'retro-70s' || id === 'walnut' || id === 'super-8') {
      parts.push(`sepia(${clamp(0.58 * s, 0, 1).toFixed(2)}) contrast(${(1 + 0.14 * s).toFixed(2)}) saturate(${(1 + 0.15 * s).toFixed(2)})`);
    } else if (id === 'golden-hour' || id === 'autumn' || id === 'warm' || id === 'delicious' || id === 'falling-dust') {
      parts.push(`sepia(${clamp(0.32 * s, 0, 0.7).toFixed(2)}) saturate(${(1 + 0.35 * s).toFixed(2)}) brightness(${(1 + 0.05 * s).toFixed(2)})`);
    } else if (id === 'blush' || id === 'rosy' || id === 'pink-fuzz') {
      parts.push(`sepia(${(0.22 * s).toFixed(2)}) hue-rotate(-14deg) saturate(${(1 + 0.28 * s).toFixed(2)}) brightness(${(1 + 0.06 * s).toFixed(2)})`);
    } else if (id === 'cyberpunk' || id === 'neon' || id === 'vaporwave') {
      parts.push(`hue-rotate(${id === 'vaporwave' ? 275 : 230}deg) saturate(${(1.65 * s).toFixed(2)}) contrast(${(1.22 * s).toFixed(2)})`);
    } else if (id === 'teal-orange' || id === 'aquamarine' || id === 'cloudless-sky') {
      parts.push(`saturate(${(1.38 * s).toFixed(2)}) contrast(${(1.16 * s).toFixed(2)}) hue-rotate(-10deg)`);
    } else if (id === 'cool' || id === 'cool-blue' || id === 'winter-cool' || id === 'sci-fi' || id === 'after-hours' || id === 'night') {
      const dark = id === 'night' || id === 'after-hours' ? 0.84 : 0.96;
      parts.push(`hue-rotate(-22deg) saturate(${(1.12 * s).toFixed(2)}) brightness(${dark}) contrast(1.12)`);
    } else if (id === 'city-lights' || id === 'wet-street' || id === 'moody' || id === 'spooky') {
      parts.push(`contrast(1.26) brightness(0.88) saturate(${id === 'spooky' ? 0.62 : 1.18})`);
    } else if (id === 'vivid' || id === 'vibrance' || id === 'contrast-pop' || id === 'landscape-pop' || id === 'tropical' || id === 'fresh') {
      parts.push(`saturate(${(1 + 0.55 * s).toFixed(2)}) contrast(${(1 + 0.16 * s).toFixed(2)})`);
    } else if (id === 'dreamy' || id === 'soft-light' || id === 'luminous' || id === 'mint-haze' || id === 'whitewash' || id === 'linen' || id === 'window-seat') {
      parts.push(`brightness(${(1 + 0.12 * s).toFixed(2)}) contrast(${clamp(1 - 0.12 * s, 0.6, 1.2).toFixed(2)}) saturate(${(1 - 0.08 * s).toFixed(2)})`);
      if (id === 'dreamy') parts.push(`blur(${(1.6 * s).toFixed(1)}px)`);
    } else if (id === 'classic-chrome' || id === 'film' || id === 'indie' || id === 'instant-print' || id === 'point-and-shoot' || id === 'clean' || id === 'natural') {
      parts.push(`contrast(${(1 + 0.08 * s).toFixed(2)}) saturate(${(0.95 + 0.1 * s).toFixed(2)})`);
    } else if (id === 'retro-cartoon' || id === 'posterize') {
      parts.push(`contrast(1.65) saturate(1.85)`);
    } else if (id === 'gaussian-blur' || id === 'zoom-blur' || id === 'motion-blur') {
      const rad = typeof p.radius === 'number' ? p.radius * 0.45 : 4 * s;
      parts.push(`blur(${clamp(rad, 0.5, 16).toFixed(1)}px)`);
    } else if (id === 'glow' || id === 'corona' || id === 'halation') {
      parts.push(`brightness(${(1 + 0.18 * s).toFixed(2)}) contrast(1.08)`);
    } else if (id === 'bloom-pulse') {
      const pulse = 0.5 + 0.5 * Math.sin(localT * ((typeof p.speed === 'number' ? p.speed : 2) * 3));
      parts.push(`brightness(${(1 + 0.25 * s * pulse).toFixed(2)})`);
    } else if (id === 'beat-pulse') {
      const bpm = typeof p.bpm === 'number' ? p.bpm : 120;
      const beatFrac = (localT * (bpm / 60)) % 1;
      const hit = Math.max(0, 1 - beatFrac * 2.4);
      parts.push(`brightness(${(1 + 0.35 * s * hit).toFixed(2)})`);
    } else if (id === 'flash' || id === 'flicker' || id === 'strobe') {
      const wave = id === 'strobe' ? (Math.sin(localT * 28) > 0 ? 1.45 : 0.75) : 1 + 0.25 * Math.sin(localT * 18);
      parts.push(`brightness(${wave.toFixed(2)})`);
    } else if (id === 'duotone') {
      parts.push(`grayscale(0.85) sepia(0.55) hue-rotate(-25deg) contrast(1.25)`);
    } else if (id === 'vhs' || id === 'crt' || id === 'vhs-tracking' || id === 'old-film') {
      parts.push(`contrast(1.18) saturate(${id === 'old-film' ? 0.55 : 1.15}) sepia(${id === 'old-film' ? 0.45 : 0.15})`);
    }
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

function drawDemoBackdrop(ctx: CanvasRenderingContext2D, clip: Clip, w: number, h: number, localT: number) {
  const seed = (clip.name + (clip.mediaId ?? '')).split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const hue1 = (seed * 37) % 360;
  const hue2 = (hue1 + 52) % 360;
  const shift = Math.sin(localT * 0.9) * 0.08;

  const grad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  grad.addColorStop(0, `hsl(${hue1}, 58%, 24%)`);
  grad.addColorStop(clamp(0.5 + shift, 0.2, 0.8), `hsl(${(hue1 + 26) % 360}, 64%, 16%)`);
  grad.addColorStop(1, `hsl(${hue2}, 52%, 28%)`);
  ctx.fillStyle = grad;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  ctx.save();
  ctx.globalAlpha *= 0.22;
  ctx.fillStyle = `hsl(${hue2}, 85%, 65%)`;
  const cx = Math.sin(localT * 0.8 + seed) * w * 0.18;
  const cy = Math.cos(localT * 0.6 + seed) * h * 0.14;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.min(w, h) * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha *= 0.55;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 ${Math.round(Math.min(w, h) * 0.036)}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(clip.name, 0, h * 0.36);
  ctx.restore();
}

function renderTrackOrderedClips(
  ctx: CanvasRenderingContext2D,
  project: ProjectView,
  clips: Clip[],
  time: number,
  canvasW: number,
  canvasH: number,
  syncMedia = false,
  hoverPackage: PackageInfo | null = null
) {
  // Active adjustment layers at this timestamp (respecting hidden tracks & disabled state)
  const activeAdjustments = clips.filter((c) => {
    if (c.kind !== 'layer' || c.disabled || time < c.start || time > c.start + c.duration) return false;
    const tr = project.tracks.find((t) => t.id === c.trackId);
    return !tr?.hidden;
  });
  const globalFilters = activeAdjustments.flatMap((c) => c.filters);
  const globalEffects = activeAdjustments.flatMap((c) => c.videoEffects);

  if (hoverPackage?.kind === 'filter') {
    globalFilters.push(makeHoverAppliedEffect(hoverPackage));
  } else if (hoverPackage?.kind === 'effect') {
    globalEffects.push(makeHoverAppliedEffect(hoverPackage));
  }

  const knownTrackIds = new Set(project.tracks.map((t) => t.id));
  const trackGroups: Array<{ trackId: string | null; hidden: boolean; isAudio: boolean }> = [
    ...project.tracks.map((t) => ({ trackId: t.id, hidden: t.hidden, isAudio: t.kind === 'audio' })),
    { trackId: null, hidden: false, isAudio: false },
  ];

  // Render tracks bottom-to-top (excluding audio-only tracks)
  for (const grp of trackGroups) {
    if (grp.hidden || grp.isAudio) continue;
    const activeClips = clips.filter(
      (c) =>
        (grp.trackId !== null ? c.trackId === grp.trackId : !knownTrackIds.has(c.trackId)) &&
        !c.disabled &&
        c.kind !== 'audio' &&
        c.kind !== 'soundLayer' &&
        c.kind !== 'transition' &&
        c.kind !== 'layer' &&
        time >= c.start &&
        time <= c.start + c.duration
    );

    for (const clip of activeClips) {
      const localT = clamp(time - clip.start, 0, clip.duration);
      let alpha = interpolateClipProp(clip, 'opacity', localT, clip.opacity);

      if (clip.fadeIn > 0 && localT < clip.fadeIn) {
        alpha *= clamp(localT / clip.fadeIn, 0, 1);
      }
      if (clip.fadeOut > 0 && clip.duration - localT < clip.fadeOut) {
        alpha *= clamp((clip.duration - localT) / clip.fadeOut, 0, 1);
      }

      let scale = interpolateClipProp(clip, 'scale', localT, clip.scale);
      let offsetX = interpolateClipProp(clip, 'offsetX', localT, clip.offsetX);
      let offsetY = interpolateClipProp(clip, 'offsetY', localT, clip.offsetY);
      let rotation = interpolateClipProp(clip, 'rotation', localT, clip.rotation);
      let transExtraFilter = '';
      let transClipShape: 'none' | 'iris' | 'linear-wipe' | 'clock-wipe' | 'blinds' | 'doors' = 'none';
      let transClipProgress = 0;
      let transIsOutgoing = false;

      // Check transitions overlapping clip start/end on this track (or hover transition preview)
      const activeTrans = clips.find(
        (tr) =>
          (grp.trackId !== null ? tr.trackId === grp.trackId : !knownTrackIds.has(tr.trackId)) &&
          !tr.disabled &&
          tr.kind === 'transition' &&
          time >= tr.start &&
          time <= tr.start + tr.duration
      );
      if (activeTrans) {
        const transP = clamp((time - activeTrans.start) / Math.max(0.01, activeTrans.duration), 0, 1);
        const isOutgoing = clip.start + clip.duration <= activeTrans.start + activeTrans.duration + 0.15;
        transClipProgress = transP;
        transIsOutgoing = isOutgoing;
        const tid = (activeTrans.transitionPackageId ?? activeTrans.videoEffects[0]?.packageId ?? 'concat.dissolve').replace(/^concat\./, '');

        if (tid === 'fade-black' || tid === 'fade-white' || tid === 'flash-transition' || tid === 'film-burn') {
          if (isOutgoing) alpha *= transP < 0.5 ? 1 - transP * 2 : 0;
          else alpha *= transP >= 0.5 ? (transP - 0.5) * 2 : 0;
        } else if (tid === 'slide' || tid === 'push' || tid === 'whip-pan' || tid === 'cube') {
          if (isOutgoing) {
            if (tid !== 'slide') offsetX -= transP;
            alpha *= 1 - transP * 0.25;
          } else {
            offsetX += 1 - transP;
          }
          if (tid === 'cube') {
            scale *= 1 - Math.sin(transP * Math.PI) * 0.18;
          }
        } else if (tid === 'zoom-transition' || tid === 'zoom-blur-transition') {
          if (isOutgoing) {
            scale *= 1 + transP * 0.55;
            alpha *= 1 - transP;
          } else {
            scale *= 0.65 + 0.35 * transP;
            alpha *= transP;
          }
          if (tid === 'zoom-blur-transition') transExtraFilter = ` blur(${(Math.sin(transP * Math.PI) * 5).toFixed(1)}px)`;
        } else if (tid === 'spin' || tid === 'swirl') {
          if (isOutgoing) {
            rotation += transP * 90;
            alpha *= 1 - transP;
          } else {
            rotation -= (1 - transP) * 90;
            alpha *= transP;
          }
        } else if (tid === 'blur-dissolve') {
          transExtraFilter = ` blur(${(Math.sin(transP * Math.PI) * 7).toFixed(1)}px)`;
          alpha *= isOutgoing ? 1 - transP : transP;
        } else if (tid === 'iris' || tid === 'linear-wipe' || tid === 'clock-wipe' || tid === 'blinds' || tid === 'doors') {
          transClipShape = tid;
        } else if (tid === 'mosaic' || tid === 'displace' || tid === 'glitch-transition') {
          transExtraFilter = ` saturate(${(1 + Math.sin(transP * Math.PI) * 1.4).toFixed(2)}) contrast(${(1 + Math.sin(transP * Math.PI) * 0.5).toFixed(2)})`;
          alpha *= isOutgoing ? 1 - transP : transP;
        } else {
          alpha *= isOutgoing ? 1 - transP : transP;
        }
      } else if (hoverPackage?.kind === 'transition' && (clip.kind === 'video' || clip.kind === 'image')) {
        const tid = hoverPackage.id.replace(/^concat\./, '');
        transClipProgress = 0.62;
        transIsOutgoing = false;
        if (tid === 'iris' || tid === 'linear-wipe' || tid === 'clock-wipe' || tid === 'blinds' || tid === 'doors') {
          transClipShape = tid;
        } else if (tid === 'blur-dissolve' || tid === 'zoom-blur-transition') {
          transExtraFilter = ' blur(3.5px)';
        } else if (tid === 'spin' || tid === 'swirl') {
          rotation -= 18;
        } else if (tid === 'zoom-transition') {
          scale *= 0.88;
        }
      }

      if (alpha <= 0.005) continue;

      // Motion animations
      if (clip.motion?.in && localT < clip.motion.in.duration) {
        const p = clamp(localT / Math.max(0.05, clip.motion.in.duration), 0, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        const pkg = clip.motion.in.packageId;
        if (pkg.includes('fade')) alpha *= ease;
        else if (pkg.includes('zoom')) scale *= 0.65 + 0.35 * ease;
        else if (pkg.includes('slide')) offsetY += (1 - ease) * 0.25;
        else if (pkg.includes('spin')) rotation += (1 - ease) * 180;
      }
      if (clip.motion?.out && clip.duration - localT < clip.motion.out.duration) {
        const p = clamp((clip.duration - localT) / Math.max(0.05, clip.motion.out.duration), 0, 1);
        const pkg = clip.motion.out.packageId;
        if (pkg.includes('fade')) alpha *= p;
        else if (pkg.includes('zoom')) scale *= 0.7 + 0.3 * p;
        else if (pkg.includes('slide')) offsetY -= (1 - p) * 0.25;
      }
      if (clip.motion?.loop) {
        const pkg = clip.motion.loop.packageId;
        if (pkg.includes('pulse')) scale *= 1 + 0.05 * Math.sin(localT * 5);
        else if (pkg.includes('float')) offsetY += 0.02 * Math.sin(localT * 3);
        else if (pkg.includes('spin')) rotation += localT * 45;
      }

      // Dynamic shake / zoom-pulse / mirror / glitch effects
      const combinedEffects = [...clip.videoEffects, ...globalEffects].filter((e) => e.enabled);
      const combinedFilters = [...clip.filters, ...globalFilters].filter((e) => e.enabled);
      const allActiveFx = [...combinedEffects, ...combinedFilters];
      let hasMirror = false;
      let hasSplitScreen = false;
      let hasKaleidoscope = false;
      let hasPixelate = false;
      let hasHalftone = false;
      let hasChromatic = false;
      let hasGlitch = false;
      let hasGrain = false;
      let hasSharpen = false;
      let hasRemoveBlack = false;

      for (const fx of allActiveFx) {
        const fid = fx.packageId.replace(/^concat\./, '');
        const s = getIntensityScale(fx);
        if (fid === 'shake' || fid === 'prism-shake' || fid === 'impact') {
          offsetX += Math.sin(localT * 43) * 0.015 * s;
          offsetY += Math.cos(localT * 37) * 0.015 * s;
        } else if (fid === 'beat-shake') {
          const bpm = typeof fx.params.bpm === 'number' ? fx.params.bpm : 120;
          const beatFrac = (localT * (bpm / 60)) % 1;
          const hit = Math.max(0, 1 - beatFrac * 3);
          offsetX += Math.sin(localT * 61) * 0.022 * s * hit;
          scale *= 1 + 0.04 * s * hit;
        } else if (fid === 'zoom-pulse') {
          scale *= 1 + 0.06 * s * Math.abs(Math.sin(localT * 4));
        } else if (fid === 'blur-frame') {
          const picSize = typeof fx.params.size === 'number' ? fx.params.size / 100 : 0.78;
          scale *= clamp(picSize, 0.4, 0.95);
        } else if (fid === 'mirror') {
          hasMirror = true;
        } else if (fid === 'split-screen') {
          hasSplitScreen = true;
        } else if (fid === 'kaleidoscope') {
          hasKaleidoscope = true;
        } else if (fid === 'pixelate') {
          hasPixelate = true;
        } else if (fid === 'halftone') {
          hasHalftone = true;
        } else if (fid === 'chromatic-aberration' || fid === 'rgb-flash') {
          hasChromatic = true;
        } else if (fid === 'glitch') {
          hasGlitch = true;
          hasChromatic = true;
        } else if (fid === 'film-grain') {
          hasGrain = true;
        } else if (fid === 'sharpen') {
          hasSharpen = true;
        } else if (fid === 'remove-black') {
          hasRemoveBlack = true;
        }
      }

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      if (hasRemoveBlack) {
        ctx.globalCompositeOperation = 'screen';
      }
      ctx.translate(canvasW / 2 + offsetX * canvasW, canvasH / 2 + offsetY * canvasH);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(scale * (clip.flipH ? -1 : 1), scale);

      const cssFilter = buildCssFilter(combinedEffects, combinedFilters, localT);
      const sharpenExtra = hasSharpen ? ' contrast(1.18)' : '';
      ctx.filter = ((cssFilter === 'none' ? '' : cssFilter) + transExtraFilter + sharpenExtra).trim() || 'none';

      // Transition spatial clipping for incoming/outgoing wipe shapes
      if (transClipShape !== 'none' && !transIsOutgoing) {
        const p = transClipProgress;
        ctx.beginPath();
        if (transClipShape === 'iris') {
          const maxR = Math.hypot(canvasW / 2, canvasH / 2);
          ctx.arc(0, 0, Math.max(2, maxR * p), 0, Math.PI * 2);
        } else if (transClipShape === 'linear-wipe') {
          ctx.rect(-canvasW / 2, -canvasH / 2, canvasW * p, canvasH);
        } else if (transClipShape === 'doors') {
          const halfW = (canvasW / 2) * p;
          ctx.rect(-halfW, -canvasH / 2, halfW * 2, canvasH);
        } else if (transClipShape === 'clock-wipe') {
          const maxR = Math.hypot(canvasW, canvasH);
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, maxR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
          ctx.closePath();
        } else if (transClipShape === 'blinds') {
          const count = 8;
          const stripeW = canvasW / count;
          for (let b = 0; b < count; b++) {
            ctx.rect(-canvasW / 2 + b * stripeW, -canvasH / 2, stripeW * p, canvasH);
          }
        }
        ctx.clip();
      }

      // Apply crop & mask clipping if present
      if (clip.crop) {
        const cw = canvasW;
        const ch = canvasH;
        const cl = clip.crop.left * cw - cw / 2;
        const ct = clip.crop.top * ch - ch / 2;
        const cr = cw * (1 - clip.crop.left - clip.crop.right);
        const cb = ch * (1 - clip.crop.top - clip.crop.bottom);
        ctx.beginPath();
        ctx.rect(cl, ct, Math.max(4, cr), Math.max(4, cb));
        ctx.clip();
      }
      if (clip.masks.length > 0) {
        const m = clip.masks[0];
        const r = Math.min(canvasW, canvasH) * 0.36;
        ctx.beginPath();
        if (m.source.shape === 'circle') {
          ctx.arc(0, 0, r, 0, Math.PI * 2);
        } else if (m.source.shape === 'rectangle') {
          ctx.rect(-r * 1.1, -r * 0.75, r * 2.2, r * 1.5);
        } else {
          ctx.roundRect(-r, -r, r * 2, r * 2, 32);
        }
        ctx.clip();
      }

      const drawVisualSource = (drawFn: (dw: number, dh: number) => void, srcW: number, srcH: number) => {
        const fit = Math.min(canvasW / Math.max(1, srcW), canvasH / Math.max(1, srcH));
        const dw = srcW * fit;
        const dh = srcH * fit;

        if (hasSplitScreen) {
          const hw = dw / 2;
          const hh = dh / 2;
          ctx.save();
          ctx.translate(-hw / 2, -hh / 2);
          drawFn(hw, hh);
          ctx.restore();
          ctx.save();
          ctx.translate(hw / 2, -hh / 2);
          drawFn(hw, hh);
          ctx.restore();
          ctx.save();
          ctx.translate(-hw / 2, hh / 2);
          drawFn(hw, hh);
          ctx.restore();
          ctx.save();
          ctx.translate(hw / 2, hh / 2);
          drawFn(hw, hh);
          ctx.restore();
        } else if (hasMirror) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(-dw / 2, -dh / 2, dw / 2, dh);
          ctx.clip();
          drawFn(dw, dh);
          ctx.restore();
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, -dh / 2, dw / 2, dh);
          ctx.clip();
          ctx.scale(-1, 1);
          drawFn(dw, dh);
          ctx.restore();
        } else if (hasKaleidoscope) {
          const slices = 6;
          for (let sIdx = 0; sIdx < slices; sIdx++) {
            ctx.save();
            ctx.rotate((sIdx * Math.PI * 2) / slices);
            if (sIdx % 2 === 1) ctx.scale(-1, 1);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, Math.max(dw, dh), -Math.PI / slices, Math.PI / slices);
            ctx.closePath();
            ctx.clip();
            drawFn(dw, dh);
            ctx.restore();
          }
        } else {
          drawFn(dw, dh);
        }
      };

      if (clip.compoundClips && clip.compoundClips.length > 0) {
        ctx.save();
        ctx.translate(-canvasW / 2, -canvasH / 2);
        const subTime =
          clip.speed >= 0
            ? localT * clip.speed
            : Math.max(0, clip.duration - localT) * Math.abs(clip.speed);
        renderTrackOrderedClips(ctx, project, clip.compoundClips, subTime, canvasW, canvasH, syncMedia, null);
        ctx.restore();
      } else if (clip.kind === 'video' || clip.kind === 'image') {
        const media = project.media.find((m) => m.id === clip.mediaId);
        const asset = browserMedia.getAsset(clip.mediaId);
        const thumbImg = browserMedia.getThumbnailImage(media?.thumbnail);

        if (asset?.kind === 'image' && asset.imageEl && asset.imageEl.complete && asset.imageEl.naturalWidth > 0) {
          const img = asset.imageEl;
          drawVisualSource(
            (dw, dh) => ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh),
            img.naturalWidth || 1,
            img.naturalHeight || 1
          );
        } else if (asset?.kind === 'video' && asset.videoEl) {
          const vid = asset.videoEl;
          const targetMediaT = clamp(
            clip.speed >= 0
              ? clip.sourceStart + localT * clip.speed
              : clip.sourceStart + Math.max(0, clip.duration - localT) * Math.abs(clip.speed),
            0,
            Math.max(0.01, (vid.duration || 10) - 0.02)
          );
          if (syncMedia && Math.abs(vid.currentTime - targetMediaT) > 0.12) {
            try {
              vid.currentTime = targetMediaT;
            } catch {
              // ignore seek exceptions during buffering
            }
          }
          if (vid.readyState >= 2 && vid.videoWidth > 0) {
            let drewLive = false;
            try {
              drawVisualSource(
                (dw, dh) => ctx.drawImage(vid, -dw / 2, -dh / 2, dw, dh),
                vid.videoWidth,
                vid.videoHeight
              );
              browserMedia.cacheVideoFrame(asset);
              drewLive = true;
            } catch {
              drewLive = false;
            }
            if (!drewLive && thumbImg) {
              drawVisualSource(
                (dw, dh) => ctx.drawImage(thumbImg, -dw / 2, -dh / 2, dw, dh),
                thumbImg.naturalWidth || 16,
                thumbImg.naturalHeight || 9
              );
            }
          } else if (asset.lastFrameCanvas) {
            const cached = asset.lastFrameCanvas;
            drawVisualSource(
              (dw, dh) => ctx.drawImage(cached, -dw / 2, -dh / 2, dw, dh),
              cached.width || 16,
              cached.height || 9
            );
          } else if (thumbImg) {
            drawVisualSource(
              (dw, dh) => ctx.drawImage(thumbImg, -dw / 2, -dh / 2, dw, dh),
              thumbImg.naturalWidth || 16,
              thumbImg.naturalHeight || 9
            );
          } else {
            drawDemoBackdrop(ctx, clip, canvasW, canvasH, localT);
          }
        } else if (thumbImg) {
          drawVisualSource(
            (dw, dh) => ctx.drawImage(thumbImg, -dw / 2, -dh / 2, dw, dh),
            thumbImg.naturalWidth || 16,
            thumbImg.naturalHeight || 9
          );
        } else {
          drawDemoBackdrop(ctx, clip, canvasW, canvasH, localT);
        }
      } else if (clip.kind === 'text' && clip.text) {
        const t = clip.text;
        const scaleFactor = canvasW / 1080;
        const pxSize = Math.max(12, Math.round(t.fontSize * scaleFactor));
        const fam = t.fontFamily ?? 'Inter, system-ui, sans-serif';
        ctx.font = `${t.fontWeight} ${pxSize}px ${fam}`;
        const align = t.align ?? 'center';
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
        if (typeof t.letterSpacing === 'number' && 'letterSpacing' in ctxWithSpacing) {
          ctxWithSpacing.letterSpacing = `${(t.letterSpacing * scaleFactor).toFixed(1)}px`;
        }
        const lines = (t.content || 'Texto').split('\n');
        const lineH = pxSize * (t.lineHeight ?? 1.24);
        const totalH = lines.length * lineH;
        const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width), 60);
        const textAnchorX = align === 'left' ? -maxW / 2 : align === 'right' ? maxW / 2 : 0;

        if (t.background) {
          ctx.fillStyle = t.background;
          const padX = pxSize * 0.45;
          const padY = pxSize * 0.25;
          ctx.beginPath();
          ctx.roundRect(-maxW / 2 - padX, -totalH / 2 - padY, maxW + padX * 2, totalH + padY * 2, pxSize * 0.28);
          ctx.fill();
        }
        if (t.shadow) {
          ctx.shadowColor = 'rgba(0,0,0,0.65)';
          ctx.shadowBlur = Math.max(4, pxSize * 0.18);
          ctx.shadowOffsetY = Math.max(2, pxSize * 0.06);
        }
        ctx.fillStyle = t.color;
        lines.forEach((line, i) => {
          const y = (i - (lines.length - 1) / 2) * lineH;
          ctx.fillText(line, textAnchorX, y);
        });
        if ('letterSpacing' in ctxWithSpacing) {
          ctxWithSpacing.letterSpacing = '0px';
        }
      } else if (clip.kind === 'shape' && clip.shape) {
        const look = STICKER_LOOKS.find((l) => l.id === clip.shape!.kind) ?? STICKER_LOOKS[0];
        const size = Math.min(canvasW, canvasH) * 0.48;
        ctx.save();
        ctx.translate(-size / 2, -size / 2);
        ctx.scale(size / 24, size / 24);
        const path2d = new Path2D(look.path);
        if (look.stroke) {
          ctx.strokeStyle = clip.shape.fill;
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke(path2d);
        } else {
          ctx.fillStyle = clip.shape.fill;
          ctx.fill(path2d);
        }
        ctx.restore();
      }

      // Post-draw canvas overlays for effects (vignette, scanlines, light-leak, lens-flare, chromatic, glitch, pixelate, halftone, grain)
      ctx.filter = 'none';
      if (hasPixelate) {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        const cell = 14;
        for (let gx = -canvasW / 2; gx < canvasW / 2; gx += cell) {
          ctx.fillRect(gx, -canvasH / 2, 1.5, canvasH);
        }
        for (let gy = -canvasH / 2; gy < canvasH / 2; gy += cell) {
          ctx.fillRect(-canvasW / 2, gy, canvasW, 1.5);
        }
        ctx.restore();
      }
      if (hasHalftone) {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        for (let gy = -canvasH / 2; gy < canvasH / 2; gy += 12) {
          for (let gx = -canvasW / 2; gx < canvasW / 2; gx += 12) {
            ctx.beginPath();
            ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
      if (hasChromatic) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(255, 40, 80, 0.14)';
        ctx.fillRect(-canvasW / 2 - 5, -canvasH / 2, canvasW, canvasH);
        ctx.fillStyle = 'rgba(20, 180, 255, 0.14)';
        ctx.fillRect(-canvasW / 2 + 5, -canvasH / 2, canvasW, canvasH);
        ctx.restore();
      }
      if (hasGlitch) {
        ctx.save();
        for (let b = 0; b < 5; b++) {
          const gy = ((Math.sin(localT * 19 + b * 7) * 0.5) * canvasH) | 0;
          ctx.fillStyle = b % 2 === 0 ? 'rgba(0,255,220,0.25)' : 'rgba(255,30,120,0.25)';
          ctx.fillRect(-canvasW / 2, gy, canvasW, 6 + (b % 3) * 4);
        }
        ctx.restore();
      }
      if (hasGrain) {
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        for (let i = 0; i < 65; i++) {
          const px = Math.sin(i * 91.3 + localT * 17) * 0.5 * canvasW;
          const py = Math.cos(i * 47.7 + localT * 23) * 0.5 * canvasH;
          ctx.fillRect(px, py, 2, 2);
        }
        ctx.restore();
      }

      for (const fx of allActiveFx) {
        const fid = fx.packageId.replace(/^concat\./, '');
        if (fid === 'vignette' || fid === 'crt' || fid === 'old-film') {
          const vig = ctx.createRadialGradient(0, 0, Math.min(canvasW, canvasH) * 0.25, 0, 0, Math.max(canvasW, canvasH) * 0.65);
          vig.addColorStop(0, 'rgba(0,0,0,0)');
          vig.addColorStop(1, 'rgba(0,0,0,0.62)');
          ctx.fillStyle = vig;
          ctx.fillRect(-canvasW / 2, -canvasH / 2, canvasW, canvasH);
        }
        if (fid === 'crt' || fid === 'scan-lines' || fid === 'vhs' || fid === 'vhs-tracking') {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          for (let y = -canvasH / 2; y < canvasH / 2; y += 6) {
            ctx.fillRect(-canvasW / 2, y, canvasW, 2);
          }
        }
        if (fid === 'light-leak' || fid === 'lens-flare' || fid === 'falling-dust') {
          const leak = ctx.createRadialGradient(-canvasW * 0.32, -canvasH * 0.25, 10, -canvasW * 0.32, -canvasH * 0.25, canvasW * 0.55);
          leak.addColorStop(0, 'rgba(255, 165, 65, 0.34)');
          leak.addColorStop(1, 'rgba(255, 165, 65, 0)');
          ctx.fillStyle = leak;
          ctx.fillRect(-canvasW / 2, -canvasH / 2, canvasW, canvasH);
        }
      }

      ctx.restore();
    }
  }
}

export function renderProjectFrame(
  ctx: CanvasRenderingContext2D,
  project: ProjectView,
  time: number,
  canvasW: number,
  canvasH: number,
  syncMedia = false,
  hoverPackage: PackageInfo | null = null
) {
  ctx.save();
  ctx.clearRect(0, 0, canvasW, canvasH);

  // Background
  if (project.background.kind === 'color') {
    ctx.fillStyle = project.background.color;
    ctx.fillRect(0, 0, canvasW, canvasH);
  } else {
    ctx.fillStyle = '#121216';
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  renderTrackOrderedClips(ctx, project, project.clips, time, canvasW, canvasH, syncMedia, hoverPackage);

  // Transition global flash/fade overlays (Fade to White / Flash / Film Burn)
  const globalTrans = project.clips.find(
    (tr) => tr.kind === 'transition' && !tr.disabled && time >= tr.start && time <= tr.start + tr.duration
  );
  if (globalTrans) {
    const transP = clamp((time - globalTrans.start) / Math.max(0.01, globalTrans.duration), 0, 1);
    const tid = (globalTrans.transitionPackageId ?? globalTrans.videoEffects[0]?.packageId ?? '').replace(/^concat\./, '');
    if (tid === 'fade-white' || tid === 'flash-transition' || tid === 'light-leak-flash') {
      const peak = Math.sin(transP * Math.PI);
      ctx.fillStyle = `rgba(255,255,255,${(peak * 0.9).toFixed(2)})`;
      ctx.fillRect(0, 0, canvasW, canvasH);
    } else if (tid === 'film-burn' || tid === 'light-leak-transition') {
      const peak = Math.sin(transP * Math.PI);
      ctx.fillStyle = `rgba(255,140,40,${(peak * 0.55).toFixed(2)})`;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }
  }

  ctx.restore();
}

function renderBrowserMediaPreview(
  ctx: CanvasRenderingContext2D,
  media: MediaInfo,
  canvasW: number,
  canvasH: number,
  ratio?: number,
  hoverPackage: PackageInfo | null = null
) {
  ctx.save();
  ctx.fillStyle = '#0D0D10';
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (hoverPackage && (hoverPackage.kind === 'filter' || hoverPackage.kind === 'effect')) {
    const fx = makeHoverAppliedEffect(hoverPackage);
    const css = buildCssFilter(
      hoverPackage.kind === 'effect' ? [fx] : [],
      hoverPackage.kind === 'filter' ? [fx] : [],
      0.5
    );
    if (css !== 'none') ctx.filter = css;
  }

  const asset = browserMedia.getAsset(media.id);
  const thumbImg = browserMedia.getThumbnailImage(media.thumbnail);

  if (asset?.kind === 'image' && asset.imageEl && asset.imageEl.complete && asset.imageEl.naturalWidth > 0) {
    const img = asset.imageEl;
    const fit = Math.min(canvasW / (img.naturalWidth || 1), canvasH / (img.naturalHeight || 1));
    const dw = (img.naturalWidth || canvasW) * fit;
    const dh = (img.naturalHeight || canvasH) * fit;
    ctx.drawImage(img, (canvasW - dw) / 2, (canvasH - dh) / 2, dw, dh);
  } else if (asset?.kind === 'video' && asset.videoEl) {
    const vid = asset.videoEl;
    if (typeof ratio === 'number' && Number.isFinite(vid.duration) && vid.duration > 0) {
      const targetT = clamp(ratio * vid.duration, 0, Math.max(0.01, vid.duration - 0.02));
      if (Math.abs(vid.currentTime - targetT) > 0.14) {
        try {
          vid.currentTime = targetT;
        } catch {
          // ignore
        }
      }
    }
    if (vid.readyState >= 2 && vid.videoWidth > 0) {
      const fit = Math.min(canvasW / vid.videoWidth, canvasH / vid.videoHeight);
      const dw = vid.videoWidth * fit;
      const dh = vid.videoHeight * fit;
      ctx.drawImage(vid, (canvasW - dw) / 2, (canvasH - dh) / 2, dw, dh);
      browserMedia.cacheVideoFrame(asset);
    } else if (asset.lastFrameCanvas) {
      const cached = asset.lastFrameCanvas;
      const fit = Math.min(canvasW / cached.width, canvasH / cached.height);
      const dw = cached.width * fit;
      const dh = cached.height * fit;
      ctx.drawImage(cached, (canvasW - dw) / 2, (canvasH - dh) / 2, dw, dh);
    } else if (thumbImg) {
      const fit = Math.min(canvasW / (thumbImg.naturalWidth || 1), canvasH / (thumbImg.naturalHeight || 1));
      const dw = (thumbImg.naturalWidth || canvasW) * fit;
      const dh = (thumbImg.naturalHeight || canvasH) * fit;
      ctx.drawImage(thumbImg, (canvasW - dw) / 2, (canvasH - dh) / 2, dw, dh);
    }
  } else if (thumbImg) {
    const fit = Math.min(canvasW / (thumbImg.naturalWidth || 1), canvasH / (thumbImg.naturalHeight || 1));
    const dw = (thumbImg.naturalWidth || canvasW) * fit;
    const dh = (thumbImg.naturalHeight || canvasH) * fit;
    ctx.drawImage(thumbImg, (canvasW - dw) / 2, (canvasH - dh) / 2, dw, dh);
  } else if (media.kind === 'audio') {
    const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    grad.addColorStop(0, '#0D291C');
    grad.addColorStop(1, '#08140E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);
    const peaks = media.peaks ?? [0.4, 0.8, 0.5, 0.9, 0.65, 0.35, 0.75, 0.6, 0.85, 0.5];
    const barW = Math.max(8, (canvasW * 0.72) / peaks.length - 4);
    const startX = canvasW * 0.14;
    ctx.fillStyle = '#30D158';
    peaks.forEach((pk, i) => {
      const bh = clamp(pk, 0.12, 1) * canvasH * 0.42;
      ctx.fillRect(startX + i * (barW + 4), canvasH * 0.52 - bh / 2, barW, bh);
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${Math.round(canvasH * 0.042)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(media.name, canvasW / 2, canvasH * 0.22);
  } else {
    const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    grad.addColorStop(0, '#1D3354');
    grad.addColorStop(1, '#101520');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${Math.round(canvasH * 0.048)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(media.name, canvasW / 2, canvasH / 2);
  }

  ctx.restore();
}

interface PreviewCanvasProps {
  project: ProjectView;
  position: number;
  playing: boolean;
  selectedClipId: string | null;
  skimTime?: number | null;
  hoverPackage?: PackageInfo | null;
  hoverTitle?: TitlePreset | null;
  browserPreviewMedia?: MediaInfo | null;
  browserPreviewRatio?: number;
  transformActive?: boolean;
  showSafeZones?: boolean;
  onSelectClip: (id: string | null) => void;
  onUpdateTransform: (clipId: string, patch: Partial<Clip>) => void;
  onEditTextInline: (clipId: string, content: string) => void;
  onContextMenuCanvas?: (e: React.MouseEvent, hitClip: Clip | null) => void;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  project,
  position,
  playing,
  selectedClipId,
  skimTime = null,
  hoverPackage = null,
  hoverTitle = null,
  browserPreviewMedia = null,
  browserPreviewRatio,
  transformActive = true,
  showSafeZones = false,
  onSelectClip,
  onUpdateTransform,
  onEditTextInline,
  onContextMenuCanvas,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frameTick, setFrameTick] = useState(0);
  const [boxSize, setBoxSize] = useState<{ width: number; height: number }>({ width: 520, height: 292 });
  const [snapGuide, setSnapGuide] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const [inlineEditingId, setInlineEditingId] = useState<string | null>(null);
  const [inlineText, setInlineText] = useState('');
  const dragStateRef = useRef<{
    mode: 'move' | 'scaleRotate';
    clipId: string;
    startClientX: number;
    startClientY: number;
    origOffsetX: number;
    origOffsetY: number;
    origScale: number;
    origRotation: number;
    centerX: number;
    centerY: number;
    startAngle: number;
    startDist: number;
  } | null>(null);

  const effectiveTime = !playing && skimTime !== null ? skimTime : position;

  const selectedClip = project.clips.find(
    (c) =>
      c.id === selectedClipId &&
      !c.disabled &&
      c.kind !== 'audio' &&
      c.kind !== 'soundLayer' &&
      c.kind !== 'transition' &&
      c.kind !== 'layer' &&
      effectiveTime >= c.start &&
      effectiveTime <= c.start + c.duration
  );

  // Re-render canvas when async media frames or sample images finish loading/seeking
  useEffect(() => {
    return browserMedia.subscribeFrameReady(() => {
      setFrameTick((t) => t + 1);
    });
  }, []);

  // Measure viewer container so the canvas always fits cleanly with exact aspect ratio
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const aspect = project.width / Math.max(1, project.height);
    const updateSize = () => {
      if (el.clientWidth < 20 || el.clientHeight < 20) return;
      const availW = Math.max(180, el.clientWidth - 16);
      const availH = Math.max(120, el.clientHeight - 16);
      let w = availW;
      let h = w / aspect;
      if (h > availH) {
        h = availH;
        w = h * aspect;
      }
      setBoxSize({ width: Math.floor(w), height: Math.floor(h) });
      setFrameTick((t) => t + 1);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [project.width, project.height]);

  // Compute canvas internal resolution fitting project aspect ratio
  const aspect = project.width / Math.max(1, project.height);
  const internalW = aspect >= 1 ? 960 : Math.round(960 * aspect);
  const internalH = aspect >= 1 ? Math.round(960 / aspect) : 960;

  // Render canvas frame whenever effectiveTime, project, resize, hoverPackage, hoverTitle, or browser preview changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (!playing && browserPreviewMedia && skimTime === null) {
      renderBrowserMediaPreview(ctx, browserPreviewMedia, canvas.width, canvas.height, browserPreviewRatio, hoverPackage);
    } else {
      renderProjectFrame(ctx, project, effectiveTime, canvas.width, canvas.height, true, hoverPackage);
    }

    if (hoverTitle) {
      ctx.save();
      ctx.translate(
        canvas.width * (0.5 + (hoverTitle.offsetX ?? 0)),
        canvas.height * (0.5 + (hoverTitle.offsetY ?? 0))
      );
      const scaleFactor = canvas.width / 1080;
      const pxSize = Math.max(12, Math.round(hoverTitle.fontSize * scaleFactor));
      const fam = hoverTitle.fontFamily ?? 'Inter, system-ui, sans-serif';
      ctx.font = `${hoverTitle.fontWeight} ${pxSize}px ${fam}`;
      const align = hoverTitle.align ?? 'center';
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
      if (typeof hoverTitle.letterSpacing === 'number' && 'letterSpacing' in ctxWithSpacing) {
        ctxWithSpacing.letterSpacing = `${(hoverTitle.letterSpacing * scaleFactor).toFixed(1)}px`;
      }
      const lines = hoverTitle.content.split('\n');
      const lineH = pxSize * (hoverTitle.lineHeight ?? 1.24);
      const totalH = lines.length * lineH;
      const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width), 60);
      const textAnchorX = align === 'left' ? -maxW / 2 : align === 'right' ? maxW / 2 : 0;

      if (hoverTitle.background) {
        ctx.fillStyle = hoverTitle.background;
        const padX = pxSize * 0.45;
        const padY = pxSize * 0.25;
        ctx.beginPath();
        ctx.roundRect(-maxW / 2 - padX, -totalH / 2 - padY, maxW + padX * 2, totalH + padY * 2, pxSize * 0.28);
        ctx.fill();
      }
      if (hoverTitle.shadow !== false) {
        ctx.shadowColor = 'rgba(0,0,0,0.7)';
        ctx.shadowBlur = Math.max(4, pxSize * 0.18);
        ctx.shadowOffsetY = Math.max(2, pxSize * 0.06);
      }
      ctx.fillStyle = hoverTitle.color;
      lines.forEach((line, i) => {
        const y = (i - (lines.length - 1) / 2) * lineH;
        ctx.fillText(line, textAnchorX, y);
      });
      if ('letterSpacing' in ctxWithSpacing) {
        ctxWithSpacing.letterSpacing = '0px';
      }
      ctx.restore();
    }
  }, [
    project,
    effectiveTime,
    playing,
    browserPreviewMedia,
    browserPreviewRatio,
    skimTime,
    hoverPackage,
    hoverTitle,
    frameTick,
    internalW,
    internalH,
    boxSize.width,
    boxSize.height,
  ]);

  const hitTestAtClient = (clientX: number, clientY: number): Clip | undefined => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return undefined;
    const nx = (clientX - rect.left) / rect.width - 0.5;
    const ny = (clientY - rect.top) / rect.height - 0.5;

    const tracksTopDown = [...project.tracks].reverse();
    for (const tr of tracksTopDown) {
      if (tr.hidden || tr.kind === 'audio') continue;
      const active = project.clips.filter(
        (c) =>
          c.trackId === tr.id &&
          !c.disabled &&
          c.kind !== 'audio' &&
          c.kind !== 'transition' &&
          c.kind !== 'layer' &&
          effectiveTime >= c.start &&
          effectiveTime <= c.start + c.duration
      );
      for (const c of active) {
        if (c.kind === 'text' || c.kind === 'shape') {
          if (Math.abs(nx - c.offsetX) < 0.28 * c.scale && Math.abs(ny - c.offsetY) < 0.16 * c.scale) {
            return c;
          }
        } else {
          return c;
        }
      }
    }
    return undefined;
  };

  const handlePointerDownCanvas = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (inlineEditingId || (!playing && browserPreviewMedia)) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const hit = hitTestAtClient(e.clientX, e.clientY);

    if (hit) {
      onSelectClip(hit.id);
      if (e.detail === 2 && hit.kind === 'text' && hit.text) {
        setInlineEditingId(hit.id);
        setInlineText(hit.text.content);
        return;
      }
      if (!transformActive) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        mode: 'move',
        clipId: hit.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origOffsetX: hit.offsetX,
        origOffsetY: hit.offsetY,
        origScale: hit.scale,
        origRotation: hit.rotation,
        centerX: rect.left + (0.5 + hit.offsetX) * rect.width,
        centerY: rect.top + (0.5 + hit.offsetY) * rect.height,
        startAngle: 0,
        startDist: 1,
      };
    } else {
      onSelectClip(null);
    }
  };

  const handleStartScaleRotate = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!selectedClip) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + (0.5 + selectedClip.offsetX) * rect.width;
    const cy = rect.top + (0.5 + selectedClip.offsetY) * rect.height;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      mode: 'scaleRotate',
      clipId: selectedClip.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origOffsetX: selectedClip.offsetX,
      origOffsetY: selectedClip.offsetY,
      origScale: selectedClip.scale,
      origRotation: selectedClip.rotation,
      centerX: cx,
      centerY: cy,
      startAngle: Math.atan2(dy, dx),
      startDist: Math.max(12, Math.hypot(dx, dy)),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const st = dragStateRef.current;
    if (!st) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (st.mode === 'move') {
      let nx = st.origOffsetX + (e.clientX - st.startClientX) / rect.width;
      let ny = st.origOffsetY + (e.clientY - st.startClientY) / rect.height;
      const snapX = Math.abs(nx) < 0.025;
      const snapY = Math.abs(ny) < 0.025;
      if (snapX) nx = 0;
      if (snapY) ny = 0;
      setSnapGuide({ x: snapX, y: snapY });
      onUpdateTransform(st.clipId, {
        offsetX: Number(clamp(nx, -1, 1).toFixed(3)),
        offsetY: Number(clamp(ny, -1, 1).toFixed(3)),
      });
    } else {
      const dx = e.clientX - st.centerX;
      const dy = e.clientY - st.centerY;
      const dist = Math.max(12, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);
      const nextScale = clamp(st.origScale * (dist / st.startDist), 0.15, 4.0);
      let nextRot = st.origRotation + ((angle - st.startAngle) * 180) / Math.PI;
      for (const deg of [-180, -90, 0, 90, 180]) {
        if (Math.abs(nextRot - deg) < 3.5) nextRot = deg;
      }
      onUpdateTransform(st.clipId, {
        scale: Number(nextScale.toFixed(2)),
        rotation: Math.round(nextRot),
      });
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
    setSnapGuide({ x: false, y: false });
  };

  // Overlay box proportions
  const boxWPercent = selectedClip
    ? clamp(
        (selectedClip.kind === 'text' ? 58 : selectedClip.kind === 'shape' ? 42 : 76) * selectedClip.scale,
        16,
        96
      )
    : 0;
  const boxHPercent = selectedClip
    ? clamp(
        (selectedClip.kind === 'text' ? 18 : selectedClip.kind === 'shape' ? 32 : 76) * selectedClip.scale,
        12,
        96
      )
    : 0;

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => {
        if (!onContextMenuCanvas) return;
        e.preventDefault();
        const hit = hitTestAtClient(e.clientX, e.clientY) ?? selectedClip ?? null;
        if (hit) onSelectClip(hit.id);
        onContextMenuCanvas(e, hit);
      }}
      className="relative flex-1 min-h-0 flex items-center justify-center bg-black p-2 overflow-hidden select-none"
    >
      <div
        onPointerDown={handlePointerDownCanvas}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative flex items-center justify-center shadow-2xl overflow-hidden border border-white/15 touch-none bg-black shrink-0"
        style={{ width: boxSize.width, height: boxSize.height }}
      >
        <canvas
          ref={canvasRef}
          width={internalW}
          height={internalH}
          className="w-full h-full block bg-black"
        />

        {/* Browser / Skimmer / Hover FX Badges */}
        {!playing && browserPreviewMedia && skimTime === null && (
          <div className="pointer-events-none absolute top-2 left-2 z-20 px-2 py-0.5 rounded-[3px] bg-black/80 border border-[#FFCC00]/60 text-[10px] font-medium text-[#FFCC00]">
            Vista previa · {browserPreviewMedia.name}
          </div>
        )}
        {!playing && skimTime !== null && (
          <div className="pointer-events-none absolute top-2 left-2 z-20 px-2 py-0.5 rounded-[3px] bg-black/80 border border-[#FF3B30]/70 text-[10px] font-lcd text-[#FF5E54]">
            Skimmer · {formatSmpteTimecode(skimTime)}
          </div>
        )}
        {hoverPackage && (
          <div className="pointer-events-none absolute top-2 right-2 z-20 px-2 py-0.5 rounded-[3px] bg-black/80 border border-[#0A84FF]/70 text-[10px] font-medium text-[#669BFF]">
            Vista previa FX · {hoverPackage.name}
          </div>
        )}

        {/* Final Cut Pro Title & Action Safe Zones */}
        {showSafeZones && (
          <div className="pointer-events-none absolute inset-0 z-10">
            <div className="absolute inset-[5%] border border-dashed border-white/35" />
            <div className="absolute inset-[10%] border border-white/45" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-[1px] bg-white/50" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-[1px] bg-white/50" />
          </div>
        )}

        {/* Center snap guides */}
        {snapGuide.x && (
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1px] bg-[#FFCC00] z-20" />
        )}
        {snapGuide.y && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-[#FFCC00] z-20" />
        )}

        {/* Final Cut Pro On-Screen Transform Overlay */}
        {selectedClip && transformActive && !playing && !inlineEditingId && !browserPreviewMedia && skimTime === null && (
          <div
            className="pointer-events-none absolute border border-[#0A84FF] shadow-[0_0_0_1px_rgba(0,0,0,0.65)] z-20"
            style={{
              width: `${boxWPercent}%`,
              height: `${boxHPercent}%`,
              left: `${(0.5 + selectedClip.offsetX) * 100}%`,
              top: `${(0.5 + selectedClip.offsetY) * 100}%`,
              transform: `translate(-50%, -50%) rotate(${selectedClip.rotation}deg)`,
            }}
          >
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border border-[#0A84FF] bg-white/90" />
            <div className="absolute left-1/2 top-1/2 w-6 h-[1px] bg-[#0A84FF]/80 origin-left" />

            <div className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-[#0A84FF]" />
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border border-[#0A84FF]" />
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-[#0A84FF]" />
            <div className="absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-2 bg-white border border-[#0A84FF]" />
            <div className="absolute top-1/2 -translate-y-1/2 -right-1 w-2 h-2 bg-white border border-[#0A84FF]" />
            <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-[#0A84FF]" />
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border border-[#0A84FF]" />

            <button
              type="button"
              onPointerDown={handleStartScaleRotate}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              title="Arrastrar para escalar y rotar"
              className="pointer-events-auto absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-[#0A84FF] text-white border border-white shadow-lg flex items-center justify-center cursor-nwse-resize"
            >
              <RotateCw className="w-2.5 h-2.5 stroke-[2.5]" />
            </button>
          </div>
        )}

        {/* Inline text edit overlay */}
        {inlineEditingId && (
          <div
            className="absolute inset-0 bg-black/65 flex items-center justify-center p-4 z-30"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="w-full max-w-xs bg-[var(--panel)] border border-[#0A84FF] rounded-lg p-3 flex flex-col gap-2 shadow-2xl">
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Editar texto del título
              </div>
              <textarea
                autoFocus
                rows={3}
                value={inlineText}
                onChange={(e) => setInlineText(e.target.value)}
                className="w-full bg-[var(--well)] border border-white/15 rounded-[4px] p-2 text-xs text-[var(--fg)] focus:outline-none focus:border-[#0A84FF]"
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setInlineEditingId(null)}
                  className="px-2.5 py-1 rounded-[4px] bg-[var(--raised)] text-[11px] text-[var(--fg-muted)] hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onEditTextInline(inlineEditingId, inlineText);
                    setInlineEditingId(null);
                  }}
                  className="px-2.5 py-1 rounded-[4px] bg-[#0A84FF] text-white text-[11px] font-semibold cursor-pointer"
                >
                  Aplicar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

