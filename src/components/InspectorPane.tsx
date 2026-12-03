import React, { useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Diamond,
  Film,
  FlipHorizontal2,
  Info,
  Palette,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Snowflake,
  Trash2,
  Type,
  Upload,
  Volume2,
  Wand2,
} from 'lucide-react';
import { CATALOGUE_PACKAGES } from '../data/catalogue';
import { browserMedia } from '../engine/browserMedia';
import type {
  AppliedEffect,
  Clip,
  CoverConfig,
  PackageInfo,
  PackageKind,
  ParamInfo,
  ProjectView,
  TimelineBackground,
} from '../types/concat';
import {
  ASPECT_PRESETS,
  BACKGROUND_SWATCHES,
  TEXT_COLOR_SWATCHES,
  clamp,
  formatSecondsLabel,
  formatSmpteTimecode,
} from '../utils/timecode';
import { AccentButton, ChoiceChip, GhostButton, ValueSlider } from './UiPrimitives';

export type InspectorTab = 'video' | 'color' | 'audio' | 'title' | 'info';

interface InspectorPaneProps {
  project: ProjectView;
  position: number;
  selectedClip: Clip | null;
  activeTab: InspectorTab;
  showProjectSettingsWhenEmpty?: boolean;
  onTabChange: (tab: InspectorTab) => void;
  onToggleProjectSettingsWhenEmpty?: (v: boolean) => void;
  onUpdateClip: (clipId: string, patch: Partial<Clip>) => void;
  onSetSpeed: (clipId: string, speed: number) => void;
  onFreezeFrame: (clipId: string) => void;
  onReverseClip: (clipId: string) => void;
  onReplaceClipClick: () => void;
  onToggleKeyframe: () => void;
  hasKeyframeAtPlayhead: boolean;
  onApplyPackage: (clipId: string, pkg: PackageInfo) => void;
  onUpdatePackageParam: (
    clipId: string,
    kind: PackageKind,
    appliedId: string,
    key: string,
    val: number | boolean | string
  ) => void;
  onRemovePackage: (clipId: string, kind: PackageKind, appliedId: string) => void;
  onOpenCatalogue: (kind: PackageKind, tab?: 'browse' | 'adjust') => void;
  onSetAspect: (w: number, h: number) => void;
  onSetBackground: (bg: TimelineBackground) => void;
  onSetCover: (cover: CoverConfig) => void;
  onRenameProject: (name: string) => void;
  onOpenExport: () => void;
}

const Section: React.FC<{
  title: string;
  defaultOpen?: boolean;
  right?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, defaultOpen = true, right, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-black/80">
      <div className="h-7 px-2.5 bg-[#222226] flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1 text-[10.5px] font-semibold text-[var(--fg)] cursor-pointer"
        >
          {open ? (
            <ChevronDown className="w-3 h-3 text-[var(--fg-muted)]" />
          ) : (
            <ChevronRight className="w-3 h-3 text-[var(--fg-muted)]" />
          )}
          <span>{title}</span>
        </button>
        {right}
      </div>
      {open && <div className="p-2.5 flex flex-col gap-2 bg-[#1A1A1D]">{children}</div>}
    </div>
  );
};

