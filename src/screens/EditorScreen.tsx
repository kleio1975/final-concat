import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowRightToLine,
  Blend,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crop,
  Diamond,
  Film,
  Gauge,
  LayoutGrid,
  Layers,
  Magnet,
  Maximize2,
  Minimize2,
  MousePointer2,
  Music,
  Palette,
  Pause,
  Play,
  Replace,
  Scissors,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BrowserPane, type BrowserTab } from '../components/BrowserPane';
import { CatalogueSheet } from '../components/CatalogueSheet';
import { ContextMenu, type ContextMenuItem } from '../components/ContextMenu';
import { EffectsDrawer } from '../components/EffectsDrawer';
import { ExportSheet } from '../components/ExportSheet';
import { FcpMenuBar } from '../components/FcpMenuBar';
import { InspectorPane, type InspectorTab } from '../components/InspectorPane';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { Timeline } from '../components/Timeline';
import { AccentButton, GhostButton, IconAction, ModalDialog } from '../components/UiPrimitives';
import { CATALOGUE_PACKAGES } from '../data/catalogue';
import type { SoundEffectPreset, TitlePreset } from '../data/titlesAndSounds';
import { browserMedia } from '../engine/browserMedia';
import { concatAudioEngine } from '../engine/audioEngine';
import { concatEngine } from '../engine/concatEngine';
import type {
  AppliedEffect,
  CaptionSegment,
  Clip,
  CoverConfig,
  EditorPanel,
  MediaInfo,
  PackageInfo,
  PackageKind,
  ProjectView,
  TimelineBackground,
  Track,
} from '../types/concat';
import { ASPECT_PRESETS, clamp, formatShortTimecode, formatSmpteTimecode } from '../utils/timecode';

interface EditorScreenProps {
  projectId: string;
  initialPanel?: EditorPanel;
  onBack: () => void;
  onOpenSettings: () => void;
  onProjectChange?: (id: string) => void;
}

