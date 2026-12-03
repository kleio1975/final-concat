import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Film,
  Lock,
  Music,
  Plus,
  Scissors,
  Type,
  Unlock,
  Volume2,
  VolumeX,
  Diamond,
} from 'lucide-react';
import type { SoundEffectPreset, TitlePreset } from '../data/titlesAndSounds';
import { clearActiveDrag, getConcatDragKind, hasConcatDrag, readDragPayload, type DragPayload } from '../engine/dragBridge';
import type { Clip, MediaInfo, PackageInfo, ProjectView, Track } from '../types/concat';
import { KIND_COLORS, clamp, formatSmpteTimecode } from '../utils/timecode';

interface TimelineProps {
  project: ProjectView;
  position: number;
  selectedClipId: string | null;
  selectedClipIds?: string[];
  showIndex?: boolean;
  toolMode?: 'select' | 'blade';
  skimmerEnabled?: boolean;
  snappingEnabled?: boolean;
  pxPerSec?: number;
  onSeek: (time: number) => void;
  onSelectClip: (id: string | null) => void;
  onSelectClips?: (ids: string[]) => void;
  onTrimClip: (clipId: string, newStart: number, newDuration: number, newSourceStart: number) => void;
  onMoveClip: (clipId: string, newStart: number, newTrackId?: string) => void;
  onMoveClips?: (clipIds: string[], deltaTime: number, anchorClipId?: string, anchorNewTrackId?: string) => void;
  onSplitAtTime?: (clipId: string, time: number) => void;
  onToggleTrackMute: (trackId: string) => void;
  onToggleTrackLock?: (trackId: string) => void;
  onToggleTrackHidden?: (trackId: string) => void;
  onAddMediaClick: () => void;
  onAddAudioClick: () => void;
  onAddTitleClick: () => void;
  onOpenTransitionAt: (trackId: string, at: number, existingTransitionId?: string) => void;
  onDropPackageOnClip?: (clipId: string, pkg: PackageInfo) => void;
  onDropPackageAbove?: (pkg: PackageInfo, at: number) => void;
  onDropMediaAt?: (media: MediaInfo, at: number, trackKind: Track['kind']) => void;
  onDropTitleAt?: (preset: TitlePreset, at: number) => void;
  onDropSoundEffectAt?: (preset: SoundEffectPreset, at: number) => void;
  onChangePxPerSec?: (z: number) => void;
  onSkimTimeChange?: (time: number | null) => void;
  onClipContextMenu?: (e: React.MouseEvent, clip: Clip, clickTime?: number) => void;
  onTrackContextMenu?: (e: React.MouseEvent, time: number, track?: Track) => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  project,
  position,
  selectedClipId,
  selectedClipIds,
  showIndex = false,
  toolMode = 'select',
  skimmerEnabled = true,
  snappingEnabled = true,
  pxPerSec: controlledPxPerSec,
  onSeek,
  onSelectClip,
  onSelectClips,
  onTrimClip,
  onMoveClip,
  onMoveClips,
  onSplitAtTime,
  onToggleTrackMute,
  onToggleTrackLock,
  onToggleTrackHidden,
  onAddMediaClick,
  onAddAudioClick,
  onAddTitleClick,
  onOpenTransitionAt,
  onDropPackageOnClip,
  onDropPackageAbove,
  onDropMediaAt,
  onDropTitleAt,
  onDropSoundEffectAt,
  onChangePxPerSec,
  onSkimTimeChange,
  onClipContextMenu,
  onTrackContextMenu,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const tracksAreaRef = useRef<HTMLDivElement>(null);
  const [internalPxPerSec, setInternalPxPerSec] = useState(72);
  const pxPerSec = controlledPxPerSec ?? internalPxPerSec;

  const selectedIdsSet = useMemo(() => {
    const s = new Set<string>(selectedClipIds ?? []);
    if (selectedClipId) s.add(selectedClipId);
    return s;
  }, [selectedClipIds, selectedClipId]);

  const setSelection = (ids: string[]) => {
    const unique = Array.from(new Set(ids));
    if (onSelectClips) {
      onSelectClips(unique);
    } else {
      onSelectClip(unique.length > 0 ? unique[unique.length - 1] : null);
    }
  };

  const [indexTab, setIndexTab] = useState<'clips' | 'roles'>('roles');
  const [dragOverClipId, setDragOverClipId] = useState<string | null>(null);
  const [dragOverTrackId, setDragOverTrackId] = useState<string | null>(null);
  const [dropGuide, setDropGuide] = useState<{ time: number; kind: DragPayload['kind'] } | null>(null);

  const setZoom = (next: number) => {
    const val = clamp(next, 20, 220);
    if (onChangePxPerSec) onChangePxPerSec(val);
    else setInternalPxPerSec(val);
  };

  const [snapTime, setSnapTime] = useState<number | null>(null);
  const [skimTime, setSkimTime] = useState<number | null>(null);
  const [skimX, setSkimX] = useState<number>(0);

  // Order tracks visually like Final Cut Pro:
  // Connected overlays/titles/effects above -> Primary Storyline -> Audio lanes below
  const orderedTracks = useMemo(() => {
    const overlays = project.tracks.filter((t) => t.kind !== 'video' && t.kind !== 'audio').reverse();
    const main = project.tracks.filter((t) => t.kind === 'video');
    const audio = project.tracks.filter((t) => t.kind === 'audio');
    return [...overlays, ...main, ...audio];
  }, [project.tracks]);

  const hasOverlayTrack = orderedTracks.some((t) => t.kind !== 'video' && t.kind !== 'audio');
  const hasAudioTrack = orderedTracks.some((t) => t.kind === 'audio');

  const totalDuration = Math.max(project.duration + 14, 24);
  const timelineWidth = Math.max(960, totalDuration * pxPerSec);

