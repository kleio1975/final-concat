import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Download,
  KeyRound,
  LayoutPanelLeft,
  PanelBottom,
  PanelRight,
  Share,
} from 'lucide-react';

interface MenuItem {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
  divider?: boolean;
  onClick?: () => void;
  children?: MenuItem[];
}

interface FcpMenuBarProps {
  projectName: string;
  canUndo: boolean;
  canRedo: boolean;
  hasSelectedClip: boolean;
  selectedClipDisabled?: boolean;
  canPasteClip?: boolean;
  canPasteEffects?: boolean;
  showBrowser: boolean;
  showTimeline: boolean;
  showInspector: boolean;
  showIndex: boolean;
  showSafeZones: boolean;
  skimmerEnabled: boolean;
  snappingEnabled: boolean;
  audioSkimEnabled: boolean;
  playing: boolean;
  onShowAbout: () => void;
  onOpenProjectsManager: () => void;
  onOpenSettings: () => void;
  onNewProject: () => void;
  onDuplicateProject: () => void;
  onImportMedia: () => void;
  onExport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onCutClip: () => void;
  onCopyClip: () => void;
  onPasteClip: () => void;
  onPasteConnectedClip: () => void;
  onPasteEffects: () => void;
  onClearEffects: () => void;
  onSelectClipAtPlayhead: () => void;
  onDeselectAll: () => void;
  onSplit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onConnectEdit: () => void;
  onInsertEdit: () => void;
  onAppendEdit: () => void;
  onOverwriteEdit: () => void;
  onLiftFromStoryline: () => void;
  onOverwriteToPrimary: () => void;
  onAddCrossDissolve: () => void;
  onAddTitle: () => void;
  onAddAdjustment: () => void;
  onNudgeLeft: () => void;
  onNudgeRight: () => void;
  onToggleDisabled: () => void;
  onRenameClip: () => void;
  onChangeDuration: () => void;
  onExpandAudio: () => void;
  onCompoundClip: () => void;
  onShowInBrowser: () => void;
  onAutoColor: () => void;
  onOpenColorInspector: () => void;
  onSetSpeed: (speed: number) => void;
  onReverse: () => void;
  onFreeze: () => void;
  onToggleKeyframe: () => void;
  onTogglePlay: () => void;
  onSeekStart: () => void;
  onSeekEnd: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
  onToggleIndex: () => void;
  onToggleSkimmer: () => void;
  onToggleSnapping: () => void;
  onToggleAudioSkim: () => void;
  onToggleBrowser: () => void;
  onToggleTimeline: () => void;
  onToggleInspector: () => void;
  onToggleFiltersDrawer: () => void;
  onToggleEffectsDrawer: () => void;
  onToggleTransitionsDrawer: () => void;
  onToggleAudioDrawer: () => void;
  onOpenProjectProperties: () => void;
  onToggleSafeZones: () => void;
  onFullscreen: () => void;
  onShowShortcuts: () => void;
}