export const InspectorPane: React.FC<InspectorPaneProps> = ({
  project,
  position,
  selectedClip,
  activeTab,
  showProjectSettingsWhenEmpty = false,
  onTabChange,
  onToggleProjectSettingsWhenEmpty,
  onUpdateClip,
  onSetSpeed,
  onFreezeFrame,
  onReverseClip,
  onReplaceClipClick,
  onToggleKeyframe,
  hasKeyframeAtPlayhead,
  onApplyPackage,
  onUpdatePackageParam,
  onRemovePackage,
  onOpenCatalogue,
  onSetAspect,
  onSetBackground,
  onSetCover,
  onRenameProject,
  onOpenExport,
}) => {
  const [animTab, setAnimTab] = useState<'in' | 'out' | 'loop'>('in');
  const [projNameDraft, setProjNameDraft] = useState(project.name);

  React.useEffect(() => {
    setProjNameDraft(project.name);
  }, [project.name]);

  const coverInputRef = React.useRef<HTMLInputElement>(null);

  const renderParamControl = (clipId: string, kind: PackageKind, applied: AppliedEffect, param: ParamInfo) => {
    const val = applied.params[param.key] ?? param.default;
    if (param.type === 'bool') {
      const checked = Boolean(val);
      return (
        <div key={param.key} className="grid grid-cols-[92px_1fr] items-center gap-2">
          <span className="text-[11px] text-[var(--fg-muted)] text-right truncate">{param.label}</span>
          <div className="flex justify-start">
            <button
              type="button"
              onClick={() => onUpdatePackageParam(clipId, kind, applied.id, param.key, !checked)}
              className={`h-5 px-2 rounded-[3px] text-[10px] font-semibold border cursor-pointer ${
                checked
                  ? 'bg-[#0A84FF] border-black/40 text-white'
                  : 'bg-[var(--well)] border-white/10 text-[var(--fg-muted)]'
              }`}
            >
              {checked ? 'Sí' : 'No'}
            </button>
          </div>
        </div>
      );
    }

    if (param.type === 'enum' && param.values) {
      return (
        <div key={param.key} className="flex flex-col gap-1">
          <span className="text-[10.5px] text-[var(--fg-muted)]">{param.label}</span>
          <div className="flex flex-wrap gap-1">
            {param.values.map((v, i) => (
              <ChoiceChip
                key={String(v)}
                small
                label={param.labels?.[i] ?? String(v)}
                selected={val === v}
                onClick={() => onUpdatePackageParam(clipId, kind, applied.id, param.key, v)}
              />
            ))}
          </div>
        </div>
      );
    }

    if (param.type === 'color') {
      const hex = typeof val === 'string' && val.startsWith('#') ? val : '#0A84FF';
      return (
        <div key={param.key} className="grid grid-cols-[92px_1fr] items-center gap-2">
          <span className="text-[11px] text-[var(--fg-muted)] text-right truncate">{param.label}</span>
          <input
            type="color"
            value={hex}
            onChange={(e) => onUpdatePackageParam(clipId, kind, applied.id, param.key, e.target.value)}
            className="w-7 h-5 rounded-[3px] border border-white/15 bg-transparent cursor-pointer"
          />
        </div>
      );
    }

    const min = param.min ?? 0;
    const max = param.max ?? 1;
    const step = param.step ?? (param.type === 'int' ? 1 : 0.02);
    const numVal = typeof val === 'number' ? val : Number(param.default ?? min);
    const display =
      param.unit === '%' || (max === 1 && min === 0)
        ? `${param.unit === '%' ? Math.round(numVal) : Math.round(numVal * 100)}%`
        : `${Number(numVal.toFixed(2))}${param.unit ? param.unit : ''}`;

    return (
      <ValueSlider
        key={param.key}
        label={param.label}
        valueText={display}
        min={min}
        max={max}
        step={step}
        value={numVal}
        onChange={(v) => onUpdatePackageParam(clipId, kind, applied.id, param.key, v)}
      />
    );
  };

  const renderAppliedStack = (clipId: string, kind: PackageKind, list: AppliedEffect[], emptyLabel: string) => (
    <div className="flex flex-col gap-2">
      {list.length === 0 ? (
        <div className="py-2 text-[11px] text-[var(--fg-dim)] text-center">{emptyLabel}</div>
      ) : (
        list.map((applied) => {
          const pkg = CATALOGUE_PACKAGES.find((p) => p.id === applied.packageId);
          const params = pkg?.params ?? [];
          return (
            <div key={applied.id} className="rounded-[4px] bg-[var(--well)] border border-black/80 p-2 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#5AC8FA] truncate">{applied.name}</span>
                <button
                  type="button"
                  onClick={() => onRemovePackage(clipId, kind, applied.id)}
                  title="Eliminar efecto"
                  className="text-[var(--fg-dim)] hover:text-[#FF453A] cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              {params.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {params.slice(0, 6).map((p) => renderParamControl(clipId, kind, applied, p))}
                </div>
              ) : (
                <ValueSlider
                  label="Cantidad"
                  valueText={`${Math.round(Number(applied.params.intensity ?? 1) * 100)}%`}
                  min={0}
                  max={1}
                  step={0.02}
                  value={Number(applied.params.intensity ?? 1)}
                  onChange={(v) => onUpdatePackageParam(clipId, kind, applied.id, 'intensity', v)}
                />
              )}
            </div>
          );
        })
      )}
    </div>
  );

  const tabs: { id: InspectorTab; label: string; icon: React.ReactNode }[] = [
    { id: 'video', label: 'Inspector de Vídeo', icon: <Film className="w-3.5 h-3.5" /> },
    { id: 'color', label: 'Inspector de Color', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'audio', label: 'Inspector de Audio', icon: <Volume2 className="w-3.5 h-3.5" /> },
    { id: 'title', label: 'Título / Transición', icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'info', label: 'Información', icon: <Info className="w-3.5 h-3.5" /> },
  ];

  const colorPresets = CATALOGUE_PACKAGES.filter((p) => p.kind === 'filter').slice(0, 8);
  const transitionPresets = CATALOGUE_PACKAGES.filter((p) => p.kind === 'transition').slice(0, 10);

  if (!selectedClip && !showProjectSettingsWhenEmpty) {
    return (
      <aside className="w-full lg:w-[290px] xl:w-[320px] shrink-0 bg-[#1A1A1D] border-l border-black flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="text-[19px] font-medium text-[#686870] tracking-tight">Nada que inspeccionar</div>
        <button
          type="button"
          onClick={() => onToggleProjectSettingsWhenEmpty?.(true)}
          className="mt-3 px-2.5 py-1 rounded-[4px] bg-[#242428] hover:bg-[#2F2F35] border border-black text-[10.5px] text-[var(--fg-muted)] hover:text-white cursor-pointer"
        >
          Propiedades del proyecto
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-full lg:w-[290px] xl:w-[320px] shrink-0 bg-[#1A1A1D] border-l border-black flex flex-col min-h-0 select-none">
      {/* FCP 5-Icon Inspector Header */}
      <div className="h-8 px-2 bg-[#232327] border-b border-black flex items-center justify-between gap-1 shrink-0">
        <div className="flex items-center gap-0.5 flex-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              title={t.label}
              className={`flex-1 h-6 rounded-[4px] flex items-center justify-center cursor-pointer transition-colors ${
                activeTab === t.id
                  ? 'bg-[#35549E] text-white'
                  : 'text-[var(--fg-muted)] hover:text-white hover:bg-[var(--raised)]'
              }`}
            >
              {t.icon}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Clip or Project Header Bar */}
      <div className="h-7 px-2.5 bg-[#161619] border-b border-black flex items-center justify-between gap-2 shrink-0">
        {selectedClip ? (
          <>
            <span className="text-[11px] font-semibold text-[var(--fg)] truncate">{selectedClip.name}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-lcd text-[var(--fg-muted)]">
                {formatSmpteTimecode(selectedClip.duration)}
              </span>
              {selectedClip.kind !== 'transition' && selectedClip.kind !== 'audio' && (
                <button
                  type="button"
                  onClick={onToggleKeyframe}
                  title="Añadir/Quitar fotograma clave"
                  className={`w-5 h-5 rounded-[3px] flex items-center justify-center cursor-pointer ${
                    hasKeyframeAtPlayhead
                      ? 'bg-[#FFCC00] text-black'
                      : 'bg-[var(--raised)] text-[var(--fg-muted)] hover:text-white'
                  }`}
                >
                  <Diamond className="w-3 h-3 fill-current" />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <span className="text-[11px] font-semibold text-[var(--fg)] truncate">
              Proyecto: {project.name}
            </span>
            <button
              type="button"
              onClick={() => onToggleProjectSettingsWhenEmpty?.(false)}
              className="text-[10px] text-[var(--fg-dim)] hover:text-white cursor-pointer"
            >
              Ocultar
            </button>
          </>
        )}
      </div>

      {/* Inspector Scroll Content */}
      <div className="flex-1 overflow-y-auto">
        {!selectedClip ? (
          <>
            <Section title="Propiedades del proyecto">
              <div className="grid grid-cols-[80px_1fr] items-center gap-2">
                <span className="text-[11px] text-[var(--fg-muted)] text-right">Nombre</span>
                <input
                  type="text"
                  value={projNameDraft}
                  onChange={(e) => setProjNameDraft(e.target.value)}
                  onBlur={() => {
                    if (projNameDraft.trim() && projNameDraft !== project.name) {
                      onRenameProject(projNameDraft.trim());
                    }
                  }}
                  className="h-6 px-2 rounded-[3px] bg-[var(--well)] border border-white/10 text-[11px] text-[var(--fg)] focus:outline-none focus:border-[#0A84FF]"
                />
              </div>
              <div className="grid grid-cols-[80px_1fr] items-start gap-2">
                <span className="text-[11px] text-[var(--fg-muted)] text-right pt-1">Formato</span>
                <div className="flex flex-wrap gap-1">
                  {ASPECT_PRESETS.map((p) => (
                    <ChoiceChip
                      key={p.id}
                      small
                      label={`${p.label}`}
                      selected={project.width === p.width && project.height === p.height}
                      onClick={() => onSetAspect(p.width, p.height)}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-[80px_1fr] items-center gap-2">
                <span className="text-[11px] text-[var(--fg-muted)] text-right">Duración</span>
                <span className="text-[11px] font-lcd text-[var(--fg)]">
                  {formatSmpteTimecode(project.duration)}
                </span>
              </div>
            </Section>

            <Section title="Fondo del visor">
              <div className="flex items-center gap-1.5">
                <ChoiceChip
                  small
                  label="Color sólido"
                  selected={project.background.kind === 'color'}
                  onClick={() => onSetBackground({ kind: 'color', color: '#000000' })}
                />
                <ChoiceChip
                  small
                  label="Desenfoque"
                  selected={project.background.kind === 'blur'}
                  onClick={() => onSetBackground({ kind: 'blur', amount: 24 })}
                />
              </div>
              {project.background.kind === 'color' ? (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {BACKGROUND_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onSetBackground({ kind: 'color', color: hex })}
                      className={`w-5 h-5 rounded-[3px] border cursor-pointer ${
                        project.background.kind === 'color' && project.background.color === hex
                          ? 'border-[#0A84FF] scale-110'
                          : 'border-white/20'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              ) : (
                <ValueSlider
                  label="Intensidad"
                  valueText={`${Math.round(project.background.amount)}%`}
                  min={5}
                  max={100}
                  step={1}
                  value={project.background.amount}
                  onChange={(v) => onSetBackground({ kind: 'blur', amount: v })}
                />
              )}
            </Section>

            <Section title="Portada y Exportación">
              <div className="flex flex-wrap gap-1.5">
                <GhostButton onClick={() => onSetCover({ kind: 'frame', time: position })}>
                  Portada actual ({formatSmpteTimecode(position)})
                </GhostButton>
                <GhostButton onClick={() => coverInputRef.current?.click()}>
                  <Upload className="w-3 h-3" /> Imagen
                </GhostButton>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const info = await browserMedia.importFile(file);
                    onSetCover({ kind: 'picture', path: info.path });
                    e.target.value = '';
                  }}
                />
              </div>
              <AccentButton onClick={onOpenExport} className="w-full mt-1">
                Compartir archivo maestro…
              </AccentButton>
            </Section>
          </>
        ) : activeTab === 'video' ? (
          <>
            <Section
              title="Transformar"
              right={
                <button
                  type="button"
                  onClick={() =>
                    onUpdateClip(selectedClip.id, { scale: 1, offsetX: 0, offsetY: 0, rotation: 0, flipH: false })
                  }
                  title="Restablecer Transformar"
                  className="text-[var(--fg-dim)] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              }
            >
              <ValueSlider
                label="Posición X"
                valueText={`${Math.round(selectedClip.offsetX * 100)}%`}
                min={-1}
                max={1}
                step={0.01}
                value={selectedClip.offsetX}
                onChange={(v) => onUpdateClip(selectedClip.id, { offsetX: Number(v.toFixed(2)) })}
              />
              <ValueSlider
                label="Posición Y"
                valueText={`${Math.round(selectedClip.offsetY * 100)}%`}
                min={-1}
                max={1}
                step={0.01}
                value={selectedClip.offsetY}
                onChange={(v) => onUpdateClip(selectedClip.id, { offsetY: Number(v.toFixed(2)) })}
              />
              <ValueSlider
                label="Escala (Todo)"
                valueText={`${Math.round(selectedClip.scale * 100)}%`}
                min={0.15}
                max={3.5}
                step={0.02}
                value={selectedClip.scale}
                onChange={(v) => onUpdateClip(selectedClip.id, { scale: Number(v.toFixed(2)) })}
              />
              <ValueSlider
                label="Rotación"
                valueText={`${selectedClip.rotation}°`}
                min={-180}
                max={180}
                step={1}
                value={selectedClip.rotation}
                onChange={(v) => onUpdateClip(selectedClip.id, { rotation: Math.round(v) })}
              />
              <div className="flex items-center justify-end gap-1.5">
                <ChoiceChip
                  small
                  label="Voltear Horizontal"
                  selected={selectedClip.flipH}
                  onClick={() => onUpdateClip(selectedClip.id, { flipH: !selectedClip.flipH })}
                />
              </div>
            </Section>

            <Section title="Composición" defaultOpen={true}>
              <ValueSlider
                label="Opacidad"
                valueText={`${Math.round(selectedClip.opacity * 100)}%`}
                min={0}
                max={1}
                step={0.01}
                value={selectedClip.opacity}
                onChange={(v) => onUpdateClip(selectedClip.id, { opacity: v })}
              />
              <ValueSlider
                label="Fundido entrada"
                valueText={formatSecondsLabel(selectedClip.fadeIn)}
                min={0}
                max={Math.min(3, selectedClip.duration / 2)}
                step={0.1}
                value={selectedClip.fadeIn}
                onChange={(v) => onUpdateClip(selectedClip.id, { fadeIn: v })}
              />
              <ValueSlider
                label="Fundido salida"
                valueText={formatSecondsLabel(selectedClip.fadeOut)}
                min={0}
                max={Math.min(3, selectedClip.duration / 2)}
                step={0.1}
                value={selectedClip.fadeOut}
                onChange={(v) => onUpdateClip(selectedClip.id, { fadeOut: v })}
              />
            </Section>

            <Section title="Recortar y Máscara" defaultOpen={false}>
              <div className="flex flex-wrap gap-1">
                <ChoiceChip
                  small
                  label="Completo"
                  selected={!selectedClip.crop}
                  onClick={() => onUpdateClip(selectedClip.id, { crop: undefined })}
                />
                <ChoiceChip
                  small
                  label="1:1"
                  selected={!!selectedClip.crop && selectedClip.crop.top === 0.2}
                  onClick={() =>
                    onUpdateClip(selectedClip.id, { crop: { left: 0.08, top: 0.2, right: 0.08, bottom: 0.2 } })
                  }
                />
                <ChoiceChip
                  small
                  label="Cine 2.39:1"
                  selected={!!selectedClip.crop && selectedClip.crop.top === 0.28}
                  onClick={() =>
                    onUpdateClip(selectedClip.id, { crop: { left: 0, top: 0.28, right: 0, bottom: 0.28 } })
                  }
                />
                <ChoiceChip
                  small
                  label="Vertical"
                  selected={!!selectedClip.crop && selectedClip.crop.left === 0.22}
                  onClick={() =>
                    onUpdateClip(selectedClip.id, { crop: { left: 0.22, top: 0.05, right: 0.22, bottom: 0.05 } })
                  }
                />
              </div>
              <div className="flex flex-wrap gap-1 pt-1">
                {([
                  ['none', 'Ninguna'],
                  ['circle', 'Círculo'],
                  ['rectangle', 'Rectángulo'],
                  ['rounded', 'Redondeada'],
                ] as const).map(([shape, shapeLabel]) => (
                  <ChoiceChip
                    key={shape}
                    small
                    label={`Máscara: ${shapeLabel}`}
                    selected={(selectedClip.masks[0]?.source.shape ?? 'none') === shape}
                    onClick={() =>
                      onUpdateClip(selectedClip.id, {
                        masks:
                          shape === 'none'
                            ? []
                            : [{ source: { kind: 'shape', shape }, feather: 0, invert: false }],
                      })
                    }
                  />
                ))}
              </div>
            </Section>

            <Section title="Velocidad y Clip" defaultOpen={false}>
              <ValueSlider
                label="Velocidad"
                valueText={`${Math.abs(selectedClip.speed).toFixed(2)}×`}
                min={-2}
                max={2}
                step={0.05}
                value={Math.log2(clamp(Math.abs(selectedClip.speed), 0.25, 4))}
                onChange={(lv) => onSetSpeed(selectedClip.id, Number(Math.pow(2, lv).toFixed(2)))}
              />
              <div className="flex flex-wrap gap-1">
                {[0.25, 0.5, 1, 2, 4].map((s) => (
                  <ChoiceChip
                    key={s}
                    small
                    label={`${s}×`}
                    selected={Math.abs(Math.abs(selectedClip.speed) - s) < 0.05}
                    onClick={() => onSetSpeed(selectedClip.id, s)}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <GhostButton onClick={() => onReverseClip(selectedClip.id)}>
                  <ArrowUpDown className="w-3 h-3" /> Invertir
                </GhostButton>
                <GhostButton onClick={() => onFreezeFrame(selectedClip.id)}>
                  <Snowflake className="w-3 h-3" /> Congelar
                </GhostButton>
                <GhostButton onClick={onReplaceClipClick}>
                  <RefreshCw className="w-3 h-3" /> Reemplazar
                </GhostButton>
              </div>
            </Section>

            <Section title="Animación de movimiento" defaultOpen={false}>
              <div className="flex items-center gap-1">
                {(['in', 'out', 'loop'] as const).map((tab) => (
                  <ChoiceChip
                    key={tab}
                    small
                    label={tab === 'in' ? 'Entrada' : tab === 'out' ? 'Salida' : 'Bucle'}
                    selected={animTab === tab}
                    onClick={() => setAnimTab(tab)}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {(animTab === 'loop'
                  ? [
                      ['none', 'Ninguna'],
                      ['pulse', 'Pulso'],
                      ['float', 'Flotar'],
                      ['spin', 'Giro'],
                    ]
                  : [
                      ['none', 'Ninguna'],
                      ['fade', 'Fundido'],
                      ['zoom', 'Zoom'],
                      ['slide', 'Deslizar'],
                      ['spin', 'Giro'],
                    ]
                ).map(([opt, optLabel]) => {
                  const curr = selectedClip.motion?.[animTab];
                  return (
                    <ChoiceChip
                      key={opt}
                      small
                      label={optLabel}
                      selected={(opt === 'none' && !curr) || curr?.packageId === opt}
                      onClick={() => {
                        const nextMotion = { ...(selectedClip.motion ?? {}) };
                        if (opt === 'none') delete nextMotion[animTab];
                        else nextMotion[animTab] = { packageId: opt, duration: curr?.duration ?? 0.6 };
                        onUpdateClip(selectedClip.id, { motion: nextMotion });
                      }}
                    />
                  );
                })}
              </div>
            </Section>

            <Section
              title={`Efectos (${selectedClip.videoEffects.length})`}
              right={
                <button
                  type="button"
                  onClick={() => onOpenCatalogue('effect', 'browse')}
                  className="text-[10.5px] font-semibold text-[#59AEFF] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3" /> Catálogo
                </button>
              }
            >
              {renderAppliedStack(
                selectedClip.id,
                'effect',
                selectedClip.videoEffects,
                'Sin efectos aplicados.'
              )}
            </Section>
          </>
        ) : activeTab === 'color' ? (
          <Section
            title={`Color y Filtros (${selectedClip.filters.length})`}
            right={
              <button
                type="button"
                onClick={() => onOpenCatalogue('filter', 'browse')}
                className="text-[10.5px] font-semibold text-[#59AEFF] hover:underline cursor-pointer flex items-center gap-1"
              >
                <SlidersHorizontal className="w-3 h-3" /> Ver todos
              </button>
            }
          >
            <div className="grid grid-cols-2 gap-1">
              {colorPresets.map((pkg) => {
                const active = selectedClip.filters.some((f) => f.packageId === pkg.id);
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => onApplyPackage(selectedClip.id, pkg)}
                    className={`px-2 py-1.5 rounded-[3px] border text-left text-[10.5px] font-medium truncate cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[#0A84FF] text-white'
                        : 'bg-[var(--well)] border-black/80 text-[var(--fg-muted)] hover:text-white'
                    }`}
                  >
                    {pkg.name}
                  </button>
                );
              })}
            </div>
            {renderAppliedStack(
              selectedClip.id,
              'filter',
              selectedClip.filters,
              'Selecciona un ajuste de color o abre el explorador.'
            )}
          </Section>
        ) : activeTab === 'audio' ? (
          <>
            <Section
              title="Volumen y Panorámica"
              right={
                <ChoiceChip
                  small
                  label={selectedClip.muted ? 'Silenciado' : 'Silenciar'}
                  selected={selectedClip.muted}
                  onClick={() => onUpdateClip(selectedClip.id, { muted: !selectedClip.muted })}
                />
              }
            >
              <ValueSlider
                label="Volumen"
                valueText={`${Math.round(selectedClip.volume * 100)}%`}
                min={0}
                max={2}
                step={0.02}
                value={selectedClip.volume}
                onChange={(v) => onUpdateClip(selectedClip.id, { volume: v, muted: v === 0 })}
              />
              <ValueSlider
                label="Fundido entrada"
                valueText={formatSecondsLabel(selectedClip.fadeIn)}
                min={0}
                max={Math.min(3, selectedClip.duration / 2)}
                step={0.1}
                value={selectedClip.fadeIn}
                onChange={(v) => onUpdateClip(selectedClip.id, { fadeIn: v })}
              />
              <ValueSlider
                label="Fundido salida"
                valueText={formatSecondsLabel(selectedClip.fadeOut)}
                min={0}
                max={Math.min(3, selectedClip.duration / 2)}
                step={0.1}
                value={selectedClip.fadeOut}
                onChange={(v) => onUpdateClip(selectedClip.id, { fadeOut: v })}
              />
            </Section>

            <Section
              title={`Efectos de audio (${selectedClip.audioEffects?.length ?? 0})`}
              right={
                <button
                  type="button"
                  onClick={() => onOpenCatalogue('audio', 'browse')}
                  className="text-[10.5px] font-semibold text-[#59AEFF] hover:underline cursor-pointer"
                >
                  + Añadir FX
                </button>
              }
            >
              {renderAppliedStack(
                selectedClip.id,
                'audio',
                selectedClip.audioEffects ?? [],
                'Sin efectos de audio.'
              )}
            </Section>
          </>
        ) : activeTab === 'title' ? (
          selectedClip.text ? (
            <Section title="Inspector de Texto">
              <textarea
                rows={3}
                value={selectedClip.text.content}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    name: e.target.value.slice(0, 24) || 'Título',
                    text: { ...selectedClip.text!, content: e.target.value },
                  })
                }
                className="w-full p-2 rounded-[3px] bg-[var(--well)] border border-white/10 text-xs text-[var(--fg)] focus:outline-none focus:border-[#0A84FF]"
              />
              <ValueSlider
                label="Tamaño"
                valueText={`${selectedClip.text.fontSize}px`}
                min={20}
                max={140}
                step={2}
                value={selectedClip.text.fontSize}
                onChange={(v) =>
                  onUpdateClip(selectedClip.id, { text: { ...selectedClip.text!, fontSize: v } })
                }
              />
              <div className="flex flex-wrap gap-1.5">
                <ChoiceChip
                  small
                  label={selectedClip.text.fontWeight >= 700 ? 'Negrita' : 'Normal'}
                  selected={selectedClip.text.fontWeight >= 700}
                  onClick={() =>
                    onUpdateClip(selectedClip.id, {
                      text: {
                        ...selectedClip.text!,
                        fontWeight: selectedClip.text!.fontWeight >= 700 ? 500 : 700,
                      },
                    })
                  }
                />
                <ChoiceChip
                  small
                  label="Fondo"
                  selected={!!selectedClip.text.background}
                  onClick={() =>
                    onUpdateClip(selectedClip.id, {
                      text: {
                        ...selectedClip.text!,
                        background: selectedClip.text!.background ? undefined : 'rgba(14,14,16,0.78)',
                      },
                    })
                  }
                />
                <ChoiceChip
                  small
                  label="Sombra"
                  selected={!!selectedClip.text.shadow}
                  onClick={() =>
                    onUpdateClip(selectedClip.id, {
                      text: { ...selectedClip.text!, shadow: !selectedClip.text!.shadow },
                    })
                  }
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {TEXT_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      onUpdateClip(selectedClip.id, { text: { ...selectedClip.text!, color: hex } })
                    }
                    className={`w-5 h-5 rounded-full border cursor-pointer ${
                      selectedClip.text!.color === hex ? 'border-[#0A84FF] scale-110' : 'border-white/25'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </Section>
          ) : selectedClip.kind === 'transition' ? (
            <Section
              title="Inspector de Transición"
              right={
                <button
                  type="button"
                  onClick={() => onOpenCatalogue('transition', 'browse')}
                  className="text-[10.5px] font-semibold text-[#59AEFF] hover:underline cursor-pointer"
                >
                  Todas
                </button>
              }
            >
              <div className="grid grid-cols-2 gap-1">
                {transitionPresets.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => onApplyPackage(selectedClip.id, pkg)}
                    className={`px-2 py-1.5 rounded-[3px] border text-left text-[10.5px] truncate cursor-pointer ${
                      selectedClip.transitionPackageId === pkg.id
                        ? 'bg-[var(--accent-soft)] border-[#0A84FF] text-white'
                        : 'bg-[var(--well)] border-black/80 text-[var(--fg-muted)] hover:text-white'
                    }`}
                  >
                    {pkg.name}
                  </button>
                ))}
              </div>
              {renderAppliedStack(
                selectedClip.id,
                'transition',
                selectedClip.videoEffects,
                'Ajustar parámetros de transición.'
              )}
            </Section>
          ) : (
            <Section title="Título / Transición">
              <div className="py-6 text-center text-[11px] text-[var(--fg-dim)]">
                Selecciona un Título o Transición en la línea de tiempo para editar sus parámetros.
              </div>
            </Section>
          )
        ) : (
          <Section title="Información del Clip">
            <div className="grid grid-cols-[80px_1fr] items-center gap-2">
              <span className="text-[11px] text-[var(--fg-muted)] text-right">Nombre</span>
              <input
                type="text"
                value={selectedClip.name}
                onChange={(e) => onUpdateClip(selectedClip.id, { name: e.target.value })}
                className="h-6 px-2 rounded-[3px] bg-[var(--well)] border border-white/10 text-[11px] text-[var(--fg)] focus:outline-none focus:border-[#0A84FF]"
              />
            </div>
            {[
              ['Tipo', selectedClip.kind.toUpperCase()],
              ['Inicio', formatSmpteTimecode(selectedClip.start)],
              ['Fin', formatSmpteTimecode(selectedClip.start + selectedClip.duration)],
              ['Duración', formatSmpteTimecode(selectedClip.duration)],
              ['Entrada clip', formatSmpteTimecode(selectedClip.sourceStart)],
              ['Velocidad', `${selectedClip.speed}×`],
              ['Transformar', `${Math.round(selectedClip.scale * 100)}% · ${selectedClip.rotation}°`],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[80px_1fr] items-center gap-2">
                <span className="text-[11px] text-[var(--fg-muted)] text-right">{k}</span>
                <span className="text-[11px] font-lcd text-[var(--fg)]">{v}</span>
              </div>
            ))}
            <div className="pt-2 flex items-center gap-1.5 justify-end">
              <GhostButton onClick={() => onUpdateClip(selectedClip.id, { flipH: !selectedClip.flipH })}>
                <FlipHorizontal2 className="w-3 h-3" /> Voltear H
              </GhostButton>
            </div>
          </Section>
        )}
      </div>
    </aside>
  );
};
