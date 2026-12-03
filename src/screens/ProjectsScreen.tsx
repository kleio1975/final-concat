import React, { useMemo, useState } from 'react';
import {
  Captions,
  Clapperboard,
  Copy,
  Film,
  FolderOpen,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { ProjectSummary } from '../types/concat';
import { ASPECT_PRESETS, formatRelativeDate, formatSmpteTimecode } from '../utils/timecode';
import { AccentButton, GhostButton, ModalDialog } from '../components/UiPrimitives';

interface ProjectsScreenProps {
  projects: ProjectSummary[];
  onOpenProject: (id: string) => void;
  onCreateProject: (name: string, width: number, height: number, initialPanel?: 'captions' | 'speech') => void;
  onRenameProject: (id: string, name: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onOpenSettings: () => void;
}

export const ProjectsScreen: React.FC<ProjectsScreenProps> = ({
  projects,
  onOpenProject,
  onCreateProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onOpenSettings,
}) => {
  const [filterKind, setFilterKind] = useState<'all' | 'vertical' | 'landscape'>('all');
  const [query, setQuery] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedAspect, setSelectedAspect] = useState(ASPECT_PRESETS[1]);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<ProjectSummary | null>(null);
  const [renameText, setRenameText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filterKind === 'vertical' && p.width >= p.height) return false;
      if (filterKind === 'landscape' && p.width <= p.height) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q);
    });
  }, [projects, query, filterKind]);

  const handleConfirmCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const fallback = `Proyecto ${projects.length + 1}`;
    onCreateProject(newName.trim() || fallback, selectedAspect.width, selectedAspect.height);
    setNewName('');
    setNewOpen(false);
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[var(--page)] text-[var(--fg)] flex flex-col select-none">
      {/* macOS Final Cut Pro Window Chrome Header */}
      <header className="h-11 px-3 bg-[var(--chrome)] border-b border-black flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#FF5F57] border border-black/40" />
            <span className="w-3 h-3 rounded-full bg-[#FEBC2E] border border-black/40" />
            <span className="w-3 h-3 rounded-full bg-[#28C840] border border-black/40" />
          </div>
          <div className="flex items-center gap-2">
            <Clapperboard className="w-4 h-4 text-[#0A84FF]" />
            <span className="text-xs font-semibold tracking-tight text-[var(--fg)]">Final Cut Pro</span>
          </div>
          <span className="hidden md:inline-block px-2 py-0.5 rounded-[4px] bg-[var(--well)] border border-black/80 text-[10px] font-lcd text-[var(--fg-muted)]">
            Bibliotecas y Proyectos
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[var(--well)] border border-white/10 rounded-[4px] px-2 h-7 w-40 sm:w-56">
            <Search className="w-3.5 h-3.5 text-[var(--fg-dim)] mr-1.5 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar proyectos..."
              className="bg-transparent text-[11px] text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none w-full"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[var(--fg-muted)] hover:text-white ml-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Ajustes"
            className="h-7 px-2.5 rounded-[4px] bg-[var(--raised)] hover:bg-[var(--field-active)] border border-black/60 text-[11px] font-medium text-[var(--fg)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--fg-muted)]" />
            <span className="hidden sm:inline">Ajustes</span>
          </button>

          <AccentButton onClick={() => setNewOpen(true)}>
            <Plus className="w-3.5 h-3.5" /> Nuevo proyecto
          </AccentButton>
        </div>
      </header>

      {/* Main Split: Left Libraries Sidebar + Right Projects Filmstrip Grid */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Libraries Sidebar */}
        <aside className="hidden md:flex w-60 shrink-0 bg-[var(--launch-panel)] border-r border-black flex-col justify-between p-2.5">
          <div className="flex flex-col gap-4">
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--fg-dim)]">
                Bibliotecas
              </div>
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => setFilterKind('all')}
                  className={`h-7 px-2 rounded-[4px] flex items-center justify-between text-[11.5px] cursor-pointer ${
                    filterKind === 'all'
                      ? 'bg-[#35549E] text-white font-semibold'
                      : 'text-[var(--fg)] hover:bg-[var(--raised)]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FolderOpen className="w-3.5 h-3.5" /> Todos los proyectos
                  </span>
                  <span className="text-[10px] font-lcd opacity-80">{projects.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterKind('landscape')}
                  className={`h-7 px-2 rounded-[4px] flex items-center justify-between text-[11.5px] cursor-pointer ${
                    filterKind === 'landscape'
                      ? 'bg-[#35549E] text-white font-semibold'
                      : 'text-[var(--fg-muted)] hover:text-white hover:bg-[var(--raised)]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Film className="w-3.5 h-3.5" /> Panorámico 16:9
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterKind('vertical')}
                  className={`h-7 px-2 rounded-[4px] flex items-center justify-between text-[11.5px] cursor-pointer ${
                    filterKind === 'vertical'
                      ? 'bg-[#35549E] text-white font-semibold'
                      : 'text-[var(--fg-muted)] hover:text-white hover:bg-[var(--raised)]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Film className="w-3.5 h-3.5" /> Vertical 9:16
                  </span>
                </button>
              </div>
            </div>

            <div>
              <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--fg-dim)]">
                Flujos rápidos
              </div>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => onCreateProject(`Subtítulos ${projects.length + 1}`, 1080, 1920, 'captions')}
                  className="p-2 rounded-[4px] bg-[var(--well)] hover:bg-[var(--raised)] border border-black/80 text-left flex items-center gap-2 cursor-pointer"
                >
                  <Captions className="w-3.5 h-3.5 text-[#BF5AF2] shrink-0" />
                  <div>
                    <div className="text-[11px] font-semibold text-[var(--fg)]">Subtítulos automáticos</div>
                    <div className="text-[10px] text-[var(--fg-dim)]">Línea de tiempo vertical</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onCreateProject(`Locución ${projects.length + 1}`, 1920, 1080, 'speech')}
                  className="p-2 rounded-[4px] bg-[var(--well)] hover:bg-[var(--raised)] border border-black/80 text-left flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#30D158] shrink-0" />
                  <div>
                    <div className="text-[11px] font-semibold text-[var(--fg)]">Estudio de narración</div>
                    <div className="text-[10px] text-[var(--fg-dim)]">Texto a voz y micrófono</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-[4px] bg-[var(--well)] border border-black/80 text-[10.5px] text-[var(--fg-muted)] flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#0A84FF] shrink-0" />
            <span>157 efectos, filtros y transiciones incluidos</span>
          </div>
        </aside>

        {/* Right Event / Projects Grid */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#151517]">
          <div className="max-w-6xl mx-auto flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-black pb-2.5">
              <div>
                <h1 className="text-sm font-semibold text-[var(--fg)]">
                  {filterKind === 'all'
                    ? 'Todos los proyectos'
                    : filterKind === 'landscape'
                    ? 'Proyectos 16:9'
                    : 'Proyectos verticales 9:16'}
                </h1>
                <p className="text-[11px] text-[var(--fg-dim)]">
                  Selecciona un proyecto para abrirlo en Final Cut Pro
                </p>
              </div>
              <span className="text-[11px] font-lcd text-[var(--fg-muted)]">
                {filtered.length} ítem{filtered.length === 1 ? '' : 's'}
              </span>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-white/15 bg-[var(--launch-panel)] p-12 flex flex-col items-center justify-center text-center gap-3">
                <Film className="w-8 h-8 text-[var(--fg-dim)]" />
                <div className="text-xs font-medium text-[var(--fg-muted)]">
                  {query ? 'No hay proyectos coincidentes' : 'Sin proyectos en este evento'}
                </div>
                {!query && (
                  <AccentButton onClick={() => setNewOpen(true)}>
                    <Plus className="w-3.5 h-3.5" /> Crear primer proyecto
                  </AccentButton>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {filtered.map((proj) => {
                  const ratio =
                    proj.width === proj.height ? '1:1' : proj.width > proj.height ? '16:9' : '9:16';
                  return (
                    <div
                      key={proj.id}
                      className="group relative rounded-[5px] bg-[var(--panel)] border border-black hover:border-[#0A84FF] overflow-hidden transition-colors flex flex-col shadow-lg"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProject(proj.id)}
                        className="relative aspect-video w-full bg-[#0B0B0D] overflow-hidden cursor-pointer text-left"
                      >
                        {proj.thumbnail ? (
                          <img
                            src={proj.thumbnail}
                            alt={proj.name}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#19283D] via-[#131418] to-[#231932] flex items-center justify-center">
                            <Clapperboard className="w-7 h-7 text-white/25" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-[3px] bg-black/75 text-[9.5px] font-lcd text-[#5AC8FA] border border-white/10">
                          {ratio} · {proj.width}×{proj.height}
                        </div>
                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-[3px] bg-black/80 text-[10px] font-lcd text-white">
                          {formatSmpteTimecode(proj.duration)}
                        </div>
                      </button>

                      <div className="px-3 py-2 flex items-center justify-between gap-2 bg-[var(--launch-panel)] border-t border-black">
                        <button
                          type="button"
                          onClick={() => onOpenProject(proj.id)}
                          className="min-w-0 text-left flex-1 cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-[var(--fg)] truncate">{proj.name}</div>
                          <div className="text-[10.5px] text-[var(--fg-dim)] mt-0.5">
                            {proj.clipCount} clip{proj.clipCount === 1 ? '' : 's'} · {formatRelativeDate(proj.updatedAt)}
                          </div>
                        </button>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setMenuId(menuId === proj.id ? null : proj.id)}
                            className="w-7 h-7 rounded-[4px] hover:bg-[var(--raised)] text-[var(--fg-muted)] hover:text-white flex items-center justify-center cursor-pointer"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                          {menuId === proj.id && (
                            <div className="absolute right-0 bottom-8 z-30 w-40 rounded-[5px] bg-[var(--chrome)] border border-white/15 shadow-2xl py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null);
                                  setRenameTarget(proj);
                                  setRenameText(proj.name);
                                }}
                                className="w-full px-3 py-1.5 text-[11px] text-left text-[var(--fg)] hover:bg-[#0A84FF] hover:text-white flex items-center gap-2 cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" /> Renombrar
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null);
                                  onDuplicateProject(proj.id);
                                }}
                                className="w-full px-3 py-1.5 text-[11px] text-left text-[var(--fg)] hover:bg-[#0A84FF] hover:text-white flex items-center gap-2 cursor-pointer"
                              >
                                <Copy className="w-3 h-3" /> Duplicar
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null);
                                  setDeleteTarget(proj);
                                }}
                                className="w-full px-3 py-1.5 text-[11px] text-left text-[var(--danger)] hover:bg-[#3A1B1B] flex items-center gap-2 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" /> Trasladar a la papelera
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* New Project Modal */}
      <ModalDialog open={newOpen} title="Nuevo proyecto" onClose={() => setNewOpen(false)}>
        <form onSubmit={handleConfirmCreate} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-[11px] font-medium text-[var(--fg-muted)] mb-1">Nombre del proyecto</label>
            <input
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={`Proyecto sin título ${projects.length + 1}`}
              className="w-full h-8 px-2.5 rounded-[4px] bg-[var(--well)] border border-white/15 text-xs text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none focus:border-[#0A84FF]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[var(--fg-muted)] mb-1.5">Formato de vídeo</label>
            <div className="grid grid-cols-3 gap-2">
              {ASPECT_PRESETS.slice(0, 3).map((preset) => {
                const active = selectedAspect.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedAspect(preset)}
                    className={`p-2.5 rounded-[4px] border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[#0A84FF] text-white'
                        : 'bg-[var(--well)] border-black/80 text-[var(--fg-muted)] hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-bold">{preset.label}</div>
                    <div className="text-[10px] opacity-80">{preset.width}×{preset.height}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-black/80">
            <GhostButton onClick={() => setNewOpen(false)}>Cancelar</GhostButton>
            <button
              type="submit"
              className="h-7 px-3 rounded-[5px] bg-[#0A84FF] hover:bg-[#2E97FF] text-white font-semibold text-[11.5px] border border-black/50 cursor-pointer"
            >
              Aceptar
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Rename Modal */}
      <ModalDialog open={!!renameTarget} title="Renombrar proyecto" onClose={() => setRenameTarget(null)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (renameTarget && renameText.trim()) {
              onRenameProject(renameTarget.id, renameText.trim());
            }
            setRenameTarget(null);
          }}
          className="flex flex-col gap-3"
        >
          <input
            type="text"
            autoFocus
            value={renameText}
            onChange={(e) => setRenameText(e.target.value)}
            className="w-full h-8 px-2.5 rounded-[4px] bg-[var(--well)] border border-white/15 text-xs text-[var(--fg)] focus:outline-none focus:border-[#0A84FF]"
          />
          <div className="flex justify-end gap-2">
            <GhostButton onClick={() => setRenameTarget(null)}>Cancelar</GhostButton>
            <button
              type="submit"
              className="h-7 px-3 rounded-[5px] bg-[#0A84FF] hover:bg-[#2E97FF] text-white font-semibold text-[11.5px] cursor-pointer"
            >
              Guardar
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Confirm Modal */}
      <ModalDialog open={!!deleteTarget} title="Trasladar a la papelera" onClose={() => setDeleteTarget(null)}>
        <div className="flex flex-col gap-3.5">
          <p className="text-xs text-[var(--fg-muted)]">
            ¿Eliminar permanentemente <span className="text-white font-semibold">{deleteTarget?.name}</span> de esta biblioteca?
          </p>
          <div className="flex justify-end gap-2">
            <GhostButton onClick={() => setDeleteTarget(null)}>Cancelar</GhostButton>
            <button
              type="button"
              onClick={() => {
                if (deleteTarget) onDeleteProject(deleteTarget.id);
                setDeleteTarget(null);
              }}
              className="h-7 px-3 rounded-[5px] bg-[var(--danger)] text-white font-semibold text-[11.5px] cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
};
