import React, { useMemo, useState } from 'react';
import { Check, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { CATALOGUE_PACKAGES } from '../data/catalogue';
import type { AppliedEffect, Clip, PackageInfo, PackageKind, ParamInfo } from '../types/concat';
import { renderPackageThumbnail } from './EffectsDrawer';
import { BottomSheet, ChoiceChip, ValueSlider } from './UiPrimitives';

interface CatalogueSheetProps {
  open: boolean;
  initialKind: PackageKind;
  initialTab?: 'browse' | 'adjust';
  selectedClip: Clip | null;
  onClose: () => void;
  onApplyPackage: (pkg: PackageInfo) => void;
  onUpdateParam: (kind: PackageKind, appliedId: string, key: string, value: number | boolean | string) => void;
  onRemoveApplied: (kind: PackageKind, appliedId: string) => void;
}

export const CatalogueSheet: React.FC<CatalogueSheetProps> = ({
  open,
  initialKind,
  initialTab = 'browse',
  selectedClip,
  onClose,
  onApplyPackage,
  onUpdateParam,
  onRemoveApplied,
}) => {
  const [kind, setKind] = useState<PackageKind>(initialKind);
  const [tab, setTab] = useState<'browse' | 'adjust'>(initialTab);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todo');

  // Sync kind when reopened with different initialKind
  React.useEffect(() => {
    if (open) {
      setKind(initialKind);
      setTab(initialTab);
      setSelectedCategory('Todo');
      setQuery('');
    }
  }, [open, initialKind, initialTab]);

  const counts = useMemo(() => {
    const map: Record<PackageKind, number> = { filter: 0, effect: 0, transition: 0, audio: 0 };
    for (const p of CATALOGUE_PACKAGES) map[p.kind]++;
    return map;
  }, []);

  const packagesOfKind = useMemo(
    () => CATALOGUE_PACKAGES.filter((p) => p.kind === kind),
    [kind]
  );

  const categories = useMemo(() => {
    const cats = Array.from(new Set(packagesOfKind.map((p) => p.category)));
    return ['Todo', ...cats];
  }, [packagesOfKind]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return packagesOfKind.filter((p) => {
      if (selectedCategory !== 'Todo' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [packagesOfKind, selectedCategory, query]);

  const appliedList: AppliedEffect[] = useMemo(() => {
    if (!selectedClip) return [];
    if (kind === 'filter') return selectedClip.filters;
    if (kind === 'audio') return selectedClip.audioEffects ?? [];
    return selectedClip.videoEffects;
  }, [selectedClip, kind]);

  const renderParamControl = (applied: AppliedEffect, param: ParamInfo) => {
    const val = applied.params[param.key] ?? param.default;
    if (param.type === 'bool') {
      const checked = Boolean(val);
      return (
        <div key={param.key} className="flex items-center justify-between py-1">
          <span className="text-xs text-[var(--fg-muted)]">{param.label}</span>
          <button
            type="button"
            onClick={() => onUpdateParam(kind, applied.id, param.key, !checked)}
            className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
              checked ? 'bg-[var(--accent)]' : 'bg-[var(--well)] border border-[var(--line-strong)]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                checked ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      );
    }

    if (param.type === 'enum' && param.values) {
      return (
        <div key={param.key} className="flex flex-col gap-1.5">
          <span className="text-xs text-[var(--fg-muted)]">{param.label}</span>
          <div className="flex flex-wrap gap-1.5">
            {param.values.map((v, i) => (
              <ChoiceChip
                key={String(v)}
                small
                label={param.labels?.[i] ?? String(v)}
                selected={val === v}
                onClick={() => onUpdateParam(kind, applied.id, param.key, v)}
              />
            ))}
          </div>
        </div>
      );
    }

    if (param.type === 'color') {
      const hex = typeof val === 'string' && val.startsWith('#') ? val : '#CBF53F';
      return (
        <div key={param.key} className="flex items-center justify-between py-1">
          <span className="text-xs text-[var(--fg-muted)]">{param.label}</span>
          <input
            type="color"
            value={hex}
            onChange={(e) => onUpdateParam(kind, applied.id, param.key, e.target.value)}
            className="w-8 h-7 rounded border border-[var(--line)] bg-transparent cursor-pointer"
          />
        </div>
      );
    }

    // Numeric float / int / wheel / curve fallback
    const min = param.min ?? 0;
    const max = param.max ?? 1;
    const step = param.step ?? (param.type === 'int' ? 1 : 0.02);
    const numVal = typeof val === 'number' ? val : Number(param.default ?? min);
    const display =
      param.unit === '%' || (max === 1 && min === 0)
        ? `${param.unit === '%' ? Math.round(numVal) : Math.round(numVal * 100)}%`
        : `${Number(numVal.toFixed(2))}${param.unit ? ` ${param.unit}` : ''}`;

    return (
      <ValueSlider
        key={param.key}
        label={param.label}
        valueText={display}
        min={min}
        max={max}
        step={step}
        value={numVal}
        onChange={(v) => onUpdateParam(kind, applied.id, param.key, v)}
      />
    );
  };

  const kindLabelEs =
    kind === 'filter'
      ? 'Color y Filtros'
      : kind === 'audio'
      ? 'Efectos de Audio'
      : kind === 'transition'
      ? 'Transiciones'
      : 'Efectos';

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={`Catálogo completo — ${kindLabelEs} (${packagesOfKind.length})`}
      headerRight={
        <div className="flex items-center bg-[var(--well)] rounded-[4px] p-0.5 border border-black/80">
          <button
            type="button"
            onClick={() => setTab('browse')}
            className={`px-2.5 py-1 rounded-[3px] text-[11px] font-medium cursor-pointer ${
              tab === 'browse' ? 'bg-[#35549E] text-white' : 'text-[var(--fg-muted)] hover:text-white'
            }`}
          >
            Explorar ({packagesOfKind.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('adjust')}
            className={`px-2.5 py-1 rounded-[3px] text-[11px] font-medium cursor-pointer flex items-center gap-1 ${
              tab === 'adjust' ? 'bg-[#35549E] text-white' : 'text-[var(--fg-muted)] hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            Inspector {appliedList.length > 0 ? `(${appliedList.length})` : ''}
          </button>
        </div>
      }
    >
      {/* Kind switcher with exact counts */}
      <div className="flex items-center gap-1.5 mb-3 overflow-x-auto no-scrollbar">
        {(['filter', 'effect', 'transition', 'audio'] as PackageKind[]).map((k) => (
          <ChoiceChip
            key={k}
            small
            label={
              k === 'audio'
                ? `Audio FX (${counts.audio})`
                : k === 'filter'
                ? `Filtros (${counts.filter})`
                : k === 'transition'
                ? `Transiciones (${counts.transition})`
                : `Efectos (${counts.effect})`
            }
            selected={kind === k}
            onClick={() => {
              setKind(k);
              setSelectedCategory('Todo');
            }}
          />
        ))}
      </div>

      {tab === 'browse' ? (
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Left FCP Category Sidebar */}
          <div className="sm:w-40 shrink-0 rounded-[4px] bg-[var(--well)] border border-black/80 p-1.5 flex sm:flex-col gap-1 overflow-x-auto sm:overflow-y-auto sm:max-h-[56vh] no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-1 rounded-[3px] text-[11px] text-left whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#35549E] text-white font-semibold'
                    : 'text-[var(--fg-muted)] hover:text-white hover:bg-[var(--raised)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex-1 flex flex-col gap-2.5 min-w-0">
            {/* Search Field */}
            <div className="flex items-center bg-[var(--well)] border border-white/10 rounded-[4px] px-2.5 h-8">
              <Search className="w-3.5 h-3.5 text-[var(--fg-dim)] mr-2 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Buscar entre ${packagesOfKind.length} ítems...`}
                className="bg-transparent text-xs text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none w-full"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} className="text-[var(--fg-muted)] cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 3-Column Grid (19x3 filtros, 16x3 efectos, 10x3 transiciones) */}
            <div className="grid grid-cols-3 gap-2.5 max-h-[54vh] overflow-y-auto pr-0.5">
              {filtered.map((pkg, idx) => {
                const isApplied = appliedList.some((a) => a.packageId === pkg.id);
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-concat-package', JSON.stringify(pkg));
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onClick={() => onApplyPackage(pkg)}
                    title={pkg.description}
                    className={`p-1.5 rounded-[4px] border text-left transition-colors cursor-pointer flex flex-col gap-1.5 ${
                      isApplied
                        ? 'bg-[var(--accent-soft)] border-[#FFCC00]'
                        : 'bg-[var(--well)] border-black/80 hover:border-[#0A84FF] hover:bg-[var(--raised)]'
                    }`}
                  >
                    <div className="relative aspect-video w-full rounded-[3px] overflow-hidden border border-black/60">
                      {renderPackageThumbnail(pkg, idx)}
                      {isApplied && (
                        <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-[#FFCC00] text-black flex items-center justify-center shadow">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="px-0.5">
                      <div className="text-[11px] font-semibold text-[var(--fg)] truncate">{pkg.name}</div>
                      <div className="text-[9.5px] text-[var(--fg-dim)] truncate">{pkg.category}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {appliedList.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--fg-muted)]">
              Sin elementos aplicados en el clip activo. Selecciona uno en Explorar.
            </div>
          ) : (
            appliedList.map((applied) => {
              const pkg = CATALOGUE_PACKAGES.find((p) => p.id === applied.packageId);
              const params = pkg?.params ?? [];
              return (
                <div
                  key={applied.id}
                  className="p-3 rounded-[4px] bg-[var(--well)] border border-black/80 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-[#5AC8FA]">{applied.name}</div>
                      <div className="text-[10px] text-[var(--fg-dim)]">{pkg?.category ?? kind}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveApplied(kind, applied.id)}
                      title="Eliminar"
                      className="w-7 h-7 rounded-[4px] hover:bg-[#2B1717] text-[var(--fg-muted)] hover:text-[var(--danger)] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {params.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      {params.slice(0, 8).map((param) => renderParamControl(applied, param))}
                    </div>
                  ) : (
                    <ValueSlider
                      label="Intensidad"
                      valueText={`${Math.round(Number(applied.params.intensity ?? 1) * 100)}%`}
                      min={0}
                      max={1}
                      step={0.02}
                      value={Number(applied.params.intensity ?? 1)}
                      onChange={(v) => onUpdateParam(kind, applied.id, 'intensity', v)}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </BottomSheet>
  );
};
