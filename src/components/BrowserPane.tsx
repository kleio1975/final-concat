import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Film,
  Folder,
  GripVertical,
  Layers,
  Mic,
  Music,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  Square,
  Star,
  Sun,
  Type,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  SOUND_CATEGORIES,
  SOUND_EFFECT_PRESETS,
  TITLE_CATEGORIES,
  TITLE_PRESETS,
  type SoundCategory,
  type SoundEffectPreset,
  type TitleCategory,
  type TitlePreset,
} from '../data/titlesAndSounds';
import { browserMedia } from '../engine/browserMedia';
import { clearActiveDrag, writeDragData } from '../engine/dragBridge';
import type { CaptionSegment, MediaInfo, ProjectSummary, ProjectView } from '../types/concat';
import {
  STICKER_LOOKS,
  TEXT_COLOR_SWATCHES,
  formatShortTimecode,
  formatSmpteTimecode,
  generateId,
} from '../utils/timecode';
import { AccentButton } from './UiPrimitives';

export type BrowserTab = 'media' | 'titles' | 'audio';
type SmartCollection = 'event' | 'favorites' | 'stills' | 'projects' | 'audio' | 'videos';

interface BrowserPaneProps {
  project: ProjectView;
  allProjects: ProjectSummary[];
  position: number;
  activeTab: BrowserTab;
  selectedBrowserMediaId: string | null;
  onSelectBrowserMedia: (mediaId: string | null) => void;
  onPreviewBrowserMedia?: (media: MediaInfo) => void;
  onTabChange: (tab: BrowserTab) => void;
  onSwitchProject: (projectId: string) => void;
  onNewProject: () => void;
  onImportMainClick: () => void;
  onImportAudioClick: () => void;
  onAppendMediaToStoryline: (media: MediaInfo) => void;
  onConnectMediaAbove: (media: MediaInfo) => void;
  onAddTitle: (preset: TitlePreset | { content: string; fontSize: number; color: string; offsetY: number }) => void;
  onHoverTitle?: (preset: TitlePreset | null) => void;
  onAddSticker: (shapeKind: string, fill: string) => void;
  onAddAdjustmentLayer: () => void;
  onPlaceCaptions: (segments: CaptionSegment[], color: string) => void;
  onAddGeneratedAudio: (media: MediaInfo) => void;
  onAddSoundEffect?: (preset: SoundEffectPreset) => void;
  onHoverPreviewMedia?: (media: MediaInfo | null, ratio?: number) => void;
  onMediaContextMenu?: (e: React.MouseEvent, media: MediaInfo) => void;
}