export const EditorScreen: React.FC<EditorScreenProps> = ({
  projectId,
  initialPanel = 'none',
  onBack,
  onOpenSettings,
  onProjectChange,
}) => {
  const [activeProjectId, setActiveProjectId] = useState(projectId);
  const [project, setProject] = useState<ProjectView | null>(() => concatEngine.getProject(projectId));
  const [allProjects, setAllProjects] = useState(() => concatEngine.listProjects());
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selectedClipIds, setSelectedClipIds] = useState<string[]>([]);
  const selectedClipId = selectedClipIds.length > 0 ? selectedClipIds[selectedClipIds.length - 1] : null;
  const setSelectedClipId = (id: string | null) => setSelectedClipIds(id ? [id] : []);
  const [selectedBrowserMediaId, setSelectedBrowserMediaId] = useState<string | null>(
    () => concatEngine.getProject(projectId)?.media[0]?.id ?? null
  );
  const [browserPreviewMedia, setBrowserPreviewMedia] = useState<MediaInfo | null>(null);
  const [hoverPreviewMedia, setHoverPreviewMedia] = useState<MediaInfo | null>(null);
  const [hoverBrowserRatio, setHoverBrowserRatio] = useState<number | undefined>(undefined);
  const [skimTime, setSkimTime] = useState<number | null>(null);
  const [hoverPackage, setHoverPackage] = useState<PackageInfo | null>(null);
  const [hoverTitle, setHoverTitle] = useState<TitlePreset | null>(null);

  // Final Cut Pro Workspace State
  const [showBrowser, setShowBrowser] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [showTimeline, setShowTimeline] = useState(true);
  const [showIndex, setShowIndex] = useState(false);
  const [showProjectSettingsWhenEmpty, setShowProjectSettingsWhenEmpty] = useState(false);
  const [drawerKind, setDrawerKind] = useState<PackageKind | null>('filter');
  const [mobilePane, setMobilePane] = useState<'viewer' | 'browser' | 'inspector' | 'effects'>('viewer');

  const [browserTab, setBrowserTab] = useState<BrowserTab>(() =>
    initialPanel === 'captions' ? 'titles' : initialPanel === 'speech' ? 'audio' : 'media'
  );
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('video');

  const [toolMode, setToolMode] = useState<'select' | 'blade'>('select');
  const [viewerToolMode, setViewerToolMode] = useState<'transform' | 'crop' | 'distort'>('transform');
  const [skimmerEnabled, setSkimmerEnabled] = useState(false);
  const [audioSkimEnabled, setAudioSkimEnabled] = useState(true);
  const [snappingEnabled, setSnappingEnabled] = useState(true);
  const [pxPerSec, setPxPerSec] = useState(72);
  const [transformActive, setTransformActive] = useState(true);
  const [showSafeZones, setShowSafeZones] = useState(false);

  // Clip & FX Clipboard
  const [clipClipboard, setClipClipboard] = useState<Clip | null>(null);
  const [effectsClipboard, setEffectsClipboard] = useState<{
    filters: AppliedEffect[];
    videoEffects: AppliedEffect[];
    audioEffects: AppliedEffect[];
  } | null>(null);

  // Popover / Dropdown / Context Menus
  const [viewerMenu, setViewerMenu] = useState<'transform' | 'color' | 'speed' | null>(null);
  const [toolMenuOpen, setToolMenuOpen] = useState(false);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [zoomPopupOpen, setZoomPopupOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    open: boolean;
    x: number;
    y: number;
    items: ContextMenuItem[];
  }>({ open: false, x: 0, y: 0, items: [] });

  // Modals & Overlays
  const [catalogueState, setCatalogueState] = useState<{
    open: boolean;
    kind: PackageKind;
    tab: 'browse' | 'adjust';
  }>({ open: false, kind: 'effect', tab: 'browse' });
  const [exportOpen, setExportOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [renameModal, setRenameModal] = useState<{ clipId: string; value: string } | null>(null);
  const [durationModal, setDurationModal] = useState<{ clipId: string; seconds: string } | null>(null);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjAspect, setNewProjAspect] = useState(ASPECT_PRESETS[0]);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const mainMediaInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2200);
  };

  useEffect(() => {
    setActiveProjectId(projectId);
  }, [projectId]);

  useEffect(() => {
    concatEngine.resetHistory();
    const loaded = concatEngine.getProject(activeProjectId);
    setProject(loaded);
    setAllProjects(concatEngine.listProjects());
    setPosition(0);
    setPlaying(false);
    setSelectedClipId(null);
    setBrowserPreviewMedia(null);
    setHoverPreviewMedia(null);
    setHoverBrowserRatio(undefined);
    setSkimTime(null);
    setHoverPackage(null);
    setHoverTitle(null);
    browserMedia.stopSoundPreview();
    setContextMenu({ open: false, x: 0, y: 0, items: [] });
    setRenameModal(null);
    setDurationModal(null);
    setSelectedBrowserMediaId(loaded?.media[0]?.id ?? null);
    setBrowserTab(initialPanel === 'captions' ? 'titles' : initialPanel === 'speech' ? 'audio' : 'media');
  }, [activeProjectId, initialPanel]);

  // Close small toolbar popovers when clicking elsewhere
  useEffect(() => {
    const close = () => {
      setViewerMenu(null);
      setToolMenuOpen(false);
      setProjectMenuOpen(false);
      setZoomPopupOpen(false);
    };
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const selectedClip: Clip | null = useMemo(
    () => project?.clips.find((c) => c.id === selectedClipId) ?? null,
    [project, selectedClipId]
  );

  const handleSelectClips = (ids: string[]) => {
    const unique = Array.from(new Set(ids));
    if (unique.length > 0) setBrowserPreviewMedia(null);
    setSelectedClipIds(unique);
    const primaryId = unique.length > 0 ? unique[unique.length - 1] : null;
    if (!primaryId || !project) return;
    const clip = project.clips.find((c) => c.id === primaryId);
    if (!clip) return;
    if (clip.kind === 'text' || clip.kind === 'transition') {
      setInspectorTab('title');
    } else if (clip.kind === 'audio' || clip.kind === 'soundLayer') {
      setInspectorTab('audio');
    } else if (inspectorTab === 'title' || inspectorTab === 'audio') {
      setInspectorTab('video');
    }
  };

  const handleSelectClip = (id: string | null) => {
    handleSelectClips(id ? [id] : []);
  };

  const applyProject = (next: ProjectView | null) => {
    if (next) {
      setProject(next);
      setAllProjects(concatEngine.listProjects());
    }
  };

  const switchProject = (id: string) => {
    setActiveProjectId(id);
    onProjectChange?.(id);
  };

  // Playback RAF Loop
  useEffect(() => {
    if (!playing || !project) {
      browserMedia.pauseAllMedia();
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    const maxDur = Math.max(0.1, project.duration);

    const step = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setPosition((prev) => {
        const next = prev + dt;
        if (next >= maxDur) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      browserMedia.pauseAllMedia();
    };
  }, [playing, project]);

  // Real Web Audio + Media playback sync
  useEffect(() => {
    concatAudioEngine.syncPlayback(playing, position, project);
  }, [playing, position, project]);

  useEffect(() => {
    return () => {
      concatAudioEngine.stopAll();
    };
  }, []);

  // Compute live stereo audio levels for the Viewer Meter
  const stereoMeters = useMemo(() => {
    if (!project || (!playing && !audioSkimEnabled)) return { left: 0.04, right: 0.04 };
    const liveRms = playing ? concatAudioEngine.getLiveAnalyserLevel() : null;
    let energy = 0;
    for (const clip of project.clips) {
      if (clip.muted || clip.disabled) continue;
      const tr = project.tracks.find((t) => t.id === clip.trackId);
      if (tr?.muted) continue;
      if (position < clip.start || position > clip.start + clip.duration) continue;
      if (clip.compoundClips && clip.compoundClips.length > 0) {
        const localT = (position - clip.start) * Math.max(0.25, Math.abs(clip.speed));
        for (const sub of clip.compoundClips) {
          if (sub.muted || sub.disabled) continue;
          if (sub.kind !== 'audio' && sub.kind !== 'soundLayer' && sub.kind !== 'video') continue;
          if (localT < sub.start || localT > sub.start + sub.duration) continue;
          const media = project.media.find((m) => m.id === sub.mediaId);
          const peaks = media?.peaks ?? [0.4, 0.7, 0.55, 0.8];
          const frac = clamp((localT - sub.start) / Math.max(0.1, sub.duration), 0, 0.999);
          const pk = peaks[Math.floor(frac * peaks.length)] ?? 0.5;
          energy = Math.max(energy, pk * sub.volume * clip.volume * (playing ? 1 : 0.35));
        }
        continue;
      }
      if (clip.kind !== 'audio' && clip.kind !== 'soundLayer' && clip.kind !== 'video') continue;
      const media = project.media.find((m) => m.id === clip.mediaId);
      const peaks = media?.peaks ?? [0.4, 0.7, 0.55, 0.8];
      const frac = clamp((position - clip.start) / Math.max(0.1, clip.duration), 0, 0.999);
      const pk = peaks[Math.floor(frac * peaks.length)] ?? 0.5;
      energy = Math.max(energy, pk * clip.volume * (playing ? 1 : 0.35));
    }
    if (!playing) return { left: clamp(energy * 0.4, 0.04, 0.8), right: clamp(energy * 0.36, 0.04, 0.8) };
    const base = liveRms !== null ? Math.max(liveRms, energy * 0.65) : energy;
    const jitter = Math.abs(Math.sin(position * 23)) * 0.12;
    return {
      left: clamp(base + jitter, 0.08, 0.98),
      right: clamp(base * 0.94 + jitter * 0.85, 0.08, 0.96),
    };
  }, [project, position, playing, audioSkimEnabled]);

  const getActiveBrowserMedia = (): MediaInfo | null => {
    if (!project) return null;
    return (
      project.media.find((m) => m.id === selectedBrowserMediaId) ??
      project.media[0] ??
      null
    );
  };

  const handleFcpEdit = (mode: 'connect' | 'insert' | 'append' | 'overwrite') => {
    if (!project) return;
    const media = getActiveBrowserMedia();
    if (!media) {
      mainMediaInputRef.current?.click();
      return;
    }
    if (mode === 'connect') {
      const res = concatEngine.addOverlayClip(project.id, media, position);
      applyProject(res.project);
      if (res.clipId) handleSelectClip(res.clipId);
      showToast(`Conectado: ${media.name}`);
    } else if (mode === 'insert') {
      const res = concatEngine.insertClipInPrimary(project.id, media, position);
      applyProject(res.project);
      if (res.clipId) handleSelectClip(res.clipId);
      showToast(`Insertado: ${media.name}`);
    } else if (mode === 'append') {
      const res = concatEngine.addClipsInSequence(project.id, [media]);
      applyProject(res.project);
      if (res.lastClipId) handleSelectClip(res.lastClipId);
      showToast(`Añadido al final: ${media.name}`);
    } else {
      const res = concatEngine.overwriteClipInPrimary(project.id, media, position);
      applyProject(res.project);
      if (res.clipId) handleSelectClip(res.clipId);
      showToast(`Sobrescrito: ${media.name}`);
    }
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      const mod = e.metaKey || e.ctrlKey;

      if (e.code === 'Space') {
        e.preventDefault();
        concatAudioEngine.unlock();
        setBrowserPreviewMedia(null);
        setHoverPreviewMedia(null);
        setPlaying((p) => !p);
      } else if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) applyProject(concatEngine.redo(activeProjectId));
        else applyProject(concatEngine.undo(activeProjectId));
      } else if (mod && e.altKey && key === 'v') {
        e.preventDefault();
        if (selectedClipId && effectsClipboard) {
          applyProject(
            concatEngine.pasteEffectsToClip(
              activeProjectId,
              selectedClipId,
              effectsClipboard.filters,
              effectsClipboard.videoEffects,
              effectsClipboard.audioEffects
            )
          );
          showToast('Efectos pegados en el clip');
        }
      } else if (mod && e.altKey && key === 'x') {
        e.preventDefault();
        if (selectedClipId) {
          applyProject(concatEngine.clearClipEffects(activeProjectId, selectedClipId));
          showToast('Efectos eliminados del clip');
        }
      } else if (mod && e.altKey && key === 'o') {
        e.preventDefault();
        const curr = concatEngine.getProject(activeProjectId);
        const target =
          curr?.clips.find((c) => c.id === selectedClipId) ??
          curr?.clips.find((c) => c.kind !== 'transition' && c.kind !== 'audio' && position >= c.start && position <= c.start + c.duration);
        const vividPkg = CATALOGUE_PACKAGES.find((p) => p.id === 'concat.vivid');
        if (target && vividPkg) {
          applyProject(concatEngine.applyPackageToClip(activeProjectId, target.id, vividPkg));
          setShowInspector(true);
          setInspectorTab('color');
          showToast('Luz y color mejorados');
        }
      } else if (mod && e.altKey && e.key === 'ArrowUp') {
        e.preventDefault();
        if (selectedClipId) {
          applyProject(concatEngine.liftClipFromStoryline(activeProjectId, selectedClipId));
          showToast('Clip elevado del argumento');
        }
      } else if (mod && e.altKey && e.key === 'ArrowDown') {
        e.preventDefault();
        if (selectedClipId) {
          applyProject(concatEngine.overwriteClipToPrimary(activeProjectId, selectedClipId));
          showToast('Clip fijado en argumento principal');
        }
      } else if (e.altKey && !mod && key === 'v') {
        e.preventDefault();
        if (clipClipboard) {
          const res = concatEngine.pasteClipAt(activeProjectId, clipClipboard, position, true);
          applyProject(res.project);
          if (res.clipId) handleSelectClip(res.clipId);
          showToast('Pegado como clip conectado');
        }
      } else if (mod && e.shiftKey && key === 'g') {
        e.preventDefault();
        if (selectedClip?.compoundClips && selectedClip.compoundClips.length > 0) {
          const res = concatEngine.breakApartCompoundClip(activeProjectId, selectedClip.id);
          applyProject(res.project);
          if (res.restoredIds.length > 0) handleSelectClips(res.restoredIds);
          showToast('Elementos del clip compuesto separados');
        }
      } else if (e.altKey && !mod && key === 'g') {
        e.preventDefault();
        if (selectedClipIds.length > 0) {
          const count = selectedClipIds.length;
          const res = concatEngine.createCompoundClips(activeProjectId, selectedClipIds);
          applyProject(res.project);
          if (res.newId) handleSelectClip(res.newId);
          showToast(count > 1 ? `Clip compuesto creado (${count} clips)` : 'Clip compuesto creado');
        }
      } else if (e.altKey && !mod && key === 'm') {
        e.preventDefault();
        if (selectedClipIds.length > 0) {
          const count = selectedClipIds.length;
          const res = concatEngine.createMulticamClips(activeProjectId, selectedClipIds);
          applyProject(res.project);
          if (res.newId) handleSelectClip(res.newId);
          showToast(count > 1 ? `Clip multicámara creado (${count} clips)` : 'Clip multicámara creado');
        }
      } else if (e.shiftKey && !mod && !e.altKey && key === 'h') {
        e.preventDefault();
        if (selectedClipId) {
          const res = concatEngine.freezeFrame(activeProjectId, selectedClipId, position);
          applyProject(res.project);
          if (res.freezeId) handleSelectClip(res.freezeId);
          showToast('Fotograma congelado insertado');
        }
      } else if (mod && key === 'x') {
        e.preventDefault();
        if (selectedClip) {
          setClipClipboard(JSON.parse(JSON.stringify(selectedClip)) as Clip);
          setEffectsClipboard({
            filters: JSON.parse(JSON.stringify(selectedClip.filters)),
            videoEffects: JSON.parse(JSON.stringify(selectedClip.videoEffects)),
            audioEffects: JSON.parse(JSON.stringify(selectedClip.audioEffects ?? [])),
          });
          applyProject(concatEngine.removeClip(activeProjectId, selectedClip.id, true));
          setSelectedClipId(null);
          showToast('Clip cortado');
        }
      } else if (mod && key === 'c') {
        e.preventDefault();
        if (selectedClip) {
          setClipClipboard(JSON.parse(JSON.stringify(selectedClip)) as Clip);
          setEffectsClipboard({
            filters: JSON.parse(JSON.stringify(selectedClip.filters)),
            videoEffects: JSON.parse(JSON.stringify(selectedClip.videoEffects)),
            audioEffects: JSON.parse(JSON.stringify(selectedClip.audioEffects ?? [])),
          });
          showToast(`Copiado: ${selectedClip.name}`);
        }
      } else if (mod && key === 'v') {
        e.preventDefault();
        if (clipClipboard) {
          const res = concatEngine.pasteClipAt(activeProjectId, clipClipboard, position, false);
          applyProject(res.project);
          if (res.clipId) handleSelectClip(res.clipId);
          showToast(`Pegado: ${clipClipboard.name}`);
        }
      } else if (mod && key === 'b') {
        e.preventDefault();
        const curr = concatEngine.getProject(activeProjectId);
        if (!curr) return;
        const canSplit = (c: Clip) =>
          c.kind !== 'transition' && position > c.start + 0.15 && position < c.start + c.duration - 0.15;
        const target =
          curr.clips.find((c) => c.id === selectedClipId && canSplit(c)) ?? curr.clips.find(canSplit);
        if (target) {
          const res = concatEngine.splitClip(activeProjectId, target.id, position);
          if (res.project) applyProject(res.project);
          if (res.rightId) {
            handleSelectClip(res.rightId);
            showToast('Clip dividido');
          }
        } else {
          showToast('Coloca el cabezal dentro de un clip para cortar');
        }
      } else if (mod && key === 't') {
        e.preventDefault();
        const dissolvePkg = CATALOGUE_PACKAGES.find((p) => p.id === 'concat.dissolve');
        if (dissolvePkg) applyTransitionNear(dissolvePkg, position);
      } else if (e.ctrlKey && !e.metaKey && key === 'd') {
        e.preventDefault();
        if (selectedClip) {
          setDurationModal({ clipId: selectedClip.id, seconds: selectedClip.duration.toFixed(2) });
        }
      } else if (mod && key === 'd') {
        e.preventDefault();
        if (selectedClipIds.length > 0) {
          const res = concatEngine.duplicateClips(activeProjectId, selectedClipIds);
          applyProject(res.project);
          if (res.newIds.length > 0) handleSelectClips(res.newIds);
        }
      } else if (mod && key === 'j') {
        e.preventDefault();
        setShowInspector(true);
        setSelectedClipId(null);
        setShowProjectSettingsWhenEmpty(true);
      } else if (mod && e.shiftKey && key === 'a') {
        e.preventDefault();
        setSelectedClipIds([]);
      } else if (mod && !e.shiftKey && key === 'a') {
        e.preventDefault();
        const curr = concatEngine.getProject(activeProjectId);
        if (curr) {
          handleSelectClips(curr.clips.filter((c) => c.kind !== 'transition').map((c) => c.id));
        }
      } else if (mod && e.shiftKey && key === 'f') {
        e.preventDefault();
        setFullscreen((f) => !f);
      } else if (mod && key === 'i') {
        e.preventDefault();
        mainMediaInputRef.current?.click();
      } else if (mod && key === 'e') {
        e.preventDefault();
        setExportOpen(true);
      } else if (mod && key === 'n') {
        e.preventDefault();
        setNewProjectOpen(true);
      } else if (!mod && !e.altKey && key === 'a') {
        setToolMode('select');
      } else if (!mod && !e.altKey && key === 'b') {
        setToolMode('blade');
      } else if (!mod && !e.altKey && key === 'c') {
        const curr = concatEngine.getProject(activeProjectId);
        const atClip = curr?.clips.find(
          (c) => c.kind !== 'transition' && position >= c.start && position <= c.start + c.duration
        );
        if (atClip) handleSelectClip(atClip.id);
      } else if (!mod && !e.altKey && key === 'v') {
        if (selectedClipIds.length > 0) {
          const anyEnabled = project?.clips.some((c) => selectedClipIds.includes(c.id) && !c.disabled) ?? false;
          applyProject(concatEngine.toggleClipsDisabled(activeProjectId, selectedClipIds, anyEnabled));
          showToast(anyEnabled ? 'Clip(s) desactivado(s)' : 'Clip(s) activado(s)');
        }
      } else if (!mod && !e.altKey && key === ',') {
        if (selectedClipIds.length > 0) {
          applyProject(concatEngine.moveClipsDelta(activeProjectId, selectedClipIds, -0.1));
        }
      } else if (!mod && !e.altKey && key === '.') {
        if (selectedClipIds.length > 0) {
          applyProject(concatEngine.moveClipsDelta(activeProjectId, selectedClipIds, 0.1));
        }
      } else if (!mod && !e.altKey && key === 's') {
        setSkimmerEnabled((v) => {
          if (v) setSkimTime(null);
          return !v;
        });
      } else if (!mod && !e.altKey && key === 'n') {
        setSnappingEnabled((v) => !v);
      } else if (!mod && !e.altKey && key === 'q') {
        handleFcpEdit('connect');
      } else if (!mod && !e.altKey && key === 'w') {
        handleFcpEdit('insert');
      } else if (!mod && !e.altKey && key === 'e') {
        handleFcpEdit('append');
      } else if (!mod && !e.altKey && key === 'd') {
        handleFcpEdit('overwrite');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setPlaying(false);
        setPosition((p) => Math.max(0, Number((p - 1 / 30).toFixed(3))));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setPlaying(false);
        setPosition((p) => clamp(Number((p + 1 / 30).toFixed(3)), 0, project?.duration ?? 0));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setPlaying(false);
        setPosition(0);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        if (selectedClipIds.length > 0) {
          e.preventDefault();
          const count = selectedClipIds.length;
          applyProject(concatEngine.removeClips(activeProjectId, selectedClipIds, true));
          setSelectedClipIds([]);
          if (count > 1) showToast(`${count} clips eliminados`);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!project) {
    return (
      <div className="min-h-screen bg-[var(--page)] text-[var(--fg)] flex flex-col items-center justify-center gap-3">
        <p className="text-sm text-[var(--fg-muted)]">No se encontró el proyecto.</p>
        <AccentButton onClick={onBack}>Volver a Bibliotecas</AccentButton>
      </div>
    );
  }

  const handleImportFiles = async (files: FileList | null, mode: 'main' | 'audio' | 'replace') => {
    if (!files || files.length === 0) return;
    const imported: MediaInfo[] = [];
    for (const file of Array.from(files)) {
      const info = await browserMedia.importFile(file);
      imported.push(info);
    }
    if (mode === 'main') {
      const res = concatEngine.addClipsInSequence(project.id, imported);
      applyProject(res.project);
      if (imported[0]) setSelectedBrowserMediaId(imported[0].id);
      if (res.lastClipId) handleSelectClip(res.lastClipId);
      showToast(`Importado(s) ${imported.length} clip(s) al evento`);
    } else if (mode === 'audio') {
      for (const item of imported) {
        const res = concatEngine.addOverlayClip(project.id, item, position);
        applyProject(res.project);
        if (res.clipId) handleSelectClip(res.clipId);
      }
      showToast('Audio añadido a la línea de tiempo');
    } else if (mode === 'replace' && selectedClip) {
      applyProject(concatEngine.replaceClipMedia(project.id, selectedClip.id, imported[0]));
      showToast('Multimedia del clip reemplazado');
    }
  };

  const handleSplitAt = (clipId: string, splitAt: number) => {
    const res = concatEngine.splitClip(project.id, clipId, splitAt);
    applyProject(res.project);
    if (res.rightId) {
      handleSelectClip(res.rightId);
      showToast('Clip dividido');
    } else {
      showToast('Haz clic dentro del clip para dividirlo');
    }
  };

  const handleSplitAtPlayhead = () => {
    const canSplit = (c: Clip) =>
      c.kind !== 'transition' && position > c.start + 0.15 && position < c.start + c.duration - 0.15;
    const target =
      (selectedClip && canSplit(selectedClip) ? selectedClip : undefined) ?? project.clips.find(canSplit);
    if (!target) {
      showToast('Coloca el cursor dentro de un clip para cortar con cuchilla');
      return;
    }
    handleSplitAt(target.id, position);
  };

  const handleDuplicate = () => {
    if (selectedClipIds.length === 0) return;
    const res = concatEngine.duplicateClips(project.id, selectedClipIds);
    applyProject(res.project);
    if (res.newIds.length > 0) handleSelectClips(res.newIds);
  };

  const handleDelete = () => {
    if (selectedClipIds.length === 0) return;
    applyProject(concatEngine.removeClips(project.id, selectedClipIds, true));
    setSelectedClipIds([]);
  };

  const handleToggleKeyframe = () => {
    if (!selectedClip) return;
    const localAt = position - selectedClip.start;
    if (localAt < 0 || localAt > selectedClip.duration) {
      showToast('Sitúa el cursor encima del clip seleccionado');
      return;
    }
    let next = concatEngine.toggleKeyframe(project.id, selectedClip.id, 'scale', localAt, selectedClip.scale);
    next = concatEngine.toggleKeyframe(project.id, selectedClip.id, 'offsetX', localAt, selectedClip.offsetX);
    next = concatEngine.toggleKeyframe(project.id, selectedClip.id, 'offsetY', localAt, selectedClip.offsetY);
    applyProject(next);
  };

  const hasKeyframeAtPlayhead = useMemo(() => {
    if (!selectedClip) return false;
    const localAt = position - selectedClip.start;
    return selectedClip.keys.some((k) => Math.abs(k.at - localAt) < 0.08);
  }, [selectedClip, position]);

  const applyTransitionNear = (pkg: PackageInfo, at: number) => {
    if (!project) return;
    const mainTrack = project.tracks.find((t) => t.kind === 'video');
    if (!mainTrack) return;
    const mainClips = project.clips
      .filter((c) => c.trackId === mainTrack.id && c.kind !== 'transition')
      .sort((a, b) => a.start - b.start);

    let targetAt = at;
    if (mainClips.length >= 2) {
      const cuts = mainClips.slice(0, -1).map((c) => c.start + c.duration);
      targetAt = cuts.reduce((best, curr) =>
        Math.abs(curr - at) < Math.abs(best - at) ? curr : best
      );
    } else if (mainClips.length === 1) {
      targetAt = mainClips[0].start + mainClips[0].duration;
    }
    const res = concatEngine.addTransitionClip(project.id, mainTrack.id, targetAt, pkg.id);
    applyProject(res.project);
    if (res.clipId) {
      handleSelectClip(res.clipId);
      setShowInspector(true);
      setInspectorTab('title');
    }
    setBrowserPreviewMedia(null);
    showToast(`Transición añadida: ${pkg.name}`);
  };

  const handlePlacePackageAbove = (pkg: PackageInfo, at = position) => {
    if (!project) return;
    setBrowserPreviewMedia(null);
    if (pkg.kind === 'transition') {
      applyTransitionNear(pkg, at);
      return;
    }
    if (pkg.kind === 'audio') {
      const audioTarget =
        project.clips.find(
          (c) => (c.kind === 'audio' || c.kind === 'soundLayer' || c.kind === 'video') && at >= c.start && at <= c.start + c.duration
        ) ??
        project.clips.find((c) => c.kind === 'audio' || c.kind === 'soundLayer' || c.kind === 'video');
      if (audioTarget) {
        applyProject(concatEngine.applyPackageToClip(project.id, audioTarget.id, pkg));
        handleSelectClip(audioTarget.id);
        setInspectorTab('audio');
        setShowInspector(true);
        showToast(`${pkg.name} aplicado a ${audioTarget.name}`);
      } else {
        showToast('Añade un clip de audio o vídeo primero');
      }
      return;
    }

    // Place Filter or Effect above clips as an Adjustment Layer spanning the clip or 3s at `at`
    const underClip = project.clips.find(
      (c) => (c.kind === 'video' || c.kind === 'image') && at >= c.start && at <= c.start + c.duration
    );
    const layerStart = underClip && Math.abs(at - position) < 0.01 ? underClip.start : at;
    const res = concatEngine.addAdjustmentLayer(project.id, layerStart, pkg);
    let nextProj = res.project;
    if (res.clipId && underClip && Math.abs(at - position) < 0.01) {
      nextProj = concatEngine.trimClip(project.id, res.clipId, underClip.start, underClip.duration) ?? nextProj;
    }
    applyProject(nextProj);
    if (res.clipId) {
      handleSelectClip(res.clipId);
      setInspectorTab(pkg.kind === 'filter' ? 'color' : 'video');
      setShowInspector(true);
    }
    showToast(`${pkg.name} colocado encima de los clips`);
  };

  const handleDropPackageOnClip = (clipId: string, pkg: PackageInfo) => {
    if (!project) return;
    setBrowserPreviewMedia(null);
    const targetClip = project.clips.find((c) => c.id === clipId);
    if (!targetClip) return;
    if (pkg.kind === 'transition') {
      applyTransitionNear(pkg, targetClip.start + targetClip.duration);
      return;
    }
    applyProject(concatEngine.applyPackageToClip(project.id, clipId, pkg));
    handleSelectClip(clipId);
    setShowInspector(true);
    if (pkg.kind === 'filter') setInspectorTab('color');
    else if (pkg.kind === 'audio') setInspectorTab('audio');
    else setInspectorTab('video');
    showToast(`${pkg.name} aplicado a ${targetClip.name}`);
  };

  const handleApplyPackage = (pkg: PackageInfo) => {
    setBrowserPreviewMedia(null);
    if (pkg.kind === 'transition') {
      if (selectedClip?.kind === 'transition') {
        applyProject(concatEngine.applyPackageToClip(project.id, selectedClip.id, pkg));
        showToast(`Transición aplicada: ${pkg.name}`);
        return;
      }
      applyTransitionNear(pkg, position);
      return;
    }

    if (pkg.kind === 'audio') {
      const targetAudio =
        (selectedClip && (selectedClip.kind === 'audio' || selectedClip.kind === 'soundLayer' || selectedClip.kind === 'video')
          ? selectedClip
          : null) ??
        project.clips.find(
          (c) => (c.kind === 'audio' || c.kind === 'soundLayer' || c.kind === 'video') && position >= c.start && position <= c.start + c.duration
        ) ??
        project.clips.find((c) => c.kind === 'audio' || c.kind === 'soundLayer' || c.kind === 'video');
      if (targetAudio) {
        applyProject(concatEngine.applyPackageToClip(project.id, targetAudio.id, pkg));
        handleSelectClip(targetAudio.id);
        setInspectorTab('audio');
        setShowInspector(true);
        showToast(`${pkg.name} aplicado a ${targetAudio.name}`);
      } else {
        showToast('Selecciona un clip de audio o vídeo en la línea de tiempo');
      }
      return;
    }

    if (selectedClip && selectedClip.kind !== 'transition' && selectedClip.kind !== 'audio') {
      applyProject(concatEngine.applyPackageToClip(project.id, selectedClip.id, pkg));
      if (pkg.kind === 'filter') setInspectorTab('color');
      else setInspectorTab('video');
      setShowInspector(true);
      showToast(`${pkg.name} aplicado a ${selectedClip.name}`);
    } else {
      handlePlacePackageAbove(pkg, position);
    }
  };

  const handleAddTitlePreset = (
    preset: TitlePreset | { content: string; fontSize: number; color: string; offsetY: number },
    at = position
  ) => {
    if (!project) return;
    setBrowserPreviewMedia(null);
    setHoverPreviewMedia(null);
    setHoverTitle(null);
    const full = 'name' in preset ? preset : null;
    const res = concatEngine.addTextClip(project.id, at, preset.content, {
      name: full?.name,
      fontSize: preset.fontSize,
      color: preset.color,
      fontWeight: full?.fontWeight,
      align: full?.align,
      letterSpacing: full?.letterSpacing,
      lineHeight: full?.lineHeight,
      offsetX: full?.offsetX,
      offsetY: preset.offsetY,
      background: full?.background,
      shadow: full?.shadow,
      fontFamily: full?.fontFamily,
      fadeIn: full?.fadeIn,
      fadeOut: full?.fadeOut,
      duration: full?.duration,
    });
    applyProject(res.project);
    if (res.clipId) {
      handleSelectClip(res.clipId);
      setShowInspector(true);
      setInspectorTab('title');
      setMobilePane('viewer');
    }
    showToast(`Título añadido: ${full?.name ?? preset.content.split('\n')[0]}`);
  };

  const handleAddSoundEffect = async (sfx: SoundEffectPreset, at = position) => {
    if (!project) return;
    concatAudioEngine.unlock();
    browserMedia.stopSoundPreview();
    setBrowserPreviewMedia(null);
    setHoverPreviewMedia(null);
    const media = await browserMedia.synthesizeSoundEffect(sfx);
    const res = concatEngine.addOverlayClip(project.id, media, at);
    applyProject(res.project);
    if (res.clipId) {
      handleSelectClip(res.clipId);
      setShowInspector(true);
      setInspectorTab('audio');
    }
    showToast(`Efecto de sonido añadido: ${sfx.name}`);
  };

  const handleCutClip = (clipOverride?: Clip | null) => {
    const target = clipOverride ?? selectedClip;
    if (!target) return;
    setClipClipboard(JSON.parse(JSON.stringify(target)) as Clip);
    setEffectsClipboard({
      filters: JSON.parse(JSON.stringify(target.filters)),
      videoEffects: JSON.parse(JSON.stringify(target.videoEffects)),
      audioEffects: JSON.parse(JSON.stringify(target.audioEffects ?? [])),
    });
    applyProject(concatEngine.removeClip(project.id, target.id, true));
    if (selectedClipId === target.id) setSelectedClipId(null);
    showToast(`Cortado: ${target.name}`);
  };

  const handleCopyClip = (clipOverride?: Clip | null) => {
    const target = clipOverride ?? selectedClip;
    if (!target) return;
    setClipClipboard(JSON.parse(JSON.stringify(target)) as Clip);
    setEffectsClipboard({
      filters: JSON.parse(JSON.stringify(target.filters)),
      videoEffects: JSON.parse(JSON.stringify(target.videoEffects)),
      audioEffects: JSON.parse(JSON.stringify(target.audioEffects ?? [])),
    });
    showToast(`Copiado: ${target.name}`);
  };

  const handlePasteClip = (asConnected = false, at = position) => {
    if (!clipClipboard) return;
    const res = concatEngine.pasteClipAt(project.id, clipClipboard, at, asConnected);
    applyProject(res.project);
    if (res.clipId) handleSelectClip(res.clipId);
    showToast(asConnected ? `Pegado conectado: ${clipClipboard.name}` : `Pegado: ${clipClipboard.name}`);
  };

  const handleCopyEffects = (clipOverride?: Clip | null) => {
    const target = clipOverride ?? selectedClip;
    if (!target) return;
    setEffectsClipboard({
      filters: JSON.parse(JSON.stringify(target.filters)),
      videoEffects: JSON.parse(JSON.stringify(target.videoEffects)),
      audioEffects: JSON.parse(JSON.stringify(target.audioEffects ?? [])),
    });
    showToast('Efectos copiados');
  };

  const handlePasteEffects = (clipIdOverride?: string) => {
    const targetId = clipIdOverride ?? selectedClip?.id;
    if (!targetId || !effectsClipboard) return;
    applyProject(
      concatEngine.pasteEffectsToClip(
        project.id,
        targetId,
        effectsClipboard.filters,
        effectsClipboard.videoEffects,
        effectsClipboard.audioEffects
      )
    );
    showToast('Efectos pegados');
  };

  const handleClearEffects = (clipIdOverride?: string) => {
    const targetId = clipIdOverride ?? selectedClip?.id;
    if (!targetId) return;
    applyProject(concatEngine.clearClipEffects(project.id, targetId));
    showToast('Efectos eliminados');
  };

  const handleAutoEnhanceColor = (clipOverride?: Clip | null) => {
    const target =
      clipOverride ??
      selectedClip ??
      project.clips.find(
        (c) => c.kind !== 'transition' && c.kind !== 'audio' && position >= c.start && position <= c.start + c.duration
      );
    const pkg = CATALOGUE_PACKAGES.find((p) => p.id === 'concat.vivid');
    if (target && pkg) {
      applyProject(concatEngine.applyPackageToClip(project.id, target.id, pkg));
      handleSelectClip(target.id);
      setShowInspector(true);
      setInspectorTab('color');
      showToast('Luz y color mejorados automáticamente');
    } else {
      showToast('Selecciona un clip de vídeo o imagen');
    }
  };

  const handleAddMagneticMask = (clipOverride?: Clip | null) => {
    const target =
      clipOverride ??
      selectedClip ??
      project.clips.find(
        (c) => c.kind !== 'transition' && c.kind !== 'audio' && position >= c.start && position <= c.start + c.duration
      );
    if (!target) {
      showToast('Selecciona un clip para añadir máscara magnética');
      return;
    }
    const existing = target.masks ?? [];
    applyProject(
      concatEngine.updateClip(project.id, target.id, {
        masks: [
          ...existing,
          {
            source: { kind: 'shape', shape: 'circle' },
            feather: 0.14,
            invert: false,
            scale: 0.85,
            offsetX: 0,
            offsetY: 0,
            rotation: 0,
          },
        ],
      })
    );
    handleSelectClip(target.id);
    setShowInspector(true);
    setInspectorTab('video');
    showToast('Máscara magnética aplicada');
  };

  const openClipOptionsMenuAt = (x: number, y: number, clip: Clip, actionTime = position) => {
    const keepMulti = selectedClipIds.includes(clip.id) && selectedClipIds.length > 1;
    const targetIds = keepMulti ? selectedClipIds : [clip.id];
    if (!keepMulti) {
      handleSelectClip(clip.id);
    }
    const targetClips = project.clips.filter((c) => targetIds.includes(c.id));
    const clipMedia = project.media.find((m) => m.id === clip.mediaId) ?? null;
    const dissolvePkg = CATALOGUE_PACKAGES.find((p) => p.id === 'concat.dissolve');
    const isStabilized = clip.videoEffects.some((fx) => fx.packageId === 'concat.stabilize');
    const hasVideoTarget = targetClips.some((c) => c.kind === 'video');
    const allMuted = targetClips.every((c) => c.muted);
    const allDisabled = targetClips.every((c) => c.disabled);
    const isCompoundClip = Boolean(clip.compoundClips && clip.compoundClips.length > 0);
    const items: ContextMenuItem[] = [
      {
        label: 'Nuevo clip compuesto…',
        shortcut: 'Alt+G',
        onClick: () => {
          const res = concatEngine.createCompoundClips(project.id, targetIds);
          applyProject(res.project);
          if (res.newId) handleSelectClip(res.newId);
          showToast(targetIds.length > 1 ? `Clip compuesto creado (${targetIds.length} clips)` : 'Clip compuesto creado');
        },
      },
      {
        label: 'Nuevo clip multicámara…',
        shortcut: 'Alt+M',
        onClick: () => {
          const res = concatEngine.createMulticamClips(project.id, targetIds);
          applyProject(res.project);
          if (res.newId) handleSelectClip(res.newId);
          showToast(targetIds.length > 1 ? `Clip multicámara creado (${targetIds.length} clips)` : 'Clip multicámara creado');
        },
      },
      ...(isCompoundClip
        ? [
            {
              label: 'Separar elementos del clip',
              shortcut: '⇧⌘G',
              onClick: () => {
                const res = concatEngine.breakApartCompoundClip(project.id, clip.id);
                applyProject(res.project);
                if (res.restoredIds.length > 0) handleSelectClips(res.restoredIds);
                showToast('Elementos del clip compuesto separados');
              },
            },
          ]
        : []),
      {
        label: 'Estabilizar vídeo…',
        checked: isStabilized ? true : undefined,
        disabled: !hasVideoTarget,
        onClick: () => {
          const res = concatEngine.toggleStabilizeClips(project.id, targetIds);
          applyProject(res.project);
          setShowInspector(true);
          setInspectorTab('video');
          showToast(res.stabilized ? 'Estabilización de vídeo activada' : 'Estabilización desactivada');
        },
      },
      { label: '', divider: true },
      {
        label: 'Cambiar duración…',
        shortcut: 'Ctrl+D',
        onClick: () => setDurationModal({ clipId: clip.id, seconds: clip.duration.toFixed(2) }),
      },
      {
        label: 'Cambiar velocidad',
        children: [
          {
            label: 'Normal (100%)',
            shortcut: '⇧N',
            checked: Math.abs(clip.speed - 1) < 0.01,
            onClick: () => applyProject(concatEngine.setClipsSpeed(project.id, targetIds, 1)),
          },
          {
            label: 'Lenta (50%)',
            checked: Math.abs(clip.speed - 0.5) < 0.01,
            onClick: () => applyProject(concatEngine.setClipsSpeed(project.id, targetIds, 0.5)),
          },
          {
            label: 'Lenta (25%)',
            checked: Math.abs(clip.speed - 0.25) < 0.01,
            onClick: () => applyProject(concatEngine.setClipsSpeed(project.id, targetIds, 0.25)),
          },
          {
            label: 'Rápida (2×)',
            checked: Math.abs(clip.speed - 2) < 0.01,
            onClick: () => applyProject(concatEngine.setClipsSpeed(project.id, targetIds, 2)),
          },
          {
            label: 'Rápida (4×)',
            checked: Math.abs(clip.speed - 4) < 0.01,
            onClick: () => applyProject(concatEngine.setClipsSpeed(project.id, targetIds, 4)),
          },
          { label: '', divider: true },
          {
            label: 'Invertir clip',
            checked: clip.speed < 0,
            onClick: () => applyProject(concatEngine.reverseClips(project.id, targetIds)),
          },
          {
            label: 'Restablecer velocidad',
            onClick: () => applyProject(concatEngine.setClipsSpeed(project.id, targetIds, 1)),
          },
        ],
      },
      { label: '', divider: true },
      {
        label: 'Asignar rol de audio',
        children: [
          {
            label: 'Diálogos',
            checked: (clip.audioRole ?? 'Diálogos') === 'Diálogos',
            onClick: () => {
              applyProject(concatEngine.setClipsAudioRole(project.id, targetIds, 'Diálogos'));
              showToast('Rol de audio: Diálogos');
            },
          },
          {
            label: 'Efectos',
            checked: clip.audioRole === 'Efectos',
            onClick: () => {
              applyProject(concatEngine.setClipsAudioRole(project.id, targetIds, 'Efectos'));
              showToast('Rol de audio: Efectos');
            },
          },
          {
            label: 'Música',
            checked: clip.audioRole === 'Música',
            onClick: () => {
              applyProject(concatEngine.setClipsAudioRole(project.id, targetIds, 'Música'));
              showToast('Rol de audio: Música');
            },
          },
        ],
      },
      {
        label: 'Separar audio',
        disabled: clip.kind !== 'video',
        onClick: () => {
          const res = concatEngine.expandAudioClip(project.id, clip.id);
          applyProject(res.project);
          if (res.audioClipId) handleSelectClip(res.audioClipId);
          showToast('Audio separado a pista independiente');
        },
      },
      {
        label: allMuted ? 'Activar audio' : 'Silenciar audio',
        disabled: targetClips.every((c) => c.kind === 'text' || c.kind === 'transition'),
        onClick: () => {
          applyProject(concatEngine.setClipsMuted(project.id, targetIds, !allMuted));
          showToast(allMuted ? 'Audio activado' : 'Audio silenciado');
        },
      },
      {
        label: allDisabled ? 'Activar clip' : 'Desactivar clip',
        shortcut: 'V',
        onClick: () => {
          applyProject(concatEngine.toggleClipsDisabled(project.id, targetIds, !allDisabled));
          showToast(allDisabled ? 'Clip(s) activado(s)' : 'Clip(s) desactivado(s)');
        },
      },
      { label: '', divider: true },
      {
        label: 'Cortar en el cabezal',
        shortcut: 'Ctrl+B',
        disabled: clip.kind === 'transition',
        onClick: () => handleSplitAt(clip.id, actionTime),
      },
      {
        label: 'Congelar fotograma',
        shortcut: 'Shift+H',
        disabled: clip.kind === 'audio' || clip.kind === 'transition',
        onClick: () => {
          const res = concatEngine.freezeFrame(project.id, clip.id, actionTime);
          applyProject(res.project);
          if (res.freezeId) handleSelectClip(res.freezeId);
          showToast('Fotograma congelado insertado');
        },
      },
      {
        label: 'Añadir disolución cruzada',
        shortcut: 'Ctrl+T',
        disabled: !dissolvePkg || clip.kind === 'audio' || clip.kind === 'transition',
        onClick: () => {
          if (dissolvePkg) applyTransitionNear(dissolvePkg, clip.start + clip.duration);
        },
      },
      {
        label: 'Duplicar clip',
        disabled: targetClips.every((c) => c.kind === 'transition'),
        onClick: () => {
          const res = concatEngine.duplicateClips(project.id, targetIds);
          applyProject(res.project);
          if (res.newIds.length > 0) handleSelectClips(res.newIds);
          showToast(targetIds.length > 1 ? `${targetIds.length} clips duplicados` : 'Clip duplicado');
        },
      },
      {
        label: 'Renombrar clip…',
        onClick: () => setRenameModal({ clipId: clip.id, value: clip.name }),
      },
      {
        label: 'Mostrar en el explorador',
        disabled: !clipMedia,
        onClick: () => {
          if (clipMedia) {
            setShowBrowser(true);
            setBrowserTab('media');
            setSelectedBrowserMediaId(clipMedia.id);
            setMobilePane('browser');
            showToast(`Seleccionado en explorador: ${clipMedia.name}`);
          }
        },
      },
      { label: '', divider: true },
      {
        label: targetIds.length > 1 ? `Eliminar (${targetIds.length})` : 'Eliminar',
        shortcut: 'Supr',
        danger: true,
        onClick: () => {
          applyProject(concatEngine.removeClips(project.id, targetIds, true));
          setSelectedClipIds([]);
          showToast(targetIds.length > 1 ? `${targetIds.length} clips eliminados` : 'Clip eliminado');
        },
      },
    ];
    setContextMenu({ open: true, x, y, items });
  };

  const openClipContextMenu = (e: React.MouseEvent, clip: Clip, clickTime?: number) => {
    e.preventDefault();
    e.stopPropagation();
    openClipOptionsMenuAt(e.clientX, e.clientY, clip, clickTime ?? position);
  };

  const openTrackContextMenu = (e: React.MouseEvent, at: number, _track?: Track) => {
    e.preventDefault();
    e.stopPropagation();
    const dissolvePkg = CATALOGUE_PACKAGES.find((p) => p.id === 'concat.dissolve');
    const items: ContextMenuItem[] = [
      {
        label: 'Pegar en el cursor',
        shortcut: '⌘V',
        disabled: !clipClipboard,
        onClick: () => handlePasteClip(false, at),
      },
      {
        label: 'Pegar como clip conectado',
        shortcut: '⌥V',
        disabled: !clipClipboard,
        onClick: () => handlePasteClip(true, at),
      },
      { label: '', divider: true },
      {
        label: 'Añadir título aquí',
        onClick: () => {
          const res = concatEngine.addTextClip(project.id, at, 'TÍTULO');
          applyProject(res.project);
          if (res.clipId) {
            handleSelectClip(res.clipId);
            setShowInspector(true);
            setInspectorTab('title');
          }
        },
      },
      {
        label: 'Añadir capa de ajuste aquí',
        onClick: () => {
          const res = concatEngine.addAdjustmentLayer(project.id, at);
          applyProject(res.project);
          if (res.clipId) handleSelectClip(res.clipId);
        },
      },
      {
        label: 'Añadir disolución cruzada',
        shortcut: '⌘T',
        disabled: !dissolvePkg,
        onClick: () => {
          if (dissolvePkg) applyTransitionNear(dissolvePkg, at);
        },
      },
      {
        label: 'Importar contenido…',
        shortcut: '⌘I',
        onClick: () => mainMediaInputRef.current?.click(),
      },
      { label: '', divider: true },
      {
        label: 'Ajustar zoom a la ventana',
        shortcut: '⇧Z',
        onClick: () => setPxPerSec(68),
      },
      {
        label: 'Propiedades del proyecto…',
        shortcut: '⌘J',
        onClick: () => {
          setShowInspector(true);
          setSelectedClipId(null);
          setShowProjectSettingsWhenEmpty(true);
        },
      },
    ];
    setContextMenu({ open: true, x: e.clientX, y: e.clientY, items });
  };

  const openMediaContextMenu = (e: React.MouseEvent, media: MediaInfo) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedBrowserMediaId(media.id);
    const addSingleMode = (mode: 'connect' | 'insert' | 'append' | 'overwrite') => {
      setBrowserPreviewMedia(null);
      if (mode === 'connect') {
        const res = concatEngine.addOverlayClip(project.id, media, position);
        applyProject(res.project);
        if (res.clipId) handleSelectClip(res.clipId);
      } else if (mode === 'insert') {
        const res = concatEngine.insertClipInPrimary(project.id, media, position);
        applyProject(res.project);
        if (res.clipId) handleSelectClip(res.clipId);
      } else if (mode === 'append') {
        const res = concatEngine.addClipsInSequence(project.id, [media]);
        applyProject(res.project);
        if (res.lastClipId) handleSelectClip(res.lastClipId);
      } else {
        const res = concatEngine.overwriteClipInPrimary(project.id, media, position);
        applyProject(res.project);
        if (res.clipId) handleSelectClip(res.clipId);
      }
    };

    const items: ContextMenuItem[] = [
      {
        label: 'Vista previa en el visor',
        onClick: () => {
          setPlaying(false);
          setBrowserPreviewMedia(media);
        },
      },
      { label: '', divider: true },
      { label: 'Añadir al final del argumento', shortcut: 'E', onClick: () => addSingleMode('append') },
      { label: 'Insertar en el cursor', shortcut: 'W', onClick: () => addSingleMode('insert') },
      { label: 'Conectar encima del argumento', shortcut: 'Q', onClick: () => addSingleMode('connect') },
      { label: 'Sobrescribir en el cursor', shortcut: 'D', onClick: () => addSingleMode('overwrite') },
      { label: '', divider: true },
      {
        label: 'Eliminar del evento',
        danger: true,
        onClick: () => {
          applyProject(concatEngine.removeMediaFromProject(project.id, media.id));
          if (browserPreviewMedia?.id === media.id) setBrowserPreviewMedia(null);
          showToast(`Eliminado del evento: ${media.name}`);
        },
      },
    ];
    setContextMenu({ open: true, x: e.clientX, y: e.clientY, items });
  };

  const openViewerContextMenu = (e: React.MouseEvent, hitClip: Clip | null) => {
    e.preventDefault();
    e.stopPropagation();
    const target = hitClip ?? selectedClip;
    const items: ContextMenuItem[] = [];
    if (target) {
      items.push(
        {
          label: 'Transformar',
          checked: transformActive && viewerToolMode === 'transform',
          onClick: () => {
            setTransformActive(true);
            setViewerToolMode('transform');
          },
        },
        {
          label: 'Recortar',
          checked: transformActive && viewerToolMode === 'crop',
          onClick: () => {
            setTransformActive(true);
            setViewerToolMode('crop');
          },
        },
        {
          label: 'Distorsionar',
          checked: transformActive && viewerToolMode === 'distort',
          onClick: () => {
            setTransformActive(true);
            setViewerToolMode('distort');
          },
        },
        {
          label: 'Restablecer transformación',
          onClick: () =>
            applyProject(
              concatEngine.updateClip(project.id, target.id, {
                scale: 1,
                offsetX: 0,
                offsetY: 0,
                rotation: 0,
                crop: undefined,
              })
            ),
        },
        { label: '', divider: true },
        {
          label: 'Mejorar la luz y el color',
          shortcut: '⌃⌥⌘O',
          onClick: () => handleAutoEnhanceColor(target),
        },
        {
          label: 'Añadir máscara magnética',
          shortcut: '⌃⌘M',
          onClick: () => handleAddMagneticMask(target),
        },
        {
          label: 'Copiar efectos',
          shortcut: '⌥⌘C',
          onClick: () => handleCopyEffects(target),
        },
        {
          label: 'Pegar efectos',
          shortcut: '⌥⌘V',
          disabled: !effectsClipboard,
          onClick: () => handlePasteEffects(target.id),
        },
        { label: '', divider: true }
      );
    }
    if (browserPreviewMedia) {
      items.push({
        label: 'Volver a la vista de la línea de tiempo',
        onClick: () => setBrowserPreviewMedia(null),
      });
    }
    items.push(
      {
        label: 'Mostrar zonas seguras',
        checked: showSafeZones,
        onClick: () => setShowSafeZones((v) => !v),
      },
      {
        label: fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa',
        shortcut: '⇧⌘F',
        onClick: () => setFullscreen((f) => !f),
      }
    );
    setContextMenu({ open: true, x: e.clientX, y: e.clientY, items });
  };

  // Split-contrast LCD formatting: leading zeros dim, first non-zero digit onward bright
  const activeDisplayTime = !playing && skimTime !== null ? skimTime : position;
  const smpte = formatSmpteTimecode(activeDisplayTime);
  const firstActiveIdx = smpte.search(/[1-9]/);
  const lcdDimPart = firstActiveIdx === -1 ? smpte.slice(0, -1) : smpte.slice(0, firstActiveIdx);
  const lcdBrightPart = firstActiveIdx === -1 ? smpte.slice(-1) : smpte.slice(firstActiveIdx);
  const activeViewerMedia = hoverPreviewMedia ?? browserPreviewMedia;

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#101012] text-[var(--fg)] flex flex-col">
      {/* Hidden File Inputs */}
      <input
        ref={mainMediaInputRef}
        type="file"
        multiple
        accept="video/*,image/*,audio/*"
        className="hidden"
        onChange={(e) => {
          handleImportFiles(e.target.files, 'main');
          e.target.value = '';
        }}
      />
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          handleImportFiles(e.target.files, 'audio');
          e.target.value = '';
        }}
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept="video/*,image/*"
        className="hidden"
        onChange={(e) => {
          handleImportFiles(e.target.files, 'replace');
          e.target.value = '';
        }}
      />

      {/* TOP FINAL CUT PRO MACOS MENU BAR & WINDOW TOOLBAR */}
      <FcpMenuBar
        projectName={project.name}
        canUndo={project.canUndo}
        canRedo={project.canRedo}
        hasSelectedClip={Boolean(selectedClip)}
        selectedClipDisabled={Boolean(selectedClip?.disabled)}
        canPasteClip={Boolean(clipClipboard)}
        canPasteEffects={Boolean(effectsClipboard)}
        showBrowser={showBrowser}
        showTimeline={showTimeline}
        showInspector={showInspector}
        showIndex={showIndex}
        showSafeZones={showSafeZones}
        skimmerEnabled={skimmerEnabled}
        snappingEnabled={snappingEnabled}
        audioSkimEnabled={audioSkimEnabled}
        playing={playing}
        onShowAbout={() => setAboutOpen(true)}
        onOpenProjectsManager={onBack}
        onOpenSettings={onOpenSettings}
        onNewProject={() => setNewProjectOpen(true)}
        onDuplicateProject={() => {
          const copy = concatEngine.createProject(`${project.name} copia`, project.width, project.height);
          switchProject(copy.id);
          showToast(`Proyecto duplicado: ${copy.name}`);
        }}
        onImportMedia={() => mainMediaInputRef.current?.click()}
        onExport={() => setExportOpen(true)}
        onUndo={() => applyProject(concatEngine.undo(project.id))}
        onRedo={() => applyProject(concatEngine.redo(project.id))}
        onCutClip={() => handleCutClip()}
        onCopyClip={() => handleCopyClip()}
        onPasteClip={() => handlePasteClip(false, position)}
        onPasteConnectedClip={() => handlePasteClip(true, position)}
        onPasteEffects={() => handlePasteEffects()}
        onClearEffects={() => handleClearEffects()}
        onSelectClipAtPlayhead={() => {
          const target = project.clips.find(
            (c) => c.kind !== 'transition' && position >= c.start && position <= c.start + c.duration
          );
          if (target) handleSelectClip(target.id);
        }}
        onDeselectAll={() => setSelectedClipId(null)}
        onSplit={handleSplitAtPlayhead}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        onConnectEdit={() => handleFcpEdit('connect')}
        onInsertEdit={() => handleFcpEdit('insert')}
        onAppendEdit={() => handleFcpEdit('append')}
        onOverwriteEdit={() => handleFcpEdit('overwrite')}
        onLiftFromStoryline={() => {
          if (selectedClip) {
            applyProject(concatEngine.liftClipFromStoryline(project.id, selectedClip.id));
            showToast('Clip elevado del argumento');
          }
        }}
        onOverwriteToPrimary={() => {
          if (selectedClip) {
            applyProject(concatEngine.overwriteClipToPrimary(project.id, selectedClip.id));
            showToast('Clip fijado en argumento principal');
          }
        }}
        onAddCrossDissolve={() => {
          const dissolve = CATALOGUE_PACKAGES.find((p) => p.id === 'concat.dissolve');
          if (dissolve) applyTransitionNear(dissolve, position);
        }}
        onAddTitle={() => {
          const res = concatEngine.addTextClip(project.id, position, 'TÍTULO');
          applyProject(res.project);
          if (res.clipId) {
            handleSelectClip(res.clipId);
            setShowInspector(true);
            setInspectorTab('title');
          }
        }}
        onAddAdjustment={() => {
          const res = concatEngine.addAdjustmentLayer(project.id, position);
          applyProject(res.project);
          if (res.clipId) handleSelectClip(res.clipId);
        }}
        onNudgeLeft={() => {
          if (selectedClip) {
            applyProject(
              concatEngine.moveClip(project.id, selectedClip.id, Math.max(0, selectedClip.start - 0.1))
            );
          }
        }}
        onNudgeRight={() => {
          if (selectedClip) {
            applyProject(concatEngine.moveClip(project.id, selectedClip.id, selectedClip.start + 0.1));
          }
        }}
        onToggleDisabled={() => {
          if (selectedClip) {
            applyProject(concatEngine.toggleClipDisabled(project.id, selectedClip.id));
            showToast(selectedClip.disabled ? 'Clip activado' : 'Clip desactivado');
          }
        }}
        onRenameClip={() => {
          if (selectedClip) setRenameModal({ clipId: selectedClip.id, value: selectedClip.name });
        }}
        onChangeDuration={() => {
          if (selectedClip) setDurationModal({ clipId: selectedClip.id, seconds: selectedClip.duration.toFixed(2) });
        }}
        onExpandAudio={() => {
          if (selectedClip && selectedClip.kind === 'video') {
            const res = concatEngine.expandAudioClip(project.id, selectedClip.id);
            applyProject(res.project);
            if (res.audioClipId) handleSelectClip(res.audioClipId);
            showToast('Audio separado');
          }
        }}
        onCompoundClip={() => {
          if (selectedClipIds.length > 0) {
            const count = selectedClipIds.length;
            const res = concatEngine.createCompoundClips(project.id, selectedClipIds);
            applyProject(res.project);
            if (res.newId) handleSelectClip(res.newId);
            showToast(count > 1 ? `Clip compuesto creado (${count} clips)` : 'Clip compuesto creado');
          }
        }}
        onShowInBrowser={() => {
          if (selectedClip?.mediaId) {
            setShowBrowser(true);
            setBrowserTab('media');
            setSelectedBrowserMediaId(selectedClip.mediaId);
            setMobilePane('browser');
          }
        }}
        onAutoColor={() => handleAutoEnhanceColor()}
        onOpenColorInspector={() => {
          setShowInspector(true);
          setInspectorTab('color');
        }}
        onSetSpeed={(sp) => {
          if (selectedClip) applyProject(concatEngine.setClipSpeed(project.id, selectedClip.id, sp));
        }}
        onReverse={() => {
          if (selectedClip) {
            applyProject(concatEngine.reverseClip(project.id, selectedClip.id));
            showToast('Clip invertido');
          }
        }}
        onFreeze={() => {
          if (selectedClip) {
            const res = concatEngine.freezeFrame(project.id, selectedClip.id, position);
            applyProject(res.project);
            if (res.freezeId) handleSelectClip(res.freezeId);
            showToast('Fotograma congelado insertado');
          }
        }}
        onToggleKeyframe={handleToggleKeyframe}
        onTogglePlay={() => {
          concatAudioEngine.unlock();
          setBrowserPreviewMedia(null);
          setHoverPreviewMedia(null);
          setPlaying((p) => !p);
        }}
        onSeekStart={() => {
          setPlaying(false);
          setPosition(0);
        }}
        onSeekEnd={() => {
          setPlaying(false);
          setPosition(project.duration);
        }}
        onZoomIn={() => setPxPerSec((z) => clamp(z + 24, 20, 220))}
        onZoomOut={() => setPxPerSec((z) => clamp(z - 24, 20, 220))}
        onZoomFit={() => setPxPerSec(68)}
        onToggleIndex={() => setShowIndex((v) => !v)}
        onToggleSkimmer={() => setSkimmerEnabled((v) => !v)}
        onToggleSnapping={() => setSnappingEnabled((v) => !v)}
        onToggleAudioSkim={() => setAudioSkimEnabled((v) => !v)}
        onToggleBrowser={() => setShowBrowser((v) => !v)}
        onToggleTimeline={() => setShowTimeline((v) => !v)}
        onToggleInspector={() => setShowInspector((v) => !v)}
        onToggleFiltersDrawer={() => {
          setHoverPackage(null);
          setDrawerKind((curr) => (curr === 'filter' ? null : 'filter'));
          setMobilePane('effects');
        }}
        onToggleEffectsDrawer={() => {
          setHoverPackage(null);
          setDrawerKind((curr) => (curr === 'effect' ? null : 'effect'));
          setMobilePane('effects');
        }}
        onToggleTransitionsDrawer={() => {
          setHoverPackage(null);
          setDrawerKind((curr) => (curr === 'transition' ? null : 'transition'));
          setMobilePane('effects');
        }}
        onToggleAudioDrawer={() => {
          setHoverPackage(null);
          setDrawerKind((curr) => (curr === 'audio' ? null : 'audio'));
          setMobilePane('effects');
        }}
        onOpenProjectProperties={() => {
          setShowInspector(true);
          setSelectedClipId(null);
          setShowProjectSettingsWhenEmpty(true);
        }}
        onToggleSafeZones={() => setShowSafeZones((v) => !v)}
        onFullscreen={() => setFullscreen(true)}
        onShowShortcuts={() => setShortcutsOpen(true)}
      />

      {/* Mobile / Narrow Viewport Switcher */}
      <div className="lg:hidden h-8 px-2 bg-[#1B1B1F] border-b border-black flex items-center justify-center gap-1 shrink-0">
        {([
          ['browser', 'Explorador'],
          ['viewer', 'Visor'],
          ['inspector', 'Inspector'],
          ['effects', 'Filtros / FX'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobilePane(id)}
            className={`px-2.5 h-6 rounded-[4px] text-[10.5px] font-semibold cursor-pointer ${
              mobilePane === id ? 'bg-[#35549E] text-white' : 'text-[var(--fg-muted)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* UPPER WORKSPACE: 2-COLUMN BROWSER | PURE BLACK VIEWER | INSPECTOR */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left: Libraries + Event Browser */}
        {(showBrowser || mobilePane === 'browser') && (
          <div className={`${mobilePane === 'browser' ? 'flex w-full lg:w-auto' : 'hidden lg:flex'}`}>
            <BrowserPane
              project={project}
              allProjects={allProjects}
              position={position}
              activeTab={browserTab}
              selectedBrowserMediaId={selectedBrowserMediaId}
              onSelectBrowserMedia={setSelectedBrowserMediaId}
              onPreviewBrowserMedia={(media) => {
                setPlaying(false);
                setBrowserPreviewMedia(media);
                showToast(`Vista previa: ${media.name} (doble clic para añadir)`);
              }}
              onHoverPreviewMedia={(media, ratio) => {
                setHoverPreviewMedia(media);
                setHoverBrowserRatio(ratio);
              }}
              onMediaContextMenu={openMediaContextMenu}
              onTabChange={(tab) => {
                browserMedia.stopSoundPreview();
                setHoverTitle(null);
                setBrowserTab(tab);
              }}
              onSwitchProject={switchProject}
              onNewProject={() => setNewProjectOpen(true)}
              onImportMainClick={() => mainMediaInputRef.current?.click()}
              onImportAudioClick={() => audioInputRef.current?.click()}
              onAppendMediaToStoryline={(media) => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                const res = concatEngine.addClipsInSequence(project.id, [media]);
                applyProject(res.project);
                if (res.lastClipId) handleSelectClip(res.lastClipId);
                showToast(`Añadido: ${media.name}`);
              }}
              onConnectMediaAbove={(media) => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                const res = concatEngine.addOverlayClip(project.id, media, position);
                applyProject(res.project);
                if (res.clipId) handleSelectClip(res.clipId);
                showToast(`Conectado: ${media.name}`);
              }}
              onAddTitle={(preset) => handleAddTitlePreset(preset, position)}
              onHoverTitle={setHoverTitle}
              onAddSoundEffect={(sfx) => {
                void handleAddSoundEffect(sfx, position);
              }}
              onAddSticker={(shapeKind, fill) => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                const res = concatEngine.addStickerClip(project.id, position, shapeKind, fill);
                applyProject(res.project);
                if (res.clipId) handleSelectClip(res.clipId);
              }}
              onAddAdjustmentLayer={() => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                const res = concatEngine.addAdjustmentLayer(project.id, position);
                applyProject(res.project);
                if (res.clipId) handleSelectClip(res.clipId);
                showToast('Capa de ajuste añadida');
              }}
              onPlaceCaptions={(segments: CaptionSegment[], color: string) => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                applyProject(concatEngine.placeCaptions(project.id, segments, color));
                showToast(`${segments.length} subtítulos añadidos a la línea de tiempo`);
              }}
              onAddGeneratedAudio={(media) => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                const res = concatEngine.addOverlayClip(project.id, media, position);
                applyProject(res.project);
                if (res.clipId) handleSelectClip(res.clipId);
                showToast('Audio insertado en la pista de sonido');
              }}
            />
          </div>
        )}

        {/* Center: Pure Black Viewer + Authentic Bottom Transport Bar */}
        <main
          className={`flex-1 min-w-0 bg-black flex flex-col min-h-0 ${
            mobilePane === 'viewer' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <PreviewCanvas
            project={project}
            position={position}
            playing={playing}
            selectedClipId={selectedClipId}
            skimTime={skimmerEnabled ? skimTime : null}
            hoverPackage={hoverPackage}
            hoverTitle={hoverTitle}
            browserPreviewMedia={activeViewerMedia}
            browserPreviewRatio={hoverBrowserRatio}
            transformActive={transformActive}
            showSafeZones={showSafeZones}
            onSelectClip={handleSelectClip}
            onUpdateTransform={(clipId, patch) => applyProject(concatEngine.updateClip(project.id, clipId, patch))}
            onEditTextInline={(clipId, content) => {
              const target = project.clips.find((c) => c.id === clipId);
              if (!target?.text) return;
              applyProject(
                concatEngine.updateClip(project.id, clipId, {
                  name: content.slice(0, 24) || 'Título',
                  text: { ...target.text, content },
                })
              );
            }}
            onContextMenuCanvas={openViewerContextMenu}
          />

          {/* Viewer Bottom Transport Strip (exact match to FCP 11.0 screenshots) */}
          <div className="h-8 px-2.5 bg-[#151518] border-t border-black flex items-center justify-between gap-2 shrink-0 select-none">
            {/* Left: Transformar/Recortar/Distorsionar, Mejorar luz/color, Reprogramar */}
            <div className="flex items-center gap-1 relative" onClick={(e) => e.stopPropagation()}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setViewerMenu((m) => (m === 'transform' ? null : 'transform'))}
                  title="Transformar / Recortar / Distorsionar"
                  className={`h-6 px-1.5 rounded-[4px] flex items-center gap-0.5 text-[11px] cursor-pointer ${
                    transformActive ? 'text-[#669BFF] bg-[#35549E]/25' : 'text-[var(--fg-muted)] hover:text-white'
                  }`}
                >
                  <Crop className="w-3.5 h-3.5" />
                  <ChevronDown className="w-2.5 h-2.5 opacity-75" />
                </button>
                {viewerMenu === 'transform' && (
                  <div className="absolute left-0 bottom-7 w-52 rounded-[6px] bg-[#242428]/95 backdrop-blur-xl border border-white/15 shadow-2xl py-1 px-1 z-50 text-[11.5px]">
                    {([
                      ['transform', 'Transformar', '⇧T'],
                      ['crop', 'Recortar', '⇧C'],
                      ['distort', 'Distorsionar', ''],
                    ] as const).map(([mode, label, sc]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setTransformActive(true);
                          setViewerToolMode(mode);
                          setViewerMenu(null);
                        }}
                        className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 inline-flex justify-center">
                            {transformActive && viewerToolMode === mode ? '✓' : ''}
                          </span>
                          <span>{label}</span>
                        </span>
                        {sc && <span className="font-lcd text-[10px] opacity-65">{sc}</span>}
                      </button>
                    ))}
                    <div className="my-1 border-t border-white/10" />
                    <button
                      type="button"
                      onClick={() => {
                        setTransformActive((v) => !v);
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center gap-1.5 hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                    >
                      <span className="w-3 inline-flex justify-center">{transformActive ? '✓' : ''}</span>
                      <span>Controles en pantalla</span>
                    </button>
                    {selectedClip && (
                      <button
                        type="button"
                        onClick={() => {
                          applyProject(
                            concatEngine.updateClip(project.id, selectedClip.id, {
                              scale: 1,
                              offsetX: 0,
                              offsetY: 0,
                              rotation: 0,
                              crop: undefined,
                            })
                          );
                          setViewerMenu(null);
                        }}
                        className="w-full px-2.5 py-1 rounded-[4px] text-left pl-7 hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                      >
                        Restablecer transformación
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShowSafeZones((v) => !v);
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center gap-1.5 hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                    >
                      <span className="w-3 inline-flex justify-center">{showSafeZones ? '✓' : ''}</span>
                      <span>Zonas de acción/título</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setViewerMenu((m) => (m === 'color' ? null : 'color'))}
                  title="Mejorar la luz y el color / Equilibrar color"
                  className="h-6 px-1.5 rounded-[4px] flex items-center gap-0.5 text-[var(--fg-muted)] hover:text-white cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <ChevronDown className="w-2.5 h-2.5 opacity-75" />
                </button>
                {viewerMenu === 'color' && (
                  <div className="absolute left-0 bottom-7 w-64 rounded-[6px] bg-[#242428]/95 backdrop-blur-xl border border-white/15 shadow-2xl py-1 px-1 z-50 text-[11.5px]">
                    <button
                      type="button"
                      onClick={() => {
                        handleAutoEnhanceColor();
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                    >
                      <span>Mejorar la luz y el color</span>
                      <span className="font-lcd text-[10px] opacity-65">⌃⌥⌘O</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleAutoEnhanceColor();
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                    >
                      <span>Equilibrar color</span>
                      <span className="font-lcd text-[10px] opacity-65">⌥⌘B</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowInspector(true);
                        setInspectorTab('color');
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                    >
                      <span>Mostrar Inspector de Color</span>
                      <span className="font-lcd text-[10px] opacity-65">⌘6</span>
                    </button>
                    <div className="my-1 border-t border-white/10" />
                    <button
                      type="button"
                      onClick={() => {
                        handleAddMagneticMask();
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                    >
                      <span>Añadir máscara magnética</span>
                      <span className="font-lcd text-[10px] opacity-65">⌃⌘M</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHoverPackage(null);
                        setDrawerKind('filter');
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                    >
                      Explorar Filtros y LUTs
                    </button>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setViewerMenu((m) => (m === 'speed' ? null : 'speed'))}
                  title="Reprogramar y Velocidad"
                  className="h-6 px-1.5 rounded-[4px] flex items-center gap-0.5 text-[var(--fg-muted)] hover:text-white cursor-pointer"
                >
                  <Gauge className="w-3.5 h-3.5" />
                  <ChevronDown className="w-2.5 h-2.5 opacity-75" />
                </button>
                {viewerMenu === 'speed' && (
                  <div className="absolute left-0 bottom-7 w-56 rounded-[6px] bg-[#242428]/95 backdrop-blur-xl border border-white/15 shadow-2xl py-1 px-1 z-50 text-[11.5px]">
                    {[
                      ['Lenta (50%)', 0.5, ''],
                      ['Lenta (25%)', 0.25, ''],
                      ['Rápida (2×)', 2, ''],
                      ['Rápida (4×)', 4, ''],
                      ['Rápida (8×)', 8, ''],
                      ['Normal (100%)', 1, '⇧N'],
                    ].map(([label, sp, sc]) => (
                      <button
                        key={String(label)}
                        type="button"
                        disabled={!selectedClip}
                        onClick={() => {
                          if (selectedClip) applyProject(concatEngine.setClipSpeed(project.id, selectedClip.id, Number(sp)));
                          setViewerMenu(null);
                        }}
                        className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white disabled:opacity-40 cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 inline-flex justify-center">
                            {selectedClip && Math.abs(selectedClip.speed - Number(sp)) < 0.01 ? '✓' : ''}
                          </span>
                          <span>{label}</span>
                        </span>
                        {sc && <span className="font-lcd text-[10px] opacity-65">{sc}</span>}
                      </button>
                    ))}
                    <div className="my-1 border-t border-white/10" />
                    <button
                      type="button"
                      disabled={!selectedClip}
                      onClick={() => {
                        if (selectedClip) applyProject(concatEngine.reverseClip(project.id, selectedClip.id));
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left pl-7 hover:bg-[#0A84FF] hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      Invertir clip
                    </button>
                    <button
                      type="button"
                      disabled={!selectedClip}
                      onClick={() => {
                        if (selectedClip) {
                          const res = concatEngine.freezeFrame(project.id, selectedClip.id, position);
                          applyProject(res.project);
                          if (res.freezeId) handleSelectClip(res.freezeId);
                        }
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left pl-7 flex items-center justify-between hover:bg-[#0A84FF] hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      <span>Congelar fotograma</span>
                      <span className="font-lcd text-[10px] opacity-65">⌥H</span>
                    </button>
                    <button
                      type="button"
                      disabled={!selectedClip}
                      onClick={() => {
                        if (selectedClip) applyProject(concatEngine.setClipSpeed(project.id, selectedClip.id, 1));
                        setViewerMenu(null);
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left pl-7 flex items-center justify-between hover:bg-[#0A84FF] hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      <span>Restablecer velocidad</span>
                      <span className="font-lcd text-[10px] opacity-65">⌥⌘R</span>
                    </button>
                  </div>
                )}
              </div>

              {selectedClip && selectedClip.kind !== 'transition' && selectedClip.kind !== 'audio' && (
                <button
                  type="button"
                  onClick={handleToggleKeyframe}
                  title="Añadir/Quitar fotograma clave (⌥K)"
                  className={`ml-1 h-5 px-1.5 rounded-[3px] flex items-center gap-1 text-[10px] cursor-pointer ${
                    hasKeyframeAtPlayhead
                      ? 'bg-[#FFCC00] text-black font-semibold'
                      : 'text-[var(--fg-dim)] hover:text-white'
                  }`}
                >
                  <Diamond className="w-2.5 h-2.5 fill-current" />
                </button>
              )}
            </div>

            {/* Center: Play + Split-Contrast LCD Timecode + Live Stereo Audio Level Meter */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  concatAudioEngine.unlock();
                  setBrowserPreviewMedia(null);
                  setPlaying((p) => !p);
                }}
                title={playing ? 'Pausar (Espacio)' : 'Reproducir (Espacio)'}
                className="w-6 h-6 rounded-[4px] hover:bg-white/10 text-[#E5E5EA] flex items-center justify-center cursor-pointer"
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                )}
              </button>

              <div className="font-lcd text-[16px] sm:text-[18px] font-medium tracking-wider leading-none select-none">
                <span className="text-[#66666E]">{lcdDimPart}</span>
                <span className="text-[#E5E5EA]">{lcdBrightPart}</span>
              </div>

              {/* Stereo Audio Meter || */}
              <div
                title="Medidor de nivel de audio estéreo"
                className="flex items-end gap-[2px] h-5 px-1 py-0.5 rounded-[2px] bg-[#0B0B0D] border border-white/10"
              >
                <div className="w-[4px] h-full bg-[#1C1C20] rounded-[1px] flex items-end overflow-hidden">
                  <div
                    className="w-full transition-all duration-75"
                    style={{
                      height: `${Math.round(stereoMeters.left * 100)}%`,
                      background:
                        stereoMeters.left > 0.85
                          ? 'linear-gradient(to top, #30D158, #FFCC00, #FF3B30)'
                          : 'linear-gradient(to top, #28CD41, #A8E03C)',
                    }}
                  />
                </div>
                <div className="w-[4px] h-full bg-[#1C1C20] rounded-[1px] flex items-end overflow-hidden">
                  <div
                    className="w-full transition-all duration-75"
                    style={{
                      height: `${Math.round(stereoMeters.right * 100)}%`,
                      background:
                        stereoMeters.right > 0.85
                          ? 'linear-gradient(to top, #30D158, #FFCC00, #FF3B30)'
                          : 'linear-gradient(to top, #28CD41, #A8E03C)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Right: Safe Zones / Fullscreen */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFullscreen(true)}
                title="Pantalla completa (⇧⌘F)"
                className="w-6 h-6 rounded-[4px] text-[var(--fg-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </main>

        {/* Right: Inspector Pane ("Nada que inspeccionar" when empty, or 5-tab Inspector) */}
        {(showInspector || mobilePane === 'inspector') && (
          <div className={`${mobilePane === 'inspector' ? 'flex w-full lg:w-auto' : 'hidden lg:flex'}`}>
            <InspectorPane
              project={project}
              position={position}
              selectedClip={selectedClip}
              activeTab={inspectorTab}
              showProjectSettingsWhenEmpty={showProjectSettingsWhenEmpty}
              onToggleProjectSettingsWhenEmpty={setShowProjectSettingsWhenEmpty}
              onTabChange={setInspectorTab}
              onUpdateClip={(clipId, patch) => applyProject(concatEngine.updateClip(project.id, clipId, patch))}
              onSetSpeed={(clipId, speed) => applyProject(concatEngine.setClipSpeed(project.id, clipId, speed))}
              onFreezeFrame={(clipId) => {
                const res = concatEngine.freezeFrame(project.id, clipId, position);
                applyProject(res.project);
                if (res.freezeId) handleSelectClip(res.freezeId);
                showToast('Fotograma congelado insertado');
              }}
              onReverseClip={(clipId) => {
                applyProject(concatEngine.reverseClip(project.id, clipId));
                showToast('Clip invertido');
              }}
              onReplaceClipClick={() => replaceInputRef.current?.click()}
              onToggleKeyframe={handleToggleKeyframe}
              hasKeyframeAtPlayhead={hasKeyframeAtPlayhead}
              onApplyPackage={(clipId, pkg) =>
                applyProject(concatEngine.applyPackageToClip(project.id, clipId, pkg))
              }
              onUpdatePackageParam={(clipId, kind, appliedId, key, val) =>
                applyProject(concatEngine.updatePackageParam(project.id, clipId, kind, appliedId, key, val))
              }
              onRemovePackage={(clipId, kind, appliedId) =>
                applyProject(concatEngine.removePackageFromClip(project.id, clipId, kind, appliedId))
              }
              onOpenCatalogue={(kind, tab = 'browse') => setCatalogueState({ open: true, kind, tab })}
              onSetAspect={(w, h) => applyProject(concatEngine.setAspect(project.id, w, h))}
              onSetBackground={(bg: TimelineBackground) => applyProject(concatEngine.setBackground(project.id, bg))}
              onSetCover={(cover: CoverConfig) => {
                applyProject(concatEngine.setCover(project.id, cover));
                showToast('Portada actualizada');
              }}
              onRenameProject={(name) => {
                concatEngine.renameProject(project.id, name);
                applyProject(concatEngine.getProject(project.id));
              }}
              onOpenExport={() => setExportOpen(true)}
            />
          </div>
        )}
      </div>

      {/* MIDDLE FINAL CUT PRO TIMELINE TOOLBAR */}
      <div className="h-8 px-2 bg-[#232326] border-y border-black flex items-center justify-between gap-2 shrink-0 select-none">
        {/* Left: Índice + 4 FCP Edit Icons (Q/W/E/D) + Tool Dropdown */}
        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setShowIndex((v) => !v)}
            title="Mostrar/ocultar Índice de la línea de tiempo"
            className={`h-6 px-2.5 rounded-[4px] border text-[11px] font-medium cursor-pointer transition-colors ${
              showIndex
                ? 'bg-[#35549E] border-[#528BFF]/60 text-white'
                : 'bg-[#2E2E33] hover:bg-[#3A3A40] border-black/70 text-[#E5E5EA]'
            }`}
          >
            Índice
          </button>

          {/* 4 FCP Storyline Edit Buttons */}
          <div className="hidden sm:flex items-center gap-0.5 pl-1">
            <button
              type="button"
              onClick={() => handleFcpEdit('connect')}
              title="Conectar clip encima del argumento (Q)"
              className="w-6 h-6 rounded-[4px] hover:bg-white/10 text-[var(--fg-muted)] hover:text-white flex items-center justify-center cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleFcpEdit('insert')}
              title="Insertar en argumento principal (W)"
              className="w-6 h-6 rounded-[4px] hover:bg-white/10 text-[var(--fg-muted)] hover:text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleFcpEdit('append')}
              title="Añadir al final del argumento (E)"
              className="w-6 h-6 rounded-[4px] hover:bg-white/10 text-[var(--fg-muted)] hover:text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowRightToLine className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleFcpEdit('overwrite')}
              title="Sobrescribir desde el cursor (D)"
              className="w-6 h-6 rounded-[4px] hover:bg-white/10 text-[var(--fg-muted)] hover:text-white flex items-center justify-center cursor-pointer"
            >
              <Replace className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="w-[1px] h-4 bg-black" />

          {/* Tool Selector Dropdown (Seleccionar A / Cuchilla B) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setToolMenuOpen((v) => !v)}
              title="Herramienta activa (A = Seleccionar, B = Cuchilla)"
              className={`h-6 px-2 rounded-[4px] flex items-center gap-1 cursor-pointer border border-black/70 ${
                toolMode === 'blade'
                  ? 'bg-[#FF3B30] text-white'
                  : 'bg-[#2E2E33] hover:bg-[#3A3A40] text-[#E5E5EA]'
              }`}
            >
              {toolMode === 'blade' ? <Scissors className="w-3.5 h-3.5" /> : <MousePointer2 className="w-3.5 h-3.5" />}
              <ChevronDown className="w-2.5 h-2.5 opacity-80" />
            </button>

            {toolMenuOpen && (
              <div className="absolute left-0 bottom-7 w-48 rounded-[5px] bg-[#242428] border border-white/15 shadow-2xl py-1 z-50 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setToolMode('select');
                    setToolMenuOpen(false);
                  }}
                  className="w-full px-3 py-1 text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                >
                  <span>{toolMode === 'select' ? '✓ ' : ''}Seleccionar</span>
                  <span className="font-lcd opacity-65">A</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolMode('blade');
                    setToolMenuOpen(false);
                  }}
                  className="w-full px-3 py-1 text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                >
                  <span>{toolMode === 'blade' ? '✓ ' : ''}Cuchilla</span>
                  <span className="font-lcd opacity-65">B</span>
                </button>
                <div className="my-1 border-t border-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    handleSplitAtPlayhead();
                    setToolMenuOpen(false);
                  }}
                  className="w-full px-3 py-1 text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                >
                  <span>Cortar en el cursor</span>
                  <span className="font-lcd opacity-65">⌘B</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Selected Clip Actions */}
          <div className="hidden md:flex items-center gap-0.5">
            <IconAction size="xs" title="Cortar con cuchilla en cursor (⌘B)" onClick={handleSplitAtPlayhead}>
              <Scissors className="w-3 h-3" />
            </IconAction>
            {selectedClip && selectedClip.kind !== 'transition' && (
              <>
                <IconAction
                  size="xs"
                  title="Fotograma congelado (⌥F)"
                  onClick={() => {
                    const res = concatEngine.freezeFrame(project.id, selectedClip.id, position);
                    applyProject(res.project);
                    if (res.freezeId) handleSelectClip(res.freezeId);
                  }}
                >
                  <Snowflake className="w-3 h-3" />
                </IconAction>
                <IconAction size="xs" title="Duplicar clip (⌘D)" onClick={handleDuplicate}>
                  <Copy className="w-3 h-3" />
                </IconAction>
              </>
            )}
            {selectedClip && (
              <IconAction size="xs" danger title="Eliminar clip (⌫)" onClick={handleDelete}>
                <Trash2 className="w-3 h-3" />
              </IconAction>
            )}
          </div>
        </div>

        {/* Center: < Proyecto sin título ▾  Duración > (exact match to screenshot) */}
        <div className="flex items-center gap-2 text-[11.5px] relative" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPosition((p) => Math.max(0, Number((p - 1).toFixed(2))));
            }}
            title="Retroceder 1 segundo"
            className="text-[var(--fg-muted)] hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setProjectMenuOpen((v) => !v)}
            className="px-2 py-0.5 rounded-[4px] hover:bg-white/10 flex items-center gap-1.5 cursor-pointer"
          >
            <span className="font-medium text-[#E5E5EA] truncate max-w-[140px] sm:max-w-[220px]">
              {project.name}
            </span>
            <ChevronDown className="w-3 h-3 text-[var(--fg-muted)]" />
          </button>

          <span className="hidden sm:inline font-lcd text-[11px] text-[var(--fg-muted)]">
            {formatShortTimecode(project.duration)}
          </span>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPosition((p) => clamp(Number((p + 1).toFixed(2)), 0, project.duration));
            }}
            title="Avanzar 1 segundo"
            className="text-[var(--fg-muted)] hover:text-white cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {projectMenuOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 bottom-7 w-56 rounded-[5px] bg-[#242428] border border-white/15 shadow-2xl py-1 z-50 text-[11px]">
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--fg-dim)]">
                Proyectos en la Biblioteca
              </div>
              {allProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    switchProject(p.id);
                    setProjectMenuOpen(false);
                  }}
                  className="w-full px-3 py-1 text-left flex items-center justify-between hover:bg-[#0A84FF] hover:text-white cursor-pointer"
                >
                  <span className="truncate">{p.id === project.id ? `✓ ${p.name}` : p.name}</span>
                  <span className="text-[10px] font-lcd opacity-70">{formatShortTimecode(p.duration)}</span>
                </button>
              ))}
              <div className="my-1 border-t border-white/10" />
              <button
                type="button"
                onClick={() => {
                  setProjectMenuOpen(false);
                  setShowInspector(true);
                  setSelectedClipId(null);
                  setShowProjectSettingsWhenEmpty(true);
                }}
                className="w-full px-3 py-1 text-left hover:bg-[#0A84FF] hover:text-white cursor-pointer"
              >
                Propiedades del proyecto…
              </button>
              <button
                type="button"
                onClick={() => {
                  setProjectMenuOpen(false);
                  setNewProjectOpen(true);
                }}
                className="w-full px-3 py-1 text-left hover:bg-[#0A84FF] hover:text-white cursor-pointer"
              >
                + Nuevo proyecto…
              </button>
            </div>
          )}
        </div>

        {/* Right: Skimmer + Audio Skim + Snap + Zoom + Efectos + Transiciones Drawer Buttons */}
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          {/* Video Skimming Toggle */}
          <button
            type="button"
            onClick={() =>
              setSkimmerEnabled((v) => {
                if (v) setSkimTime(null);
                return !v;
              })
            }
            title="Activar/desactivar Skimmer rojo (S)"
            className={`w-6 h-6 rounded-[4px] flex items-center justify-center cursor-pointer ${
              skimmerEnabled ? 'text-[#669BFF] bg-[#35549E]/25' : 'text-[var(--fg-dim)] hover:text-white'
            }`}
          >
            <span className="w-[2px] h-3.5 bg-[#FF3B30] rounded-full" />
          </button>

          {/* Audio Skimming Toggle */}
          <button
            type="button"
            onClick={() => setAudioSkimEnabled((v) => !v)}
            title="Audio al pasar el cursor (Audio Skimming)"
            className={`w-6 h-6 rounded-[4px] flex items-center justify-center cursor-pointer ${
              audioSkimEnabled ? 'text-[#669BFF]' : 'text-[var(--fg-dim)] hover:text-white'
            }`}
          >
            {audioSkimEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Snapping Toggle */}
          <button
            type="button"
            onClick={() => setSnappingEnabled((v) => !v)}
            title="Ajuste magnético / Snapping (N)"
            className={`w-6 h-6 rounded-[4px] flex items-center justify-center cursor-pointer ${
              snappingEnabled ? 'text-[#669BFF] bg-[#35549E]/25' : 'text-[var(--fg-dim)] hover:text-white'
            }`}
          >
            <Magnet className="w-3.5 h-3.5" />
          </button>

          {/* Zoom Popup */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setZoomPopupOpen((v) => !v)}
              title="Aspecto y zoom de la línea de tiempo"
              className="w-6 h-6 rounded-[4px] text-[var(--fg-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            {zoomPopupOpen && (
              <div className="absolute right-0 bottom-7 w-48 p-2.5 rounded-[5px] bg-[#242428] border border-white/15 shadow-2xl z-50 flex flex-col gap-2">
                <div className="flex items-center justify-between text-[10.5px] text-[var(--fg-muted)]">
                  <span>Zoom línea de tiempo</span>
                  <span className="font-lcd">{Math.round(pxPerSec)}px/s</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ZoomOut className="w-3.5 h-3.5 text-[var(--fg-muted)]" />
                  <input
                    type="range"
                    min={20}
                    max={220}
                    value={pxPerSec}
                    onChange={(e) => setPxPerSec(Number(e.target.value))}
                    className="flex-1"
                  />
                  <ZoomIn className="w-3.5 h-3.5 text-[var(--fg-muted)]" />
                </div>
              </div>
            )}
          </div>

          <div className="w-[1px] h-4 bg-black mx-0.5" />

          {/* FCP Docked Filters, Effects, Transitions & Audio Browser Toggle Buttons */}
          <button
            type="button"
            onClick={() => {
              setHoverPackage(null);
              setDrawerKind((curr) => (curr === 'filter' ? null : 'filter'));
              setMobilePane('effects');
            }}
            title="Explorador de Filtros (57 · 19×3)"
            className={`h-6 px-1.5 rounded-[4px] flex items-center gap-1 text-[10.5px] font-medium cursor-pointer ${
              drawerKind === 'filter'
                ? 'bg-[#35549E] text-white'
                : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/10'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Filtros</span>
            <span className="text-[9.5px] opacity-75">57</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setHoverPackage(null);
              setDrawerKind((curr) => (curr === 'effect' ? null : 'effect'));
              setMobilePane('effects');
            }}
            title="Explorador de Efectos (47)"
            className={`h-6 px-1.5 rounded-[4px] flex items-center gap-1 text-[10.5px] font-medium cursor-pointer ${
              drawerKind === 'effect'
                ? 'bg-[#35549E] text-white'
                : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/10'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Efectos</span>
            <span className="text-[9.5px] opacity-75">47</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setHoverPackage(null);
              setDrawerKind((curr) => (curr === 'transition' ? null : 'transition'));
              setMobilePane('effects');
            }}
            title="Explorador de Transiciones (28)"
            className={`h-6 px-1.5 rounded-[4px] flex items-center gap-1 text-[10.5px] font-medium cursor-pointer ${
              drawerKind === 'transition'
                ? 'bg-[#35549E] text-white'
                : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/10'
            }`}
          >
            <Blend className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Transiciones</span>
            <span className="text-[9.5px] opacity-75">28</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setHoverPackage(null);
              setDrawerKind((curr) => (curr === 'audio' ? null : 'audio'));
              setMobilePane('effects');
            }}
            title="Explorador de Audio FX (25)"
            className={`h-6 px-1.5 rounded-[4px] flex items-center gap-1 text-[10.5px] font-medium cursor-pointer ${
              drawerKind === 'audio'
                ? 'bg-[#35549E] text-white'
                : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/10'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">Audio</span>
            <span className="text-[9.5px] opacity-75">25</span>
          </button>
          <button
            type="button"
            onClick={() => setCatalogueState({ open: true, kind: drawerKind ?? 'filter', tab: 'browse' })}
            title="Abrir catálogo completo en pantalla (3 columnas)"
            className="w-6 h-6 rounded-[4px] text-[var(--fg-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* BOTTOM SPLIT: MAGNETIC MULTI-TRACK TIMELINE | DOCKED EFFECTS & TRANSITIONS DRAWER */}
      {showTimeline && (
        <div className="h-60 sm:h-72 shrink-0 flex overflow-hidden">
          <div className={`flex-1 min-w-0 flex ${mobilePane === 'effects' ? 'hidden lg:flex' : 'flex'}`}>
            <Timeline
              project={project}
              position={position}
              selectedClipId={selectedClipId}
              selectedClipIds={selectedClipIds}
              showIndex={showIndex}
              toolMode={toolMode}
              skimmerEnabled={skimmerEnabled}
              snappingEnabled={snappingEnabled}
              pxPerSec={pxPerSec}
              onChangePxPerSec={setPxPerSec}
              onSkimTimeChange={setSkimTime}
              onClipContextMenu={openClipContextMenu}
              onTrackContextMenu={openTrackContextMenu}
              onSeek={(t) => {
                concatAudioEngine.unlock();
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                setPlaying(false);
                setPosition(t);
              }}
              onSelectClip={handleSelectClip}
              onSelectClips={handleSelectClips}
              onTrimClip={(clipId, newStart, newDur, newSrc) =>
                applyProject(concatEngine.trimClip(project.id, clipId, newStart, newDur, newSrc))
              }
              onMoveClip={(clipId, newStart, newTrackId) =>
                applyProject(concatEngine.moveClip(project.id, clipId, newStart, newTrackId))
              }
              onMoveClips={(clipIds, deltaTime, anchorClipId, anchorNewTrackId) =>
                applyProject(concatEngine.moveClipsDelta(project.id, clipIds, deltaTime, anchorClipId, anchorNewTrackId))
              }
              onSplitAtTime={handleSplitAt}
              onToggleTrackMute={(trackId) => applyProject(concatEngine.toggleTrackMute(project.id, trackId))}
              onToggleTrackLock={(trackId) => applyProject(concatEngine.toggleTrackLock(project.id, trackId))}
              onToggleTrackHidden={(trackId) => applyProject(concatEngine.toggleTrackHidden(project.id, trackId))}
              onAddMediaClick={() => mainMediaInputRef.current?.click()}
              onAddAudioClick={() => audioInputRef.current?.click()}
              onAddTitleClick={() => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                const res = concatEngine.addTextClip(project.id, position, 'TÍTULO');
                applyProject(res.project);
                if (res.clipId) {
                  handleSelectClip(res.clipId);
                  setShowInspector(true);
                  setInspectorTab('title');
                }
              }}
              onOpenTransitionAt={(trackId, at, existingId) => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                if (existingId) {
                  handleSelectClip(existingId);
                  setShowInspector(true);
                  setInspectorTab('title');
                } else {
                  const res = concatEngine.addTransitionClip(project.id, trackId, at);
                  applyProject(res.project);
                  if (res.clipId) {
                    handleSelectClip(res.clipId);
                    setShowInspector(true);
                    setInspectorTab('title');
                  }
                }
              }}
              onDropPackageOnClip={handleDropPackageOnClip}
              onDropPackageAbove={handlePlacePackageAbove}
              onDropTitleAt={(preset, at) => handleAddTitlePreset(preset, at)}
              onDropSoundEffectAt={(sfx, at) => {
                void handleAddSoundEffect(sfx, at);
              }}
              onDropMediaAt={(media, at, trackKind) => {
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                if (trackKind === 'video' && media.kind !== 'audio') {
                  const res = concatEngine.insertClipInPrimary(project.id, media, at);
                  applyProject(res.project);
                  if (res.clipId) handleSelectClip(res.clipId);
                  showToast(`Insertado: ${media.name}`);
                } else {
                  const res = concatEngine.addOverlayClip(project.id, media, at);
                  applyProject(res.project);
                  if (res.clipId) handleSelectClip(res.clipId);
                  showToast(`Añadido: ${media.name}`);
                }
              }}
            />
          </div>

          {(drawerKind !== null || mobilePane === 'effects') && (
            <div className={`${mobilePane === 'effects' ? 'flex w-full lg:w-auto' : 'hidden lg:flex'}`}>
              <EffectsDrawer
                mode={drawerKind ?? 'filter'}
                selectedClip={selectedClip}
                onModeChange={(k) => {
                  setHoverPackage(null);
                  setDrawerKind(k);
                }}
                onHoverPackage={setHoverPackage}
                onApplyPackage={handleApplyPackage}
                onPlacePackageAbove={(pkg) => handlePlacePackageAbove(pkg, position)}
                onOpenFullCatalogue={(kind, tab = 'browse') =>
                  setCatalogueState({ open: true, kind, tab })
                }
                onClose={() => {
                  setHoverPackage(null);
                  setDrawerKind(null);
                  if (mobilePane === 'effects') setMobilePane('viewer');
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Full Effects & Transitions Catalogue Modal */}
      <CatalogueSheet
        open={catalogueState.open}
        initialKind={catalogueState.kind}
        initialTab={catalogueState.tab}
        selectedClip={selectedClip}
        onClose={() => setCatalogueState((s) => ({ ...s, open: false }))}
        onApplyPackage={handleApplyPackage}
        onUpdateParam={(kind, appliedId, key, val) => {
          if (selectedClip) {
            applyProject(concatEngine.updatePackageParam(project.id, selectedClip.id, kind, appliedId, key, val));
          }
        }}
        onRemoveApplied={(kind, appliedId) => {
          if (selectedClip) {
            applyProject(concatEngine.removePackageFromClip(project.id, selectedClip.id, kind, appliedId));
          }
        }}
      />

      {/* Share / Master File Export Dialog */}
      <ExportSheet open={exportOpen} project={project} onClose={() => setExportOpen(false)} />

      {/* Nuevo Proyecto Modal inside FCP */}
      <ModalDialog open={newProjectOpen} title="Nuevo proyecto" onClose={() => setNewProjectOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const created = concatEngine.createProject(
              newProjName.trim() || `Proyecto ${allProjects.length + 1}`,
              newProjAspect.width,
              newProjAspect.height
            );
            setNewProjName('');
            setNewProjectOpen(false);
            switchProject(created.id);
            showToast(`Proyecto creado: ${created.name}`);
          }}
          className="flex flex-col gap-3.5"
        >
          <div>
            <label className="block text-[11px] font-medium text-[var(--fg-muted)] mb-1">
              Nombre del proyecto
            </label>
            <input
              type="text"
              autoFocus
              value={newProjName}
              onChange={(e) => setNewProjName(e.target.value)}
              placeholder="Proyecto sin título"
              className="w-full h-8 px-2.5 rounded-[4px] bg-[var(--well)] border border-white/15 text-xs text-[var(--fg)] focus:outline-none focus:border-[#0A84FF]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[var(--fg-muted)] mb-1.5">
              Formato de vídeo
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ASPECT_PRESETS.slice(0, 3).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setNewProjAspect(preset)}
                  className={`p-2 rounded-[4px] border text-center cursor-pointer ${
                    newProjAspect.id === preset.id
                      ? 'bg-[#35549E]/45 border-[#0A84FF] text-white'
                      : 'bg-[var(--well)] border-black text-[var(--fg-muted)] hover:text-white'
                  }`}
                >
                  <div className="text-xs font-bold">{preset.label}</div>
                  <div className="text-[10px] opacity-80">
                    {preset.width}×{preset.height}
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-black/80">
            <GhostButton onClick={() => setNewProjectOpen(false)}>Cancelar</GhostButton>
            <button
              type="submit"
              className="h-7 px-3 rounded-[5px] bg-[#0A84FF] hover:bg-[#2E97FF] text-white font-semibold text-[11.5px] cursor-pointer"
            >
              Aceptar
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Atajos de teclado Modal */}
      <ModalDialog open={shortcutsOpen} title="Atajos de Final Cut Pro" onClose={() => setShortcutsOpen(false)}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
          {[
            ['Espacio', 'Reproducir / Pausar'],
            ['A / B', 'Seleccionar / Cuchilla'],
            ['⌘B', 'Cortar clip en el cursor'],
            ['Q / W / E / D', 'Conectar / Insertar / Añadir / Sobrescribir'],
            ['S / N', 'Skimmer rojo / Ajuste magnético'],
            ['← / →', 'Fotograma anterior / siguiente'],
            ['⌘I / ⌘E', 'Importar / Compartir archivo'],
            ['⌘Z / ⇧⌘Z', 'Deshacer / Rehacer'],
            ['⌫', 'Eliminar clip seleccionado'],
          ].map(([k, desc]) => (
            <div key={k} className="flex items-center justify-between gap-2 py-1 border-b border-white/5">
              <span className="text-[var(--fg-muted)]">{desc}</span>
              <span className="px-1.5 py-0.5 rounded-[3px] bg-[var(--well)] border border-white/10 font-lcd text-[#669BFF]">
                {k}
              </span>
            </div>
          ))}
        </div>
      </ModalDialog>

      {/* Floating Right-Click Context Menu */}
      <ContextMenu
        open={contextMenu.open}
        x={contextMenu.x}
        y={contextMenu.y}
        items={contextMenu.items}
        onClose={() => setContextMenu((c) => ({ ...c, open: false }))}
      />

      {/* Acerca de Final Cut Pro Versión 11.0 (exact match to screenshot) */}
      {aboutOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAboutOpen(false)}
        >
          <div
            className="w-full max-w-[540px] rounded-[12px] bg-[#242426] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.8)] p-8 flex items-center gap-8 text-[#EBEBF0]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* macOS FCP Clapperboard Icon */}
            <div className="shrink-0 w-36 h-36 flex items-center justify-center select-none">
              <svg viewBox="0 0 128 128" className="w-32 h-32 drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]">
                <defs>
                  <linearGradient id="fcpRainbow" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFE600" />
                    <stop offset="30%" stopColor="#48E548" />
                    <stop offset="60%" stopColor="#00C4FF" />
                    <stop offset="85%" stopColor="#A64BFF" />
                    <stop offset="100%" stopColor="#FF2D55" />
                  </linearGradient>
                  <linearGradient id="fcpSlate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B3C42" />
                    <stop offset="100%" stopColor="#1A1B1F" />
                  </linearGradient>
                </defs>
                {/* Top Clapper Arm */}
                <g transform="rotate(-11 16 32)">
                  <rect x="14" y="14" width="100" height="17" rx="5" fill="url(#fcpSlate)" stroke="#555760" strokeWidth="1.5" />
                  <path d="M26 15 L36 15 L28 30 L18 30 Z" fill="#E5E5EA" />
                  <path d="M52 15 L62 15 L54 30 L44 30 Z" fill="#E5E5EA" />
                  <path d="M78 15 L88 15 L80 30 L70 30 Z" fill="#E5E5EA" />
                  <path d="M100 15 L110 15 L102 30 L92 30 Z" fill="#E5E5EA" />
                </g>
                {/* Main Body */}
                <rect x="14" y="34" width="100" height="80" rx="18" fill="url(#fcpSlate)" stroke="#555760" strokeWidth="1.5" />
                {/* Stationary Stripe Bar */}
                <path d="M16 36 H112 V52 H16 Z" fill="#232429" />
                <path d="M22 35 L32 35 L24 52 L16 52 Z" fill="#E5E5EA" />
                <path d="M48 35 L58 35 L50 52 L40 52 Z" fill="#E5E5EA" />
                <path d="M74 35 L84 35 L76 52 L66 52 Z" fill="#E5E5EA" />
                <path d="M98 35 L108 35 L100 52 L90 52 Z" fill="#E5E5EA" />
                {/* Rainbow Display Screen */}
                <rect x="21" y="56" width="86" height="50" rx="11" fill="url(#fcpRainbow)" stroke="#111114" strokeWidth="2" />
              </svg>
            </div>

            {/* Version & Copyright Copy */}
            <div className="flex-1 min-w-0">
              <div className="mb-3 text-[#CCCCCC]">
                <svg viewBox="0 0 24 28" className="w-6 h-7 fill-current">
                  <path d="M19.6 14.8c0-3.1 2.5-4.6 2.6-4.7-1.4-2.1-3.7-2.4-4.5-2.4-1.9-.2-3.7 1.1-4.7 1.1s-2.5-1.1-4.1-1.1c-2.1 0-4 1.2-5.1 3.1-2.2 3.8-.6 9.4 1.5 12.5 1 1.5 2.2 3.2 3.8 3.1 1.5-.1 2.1-1 4-1 1.8 0 2.4 1 4 1 1.7 0 2.7-1.5 3.7-3 1.2-1.7 1.7-3.4 1.7-3.5-.1 0-3.9-1.5-3.9-5zm-3.1-9.2c.9-1 1.4-2.5 1.3-4-1.2.1-2.8.8-3.6 1.8-.8.9-1.5 2.4-1.3 3.9 1.4.1 2.8-.7 3.6-1.7z" />
                </svg>
              </div>
              <h2 className="text-[28px] font-light tracking-tight text-white leading-none">Final Cut Pro</h2>
              <p className="text-[13px] text-[#AEAEB2] mt-2">Versión 11.0</p>
              <p className="text-[12px] text-[#AEAEB2] mt-5">Validando Audio Units…</p>
              <p className="text-[11px] text-[#8E8E93] mt-3 leading-relaxed">
                © 2001-2024 Apple Inc. Todos los derechos reservados. Apple, el logotipo de Apple y Final Cut Pro son
                marcas comerciales de Apple Inc., registradas en EE. UU. y en otros países.
              </p>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setAboutOpen(false)}
                  className="h-7 px-4 rounded-[5px] bg-[#3A3A40] hover:bg-[#484850] text-white text-[11.5px] font-medium cursor-pointer"
                >
                  Aceptar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Renombrar clip Modal */}
      <ModalDialog
        open={Boolean(renameModal)}
        title="Renombrar clip"
        onClose={() => setRenameModal(null)}
      >
        {renameModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyProject(concatEngine.renameClip(project.id, renameModal.clipId, renameModal.value));
              setRenameModal(null);
              showToast('Clip renombrado');
            }}
            className="flex flex-col gap-3"
          >
            <input
              type="text"
              autoFocus
              value={renameModal.value}
              onChange={(e) => setRenameModal({ ...renameModal, value: e.target.value })}
              className="w-full h-8 px-2.5 rounded-[4px] bg-[var(--well)] border border-white/15 text-xs text-[var(--fg)] focus:outline-none focus:border-[#0A84FF]"
            />
            <div className="flex justify-end gap-2">
              <GhostButton onClick={() => setRenameModal(null)}>Cancelar</GhostButton>
              <button
                type="submit"
                className="h-7 px-3 rounded-[5px] bg-[#0A84FF] hover:bg-[#2E97FF] text-white font-semibold text-[11.5px] cursor-pointer"
              >
                Guardar
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* Cambiar duración Modal */}
      <ModalDialog
        open={Boolean(durationModal)}
        title="Cambiar duración del clip"
        onClose={() => setDurationModal(null)}
      >
        {durationModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number.parseFloat(durationModal.seconds.replace(',', '.'));
              if (Number.isFinite(parsed) && parsed > 0) {
                applyProject(concatEngine.setClipDuration(project.id, durationModal.clipId, parsed));
                showToast(`Duración ajustada a ${parsed.toFixed(2)}s`);
              }
              setDurationModal(null);
            }}
            className="flex flex-col gap-3"
          >
            <label className="text-[11px] text-[var(--fg-muted)]">Duración en segundos</label>
            <input
              type="number"
              step="0.1"
              min="0.2"
              autoFocus
              value={durationModal.seconds}
              onChange={(e) => setDurationModal({ ...durationModal, seconds: e.target.value })}
              className="w-full h-8 px-2.5 rounded-[4px] bg-[var(--well)] border border-white/15 text-xs text-[var(--fg)] font-lcd focus:outline-none focus:border-[#0A84FF]"
            />
            <div className="flex justify-end gap-2">
              <GhostButton onClick={() => setDurationModal(null)}>Cancelar</GhostButton>
              <button
                type="submit"
                className="h-7 px-3 rounded-[5px] bg-[#0A84FF] hover:bg-[#2E97FF] text-white font-semibold text-[11.5px] cursor-pointer"
              >
                Aplicar
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* Fullscreen Viewer */}
      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="h-10 px-4 bg-[#18181B] border-b border-black flex items-center justify-between">
            <span className="text-xs font-semibold text-white flex items-center gap-2">
              <Film className="w-3.5 h-3.5 text-[#0A84FF]" /> {project.name}
            </span>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="w-7 h-7 rounded-[4px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <PreviewCanvas
            project={project}
            position={position}
            playing={playing}
            selectedClipId={null}
            skimTime={skimmerEnabled ? skimTime : null}
            hoverPackage={hoverPackage}
            hoverTitle={hoverTitle}
            browserPreviewMedia={activeViewerMedia}
            browserPreviewRatio={hoverBrowserRatio}
            transformActive={false}
            showSafeZones={showSafeZones}
            onSelectClip={() => {}}
            onUpdateTransform={() => {}}
            onEditTextInline={() => {}}
            onContextMenuCanvas={openViewerContextMenu}
          />
          <div className="h-12 px-6 bg-[#18181B] border-t border-black flex items-center justify-center gap-4">
            <span className="text-xs text-[#59AEFF] font-lcd">{formatSmpteTimecode(position)}</span>
            <button
              type="button"
              onClick={() => {
                concatAudioEngine.unlock();
                setBrowserPreviewMedia(null);
                setHoverPreviewMedia(null);
                setPlaying((p) => !p);
              }}
              className="w-8 h-8 rounded-full bg-[#0A84FF] text-white flex items-center justify-center cursor-pointer"
            >
              {playing ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>
            <span className="text-xs text-[var(--fg-dim)] font-lcd">{formatSmpteTimecode(project.duration)}</span>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-3 py-1 rounded-[5px] bg-[#242428] border border-white/15 text-[11px] font-medium text-white shadow-xl pointer-events-none flex items-center gap-1.5">
          <LayoutGrid className="w-3 h-3 text-[#669BFF]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