export const FcpMenuBar: React.FC<FcpMenuBarProps> = ({
  projectName,
  canUndo,
  canRedo,
  hasSelectedClip,
  selectedClipDisabled = false,
  canPasteClip = false,
  canPasteEffects = false,
  showBrowser,
  showTimeline,
  showInspector,
  showIndex,
  showSafeZones,
  skimmerEnabled,
  snappingEnabled,
  audioSkimEnabled,
  playing,
  onShowAbout,
  onOpenProjectsManager,
  onOpenSettings,
  onNewProject,
  onDuplicateProject,
  onImportMedia,
  onExport,
  onUndo,
  onRedo,
  onCutClip,
  onCopyClip,
  onPasteClip,
  onPasteConnectedClip,
  onPasteEffects,
  onClearEffects,
  onSelectClipAtPlayhead,
  onDeselectAll,
  onSplit,
  onDuplicate,
  onDelete,
  onConnectEdit,
  onInsertEdit,
  onAppendEdit,
  onOverwriteEdit,
  onLiftFromStoryline,
  onOverwriteToPrimary,
  onAddCrossDissolve,
  onAddTitle,
  onAddAdjustment,
  onNudgeLeft,
  onNudgeRight,
  onToggleDisabled,
  onRenameClip,
  onChangeDuration,
  onExpandAudio,
  onCompoundClip,
  onShowInBrowser,
  onAutoColor,
  onOpenColorInspector,
  onSetSpeed,
  onReverse,
  onFreeze,
  onToggleKeyframe,
  onTogglePlay,
  onSeekStart,
  onSeekEnd,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  onToggleIndex,
  onToggleSkimmer,
  onToggleSnapping,
  onToggleAudioSkim,
  onToggleBrowser,
  onToggleTimeline,
  onToggleInspector,
  onToggleFiltersDrawer,
  onToggleEffectsDrawer,
  onToggleTransitionsDrawer,
  onToggleAudioDrawer,
  onOpenProjectProperties,
  onToggleSafeZones,
  onFullscreen,
  onShowShortcuts,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [hoverSubIdx, setHoverSubIdx] = useState<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHoverSubIdx(null);
  }, [openMenu]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, []);

  const menus: { id: string; label: string; bold?: boolean; items: MenuItem[] }[] = [
    {
      id: 'fcp',
      label: 'Final Cut Pro',
      bold: true,
      items: [
        { label: 'Acerca de Final Cut Pro', onClick: onShowAbout },
        { divider: true, label: '' },
        { label: 'Ajustes...', shortcut: '⌘,', onClick: onOpenSettings },
        { label: 'Gestionar bibliotecas y proyectos...', onClick: onOpenProjectsManager },
        { divider: true, label: '' },
        { label: 'Comandos', children: [{ label: 'Personalizar atajos...', onClick: onShowShortcuts }] },
        { divider: true, label: '' },
        { label: 'Cerrar biblioteca actual', onClick: onOpenProjectsManager },
      ],
    },
    {
      id: 'archivo',
      label: 'Archivo',
      items: [
        {
          label: 'Crear',
          children: [
            { label: 'Nuevo proyecto...', shortcut: '⌘N', onClick: onNewProject },
            { label: 'Nueva biblioteca / evento...', onClick: onOpenProjectsManager },
          ],
        },
        { label: 'Abrir biblioteca', onClick: onOpenProjectsManager },
        { label: 'Propiedades de la biblioteca', shortcut: '⌃⌘J', onClick: onOpenProjectProperties },
        { divider: true, label: '' },
        {
          label: 'Importar',
          children: [
            { label: 'Contenido multimedia...', shortcut: '⌘I', onClick: onImportMedia },
          ],
        },
        {
          label: 'Compartir',
          children: [
            { label: 'Archivo maestro (Exportar)...', shortcut: '⌘E', onClick: onExport },
          ],
        },
        { divider: true, label: '' },
        { label: `Cerrar "${projectName}"`, onClick: onOpenProjectsManager },
        { label: 'Mostrar proyecto en el explorador', shortcut: '⌥⇧F', onClick: onShowInBrowser },
      ],
    },
    {
      id: 'edicion',
      label: 'Edición',
      items: [
        { label: 'Deshacer', shortcut: '⌘Z', disabled: !canUndo, onClick: onUndo },
        { label: 'Rehacer', shortcut: '⇧⌘Z', disabled: !canRedo, onClick: onRedo },
        { divider: true, label: '' },
        { label: 'Cortar', shortcut: '⌘X', disabled: !hasSelectedClip, onClick: onCutClip },
        { label: 'Copiar', shortcut: '⌘C', disabled: !hasSelectedClip, onClick: onCopyClip },
        { label: 'Pegar', shortcut: '⌘V', disabled: !canPasteClip, onClick: onPasteClip },
        { label: 'Pegar como clip conectado', shortcut: '⌥V', disabled: !canPasteClip, onClick: onPasteConnectedClip },
        { label: 'Duplicar clip', shortcut: '⌘D', disabled: !hasSelectedClip, onClick: onDuplicate },
        { label: 'Eliminar', shortcut: '⌫', disabled: !hasSelectedClip, onClick: onDelete },
        { divider: true, label: '' },
        { label: 'Seleccionar clip en cursor', shortcut: 'C', onClick: onSelectClipAtPlayhead },
        { label: 'No seleccionar nada', shortcut: '⇧⌘A', onClick: onDeselectAll },
        { divider: true, label: '' },
        { label: 'Pegar efectos', shortcut: '⌥⌘V', disabled: !hasSelectedClip || !canPasteEffects, onClick: onPasteEffects },
        { label: 'Eliminar efectos', shortcut: '⌥⌘X', disabled: !hasSelectedClip, onClick: onClearEffects },
        { divider: true, label: '' },
        { label: 'Duplicar proyecto', onClick: onDuplicateProject },
        { divider: true, label: '' },
        { label: 'Conectar con argumento principal', shortcut: 'Q', onClick: onConnectEdit },
        { label: 'Insertar', shortcut: 'W', onClick: onInsertEdit },
        { label: 'Agregar a la pista', shortcut: 'E', onClick: onAppendEdit },
        { label: 'Sobrescribir', shortcut: 'D', onClick: onOverwriteEdit },
        { label: 'Elevar de la pista', shortcut: '⌥⌘▲', disabled: !hasSelectedClip, onClick: onLiftFromStoryline },
        { label: 'Sobrescribir en argumento principal', shortcut: '⌥⌘▼', disabled: !hasSelectedClip, onClick: onOverwriteToPrimary },
        { divider: true, label: '' },
        { label: 'Añadir Disolución cruzada', shortcut: '⌘T', onClick: onAddCrossDissolve },
        { label: 'Añadir ajuste de color', shortcut: '⌥⌘O', onClick: onAddAdjustment },
        { label: 'Conectar título básico', shortcut: '⌃T', onClick: onAddTitle },
      ],
    },
    {
      id: 'acortar',
      label: 'Acortar',
      items: [
        { label: 'Cortar', shortcut: '⌘B', onClick: onSplit },
        { label: 'Añadir fotograma congelado', shortcut: '⌥F', disabled: !hasSelectedClip, onClick: onFreeze },
        { divider: true, label: '' },
        { label: 'Desplazar hacia la izquierda', shortcut: ',', disabled: !hasSelectedClip, onClick: onNudgeLeft },
        { label: 'Desplazar hacia la derecha', shortcut: '.', disabled: !hasSelectedClip, onClick: onNudgeRight },
      ],
    },
    {
      id: 'marcar',
      label: 'Marcar',
      items: [
        { label: 'Añadir/Quitar fotograma clave', shortcut: '⌥K', disabled: !hasSelectedClip, onClick: onToggleKeyframe },
        { label: playing ? 'Pausar reproducción' : 'Reproducir', shortcut: 'Espacio', onClick: onTogglePlay },
        { divider: true, label: '' },
        { label: 'Ir al inicio del proyecto', shortcut: 'Inicio', onClick: onSeekStart },
        { label: 'Ir al final del proyecto', shortcut: 'Fin', onClick: onSeekEnd },
      ],
    },
    {
      id: 'clip',
      label: 'Clip',
      items: [
        { label: 'Nuevo clip compuesto...', shortcut: '⌥G', disabled: !hasSelectedClip, onClick: onCompoundClip },
        { divider: true, label: '' },
        { label: 'Cambiar duración...', shortcut: '⌃D', disabled: !hasSelectedClip, onClick: onChangeDuration },
        { label: 'Renombrar clip', shortcut: '⌃⌘R', disabled: !hasSelectedClip, onClick: onRenameClip },
        { label: selectedClipDisabled ? 'Activar' : 'Desactivar', shortcut: 'V', disabled: !hasSelectedClip, onClick: onToggleDisabled },
        { divider: true, label: '' },
        { label: 'Expandir audio', shortcut: '⌃S', disabled: !hasSelectedClip, onClick: onExpandAudio },
        { label: 'Dividir clip', shortcut: '⌘B', onClick: onSplit },
        { divider: true, label: '' },
        { label: 'Mostrar en el explorador', shortcut: '⇧F', disabled: !hasSelectedClip, onClick: onShowInBrowser },
      ],
    },
    {
      id: 'modificar',
      label: 'Modificar',
      items: [
        { label: 'Mejorar la luz y el color', shortcut: '⌃⌥⌘O', onClick: onAutoColor },
        { label: 'Mostrar Inspector de Color', shortcut: '⌘6', onClick: onOpenColorInspector },
        { divider: true, label: '' },
        {
          label: 'Reprogramar',
          children: [
            { label: 'Lenta (50 %)', disabled: !hasSelectedClip, onClick: () => onSetSpeed(0.5) },
            { label: 'Lenta (25 %)', disabled: !hasSelectedClip, onClick: () => onSetSpeed(0.25) },
            { label: 'Normal 100 %', shortcut: '⇧N', disabled: !hasSelectedClip, onClick: () => onSetSpeed(1) },
            { label: 'Rápida (2×)', disabled: !hasSelectedClip, onClick: () => onSetSpeed(2) },
            { label: 'Rápida (4×)', disabled: !hasSelectedClip, onClick: () => onSetSpeed(4) },
            { divider: true, label: '' },
            { label: 'Invertir clip', disabled: !hasSelectedClip, onClick: onReverse },
            { label: 'Congelar fotograma', shortcut: '⌥F', disabled: !hasSelectedClip, onClick: onFreeze },
          ],
        },
        { label: 'Invertir clip', disabled: !hasSelectedClip, onClick: onReverse },
        { label: 'Fotograma congelado', shortcut: '⌥F', disabled: !hasSelectedClip, onClick: onFreeze },
      ],
    },
    {
      id: 'visualizacion',
      label: 'Visualización',
      items: [
        { label: 'Índice de la línea de tiempo', checked: showIndex, onClick: onToggleIndex },
        { label: 'Mostrar zonas seguras', checked: showSafeZones, onClick: onToggleSafeZones },
        { divider: true, label: '' },
        { label: 'Aumentar zoom', shortcut: '⌘+', onClick: onZoomIn },
        { label: 'Reducir zoom', shortcut: '⌘-', onClick: onZoomOut },
        { label: 'Ajustar a la ventana', shortcut: '⇧Z', onClick: onZoomFit },
        { divider: true, label: '' },
        { label: 'Arrastre (Skimmer)', shortcut: 'S', checked: skimmerEnabled, onClick: onToggleSkimmer },
        { label: 'Arrastre de audio', shortcut: '⇧S', checked: audioSkimEnabled, onClick: onToggleAudioSkim },
        { label: 'Ajuste magnético', shortcut: 'N', checked: snappingEnabled, onClick: onToggleSnapping },
        { divider: true, label: '' },
        { label: 'Pantalla completa', shortcut: '⇧⌘F', onClick: onFullscreen },
      ],
    },
    {
      id: 'ventana',
      label: 'Ventana',
      items: [
        { label: 'Mostrar en espacio: Explorador', checked: showBrowser, onClick: onToggleBrowser },
        { label: 'Mostrar en espacio: Línea de tiempo', checked: showTimeline, onClick: onToggleTimeline },
        { label: 'Mostrar en espacio: Inspector', checked: showInspector, onClick: onToggleInspector },
        { divider: true, label: '' },
        { label: 'Explorador de Filtros (57)', onClick: onToggleFiltersDrawer },
        { label: 'Explorador de Efectos (47)', onClick: onToggleEffectsDrawer },
        { label: 'Explorador de Transiciones (28)', onClick: onToggleTransitionsDrawer },
        { label: 'Explorador de Audio FX (25)', onClick: onToggleAudioDrawer },
        { divider: true, label: '' },
        { label: 'Propiedades del proyecto', shortcut: '⌘J', onClick: onOpenProjectProperties },
      ],
    },
    {
      id: 'ayuda',
      label: 'Ayuda',
      items: [
        { label: 'Atajos de teclado de Final Cut Pro', onClick: onShowShortcuts },
        { label: 'Ajustes y Modelos...', onClick: onOpenSettings },
        { divider: true, label: '' },
        { label: 'Acerca de Final Cut Pro (v11.0)', onClick: onShowAbout },
      ],
    },
  ];

  return (
    <div ref={barRef} className="shrink-0 select-none z-40">
      {/* macOS Top Menu Bar */}
      <div className="h-6 px-2.5 bg-[#0C0C0E] border-b border-black flex items-center justify-between text-[11.5px] text-[#E5E5EA]">
        <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
          {/* Apple-style FCP Mark */}
          <button
            type="button"
            onClick={onShowAbout}
            title="Acerca de Final Cut Pro"
            className="px-1.5 font-bold text-white/90 text-[12px] shrink-0 hover:bg-white/10 rounded-[3px] cursor-pointer"
          >
            
          </button>
          {menus.map((menu) => (
            <div key={menu.id} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === menu.id ? null : menu.id)}
                onMouseEnter={() => {
                  if (openMenu) setOpenMenu(menu.id);
                }}
                className={`px-2 h-5 rounded-[4px] leading-none flex items-center cursor-pointer whitespace-nowrap ${
                  menu.bold ? 'font-bold text-white' : 'font-medium text-[#E5E5EA]/90'
                } ${openMenu === menu.id ? 'bg-[#0A84FF] text-white' : 'hover:bg-white/10'}`}
              >
                {menu.label}
              </button>

              {openMenu === menu.id && (
                <div className="fixed mt-0.5 min-w-[252px] rounded-[7px] bg-[#242428]/96 backdrop-blur-xl border border-white/18 shadow-2xl py-1 z-[90]">
                  {menu.items.map((item, idx) =>
                    item.divider ? (
                      <div key={idx} className="my-1 border-t border-white/12" />
                    ) : (
                      <div
                        key={idx}
                        className="relative px-1"
                        onMouseEnter={() => setHoverSubIdx(item.children ? idx : null)}
                      >
                        <button
                          type="button"
                          disabled={item.disabled}
                          onClick={() => {
                            if (item.disabled) return;
                            if (item.children) {
                              setHoverSubIdx(hoverSubIdx === idx ? null : idx);
                              return;
                            }
                            setOpenMenu(null);
                            item.onClick?.();
                          }}
                          className="w-full px-2.5 py-1 rounded-[4px] text-[11.5px] text-left flex items-center justify-between gap-4 text-[#E5E5EA] hover:bg-[#0A84FF] hover:text-white disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#E5E5EA] cursor-pointer disabled:cursor-default"
                        >
                          <span className="flex items-center gap-1.5 truncate">
                            <span className="w-3 inline-flex items-center justify-center text-[10px]">
                              {item.checked ? '✓' : ''}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.children ? (
                            <ChevronRight className="w-3 h-3 opacity-75 shrink-0" />
                          ) : item.shortcut ? (
                            <span className="text-[10.5px] opacity-65 font-lcd shrink-0">{item.shortcut}</span>
                          ) : null}
                        </button>

                        {item.children && hoverSubIdx === idx && !item.disabled && (
                          <div className="absolute left-full top-0 ml-1 min-w-[210px] rounded-[7px] bg-[#242428]/98 backdrop-blur-xl border border-white/18 shadow-2xl py-1 px-1 z-[100]">
                            {item.children.map((sub, sIdx) =>
                              sub.divider ? (
                                <div key={sIdx} className="my-1 border-t border-white/12" />
                              ) : (
                                <button
                                  key={sIdx}
                                  type="button"
                                  disabled={sub.disabled}
                                  onClick={() => {
                                    if (sub.disabled) return;
                                    setOpenMenu(null);
                                    sub.onClick?.();
                                  }}
                                  className="w-full px-2.5 py-1 rounded-[4px] text-[11.5px] text-left flex items-center justify-between gap-3 text-[#E5E5EA] hover:bg-[#0A84FF] hover:text-white disabled:opacity-35 cursor-pointer"
                                >
                                  <span className="truncate">{sub.label}</span>
                                  {sub.shortcut && (
                                    <span className="text-[10px] opacity-65 font-lcd shrink-0">{sub.shortcut}</span>
                                  )}
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="hidden lg:flex items-center gap-2 text-[10.5px] text-[var(--fg-muted)] font-medium shrink-0">
          <span>Final Cut Pro · v11.0</span>
        </div>
      </div>

      {/* Final Cut Pro Window Toolbar */}
      <div className="h-9 px-3 bg-[#262629] border-b border-black flex items-center justify-between gap-2">
        {/* Left: Traffic Lights + Import + Keywords + Background Tasks */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 mr-1.5">
            <button
              type="button"
              onClick={onOpenProjectsManager}
              title="Gestor de Bibliotecas y Proyectos"
              className="w-3 h-3 rounded-full bg-[#FF5F57] border border-black/40 hover:brightness-110 cursor-pointer"
            />
            <span className="w-3 h-3 rounded-full bg-[#FEBC2E] border border-black/30 opacity-85" />
            <button
              type="button"
              onClick={onFullscreen}
              title="Pantalla completa"
              className="w-3 h-3 rounded-full bg-[#28C840] border border-black/30 hover:brightness-110 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={onImportMedia}
            title="Importar multimedia (⌘I)"
            className="h-6 px-2.5 rounded-[5px] bg-[#333338] hover:bg-[#3F3F46] border border-black/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] text-[var(--fg)] flex items-center justify-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#E5E5EA]" />
          </button>

          <button
            type="button"
            onClick={onOpenProjectsManager}
            title="Bibliotecas y Proyectos"
            className="h-6 px-2.5 rounded-[5px] bg-[#333338] hover:bg-[#3F3F46] border border-black/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] text-[var(--fg-muted)] hover:text-white flex items-center justify-center cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onShowShortcuts}
            title="Tareas en segundo plano: Completado · Ver atajos"
            className="w-6 h-6 rounded-full bg-[#333338] hover:bg-[#3F3F46] border border-black/70 text-[var(--fg-muted)] hover:text-white flex items-center justify-center cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: 3 Workspace Pane Toggles + Share Button */}
        <div className="flex items-center gap-2">
          <div className="hidden lg:flex items-center bg-[#1A1A1D] rounded-[5px] p-0.5 border border-black/80">
            <button
              type="button"
              onClick={onToggleBrowser}
              title="Mostrar/ocultar Explorador y Bibliotecas"
              className={`h-5 px-2 rounded-[3px] flex items-center justify-center cursor-pointer transition-colors ${
                showBrowser
                  ? 'bg-[#35549E]/45 text-[#669BFF] border border-[#528BFF]/40'
                  : 'text-[var(--fg-muted)] hover:text-white'
              }`}
            >
              <LayoutPanelLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleTimeline}
              title="Mostrar/ocultar Línea de tiempo"
              className={`h-5 px-2 rounded-[3px] flex items-center justify-center cursor-pointer transition-colors ${
                showTimeline
                  ? 'bg-[#35549E]/45 text-[#669BFF] border border-[#528BFF]/40'
                  : 'text-[var(--fg-muted)] hover:text-white'
              }`}
            >
              <PanelBottom className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleInspector}
              title="Mostrar/ocultar Inspector"
              className={`h-5 px-2 rounded-[3px] flex items-center justify-center cursor-pointer transition-colors ${
                showInspector
                  ? 'bg-[#35549E]/45 text-[#669BFF] border border-[#528BFF]/40'
                  : 'text-[var(--fg-muted)] hover:text-white'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onExport}
            title="Compartir / Exportar archivo maestro (⌘E)"
            className="h-6 px-2.5 rounded-[5px] bg-[#333338] hover:bg-[#0A84FF] border border-black/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] text-[var(--fg)] hover:text-white flex items-center justify-center gap-1.5 text-[11px] font-medium cursor-pointer transition-colors"
          >
            <Share className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Compartir</span>
          </button>
        </div>
      </div>
    </div>
  );
};