export const BrowserPane: React.FC<BrowserPaneProps> = ({
  project,
  allProjects,
  position,
  activeTab,
  selectedBrowserMediaId,
  onSelectBrowserMedia,
  onPreviewBrowserMedia,
  onTabChange,
  onSwitchProject,
  onNewProject,
  onImportMainClick,
  onImportAudioClick,
  onAppendMediaToStoryline,
  onConnectMediaAbove,
  onAddTitle,
  onHoverTitle,
  onAddSticker,
  onAddAdjustmentLayer,
  onPlaceCaptions,
  onAddGeneratedAudio,
  onAddSoundEffect,
  onHoverPreviewMedia,
  onMediaContextMenu,
}) => {
  const [collection, setCollection] = useState<SmartCollection>('event');
  const [titleSection, setTitleSection] = useState<TitleCategory | 'Generadores' | 'Subtítulos'>('Todos');
  const [soundSection, setSoundSection] = useState<SoundCategory | 'Herramientas'>('Todos');
  const [playingSfxId, setPlayingSfxId] = useState<string | null>(null);
  const [libOpen, setLibOpen] = useState(true);
  const [smartOpen, setSmartOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [clipsOpen, setClipsOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [hoverSkimRatio, setHoverSkimRatio] = useState<{ id: string; ratio: number } | null>(null);

  const [generatorColor, setGeneratorColor] = useState('#0A84FF');
  const [capStep, setCapStep] = useState<'setup' | 'hearing' | 'review'>('setup');
  const [capSegments, setCapSegments] = useState<CaptionSegment[]>([]);
  const [capColor, setCapColor] = useState('#FFFFFF');
  const [speechText, setSpeechText] = useState('Cada fotograma cuenta en la línea de tiempo magnética.');
  const [speechBusy, setSpeechBusy] = useState(false);

  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recError, setRecError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const recChunksRef = useRef<BlobPart[]>([]);

  useEffect(() => {
    return () => {
      browserMedia.stopSoundPreview();
      if (recTimerRef.current) window.clearInterval(recTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const filteredTitles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TITLE_PRESETS.filter((t) => {
      if (titleSection !== 'Todos' && titleSection !== 'Generadores' && titleSection !== 'Subtítulos') {
        if (t.category !== titleSection) return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [titleSection, query]);

  const filteredSounds = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SOUND_EFFECT_PRESETS.filter((s) => {
      if (soundSection !== 'Todos' && soundSection !== 'Herramientas' && s.category !== soundSection) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [soundSection, query]);

  const filteredMedia = useMemo(() => {
    const q = query.trim().toLowerCase();
    return project.media.filter((m) => {
      if (collection === 'stills' && m.kind !== 'image') return false;
      if (collection === 'audio' && m.kind !== 'audio') return false;
      if (collection === 'videos' && m.kind !== 'video') return false;
      if (collection === 'projects') return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q);
    });
  }, [project.media, collection, query]);

  const selectedMediaObj = project.media.find((m) => m.id === selectedBrowserMediaId) ?? null;

  const startTranscribe = () => {
    setCapStep('hearing');
    setTimeout(() => {
      const videoClips = project.clips.filter((c) => c.kind === 'video' || c.kind === 'audio');
      const totalDur = Math.max(4, project.duration);
      const generated: CaptionSegment[] =
        videoClips.length > 0
          ? [
              { id: generateId('cap'), start: 0.2, end: Math.min(2.4, totalDur), text: 'Cada escena mantiene el ritmo.' },
              {
                id: generateId('cap'),
                start: Math.min(2.6, totalDur * 0.4),
                end: Math.min(5.2, totalDur * 0.85),
                text: 'Edición precisa en la línea magnética.',
              },
              ...(totalDur > 5.5
                ? [{ id: generateId('cap'), start: 5.4, end: Math.min(totalDur, 8.0), text: 'Exportación limpia en un clic.' }]
                : []),
            ]
          : [
              { id: generateId('cap'), start: 0, end: 2.2, text: 'Inicio del montaje principal.' },
              { id: generateId('cap'), start: 2.3, end: 4.5, text: 'Subtítulos sincronizados al audio.' },
            ];
      setCapSegments(generated);
      setCapStep('review');
    }, 550);
  };

  const handleSpeak = async () => {
    if (!speechText.trim() || speechBusy) return;
    setSpeechBusy(true);
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(speechText.trim());
        u.lang = 'es-ES';
        window.speechSynthesis.speak(u);
      }
      const { media } = await browserMedia.synthesizeSpeechAudio(speechText.trim());
      onAddGeneratedAudio(media);
    } finally {
      setSpeechBusy(false);
    }
  };

  const startRec = async () => {
    setRecError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recChunksRef.current.push(ev.data);
      };
      const startedAt = Date.now();
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const dur = Math.max(0.6, (Date.now() - startedAt) / 1000);
        const blob = new Blob(recChunksRef.current, { type: 'audio/webm' });
        const media = await browserMedia.importAudioBlob(blob, `Locución ${formatShortTimecode(position)}`, dur);
        onAddGeneratedAudio(media);
        setRecording(false);
        setRecSeconds(0);
      };
      mediaRecorderRef.current = recorder;
      recorder.start(100);
      setRecording(true);
      setRecSeconds(0);
      recTimerRef.current = window.setInterval(() => {
        setRecSeconds((s) => s + 0.1);
      }, 100);
    } catch {
      setRecError('Micrófono no disponible en este navegador.');
    }
  };

  const stopRec = () => {
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <aside className="w-full lg:w-[420px] xl:w-[465px] shrink-0 bg-[#141416] border-r border-black flex flex-col min-h-0 select-none">
      {/* Main Split inside Browser: Left Libraries Tree + Right Browser Content */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT COLUMN: Libraries & Smart Collections Sidebar (exact match to FCP screenshot) */}
        <div className="w-[172px] sm:w-[186px] shrink-0 bg-[#1A1A1D] border-r border-black flex flex-col min-h-0">
          {/* Top-Left 3 Micro Sidebar Mode Icons (Libraries / Photos & Audio / Titles & Generators) */}
          <div className="h-7 px-2 border-b border-black flex items-center justify-between gap-1 bg-[#1E1E22] shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onTabChange('media')}
                title="Bibliotecas y Multimedia"
                className={`w-6 h-5 rounded-[3px] flex items-center justify-center cursor-pointer ${
                  activeTab === 'media' ? 'bg-[#35549E] text-white' : 'text-[var(--fg-muted)] hover:text-white'
                }`}
              >
                <Clapperboard className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onTabChange('audio')}
                title="Fotos, Música y Locución"
                className={`w-6 h-5 rounded-[3px] flex items-center justify-center cursor-pointer ${
                  activeTab === 'audio' ? 'bg-[#35549E] text-white' : 'text-[var(--fg-muted)] hover:text-white'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onTabChange('titles')}
                title="Títulos, Subtítulos y Generadores"
                className={`w-6 h-5 rounded-[3px] flex items-center justify-center cursor-pointer ${
                  activeTab === 'titles' ? 'bg-[#35549E] text-white' : 'text-[var(--fg-muted)] hover:text-white'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={onImportMainClick}
              title="Importar multimedia (⌘I)"
              className="w-5 h-5 rounded-[3px] text-[var(--fg-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Left Tree: Libraries for 'media', Sound Categories for 'audio', Title Categories for 'titles' */}
          <div className="flex-1 overflow-y-auto py-1.5 text-[11px]">
            {activeTab === 'media' && (
              <>
                <button
                  type="button"
                  onClick={() => setLibOpen((v) => !v)}
                  className="w-full px-1.5 py-1 flex items-center gap-1 text-left font-medium text-[#E5E5EA] hover:bg-white/5 cursor-pointer"
                >
                  {libOpen ? <ChevronDown className="w-3 h-3 text-[var(--fg-dim)] shrink-0" /> : <ChevronRight className="w-3 h-3 text-[var(--fg-dim)] shrink-0" />}
                  <span className="w-3.5 h-3.5 rounded-[2px] bg-[#2D2D32] border border-white/15 flex items-center justify-center text-[8px] shrink-0">
                    ⊞
                  </span>
                  <span className="truncate">Biblioteca Final Cut</span>
                </button>

                {libOpen && (
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setSmartOpen((v) => !v)}
                      className="w-full pl-4 pr-1.5 py-1 flex items-center gap-1.5 text-left text-[#E5E5EA] hover:bg-white/5 cursor-pointer"
                    >
                      {smartOpen ? <ChevronDown className="w-3 h-3 text-[var(--fg-dim)] shrink-0" /> : <ChevronRight className="w-3 h-3 text-[var(--fg-dim)] shrink-0" />}
                      <Folder className="w-3.5 h-3.5 text-[#5AC8FA] shrink-0" />
                      <span className="truncate">Colecciones inteligentes</span>
                    </button>

                    {smartOpen && (
                      <div className="flex flex-col">
                        {([
                          ['favorites', 'Favoritos'],
                          ['stills', 'Imágenes fijas'],
                          ['projects', 'Proyectos'],
                          ['audio', 'Solo audio'],
                          ['videos', 'Todos los vídeos'],
                        ] as [SmartCollection, string][]).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              onTabChange('media');
                              setCollection(id);
                            }}
                            className={`w-full pl-8 pr-2 py-1 flex items-center gap-1.5 text-left cursor-pointer ${
                              collection === id
                                ? 'bg-[#35549E] text-white'
                                : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <Sun className="w-3 h-3 shrink-0 opacity-80" />
                            <span className="truncate">{label}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Active Event */}
                    <button
                      type="button"
                      onClick={() => {
                        onTabChange('media');
                        setCollection('event');
                      }}
                      className={`w-full pl-4 pr-2 py-1 mt-0.5 flex items-center gap-1.5 text-left cursor-pointer ${
                        collection === 'event'
                          ? 'bg-[#3A3A3F] text-white font-medium'
                          : 'text-[var(--fg)] hover:bg-white/5'
                      }`}
                    >
                      <Star className="w-3 h-3 text-[var(--fg-muted)] fill-current shrink-0" />
                      <span className="truncate">{project.name}</span>
                    </button>
                  </div>
                )}
              </>
            )}

            {activeTab === 'titles' && (
              <div className="flex flex-col">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--fg-dim)]">
                  Títulos ({TITLE_PRESETS.length})
                </div>
                {TITLE_CATEGORIES.map((cat) => {
                  const count =
                    cat === 'Todos'
                      ? TITLE_PRESETS.length
                      : TITLE_PRESETS.filter((t) => t.category === cat).length;
                  const active = titleSection === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTitleSection(cat)}
                      className={`w-full px-3 py-1 flex items-center justify-between gap-1 text-left cursor-pointer ${
                        active ? 'bg-[#35549E] text-white font-medium' : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      <span className="text-[9.5px] opacity-70 font-lcd">{count}</span>
                    </button>
                  );
                })}
                <div className="my-1.5 border-t border-white/10" />
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--fg-dim)]">
                  Generadores
                </div>
                <button
                  type="button"
                  onClick={() => setTitleSection('Generadores')}
                  className={`w-full px-3 py-1 flex items-center justify-between text-left cursor-pointer ${
                    titleSection === 'Generadores'
                      ? 'bg-[#35549E] text-white font-medium'
                      : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="truncate">Fondos y Formas</span>
                  <span className="text-[9.5px] opacity-70 font-lcd">{STICKER_LOOKS.length + 1}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTitleSection('Subtítulos')}
                  className={`w-full px-3 py-1 flex items-center justify-between text-left cursor-pointer ${
                    titleSection === 'Subtítulos'
                      ? 'bg-[#35549E] text-white font-medium'
                      : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="truncate">Subtítulos automáticos</span>
                  <span className="text-[9.5px] opacity-70 font-lcd">IA</span>
                </button>
              </div>
            )}

            {activeTab === 'audio' && (
              <div className="flex flex-col">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--fg-dim)]">
                  Efectos de sonido ({SOUND_EFFECT_PRESETS.length})
                </div>
                {SOUND_CATEGORIES.map((cat) => {
                  const count =
                    cat === 'Todos'
                      ? SOUND_EFFECT_PRESETS.length
                      : SOUND_EFFECT_PRESETS.filter((s) => s.category === cat).length;
                  const active = soundSection === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSoundSection(cat)}
                      className={`w-full px-3 py-1 flex items-center justify-between gap-1 text-left cursor-pointer ${
                        active ? 'bg-[#35549E] text-white font-medium' : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      <span className="text-[9.5px] opacity-70 font-lcd">{count}</span>
                    </button>
                  );
                })}
                <div className="my-1.5 border-t border-white/10" />
                <button
                  type="button"
                  onClick={() => setSoundSection('Herramientas')}
                  className={`w-full px-3 py-1 flex items-center justify-between text-left cursor-pointer ${
                    soundSection === 'Herramientas'
                      ? 'bg-[#35549E] text-white font-medium'
                      : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="truncate">Locución y Música</span>
                  <Mic className="w-3 h-3 opacity-75 shrink-0" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN OF BROWSER: Event Clips + Projects / Titles / Audio */}
        <div className="flex-1 min-w-0 bg-[#141416] flex flex-col min-h-0">
          {/* Small search / filter header */}
          <div className="h-7 px-2 bg-[#1A1A1D] border-b border-black flex items-center gap-1.5 shrink-0">
            <Search className="w-3 h-3 text-[var(--fg-dim)] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeTab === 'titles'
                  ? 'Buscar títulos y generadores...'
                  : activeTab === 'audio'
                  ? 'Buscar efectos de sonido...'
                  : 'Buscar en el evento...'
              }
              className="bg-transparent text-[11px] text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none w-full"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="text-[var(--fg-dim)] hover:text-white cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-3">
            {activeTab === 'media' && (
              <>
                {/* Proyectos Group (with Clapperboard Slate Card like FCP screenshot) */}
                {(collection === 'event' || collection === 'projects') && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setProjectsOpen((v) => !v)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-[var(--fg)] cursor-pointer"
                      >
                        {projectsOpen ? <ChevronDown className="w-3 h-3 text-[var(--fg-dim)]" /> : <ChevronRight className="w-3 h-3 text-[var(--fg-dim)]" />}
                        <span>Proyectos</span>
                        <span className="text-[var(--fg-dim)] font-normal">({allProjects.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={onNewProject}
                        title="Nuevo proyecto"
                        className="text-[10px] text-[#59AEFF] hover:underline cursor-pointer"
                      >
                        + Nuevo
                      </button>
                    </div>

                    {projectsOpen && (
                      <div className="flex flex-col gap-1.5 pl-1">
                        {allProjects.map((p) => {
                          const isCurrent = p.id === project.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => onSwitchProject(p.id)}
                              className={`flex items-start gap-2.5 p-1.5 rounded-[4px] text-left transition-colors cursor-pointer ${
                                isCurrent ? 'bg-white/5 ring-1 ring-[#FFCC00]/60' : 'hover:bg-white/5'
                              }`}
                            >
                              {/* Authentic FCP Clapperboard Thumbnail */}
                              <div className="w-[82px] h-[52px] rounded-[2px] bg-[#222226] border border-white/10 overflow-hidden flex flex-col shrink-0">
                                <div
                                  className="h-2.5 w-full"
                                  style={{
                                    backgroundImage:
                                      'repeating-linear-gradient(125deg, #B5B5BC 0px, #B5B5BC 5px, #25252A 5px, #25252A 10px)',
                                  }}
                                />
                                <div className="flex-1 flex items-center justify-center overflow-hidden bg-[#19191D]">
                                  {p.thumbnail ? (
                                    <img src={p.thumbnail} alt={p.name} className="w-full h-full object-cover opacity-80" />
                                  ) : (
                                    <Clapperboard className="w-4 h-4 text-white/25" />
                                  )}
                                </div>
                              </div>
                              <div className="min-w-0 flex-1 pt-0.5">
                                <div className="text-[11px] font-medium text-[#E5E5EA] truncate">{p.name}</div>
                                <div className="text-[10px] text-[var(--fg-dim)] font-lcd mt-0.5">
                                  {new Date(p.updatedAt).toLocaleDateString()}
                                </div>
                                <div className="text-[10px] text-[var(--fg-muted)] font-lcd">
                                  {formatSmpteTimecode(p.duration)}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Clips del Evento (Filmstrip Grid with Red/Yellow hover skimmer like FCP screenshot) */}
                {collection !== 'projects' && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setClipsOpen((v) => !v)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-[var(--fg)] cursor-pointer"
                      >
                        {clipsOpen ? <ChevronDown className="w-3 h-3 text-[var(--fg-dim)]" /> : <ChevronRight className="w-3 h-3 text-[var(--fg-dim)]" />}
                        <span>Clips del evento</span>
                        <span className="text-[var(--fg-dim)] font-normal">({filteredMedia.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={onImportMainClick}
                        className="text-[10px] text-[#59AEFF] hover:underline cursor-pointer flex items-center gap-0.5"
                      >
                        <Upload className="w-2.5 h-2.5" /> Importar
                      </button>
                    </div>

                    {clipsOpen && (
                      filteredMedia.length === 0 ? (
                        <div className="py-6 px-2 rounded-[4px] border border-dashed border-white/10 text-center flex flex-col items-center gap-2">
                          <span className="text-[11px] text-[var(--fg-dim)]">Sin multimedia en esta vista</span>
                          <AccentButton onClick={onImportMainClick}>
                            <Upload className="w-3 h-3" /> Importar clips
                          </AccentButton>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 pl-1">
                          {filteredMedia.map((m) => {
                            const selected = selectedBrowserMediaId === m.id;
                            const isHovering = hoverSkimRatio?.id === m.id;
                            return (
                              <div
                                key={m.id}
                                draggable
                                onDragStart={(e) => writeDragData(e.dataTransfer, { kind: 'media', data: m })}
                                onDragEnd={() => clearActiveDrag()}
                                onClick={() => {
                                  onSelectBrowserMedia(m.id);
                                  onPreviewBrowserMedia?.(m);
                                }}
                                onDoubleClick={() => onAppendMediaToStoryline(m)}
                                onContextMenu={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  onSelectBrowserMedia(m.id);
                                  onMediaContextMenu?.(e, m);
                                }}
                                onMouseMove={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                                  setHoverSkimRatio({ id: m.id, ratio });
                                  onHoverPreviewMedia?.(m, ratio);
                                }}
                                onMouseLeave={() => {
                                  setHoverSkimRatio(null);
                                  onHoverPreviewMedia?.(null);
                                }}
                                className="group flex flex-col gap-1 cursor-pointer"
                              >
                                <div
                                  className={`relative aspect-video rounded-[2px] overflow-hidden bg-[#0D0D0F] border ${
                                    selected ? 'border-[#FFCC00] ring-1 ring-[#FFCC00]' : 'border-white/15 hover:border-white/35'
                                  }`}
                                >
                                  {/* Green favorite stripe along top edge like FCP */}
                                  <div className="absolute inset-x-0 top-0 h-[2px] bg-[#30D158]/80 z-10" />

                                  {m.thumbnail ? (
                                    <img src={m.thumbnail} alt={m.name} className="w-full h-full object-cover" />
                                  ) : m.kind === 'audio' ? (
                                    <div className="w-full h-full bg-[#113122] px-1.5 flex items-end gap-[1.5px] py-2">
                                      {(m.peaks ?? [0.4, 0.7, 0.5, 0.9, 0.6, 0.35, 0.8]).slice(0, 18).map((pk, idx) => (
                                        <div
                                          key={idx}
                                          className="flex-1 bg-[#30D158] rounded-t-[1px]"
                                          style={{ height: `${Math.round(pk * 82)}%` }}
                                        />
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-[#1F3A5F] to-[#111824] flex items-center justify-center">
                                      <Film className="w-5 h-5 text-[#5AC8FA]/70" />
                                    </div>
                                  )}

                                  {/* Red FCP Hover Skimmer line inside browser thumbnail */}
                                  {isHovering && (
                                    <div
                                      className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-[#FF3B30] z-20"
                                      style={{ left: `${hoverSkimRatio.ratio * 100}%` }}
                                    />
                                  )}

                                  {/* Quick Add / Connect Hover Controls */}
                                  <div className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 z-20">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onAppendMediaToStoryline(m);
                                      }}
                                      title="Añadir al argumento principal (E)"
                                      className="h-5 px-1.5 rounded-[2px] bg-[#0A84FF] text-white text-[9px] font-bold cursor-pointer shadow"
                                    >
                                      + E
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onConnectMediaAbove(m);
                                      }}
                                      title="Conectar al cursor (Q)"
                                      className="h-5 px-1.5 rounded-[2px] bg-[#2A2A2E] text-white text-[9px] font-bold border border-white/20 cursor-pointer shadow"
                                    >
                                      Q
                                    </button>
                                  </div>
                                </div>
                                <div className="text-[10px] text-[var(--fg-muted)] truncate text-center px-0.5">
                                  {m.name}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )
                    )}
                  </div>
                )}
              </>
            )}

            {activeTab === 'titles' && (
              <div className="flex flex-col gap-3">
                {titleSection !== 'Generadores' && titleSection !== 'Subtítulos' && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-semibold text-[var(--fg)]">
                        {titleSection === 'Todos' ? 'Todos los títulos' : titleSection}
                      </span>
                      <span className="text-[10px] text-[var(--fg-dim)] font-lcd">
                        {filteredTitles.length} ítems
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {filteredTitles.map((preset) => (
                        <div
                          key={preset.id}
                          draggable
                          onDragStart={(e) => writeDragData(e.dataTransfer, { kind: 'title', data: preset })}
                          onDragEnd={() => clearActiveDrag()}
                          onMouseEnter={() => onHoverTitle?.(preset)}
                          onMouseLeave={() => onHoverTitle?.(null)}
                          onClick={() => {
                            onHoverTitle?.(null);
                            onAddTitle(preset);
                          }}
                          title={`${preset.name} — ${preset.description} (Clic o arrastra a la línea de tiempo)`}
                          className="group flex flex-col gap-1 cursor-grab active:cursor-grabbing"
                        >
                          <div className="relative aspect-video rounded-[3px] overflow-hidden border border-black group-hover:border-[#0A84FF] bg-[#0B0B0E] flex items-center justify-center p-1.5">
                            <img
                              src="/assets/fcp_sample_a.jpg"
                              alt=""
                              draggable={false}
                              className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 transition-opacity"
                            />
                            <div
                              className="relative z-10 w-full px-1 flex flex-col justify-center"
                              style={{
                                alignItems:
                                  preset.align === 'left'
                                    ? 'flex-start'
                                    : preset.align === 'right'
                                    ? 'flex-end'
                                    : 'center',
                                transform: `translateY(${Math.round((preset.offsetY ?? 0) * 26)}px)`,
                              }}
                            >
                              <div
                                className="max-w-full truncate px-1.5 py-0.5 rounded-[2px] leading-tight"
                                style={{
                                  color: preset.color,
                                  fontWeight: preset.fontWeight,
                                  fontFamily: preset.fontFamily ?? 'inherit',
                                  fontSize: `${Math.max(9, Math.min(14, Math.round(preset.fontSize / 5.2)))}px`,
                                  letterSpacing: preset.letterSpacing ? `${Math.min(3, preset.letterSpacing / 3)}px` : undefined,
                                  backgroundColor: preset.background ?? 'transparent',
                                  textShadow: preset.shadow === false ? 'none' : '0 1px 4px rgba(0,0,0,0.9)',
                                }}
                              >
                                {preset.content.split('\n')[0]}
                              </div>
                            </div>
                            <span className="opacity-0 group-hover:opacity-100 absolute top-1 right-1 w-4 h-4 rounded-[2px] bg-[#0A84FF] text-white flex items-center justify-center shadow z-20">
                              <Plus className="w-3 h-3" />
                            </span>
                          </div>
                          <div className="text-[10px] text-[var(--fg)] group-hover:text-white truncate text-center px-0.5">
                            {preset.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {(titleSection === 'Todos' || titleSection === 'Generadores') && (
                  <div className="pt-2 border-t border-black flex flex-col gap-1.5">
                    <div className="text-[10.5px] font-semibold text-[var(--fg)]">Generadores y Formas</div>
                    <button
                      type="button"
                      onClick={onAddAdjustmentLayer}
                      className="p-2 rounded-[4px] bg-[#1C1C20] hover:bg-[#26262C] border border-black text-left flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-[3px] bg-[#48215E] text-[#E6B8FF] flex items-center justify-center">
                          <Layers className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold text-[var(--fg)]">Capa de ajuste</div>
                          <div className="text-[10px] text-[var(--fg-dim)]">Aplicar color o FX a todas las pistas</div>
                        </div>
                      </div>
                      <Plus className="w-3.5 h-3.5 text-[var(--fg-muted)]" />
                    </button>

                    <div className="flex items-center gap-1 py-1 overflow-x-auto no-scrollbar">
                      {TEXT_COLOR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setGeneratorColor(hex)}
                          className={`w-4 h-4 rounded-full border shrink-0 cursor-pointer ${
                            generatorColor === hex ? 'border-white scale-110' : 'border-white/20'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {STICKER_LOOKS.map((look) => (
                        <button
                          key={look.id}
                          type="button"
                          onClick={() => onAddSticker(look.id, generatorColor)}
                          title={look.name}
                          className="h-9 rounded-[3px] bg-[#1C1C20] hover:bg-[#28282E] border border-black flex items-center justify-center cursor-pointer"
                        >
                          <svg viewBox="0 0 24 24" className="w-4 h-4">
                            <path
                              d={look.path}
                              fill={look.fill ? generatorColor : 'none'}
                              stroke={look.stroke ? generatorColor : 'none'}
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(titleSection === 'Todos' || titleSection === 'Subtítulos') && (
                  <div className="pt-2 border-t border-black flex flex-col gap-2">
                    <div className="text-[10.5px] font-semibold text-[var(--fg)] flex items-center gap-1.5">
                      <Captions className="w-3.5 h-3.5 text-[#0A84FF]" /> Subtítulos automáticos
                    </div>
                    {capStep === 'setup' && (
                      <AccentButton onClick={startTranscribe}>
                        <Sparkles className="w-3 h-3" /> Generar subtítulos
                      </AccentButton>
                    )}
                    {capStep === 'hearing' && (
                      <div className="text-[11px] text-[#5AC8FA] py-2">Analizando pistas de audio…</div>
                    )}
                    {capStep === 'review' && (
                      <div className="flex flex-col gap-1.5">
                        {capSegments.map((seg, i) => (
                          <div key={seg.id} className="flex items-center gap-1.5">
                            <span className="text-[9.5px] font-lcd text-[var(--fg-dim)] w-12 shrink-0">
                              {formatShortTimecode(seg.start)}
                            </span>
                            <input
                              type="text"
                              value={seg.text}
                              onChange={(e) => {
                                const next = [...capSegments];
                                next[i] = { ...seg, text: e.target.value };
                                setCapSegments(next);
                              }}
                              className="flex-1 h-6 px-1.5 rounded-[3px] bg-[#1C1C20] border border-white/10 text-[11px] text-[var(--fg)]"
                            />
                          </div>
                        ))}
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-1">
                            {TEXT_COLOR_SWATCHES.slice(0, 5).map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setCapColor(c)}
                                className={`w-4 h-4 rounded-full border ${
                                  capColor === c ? 'border-[#0A84FF]' : 'border-white/25'
                                }`}
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                          <AccentButton
                            onClick={() => {
                              onPlaceCaptions(capSegments, capColor);
                              setCapStep('setup');
                            }}
                          >
                            Insertar en pista
                          </AccentButton>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'audio' && (
              <div className="flex flex-col gap-2.5">
                {soundSection !== 'Herramientas' && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-semibold text-[var(--fg)]">
                        {soundSection === 'Todos' ? 'Todos los efectos de sonido' : soundSection}
                      </span>
                      <span className="text-[10px] text-[var(--fg-dim)] font-lcd">
                        {filteredSounds.length} sonidos
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      {filteredSounds.map((sfx) => {
                        const isPlaying = playingSfxId === sfx.id;
                        return (
                          <div
                            key={sfx.id}
                            draggable
                            onDragStart={(e) => writeDragData(e.dataTransfer, { kind: 'sfx', data: sfx })}
                            onDragEnd={() => clearActiveDrag()}
                            onClick={() => {
                              const started = browserMedia.previewSoundEffect(sfx, () => {
                                setPlayingSfxId((curr) => (curr === sfx.id ? null : curr));
                              });
                              setPlayingSfxId(started ? sfx.id : null);
                            }}
                            onDoubleClick={() => onAddSoundEffect?.(sfx)}
                            title={`${sfx.name} — ${sfx.description} (Clic para escuchar · Arrastra a la línea de tiempo o pulsa +)`}
                            className={`px-2 py-1.5 rounded-[4px] border flex items-center justify-between gap-1.5 transition-colors cursor-grab active:cursor-grabbing ${
                              isPlaying
                                ? 'bg-[#173626] border-[#30D158]/60'
                                : 'bg-[#1C1C20] hover:bg-[#24242A] border-black'
                            }`}
                          >
                            <GripVertical className="w-3 h-3 text-white/25 shrink-0" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const started = browserMedia.previewSoundEffect(sfx, () => {
                                  setPlayingSfxId((curr) => (curr === sfx.id ? null : curr));
                                });
                                setPlayingSfxId(started ? sfx.id : null);
                              }}
                              title={isPlaying ? 'Detener vista previa' : 'Escuchar efecto de sonido'}
                              className={`w-6 h-6 rounded-[3px] flex items-center justify-center shrink-0 cursor-pointer ${
                                isPlaying
                                  ? 'bg-[#30D158] text-black'
                                  : 'bg-[#133A26] text-[#30D158] hover:bg-[#1D5438]'
                              }`}
                            >
                              {isPlaying ? (
                                <Pause className="w-3 h-3 fill-current" />
                              ) : (
                                <Play className="w-3 h-3 fill-current ml-0.5" />
                              )}
                            </button>

                            <div className="flex-1 min-w-0">
                              <div className="text-[11px] font-medium text-[#EBEBF0] truncate">{sfx.name}</div>
                              <div className="text-[9.5px] text-[var(--fg-dim)] truncate">
                                {sfx.category} · {sfx.description}
                              </div>
                            </div>

                            <span className="text-[10px] font-lcd text-[var(--fg-muted)] shrink-0">
                              {sfx.duration.toFixed(1)}s
                            </span>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddSoundEffect?.(sfx);
                              }}
                              title="Añadir a la línea de tiempo"
                              className="w-6 h-6 rounded-[3px] bg-[#165536] hover:bg-[#0A84FF] text-white flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {(soundSection === 'Todos' || soundSection === 'Herramientas') && (
                  <div className="pt-2 border-t border-black flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={onImportAudioClick}
                      className="p-2.5 rounded-[4px] bg-[#1C1C20] hover:bg-[#26262C] border border-black flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-[3px] bg-[#165536] text-[#30D158] flex items-center justify-center">
                          <Music className="w-3.5 h-3.5" />
                        </div>
                        <div className="text-left">
                          <div className="text-[11px] font-semibold text-[var(--fg)]">Importar música o sonido</div>
                          <div className="text-[10px] text-[var(--fg-dim)]">MP3, WAV, M4A, AAC</div>
                        </div>
                      </div>
                      <Plus className="w-3.5 h-3.5 text-[var(--fg-muted)]" />
                    </button>

                    <div className="p-2.5 rounded-[4px] bg-[#1C1C20] border border-black flex flex-col gap-2">
                      <div className="text-[10.5px] font-semibold text-[var(--fg)]">Grabar locución (Voiceover)</div>
                      <div className="text-[10px] text-[var(--fg-muted)]">
                        {recError ? (
                          <span className="text-[var(--danger)]">{recError}</span>
                        ) : recording ? (
                          <span className="text-[#FF453A] font-lcd">● GRABANDO {recSeconds.toFixed(1)}s</span>
                        ) : (
                          <span>Grabar directamente en pista de audio en {formatSmpteTimecode(position)}</span>
                        )}
                      </div>
                      {recording ? (
                        <button
                          type="button"
                          onClick={stopRec}
                          className="h-7 px-3 rounded-[4px] bg-[#FF3B30] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Square className="w-3 h-3 fill-current" /> Detener grabación
                        </button>
                      ) : (
                        <AccentButton onClick={startRec}>
                          <Mic className="w-3.5 h-3.5" /> Grabar locución
                        </AccentButton>
                      )}
                    </div>

                    <div className="p-2.5 rounded-[4px] bg-[#1C1C20] border border-black flex flex-col gap-2">
                      <div className="text-[10.5px] font-semibold text-[var(--fg)]">Narrador de texto a voz</div>
                      <textarea
                        rows={3}
                        value={speechText}
                        onChange={(e) => setSpeechText(e.target.value)}
                        className="w-full p-2 rounded-[3px] bg-[#121215] border border-white/10 text-[11px] text-[var(--fg)] focus:outline-none focus:border-[#0A84FF]"
                      />
                      <AccentButton onClick={handleSpeak} disabled={speechBusy || !speechText.trim()}>
                        <Volume2 className="w-3.5 h-3.5" />
                        <Play className="w-2.5 h-2.5 fill-current" />
                        {speechBusy ? 'Generando…' : 'Generar en pista de sonido'}
                      </AccentButton>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Browser Status Bar */}
          <div className="h-7 px-2.5 bg-[#1B1B1E] border-t border-black flex items-center justify-center text-[10.5px] text-[var(--fg-muted)] font-lcd shrink-0">
            {activeTab === 'titles'
              ? `${filteredTitles.length} títulos · Arrastra o pulsa para añadir`
              : activeTab === 'audio'
              ? `${filteredSounds.length} efectos de sonido · ▶ Escuchar · + Añadir`
              : selectedMediaObj
              ? `1 de ${filteredMedia.length} seleccionado(s), ${formatShortTimecode(selectedMediaObj.duration)}`
              : `${filteredMedia.length} clip(s) en el evento, ${formatShortTimecode(
                  filteredMedia.reduce((a, b) => a + b.duration, 0)
                )}`}
          </div>
        </div>
      </div>
    </aside>
  );
};