  // Keep playhead in horizontal view during playback or big seeks
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const x = position * pxPerSec;
    const viewLeft = el.scrollLeft;
    const viewRight = viewLeft + el.clientWidth;
    if (x < viewLeft + 24) {
      el.scrollLeft = Math.max(0, x - 60);
    } else if (x > viewRight - 48) {
      el.scrollLeft = Math.max(0, x - el.clientWidth * 0.65);
    }
  }, [position, pxPerSec]);

  // Keep newly selected/added clip visible vertically & horizontally (skip during marquee drag)
  useEffect(() => {
    if (!selectedClipId || dragRef.current?.type === 'marquee') return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`[data-clip-id="${selectedClipId}"]`);
    if (target) {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [selectedClipId, project.clips.length]);

  const dragRef = useRef<{
    type: 'scrub' | 'trimLeft' | 'trimRight' | 'move' | 'marquee';
    startX: number;
    startY: number;
    moved: boolean;
    clip?: Clip;
    lastStart?: number;
    lastDur?: number;
    lastSrcStart?: number;
    lastTrackId?: string;
    multiClipIds?: string[];
    lastDelta?: number;
    marqueeStartX?: number;
    marqueeStartY?: number;
    additive?: boolean;
    initialSelection?: string[];
  } | null>(null);

  const [dragPreview, setDragPreview] = useState<{
    clipId: string;
    start: number;
    duration: number;
    trackId: string;
  } | null>(null);

  const [multiDragPreview, setMultiDragPreview] = useState<{
    clipIds: Set<string>;
    delta: number;
    anchorClipId: string;
    anchorTrackId: string;
  } | null>(null);

  const [marqueeBox, setMarqueeBox] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  // Snap targets
  const snapTargets = useMemo(() => {
    const pts = new Set<number>([0, position]);
    for (const c of project.clips) {
      pts.add(c.start);
      pts.add(c.start + c.duration);
    }
    return Array.from(pts);
  }, [project.clips, position]);

  const snapIfClose = (t: number, ignoreClipId?: string): { val: number; snapped: number | null } => {
    if (!snappingEnabled) {
      return { val: Math.max(0, Number(t.toFixed(3))), snapped: null };
    }
    const threshold = 9 / pxPerSec;
    let best = t;
    let snapped: number | null = null;
    for (const target of snapTargets) {
      if (ignoreClipId) {
        const self = project.clips.find((c) => c.id === ignoreClipId);
        if (
          self &&
          (Math.abs(target - self.start) < 0.001 || Math.abs(target - (self.start + self.duration)) < 0.001)
        ) {
          continue;
        }
      }
      if (Math.abs(t - target) < threshold) {
        best = target;
        snapped = target;
        break;
      }
    }
    return { val: Math.max(0, Number(best.toFixed(3))), snapped };
  };

  const clientXToTime = (clientX: number): number => {
    const el = scrollContainerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left + el.scrollLeft;
    return clamp(Number((x / pxPerSec).toFixed(3)), 0, totalDuration);
  };

  const processDragMove = (clientX: number, clientY: number) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = clientX - d.startX;
    const dy = clientY - d.startY;
    if (Math.hypot(dx, dy) >= 4) {
      d.moved = true;
    }
    if (!d.moved && d.type !== 'scrub') return;

    const dt = dx / pxPerSec;

    if (d.type === 'scrub') {
      const nextPos = clamp(clientXToTime(clientX), 0, Math.max(project.duration, 0.1));
      onSeek(Number(nextPos.toFixed(3)));
    } else if (d.type === 'trimLeft' && d.clip) {
      const maxShift = d.clip.duration - 0.25;
      const shift = clamp(dt, -d.clip.start, maxShift);
      const { val: snappedStart, snapped } = snapIfClose(d.clip.start + shift, d.clip.id);
      const actualShift = clamp(snappedStart - d.clip.start, -d.clip.start, maxShift);
      const nextStart = Number((d.clip.start + actualShift).toFixed(3));
      const nextDur = Number((d.clip.duration - actualShift).toFixed(3));
      const nextSrc = Math.max(0, Number((d.clip.sourceStart + actualShift * Math.abs(d.clip.speed)).toFixed(3)));
      setSnapTime(snapped);
      d.lastStart = nextStart;
      d.lastDur = nextDur;
      d.lastSrcStart = nextSrc;
      setDragPreview({ clipId: d.clip.id, start: nextStart, duration: nextDur, trackId: d.clip.trackId });
    } else if (d.type === 'trimRight' && d.clip) {
      const rawDur = Math.max(0.25, d.clip.duration + dt);
      const { val: snappedEnd, snapped } = snapIfClose(d.clip.start + rawDur, d.clip.id);
      const nextDur = Math.max(0.25, Number((snappedEnd - d.clip.start).toFixed(3)));
      setSnapTime(snapped);
      d.lastStart = d.clip.start;
      d.lastDur = nextDur;
      d.lastSrcStart = d.clip.sourceStart;
      setDragPreview({ clipId: d.clip.id, start: d.clip.start, duration: nextDur, trackId: d.clip.trackId });
    } else if (d.type === 'marquee' && tracksAreaRef.current) {
      const scroller = scrollContainerRef.current;
      if (scroller) {
        const scRect = scroller.getBoundingClientRect();
        if (clientX > scRect.right - 24) scroller.scrollLeft += 14;
        else if (clientX < scRect.left + 24) scroller.scrollLeft = Math.max(0, scroller.scrollLeft - 14);
        if (clientY > scRect.bottom - 18) scroller.scrollTop += 10;
        else if (clientY < scRect.top + 30) scroller.scrollTop = Math.max(0, scroller.scrollTop - 10);
      }
      const tracksRect = tracksAreaRef.current.getBoundingClientRect();
      const startLX = d.marqueeStartX ?? 0;
      const startLY = d.marqueeStartY ?? 0;
      const currLX = clamp(clientX - tracksRect.left, 0, tracksRect.width);
      const currLY = clamp(clientY - tracksRect.top, 0, tracksRect.height);
      const left = Math.min(startLX, currLX);
      const top = Math.min(startLY, currLY);
      const width = Math.abs(currLX - startLX);
      const height = Math.abs(currLY - startLY);
      setMarqueeBox({ left, top, width, height });

      const vpLeft = tracksRect.left + left;
      const vpRight = vpLeft + width;
      const vpTop = tracksRect.top + top;
      const vpBottom = vpTop + height;
      const hitIds: string[] = [];
      const clipNodes = tracksAreaRef.current.querySelectorAll<HTMLElement>('[data-clip-id]');
      clipNodes.forEach((node) => {
        const cid = node.dataset.clipId;
        if (!cid) return;
        const r = node.getBoundingClientRect();
        if (r.right >= vpLeft && r.left <= vpRight && r.bottom >= vpTop && r.top <= vpBottom) {
          hitIds.push(cid);
        }
      });
      const nextIds = d.additive
        ? Array.from(new Set([...(d.initialSelection ?? []), ...hitIds]))
        : hitIds;
      setSelection(nextIds);
    } else if (d.type === 'move' && d.clip) {
      const rawStart = Math.max(0, d.clip.start + dt);
      const { val: snappedStart, snapped } = snapIfClose(rawStart, d.clip.id);
      setSnapTime(snapped);

      let targetTrackId = d.clip.trackId;
      const trackRowDelta = Math.round(dy / 48);
      if (trackRowDelta !== 0) {
        const currTrackIdx = orderedTracks.findIndex((t) => t.id === d.clip!.trackId);
        const currTrack = orderedTracks[currTrackIdx];
        if (currTrack && currTrack.kind !== 'video') {
          const candidateIdx = clamp(currTrackIdx + trackRowDelta, 0, orderedTracks.length - 1);
          const cand = orderedTracks[candidateIdx];
          if (
            cand &&
            ((currTrack.kind === 'audio' && cand.kind === 'audio') ||
              (currTrack.kind !== 'audio' && cand.kind !== 'audio' && cand.kind !== 'video'))
          ) {
            targetTrackId = cand.id;
          }
        }
      }

      if (d.multiClipIds && d.multiClipIds.length > 1) {
        const idSet = new Set(d.multiClipIds);
        const selectedTargets = project.clips.filter((c) => idSet.has(c.id));
        const minStart = selectedTargets.length > 0 ? Math.min(...selectedTargets.map((c) => c.start)) : d.clip.start;
        const rawDelta = snappedStart - d.clip.start;
        const clampedDelta = Number(Math.max(-minStart, rawDelta).toFixed(3));
        d.lastDelta = clampedDelta;
        d.lastStart = Math.max(0, Number((d.clip.start + clampedDelta).toFixed(3)));
        d.lastTrackId = targetTrackId;
        setMultiDragPreview({
          clipIds: idSet,
          delta: clampedDelta,
          anchorClipId: d.clip.id,
          anchorTrackId: targetTrackId,
        });
      } else {
        d.lastStart = snappedStart;
        d.lastTrackId = targetTrackId;
        setDragPreview({ clipId: d.clip.id, start: snappedStart, duration: d.clip.duration, trackId: targetTrackId });
      }
    }
  };

  const finishDrag = (clientX?: number) => {
    const d = dragRef.current;
    if (!d) return;
    if (d.type === 'trimLeft' || d.type === 'trimRight') {
      if (d.moved && d.clip && d.lastStart !== undefined && d.lastDur !== undefined) {
        onTrimClip(d.clip.id, d.lastStart, d.lastDur, d.lastSrcStart ?? d.clip.sourceStart);
      }
    } else if (d.type === 'marquee') {
      if (!d.moved) {
        if (!d.additive) {
          setSelection([]);
        }
        const seekT = clamp(clientXToTime(d.startX), 0, Math.max(project.duration, 0.1));
        onSeek(seekT);
      }
    } else if (d.type === 'move' && d.clip) {
      if (d.moved) {
        if (d.multiClipIds && d.multiClipIds.length > 1) {
          const delta = d.lastDelta ?? 0;
          if (Math.abs(delta) > 0.01 || d.lastTrackId !== d.clip.trackId) {
            if (onMoveClips) {
              onMoveClips(d.multiClipIds, delta, d.clip.id, d.lastTrackId);
            } else {
              onMoveClip(d.clip.id, Math.max(0, d.clip.start + delta), d.lastTrackId);
            }
          }
        } else if (d.lastStart !== undefined) {
          if (Math.abs(d.lastStart - d.clip.start) > 0.01 || d.lastTrackId !== d.clip.trackId) {
            onMoveClip(d.clip.id, d.lastStart, d.lastTrackId);
          }
        }
      } else {
        // Pure left click on clip: select this single clip and move playhead to clicked position
        setSelection([d.clip.id]);
        const clickedT = clientX !== undefined ? clientXToTime(clientX) : d.clip.start + Math.min(0.15, d.clip.duration * 0.25);
        const seekTarget = Number(clamp(clickedT, d.clip.start, d.clip.start + Math.max(0.01, d.clip.duration - 0.02)).toFixed(3));
        onSeek(seekTarget);
      }
    }
    dragRef.current = null;
    setDragPreview(null);
    setMultiDragPreview(null);
    setMarqueeBox(null);
    setSnapTime(null);
  };

  const latestDragHandlersRef = useRef({ processDragMove, finishDrag });
  latestDragHandlersRef.current = { processDragMove, finishDrag };

  useEffect(() => {
    const onWinMove = (ev: PointerEvent) => {
      if (dragRef.current) latestDragHandlersRef.current.processDragMove(ev.clientX, ev.clientY);
    };
    const onWinUp = (ev: PointerEvent) => {
      if (dragRef.current) latestDragHandlersRef.current.finishDrag(ev.clientX);
    };
    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinUp);
    return () => {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinUp);
    };
  }, []);

  const lastSkimSentRef = useRef<number | null>(null);

  const handleGlobalPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      if (skimTime !== null) {
        setSkimTime(null);
        if (lastSkimSentRef.current !== null) {
          lastSkimSentRef.current = null;
          onSkimTimeChange?.(null);
        }
      }
      return;
    }
    const el = scrollContainerRef.current;
    if (el && (skimmerEnabled || toolMode === 'blade')) {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left + el.scrollLeft;
      const t = clamp(relX / pxPerSec, 0, totalDuration);
      setSkimX(relX);
      setSkimTime(t);
      if (skimmerEnabled) {
        if (lastSkimSentRef.current === null || Math.abs(t - lastSkimSentRef.current) >= 0.04) {
          lastSkimSentRef.current = t;
          onSkimTimeChange?.(t);
        }
      }
    } else if (skimTime !== null) {
      setSkimTime(null);
      if (lastSkimSentRef.current !== null) {
        lastSkimSentRef.current = null;
        onSkimTimeChange?.(null);
      }
    }
  };

  const handleGlobalPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    finishDrag(e.clientX);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setZoom(pxPerSec - e.deltaY * 0.25);
    }
  };

  // Ruler ticks matching screenshot (`00:00:00:00`, `00:00:02:30`, `00:00:05:00`)
  const majorStep = pxPerSec >= 110 ? 1 : pxPerSec >= 55 ? 2.5 : 5;
  const ticks: number[] = [];
  for (let t = 0; t <= totalDuration; t = Number((t + majorStep).toFixed(2))) {
    ticks.push(t);
  }

  const getTrackLabelEs = (track: Track) => {
    if (track.kind === 'video') return 'Vídeo principal';
    if (track.kind === 'audio') {
      const audioTracks = orderedTracks.filter((t) => t.kind === 'audio');
      const aIdx = audioTracks.findIndex((t) => t.id === track.id);
      return aIdx <= 0 ? 'Audio / Música' : `Audio ${aIdx + 1}`;
    }
    if (track.kind === 'text') return 'Títulos / Texto';
    if (track.kind === 'effect') return 'Ajustes FX';
    return 'Superposición';
  };

  const dispatchDropPayload = (payload: DragPayload, dropAt: number, preferredTrackKind: Track['kind'] = 'audio') => {
    if (payload.kind === 'package') {
      onDropPackageAbove?.(payload.data, dropAt);
    } else if (payload.kind === 'title') {
      onDropTitleAt?.(payload.data, dropAt);
    } else if (payload.kind === 'sfx') {
      onDropSoundEffectAt?.(payload.data, dropAt);
    } else if (payload.kind === 'media') {
      onDropMediaAt?.(payload.data, dropAt, preferredTrackKind);
    }
  };

  const renderTrackRow = (track: Track) => {
    const isMain = track.kind === 'video';
    const isAudio = track.kind === 'audio';
    const rowHeight = isMain ? 'h-[72px]' : isAudio ? 'h-14' : 'h-11';
    const clipsOnTrack = project.clips
      .filter((c) => {
        const effTrackId = dragPreview?.clipId === c.id ? dragPreview.trackId : c.trackId;
        return effTrackId === track.id;
      })
      .sort((a, b) => a.start - b.start);

    const nonTransClips = clipsOnTrack.filter((c) => c.kind !== 'transition');
    const transitions = clipsOnTrack.filter((c) => c.kind === 'transition');

    // Detect adjacent or touching clips in the primary storyline for dashed cut lines & bow-tie transitions
    const cutJunctions: { at: number; existing?: Clip }[] = [];
    if (isMain) {
      for (let i = 0; i < nonTransClips.length - 1; i++) {
        const curr = nonTransClips[i];
        const next = nonTransClips[i + 1];
        const junction = curr.start + curr.duration;
        if (Math.abs(next.start - junction) < 0.08) {
          const existing = transitions.find((tr) => Math.abs(tr.start + tr.duration / 2 - junction) < 0.35);
          cutJunctions.push({ at: junction, existing });
        }
      }
    }

    const laneEnd = nonTransClips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 0);

    return (
      <div
        key={track.id}
        onDragOver={(e) => {
          if (hasConcatDrag(e.dataTransfer)) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            setDragOverTrackId(track.id);
            const kind = getConcatDragKind(e.dataTransfer) ?? 'media';
            setDropGuide({ time: clientXToTime(e.clientX), kind });
          }
        }}
        onDragLeave={() => {
          if (dragOverTrackId === track.id) setDragOverTrackId(null);
        }}
        onDrop={(e) => {
          setDragOverTrackId(null);
          setDragOverClipId(null);
          setDropGuide(null);
          const payload = readDragPayload(e.dataTransfer);
          clearActiveDrag();
          if (payload) {
            e.preventDefault();
            e.stopPropagation();
            dispatchDropPayload(payload, clientXToTime(e.clientX), track.kind);
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onTrackContextMenu?.(e, clientXToTime(e.clientX), track);
        }}
        className={`relative ${rowHeight} border-b border-black/80 flex items-center transition-colors ${
          dragOverTrackId === track.id
            ? 'bg-[#223252]/70 ring-1 ring-inset ring-[#0A84FF]'
            : isMain
            ? 'bg-[#1B1B20]'
            : isAudio
            ? 'bg-[#121316]'
            : 'bg-[#141417]'
        } ${track.hidden ? 'opacity-40' : ''}`}
      >
        {/* Subtle left role tag when Index drawer is closed */}
        {!showIndex && (
          <div className="pointer-events-none sticky left-1.5 z-20 px-1.5 py-0.5 rounded-[3px] bg-black/55 border border-white/10 text-[9px] font-medium text-white/50 flex items-center gap-1 shrink-0">
            {isMain ? (
              <Film className="w-2.5 h-2.5 text-[#528BFF]" />
            ) : isAudio ? (
              <Music className="w-2.5 h-2.5 text-[#30D158]" />
            ) : (
              <Type className="w-2.5 h-2.5 text-[#BF5AF2]" />
            )}
            <span>{getTrackLabelEs(track)}</span>
          </div>
        )}

        {/* Primary Storyline Spine Guide */}
        {isMain && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-white/[0.04]" />
        )}

        {/* Clips */}
        {nonTransClips.map((clip) => {
          const isMultiMoving = multiDragPreview?.clipIds.has(clip.id);
          const isDraggingThis = dragPreview?.clipId === clip.id;
          const start = isMultiMoving
            ? Math.max(0, clip.start + (multiDragPreview?.delta ?? 0))
            : isDraggingThis
            ? dragPreview.start
            : clip.start;
          const dur = isDraggingThis ? dragPreview.duration : clip.duration;
          const left = start * pxPerSec;
          const width = Math.max(22, dur * pxPerSec);
          const selected = selectedIdsSet.has(clip.id);
          const isDragOverClip = dragOverClipId === clip.id;
          const pal =
            clip.filters.length > 0 && clip.kind === 'layer'
              ? KIND_COLORS.filter
              : clip.videoEffects.length > 0 && clip.kind === 'layer'
              ? KIND_COLORS.effect
              : KIND_COLORS[clip.kind] ?? KIND_COLORS.video;
          const isCompound = Boolean(clip.compoundClips && clip.compoundClips.length > 0);
          const compoundHasAudio = isCompound
            ? clip.compoundClips!.some((sub) => (sub.kind === 'audio' || sub.kind === 'soundLayer' || sub.kind === 'video') && !sub.muted)
            : false;
          const media = project.media.find((m) => m.id === clip.mediaId);
          const isLocked = track.locked;
          const hasAudioStrip = isAudio || (isMain && ((media?.hasAudio ?? true) || compoundHasAudio) && !clip.muted);

          return (
            <div
              key={clip.id}
              data-clip-id={clip.id}
              onDragOver={(e) => {
                if (getConcatDragKind(e.dataTransfer) === 'package') {
                  e.preventDefault();
                  e.stopPropagation();
                  e.dataTransfer.dropEffect = 'copy';
                  setDragOverClipId(clip.id);
                  setDragOverTrackId(null);
                  setDropGuide({ time: clientXToTime(e.clientX), kind: 'package' });
                }
              }}
              onDragLeave={() => {
                if (dragOverClipId === clip.id) setDragOverClipId(null);
              }}
              onDrop={(e) => {
                const payload = readDragPayload(e.dataTransfer);
                if (payload?.kind === 'package') {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragOverClipId(null);
                  setDragOverTrackId(null);
                  setDropGuide(null);
                  clearActiveDrag();
                  onDropPackageOnClip?.(clip.id, payload.data);
                }
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (e.button !== 0 || e.ctrlKey) return;
                if (toolMode === 'blade' && onSplitAtTime && !isLocked) {
                  const splitAt = clientXToTime(e.clientX);
                  onSeek(splitAt);
                  onSplitAtTime(clip.id, splitAt);
                  return;
                }
                if (e.shiftKey || e.metaKey) {
                  const next = new Set(selectedIdsSet);
                  if (next.has(clip.id)) next.delete(clip.id);
                  else next.add(clip.id);
                  setSelection(Array.from(next));
                  return;
                }
                const keepMulti = selectedIdsSet.has(clip.id) && selectedIdsSet.size > 1;
                if (!keepMulti) {
                  setSelection([clip.id]);
                }
                if (isLocked) return;
                dragRef.current = {
                  type: 'move',
                  startX: e.clientX,
                  startY: e.clientY,
                  moved: false,
                  clip,
                  multiClipIds: keepMulti ? Array.from(selectedIdsSet) : undefined,
                  lastDelta: 0,
                  lastStart: clip.start,
                  lastTrackId: clip.trackId,
                };
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!(selectedIdsSet.has(clip.id) && selectedIdsSet.size > 1)) {
                  setSelection([clip.id]);
                }
                const clickedT = clientXToTime(e.clientX);
                const seekTarget = Number(clamp(clickedT, clip.start, clip.start + Math.max(0.01, clip.duration - 0.02)).toFixed(3));
                const outside = position < clip.start || position > clip.start + clip.duration;
                if (outside) {
                  onSeek(seekTarget);
                }
                onClipContextMenu?.(e, clip, outside ? seekTarget : position);
              }}
              className={`absolute top-[3px] bottom-[3px] rounded-[4px] overflow-hidden select-none transition-shadow ${
                clip.disabled ? 'opacity-40 grayscale' : ''
              } ${
                toolMode === 'blade'
                  ? 'cursor-crosshair'
                  : isLocked
                  ? 'cursor-not-allowed'
                  : 'cursor-grab active:cursor-grabbing'
              } ${
                isDragOverClip
                  ? 'ring-2 ring-[#30D158] z-30 shadow-[0_0_14px_rgba(48,209,88,0.55)]'
                  : selected
                  ? 'ring-2 ring-[#FFCC00] z-20 shadow-[0_0_12px_rgba(255,204,0,0.35)]'
                  : 'border border-black/85 hover:border-white/35'
              }`}
              style={{
                left,
                width,
                backgroundColor: isCompound ? '#193C47' : isMain ? '#1D375E' : pal.well,
              }}
            >
              {/* FCP Top Clip Header Bar */}
              <div
                className="relative z-10 h-[17px] px-1.5 flex items-center justify-between gap-1 border-b border-black/45"
                style={{
                  backgroundColor: isCompound
                    ? clip.compoundType === 'multicam'
                      ? '#2E5B9A'
                      : '#236B7A'
                    : isMain
                    ? '#2C538E'
                    : pal.color,
                }}
              >
                <span className="text-[10px] font-semibold text-white truncate drop-shadow-sm flex items-center gap-1">
                  {isCompound && (
                    <span className="inline-flex items-center justify-center px-1 rounded-[2px] bg-black/35 text-[8.5px] font-bold text-[#7CE8FF] shrink-0">
                      ⊞ {clip.compoundClips!.length}
                    </span>
                  )}
                  <span className="truncate">
                    {clip.kind === 'text' ? clip.text?.content || clip.name : clip.name}
                  </span>
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {clip.disabled && (
                    <span className="px-1 rounded-[2px] bg-black/60 text-[8px] font-bold text-[#FF453A]">OFF</span>
                  )}
                  {clip.speed !== 1 && (
                    <span className="px-1 rounded-[2px] bg-black/50 text-[8.5px] font-bold text-[#FFCC00] font-lcd">
                      {clip.speed < 0 ? 'REV ' : ''}
                      {Math.round(Math.abs(clip.speed) * 100)}%
                    </span>
                  )}
                  {(clip.filters.length > 0 || clip.videoEffects.length > 0) && (
                    <span className="px-1 rounded-[2px] bg-black/45 text-[8px] font-bold text-white">FX</span>
                  )}
                </div>
              </div>

              {/* FCP Retime Bar (Orange reverse, Green slow, Blue fast) */}
              {clip.speed !== 1 && (
                <div
                  className="relative z-10 h-[3px] w-full"
                  style={{
                    backgroundColor:
                      clip.speed < 0 ? '#FF9F0A' : clip.speed < 1 ? '#30D158' : '#0A84FF',
                  }}
                />
              )}

              {/* Video Filmstrip Thumbnails (continuous repeated frames like FCP) */}
              {isMain && (
                <div
                  className={`absolute inset-x-0 top-[17px] ${hasAudioStrip ? 'bottom-3.5' : 'bottom-0'} bg-[#0E1826] overflow-hidden`}
                >
                  {media?.thumbnail ? (
                    <div
                      className="w-full h-full opacity-90 bg-repeat-x bg-left"
                      style={{
                        backgroundImage: `url(${media.thumbnail})`,
                        backgroundSize: 'auto 100%',
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center gap-[1px] opacity-65">
                      {Array.from({ length: Math.max(2, Math.ceil(width / 42)) }).map((_, i) => (
                        <div
                          key={i}
                          className="h-full flex-1 bg-gradient-to-br from-[#2E5792] via-[#1B3357] to-[#122038] border-r border-black/35"
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* FCP Green Audio Waveforms */}
              {hasAudioStrip && (
                <div
                  className={`absolute inset-x-0 ${
                    isMain ? 'bottom-0 h-3.5 bg-[#123D28]/90 border-t border-black/50' : 'top-[17px] bottom-0 bg-[#113D27]'
                  } flex items-end gap-[1.5px] px-1 pb-0.5 pointer-events-none`}
                >
                  {(media?.peaks ?? [0.35, 0.72, 0.48, 0.88, 0.62, 0.34, 0.78, 0.55, 0.42, 0.8, 0.6, 0.45]).map(
                    (pk, i) => (
                      <div
                        key={i}
                        className="flex-1 min-w-[1.5px] max-w-[3.5px] rounded-t-[1px]"
                        style={{
                          height: `${Math.round(clamp(pk * clip.volume, 0.14, 1) * 86)}%`,
                          backgroundColor: clip.muted ? '#55555C' : '#30D158',
                        }}
                      />
                    )
                  )}
                </div>
              )}

              {/* Keyframe Diamonds */}
              {clip.keys.map((k, kIdx) => (
                <div
                  key={`${k.property}_${kIdx}`}
                  className="absolute bottom-1 -translate-x-1/2 text-[#FFCC00] pointer-events-none z-20"
                  style={{ left: clamp(k.at * pxPerSec, 6, width - 6) }}
                >
                  <Diamond className="w-2.5 h-2.5 fill-current drop-shadow" />
                </div>
              ))}

              {/* FCP Yellow Left & Right Trim Handles when Single Clip Selected */}
              {selected && selectedIdsSet.size <= 1 && toolMode === 'select' && !isLocked && (
                <>
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      if (e.button !== 0 || e.ctrlKey) return;
                      dragRef.current = {
                        type: 'trimLeft',
                        startX: e.clientX,
                        startY: e.clientY,
                        moved: false,
                        clip,
                        lastStart: clip.start,
                        lastDur: clip.duration,
                        lastSrcStart: clip.sourceStart,
                      };
                    }}
                    title="Arrastrar para recortar inicio"
                    className="absolute left-0 top-0 bottom-0 w-2 bg-[#FFCC00] text-black flex items-center justify-center cursor-ew-resize z-30"
                  >
                    <div className="w-[1.5px] h-4 bg-black/70" />
                  </div>
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      if (e.button !== 0 || e.ctrlKey) return;
                      dragRef.current = {
                        type: 'trimRight',
                        startX: e.clientX,
                        startY: e.clientY,
                        moved: false,
                        clip,
                        lastStart: clip.start,
                        lastDur: clip.duration,
                        lastSrcStart: clip.sourceStart,
                      };
                    }}
                    title="Arrastrar para recortar final"
                    className="absolute right-0 top-0 bottom-0 w-2 bg-[#FFCC00] text-black flex items-center justify-center cursor-ew-resize z-30"
                  >
                    <div className="w-[1.5px] h-4 bg-black/70" />
                  </div>
                </>
              )}
            </div>
          );
        })}

        {/* Classic Final Cut Pro Dashed Through-Edit / Bow-Tie Transition Junctions */}
        {cutJunctions.map(({ at, existing }) => (
          <React.Fragment key={at}>
            <div
              className="pointer-events-none absolute top-[3px] bottom-[3px] border-l border-dashed border-white/55 z-20"
              style={{ left: at * pxPerSec }}
            />
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onOpenTransitionAt(track.id, at, existing?.id);
              }}
              onContextMenu={(e) => {
                if (!existing) return;
                e.preventDefault();
                e.stopPropagation();
                onSelectClip(existing.id);
                onClipContextMenu?.(e, existing);
              }}
              title={existing ? `Transición: ${existing.name}` : 'Añadir disolución cruzada'}
              style={{ left: at * pxPerSec }}
              className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 h-5 px-1.5 rounded-[3px] border flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                existing
                  ? 'bg-[#3C3C44] border-[#FFCC00] text-[#FFCC00] shadow-md'
                  : 'bg-[#222226]/90 border-white/20 text-[var(--fg-dim)] hover:text-white hover:border-[#0A84FF]'
              }`}
            >
              {existing ? (
                <svg viewBox="0 0 18 12" className="w-3.5 h-2.5 fill-current">
                  <path d="M1 1 L9 6 L1 11 Z M17 1 L9 6 L17 11 Z" />
                </svg>
              ) : (
                <Plus className="w-2.5 h-2.5" />
              )}
            </button>
          </React.Fragment>
        ))}

        {/* Quick-Add Pill for each lane */}
        {isMain && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onAddMediaClick();
            }}
            title="Añadir clip de vídeo al argumento principal"
            style={{ left: Math.max(128, laneEnd * pxPerSec + 12) }}
            className="absolute top-1/2 -translate-y-1/2 h-7 px-2 rounded-[4px] bg-[var(--raised)]/85 hover:bg-[#35549E] border border-white/15 text-[10px] font-medium text-[var(--fg-muted)] hover:text-white flex items-center gap-1 cursor-pointer z-10"
          >
            <Plus className="w-3 h-3" />
            {nonTransClips.length === 0 && <span>Añadir vídeo</span>}
          </button>
        )}

        {isAudio && nonTransClips.length === 0 && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onAddAudioClick();
            }}
            title="Importar música o sonido a la pista de audio"
            style={{ left: 136 }}
            className="absolute top-1/2 -translate-y-1/2 h-7 px-2.5 rounded-[4px] bg-[#123D28]/70 hover:bg-[#195638] border border-[#30D158]/35 text-[10px] font-medium text-[#7CF09A] flex items-center gap-1 cursor-pointer z-10"
          >
            <Music className="w-3 h-3" />
            <span>+ Añadir audio / música</span>
          </button>
        )}

        {!isMain && !isAudio && nonTransClips.length === 0 && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onAddTitleClick();
            }}
            title="Añadir título conectado sobre el vídeo"
            style={{ left: 136 }}
            className="absolute top-1/2 -translate-y-1/2 h-6 px-2 rounded-[4px] bg-white/[0.04] hover:bg-[#5A2D82]/70 border border-white/10 text-[10px] text-[var(--fg-dim)] hover:text-white flex items-center gap-1 cursor-pointer z-10"
          >
            <Plus className="w-2.5 h-2.5" />
            <span>Título / Texto</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 min-w-0 bg-[#121214] flex select-none overflow-hidden">
      {/* Toggleable Final Cut Pro Timeline Index Sidebar ("Índice") */}
      {showIndex && (
        <div className="w-48 sm:w-56 shrink-0 bg-[#18181B] border-r border-black flex flex-col min-h-0">
          <div className="h-6 px-1.5 bg-[#212125] border-b border-black flex items-center justify-between gap-1 shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIndexTab('roles')}
                className={`px-2 h-4 rounded-[3px] text-[10px] font-semibold cursor-pointer ${
                  indexTab === 'roles' ? 'bg-[#35549E] text-white' : 'text-[var(--fg-muted)] hover:text-white'
                }`}
              >
                Funciones
              </button>
              <button
                type="button"
                onClick={() => setIndexTab('clips')}
                className={`px-2 h-4 rounded-[3px] text-[10px] font-semibold cursor-pointer ${
                  indexTab === 'clips' ? 'bg-[#35549E] text-white' : 'text-[var(--fg-muted)] hover:text-white'
                }`}
              >
                Clips ({project.clips.length})
              </button>
            </div>
            {toolMode === 'blade' && <Scissors className="w-3 h-3 text-[#FF3B30]" />}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-black/60">
            {indexTab === 'roles' ? (
              orderedTracks.map((track) => {
                const isMain = track.kind === 'video';
                const isAudio = track.kind === 'audio';
                return (
                  <div
                    key={track.id}
                    className="px-2 py-2 flex items-center justify-between gap-1.5 hover:bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: isMain ? '#528BFF' : isAudio ? '#30D158' : '#BF5AF2',
                        }}
                      />
                      <span className="text-[11px] font-medium text-[#E5E5EA] truncate">
                        {getTrackLabelEs(track)}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {(isMain || isAudio) && (
                        <button
                          type="button"
                          onClick={() => onToggleTrackMute(track.id)}
                          title={track.muted ? 'Activar audio' : 'Silenciar pista'}
                          className={`w-5 h-5 rounded-[3px] flex items-center justify-center cursor-pointer ${
                            track.muted ? 'bg-[#3A1B1B] text-[#FF453A]' : 'text-[var(--fg-dim)] hover:text-white'
                          }`}
                        >
                          {track.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                        </button>
                      )}
                      {!isAudio && onToggleTrackHidden && (
                        <button
                          type="button"
                          onClick={() => onToggleTrackHidden(track.id)}
                          title={track.hidden ? 'Mostrar pista' : 'Ocultar pista'}
                          className={`w-5 h-5 rounded-[3px] flex items-center justify-center cursor-pointer ${
                            track.hidden ? 'bg-[#3A2D14] text-[#FFCC00]' : 'text-[var(--fg-dim)] hover:text-white'
                          }`}
                        >
                          {track.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      )}
                      {onToggleTrackLock && (
                        <button
                          type="button"
                          onClick={() => onToggleTrackLock(track.id)}
                          title={track.locked ? 'Desbloquear pista' : 'Bloquear pista'}
                          className={`w-5 h-5 rounded-[3px] flex items-center justify-center cursor-pointer ${
                            track.locked ? 'text-[#FFCC00]' : 'text-[var(--fg-dim)] hover:text-white'
                          }`}
                        >
                          {track.locked ? <Lock className="w-2.5 h-2.5" /> : <Unlock className="w-2.5 h-2.5" />}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              project.clips
                .slice()
                .sort((a, b) => a.start - b.start)
                .map((c) => {
                  const active = selectedIdsSet.has(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onSelectClip(c.id);
                        onSeek(c.start);
                      }}
                      className={`w-full px-2.5 py-1.5 text-left flex items-center justify-between gap-2 cursor-pointer ${
                        active ? 'bg-[#35549E] text-white' : 'hover:bg-white/5 text-[var(--fg-muted)]'
                      }`}
                    >
                      <span className="text-[10.5px] font-medium truncate">{c.name}</span>
                      <span className="text-[9.5px] font-lcd opacity-80 shrink-0">
                        {formatSmpteTimecode(c.start)}
                      </span>
                    </button>
                  );
                })
            )}
          </div>
        </div>
      )}

      {/* Scrollable Magnetic Timeline Canvas */}
      <div
        ref={scrollContainerRef}
        onWheel={handleWheel}
        onPointerLeave={() => {
          setSkimTime(null);
          onSkimTimeChange?.(null);
        }}
        onPointerMove={handleGlobalPointerMove}
        onPointerUp={handleGlobalPointerUp}
        onPointerCancel={handleGlobalPointerUp}
        onDragOver={(e) => {
          if (hasConcatDrag(e.dataTransfer)) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            const kind = getConcatDragKind(e.dataTransfer) ?? 'media';
            setDropGuide({ time: clientXToTime(e.clientX), kind });
          }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDropGuide(null);
            setDragOverTrackId(null);
            setDragOverClipId(null);
          }
        }}
        onDrop={(e) => {
          setDragOverTrackId(null);
          setDragOverClipId(null);
          setDropGuide(null);
          const payload = readDragPayload(e.dataTransfer);
          clearActiveDrag();
          if (payload) {
            e.preventDefault();
            const fallbackKind: Track['kind'] =
              payload.kind === 'sfx' ? 'audio' : payload.kind === 'title' ? 'text' : 'video';
            dispatchDropPayload(payload, clientXToTime(e.clientX), fallbackKind);
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          onTrackContextMenu?.(e, clientXToTime(e.clientX));
        }}
        className={`relative flex-1 overflow-x-auto overflow-y-auto bg-[#121214] ${
          toolMode === 'blade' ? 'cursor-crosshair' : ''
        }`}
      >
        <div className="relative min-h-full flex flex-col" style={{ width: timelineWidth }}>
          {/* FCP Time Ruler (`00:00:00:00` | `00:00:02:30` | `00:00:05:00`) */}
          <div
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.stopPropagation();
              onSeek(clamp(clientXToTime(e.clientX), 0, Math.max(project.duration, 0.1)));
              dragRef.current = {
                type: 'scrub',
                startX: e.clientX,
                startY: e.clientY,
                moved: true,
              };
            }}
            className="sticky top-0 z-30 h-6 bg-[#1F1F23] border-b border-black cursor-ew-resize shrink-0"
          >
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute top-0 bottom-0 flex items-center gap-1.5 pointer-events-none"
                style={{ left: t * pxPerSec }}
              >
                <div className="h-2.5 w-[1px] bg-white/30 self-end mb-0.5" />
                <span className="text-[9.5px] font-lcd text-[var(--fg-muted)] leading-none">
                  {formatSmpteTimecode(t)}
                </span>
              </div>
            ))}
          </div>

          {/* Multi-track Magnetic Lanes (Always visible: Overlays/Titles, Primary Video, Audio/Music) */}
          <div
            ref={tracksAreaRef}
            onPointerDown={(e) => {
              if (e.button !== 0 || e.ctrlKey) return;
              if (toolMode !== 'select') return;
              e.preventDefault();
              const rect = tracksAreaRef.current?.getBoundingClientRect();
              const localX = rect ? e.clientX - rect.left : 0;
              const localY = rect ? e.clientY - rect.top : 0;
              const additive = e.shiftKey || e.metaKey;
              dragRef.current = {
                type: 'marquee',
                startX: e.clientX,
                startY: e.clientY,
                moved: false,
                marqueeStartX: localX,
                marqueeStartY: localY,
                additive,
                initialSelection: additive ? Array.from(selectedIdsSet) : [],
              };
            }}
            className="relative flex-1 pb-6"
          >
            {!hasOverlayTrack && (
              <div className="relative h-11 border-b border-black/80 bg-[#141417] flex items-center">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddTitleClick();
                  }}
                  style={{ left: 16 }}
                  className="absolute h-6 px-2 rounded-[4px] bg-white/[0.04] hover:bg-[#5A2D82]/70 border border-white/10 text-[10px] text-[var(--fg-dim)] hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-2.5 h-2.5" /> Títulos / Texto
                </button>
              </div>
            )}

            {orderedTracks.map((tr) => renderTrackRow(tr))}

            {!hasAudioTrack && (
              <div className="relative h-14 border-b border-black/80 bg-[#121316] flex items-center">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddAudioClick();
                  }}
                  style={{ left: 16 }}
                  className="absolute h-7 px-2.5 rounded-[4px] bg-[#123D28]/70 hover:bg-[#195638] border border-[#30D158]/35 text-[10px] font-medium text-[#7CF09A] flex items-center gap-1 cursor-pointer"
                >
                  <Music className="w-3 h-3" /> + Añadir audio / música
                </button>
              </div>
            )}

            {/* Final Cut Pro Rubber-Band / Marquee Selection Rectangle */}
            {marqueeBox && (
              <div
                className="pointer-events-none absolute z-50 border border-[#FFCC00]/90 bg-[#FFCC00]/12 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] rounded-[2px]"
                style={{
                  left: marqueeBox.left,
                  top: marqueeBox.top,
                  width: marqueeBox.width,
                  height: marqueeBox.height,
                }}
              />
            )}
          </div>

          {/* Snapping Magnet Guide Line */}
          {snapTime !== null && (
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-[1px] bg-[#FFCC00] z-30"
              style={{ left: snapTime * pxPerSec }}
            />
          )}

          {/* Drag-and-Drop Target Line + Timecode Badge */}
          {dropGuide !== null && (
            <div
              className="pointer-events-none absolute top-0 bottom-0 z-50"
              style={{ left: dropGuide.time * pxPerSec }}
            >
              <div
                className="w-[2px] h-full shadow-lg"
                style={{
                  backgroundColor:
                    dropGuide.kind === 'sfx'
                      ? '#30D158'
                      : dropGuide.kind === 'title'
                      ? '#BF5AF2'
                      : '#0A84FF',
                }}
              />
              <div
                className="absolute top-1 left-1.5 px-1.5 py-0.5 rounded-[3px] text-[9.5px] font-lcd font-semibold text-black whitespace-nowrap shadow"
                style={{
                  backgroundColor:
                    dropGuide.kind === 'sfx'
                      ? '#30D158'
                      : dropGuide.kind === 'title'
                      ? '#E0B0FF'
                      : '#5AC8FA',
                }}
              >
                + {formatSmpteTimecode(dropGuide.time)}
              </div>
            </div>
          )}

          {/* Final Cut Pro Skimmer / Blade Guide Line */}
          {skimTime !== null && (skimmerEnabled || toolMode === 'blade') && (
            <div className="pointer-events-none absolute top-0 bottom-0 z-40" style={{ left: skimX }}>
              {toolMode === 'blade' ? (
                <>
                  <div className="w-0 h-full border-l border-dashed border-[#FFCC00]/90 shadow-[0_0_6px_rgba(255,204,0,0.45)]" />
                  <div className="absolute top-0.5 left-1.5 px-1.5 py-0.5 rounded-[3px] bg-[#141416]/95 border border-[#FFCC00]/70 text-[9.5px] font-lcd text-[#FFCC00] whitespace-nowrap shadow">
                    ✂ {formatSmpteTimecode(skimTime)}
                  </div>
                </>
              ) : (
                <>
                  <div className="w-[1.5px] h-full bg-[#FF3B30] shadow-[0_0_6px_rgba(255,59,48,0.65)]" />
                  <div className="absolute top-0.5 left-1.5 px-1.5 py-0.5 rounded-[3px] bg-[#141416]/95 border border-[#FF3B30]/70 text-[9.5px] font-lcd text-[#FF5E54] whitespace-nowrap shadow">
                    {formatSmpteTimecode(skimTime)}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Final Cut Pro White Playhead with Inverted Pentagon Cap */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 -translate-x-1/2 z-40 flex flex-col items-center"
            style={{ left: position * pxPerSec }}
          >
            <div
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                dragRef.current = {
                  type: 'scrub',
                  startX: e.clientX,
                  startY: e.clientY,
                  moved: true,
                };
              }}
              className="pointer-events-auto cursor-ew-resize p-0.5 -mt-0.5"
              title="Arrastrar cabezal"
            >
              <svg viewBox="0 0 12 12" className="w-3 h-3 text-white fill-current drop-shadow">
                <path d="M1 1 H11 V7 L6 12 L1 7 Z" />
              </svg>
            </div>
            <div className="w-[1.5px] flex-1 bg-white shadow-[0_0_6px_rgba(255,255,255,0.4)]" />
          </div>
        </div>
      </div>
    </div>
  );
};
