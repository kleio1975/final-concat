import React, { useMemo, useState } from 'react';
import { Check, Layers, LayoutGrid, Maximize2, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATALOGUE_PACKAGES } from '../data/catalogue';
import { clearActiveDrag, writeDragData } from '../engine/dragBridge';
import type { Clip, PackageInfo, PackageKind } from '../types/concat';

interface EffectsDrawerProps {
  mode: PackageKind;
  selectedClip: Clip | null;
  onModeChange: (kind: PackageKind) => void;
  onApplyPackage: (pkg: PackageInfo) => void;
  onPlacePackageAbove: (pkg: PackageInfo) => void;
  onOpenFullCatalogue: (kind: PackageKind, tab?: 'browse' | 'adjust') => void;
  onHoverPackage?: (pkg: PackageInfo | null) => void;
  onClose: () => void;
}

export function getPreviewFilterCss(idRaw: string): string {
  const id = idRaw.replace(/^concat\./, '');
  if (id === 'noir' || id === 'mono' || id === 'silver' || id === 'high-contrast-mono') {
    return `grayscale(1) contrast(${id === 'noir' || id === 'high-contrast-mono' ? 1.35 : 1.12})`;
  }
  if (id === 'bleach-bypass') return 'saturate(0.35) contrast(1.42) brightness(0.95)';
  if (id === 'bronze' || id === 'vintage' || id === 'retro-70s' || id === 'walnut' || id === 'super-8') {
    return 'sepia(0.62) contrast(1.15) saturate(1.15)';
  }
  if (id === 'golden-hour' || id === 'autumn' || id === 'warm' || id === 'delicious' || id === 'falling-dust') {
    return 'sepia(0.35) saturate(1.45) brightness(1.06)';
  }
  if (id === 'blush' || id === 'rosy' || id === 'pink-fuzz') {
    return 'sepia(0.24) hue-rotate(-16deg) saturate(1.32) brightness(1.07)';
  }
  if (id === 'cyberpunk' || id === 'neon' || id === 'vaporwave') {
    return `hue-rotate(${id === 'vaporwave' ? 275 : 230}deg) saturate(1.75) contrast(1.22)`;
  }
  if (id === 'teal-orange' || id === 'aquamarine' || id === 'cloudless-sky') {
    return 'saturate(1.45) contrast(1.18) hue-rotate(-10deg)';
  }
  if (id === 'cool' || id === 'cool-blue' || id === 'winter-cool' || id === 'sci-fi' || id === 'after-hours' || id === 'night') {
    return `hue-rotate(-24deg) saturate(1.15) brightness(${id === 'night' || id === 'after-hours' ? 0.82 : 0.96}) contrast(1.12)`;
  }
  if (id === 'city-lights' || id === 'wet-street' || id === 'moody' || id === 'spooky') {
    return `contrast(1.28) brightness(0.88) saturate(${id === 'spooky' ? 0.58 : 1.2})`;
  }
  if (id === 'vivid' || id === 'vibrance' || id === 'contrast-pop' || id === 'landscape-pop' || id === 'tropical' || id === 'fresh') {
    return 'saturate(1.65) contrast(1.18)';
  }
  if (id === 'dreamy' || id === 'soft-light' || id === 'luminous' || id === 'mint-haze' || id === 'whitewash' || id === 'linen' || id === 'window-seat') {
    return `brightness(1.14) contrast(0.88) ${id === 'dreamy' ? 'blur(1.2px)' : ''}`;
  }
  if (id === 'retro-cartoon' || id === 'posterize') return 'contrast(1.65) saturate(1.8)';
  if (id.includes('blur')) return 'blur(1.8px)';
  if (id === 'duotone') return 'grayscale(0.9) sepia(0.65) hue-rotate(-25deg) contrast(1.28)';
  if (id === 'old-film') return 'sepia(0.5) saturate(0.65) contrast(1.2)';
  if (id === 'glow' || id === 'corona' || id === 'halation' || id === 'flash' || id === 'bloom-pulse' || id === 'beat-pulse') {
    return 'brightness(1.22) contrast(1.08)';
  }
  if (id === 'exposure') return 'brightness(1.18)';
  if (id === 'contrast') return 'contrast(1.32)';
  if (id === 'saturation') return 'saturate(1.55)';
  return 'none';
}

export function renderPackageThumbnail(pkg: PackageInfo, idx: number) {
  const id = pkg.id.replace(/^concat\./, '');

  if (pkg.kind === 'transition') {
    const isBlack = id.includes('black');
    const isWhite = id.includes('white') || id.includes('flash');
    const isGlitch = id.includes('glitch') || id.includes('rgb');
    const isBurn = id.includes('burn') || id.includes('light-leak');
    return (
      <div className="w-full h-full flex relative overflow-hidden bg-[#101014]">
        <img
          src="/assets/fcp_sample_a.jpg"
          alt=""
          draggable={false}
          className="w-1/2 h-full object-cover"
          style={{ filter: isBlack ? 'brightness(0.7)' : isWhite ? 'brightness(1.25)' : 'none' }}
        />
        <img
          src="/assets/fcp_sample_b.jpg"
          alt=""
          draggable={false}
          className="w-1/2 h-full object-cover"
          style={{ filter: isBlack ? 'brightness(0.7)' : isWhite ? 'brightness(1.25)' : 'none' }}
        />
        {isGlitch ? (
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 bg-gradient-to-r from-[#FF3B30]/75 via-[#30D158]/75 to-[#0A84FF]/75" />
        ) : isBlack ? (
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-r from-transparent via-black/95 to-transparent" />
        ) : isWhite ? (
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-r from-transparent via-white/90 to-transparent" />
        ) : isBurn ? (
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-r from-transparent via-amber-400/80 to-transparent" />
        ) : (
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-4 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
        )}
        <div className="absolute bottom-0.5 right-0.5 px-1 rounded-[2px] bg-black/70 text-[7px] font-bold text-white/95 tracking-wider">
          A ▸ B
        </div>
      </div>
    );
  }

  if (pkg.kind === 'audio') {
    return (
      <div className="w-full h-full bg-[#10281D] flex items-end justify-center gap-[1.5px] px-1.5 py-1.5 relative">
        {[0.35, 0.75, 0.5, 0.9, 0.65, 0.4, 0.85, 0.55, 0.7, 0.45].map((h, i) => (
          <div
            key={i}
            className="flex-1 bg-[#30D158] rounded-t-[1px]"
            style={{ height: `${Math.round(((h + ((idx % 4) * 0.12)) % 1) * 78 + 16)}%` }}
          />
        ))}
        <span className="absolute top-0.5 right-1 text-[7px] font-bold px-1 rounded-[2px] bg-black/60 text-[#7CF09A]">
          AUDIO
        </span>
      </div>
    );
  }

  const filterCss = getPreviewFilterCss(id);

  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-hidden bg-[#101014]">
      <img
        src="/assets/fcp_sample_a.jpg"
        alt=""
        draggable={false}
        className="w-full h-full object-cover"
        style={{ filter: filterCss }}
      />
      {(id.includes('vhs') || id.includes('crt') || id.includes('scan-lines')) && (
        <div
          className="absolute inset-0 opacity-55 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent 0px, transparent 2px, rgba(0,0,0,0.65) 2px, rgba(0,0,0,0.65) 4px)',
          }}
        />
      )}
      {id.includes('vignette') && (
        <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_30%,rgba(0,0,0,0.85)_100%)]" />
      )}
      {(id.includes('light-leak') || id.includes('lens-flare')) && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(255,175,65,0.6),transparent_65%)]" />
      )}
      {(id.includes('glitch') || id.includes('chromatic') || id.includes('rgb')) && (
        <div className="absolute inset-0 bg-gradient-to-r from-[#FF3B30]/25 via-transparent to-[#0A84FF]/25 mix-blend-screen" />
      )}
      {id === 'split-screen' && (
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-[1px] bg-black/80 pointer-events-none">
          <div className="border border-white/25" />
          <div className="border border-white/25" />
          <div className="border border-white/25" />
          <div className="border border-white/25" />
        </div>
      )}
      {id === 'mirror' && (
        <div className="absolute inset-y-0 left-1/2 w-[1.5px] bg-white/70 pointer-events-none" />
      )}
      <span className="absolute bottom-0.5 right-0.5 text-[7px] font-bold px-1 rounded-[2px] bg-black/70 text-white/90">
        {pkg.kind === 'filter' ? 'FILTRO' : 'EFECTO'}
      </span>
    </div>
  );
}

export const EffectsDrawer: React.FC<EffectsDrawerProps> = ({
  mode,
  selectedClip,
  onModeChange,
  onApplyPackage,
  onPlacePackageAbove,
  onOpenFullCatalogue,
  onHoverPackage,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('Todo');
  const [query, setQuery] = useState('');

  React.useEffect(() => {
    setSelectedCategory('Todo');
    setQuery('');
  }, [mode]);

  const counts = useMemo(() => {
    const map: Record<PackageKind, number> = { filter: 0, effect: 0, transition: 0, audio: 0 };
    for (const p of CATALOGUE_PACKAGES) map[p.kind]++;
    return map;
  }, []);

  const packagesOfKind = useMemo(
    () => CATALOGUE_PACKAGES.filter((p) => p.kind === mode),
    [mode]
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

  const appliedIds = useMemo(() => {
    if (!selectedClip) return new Set<string>();
    const list =
      mode === 'filter'
        ? selectedClip.filters
        : mode === 'audio'
        ? selectedClip.audioEffects ?? []
        : selectedClip.videoEffects;
    return new Set(list.map((a) => a.packageId));
  }, [selectedClip, mode]);

  const modeTitle =
    mode === 'transition'
      ? 'Transiciones'
      : mode === 'filter'
      ? 'Filtros'
      : mode === 'audio'
      ? 'Audio FX'
      : 'Efectos';

  return (
    <aside className="w-full lg:w-[400px] xl:w-[450px] shrink-0 bg-[#141416] border-l border-black flex flex-col min-h-0 select-none">
      {/* Header Row with all 4 kind tabs + counts */}
      <div className="h-7 px-1.5 bg-[#1D1D20] border-b border-black flex items-center justify-between gap-1 shrink-0">
        <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
          {([
            ['filter', `Filtros (${counts.filter})`],
            ['effect', `Efectos (${counts.effect})`],
            ['transition', `Transiciones (${counts.transition})`],
            ['audio', `Audio (${counts.audio})`],
          ] as [PackageKind, string][]).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => onModeChange(k)}
              className={`h-5 px-1.5 rounded-[3px] text-[10px] font-medium whitespace-nowrap cursor-pointer ${
                mode === k ? 'bg-[#35549E] text-white font-semibold' : 'text-[var(--fg-muted)] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenFullCatalogue(mode, 'browse')}
            title="Abrir catálogo completo en 3 columnas"
            className="w-5 h-5 rounded-[3px] text-[var(--fg-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onOpenFullCatalogue(mode, 'adjust')}
            title="Ajustar parámetros en inspector"
            className="w-5 h-5 rounded-[3px] text-[var(--fg-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <SlidersHorizontal className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Cerrar explorador"
            className="w-5 h-5 rounded-[3px] text-[var(--fg-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Split: Left Categories + Right 3-Column Preview Grid */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Category List */}
        <div className="w-28 sm:w-32 shrink-0 bg-[#18181B] border-r border-black overflow-y-auto py-1">
          <div className="px-2 py-1 text-[10.5px] font-semibold text-white">{modeTitle}</div>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`w-full px-2 py-1 text-[10.5px] text-left truncate cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#35549E] text-white font-medium'
                  : 'text-[var(--fg-muted)] hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Right 3-Column Thumbnail Grid */}
        <div className="flex-1 overflow-y-auto p-2 bg-[#141416]">
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <span className="text-[10px] text-[var(--fg-dim)]">
              {selectedCategory === 'Todo' ? 'Instalados' : selectedCategory} · {filtered.length}
            </span>
            <span className="text-[9.5px] text-[var(--fg-dim)] hidden sm:inline">
              Arrastra sobre un clip o encima
            </span>
            <button
              type="button"
              onClick={() => onOpenFullCatalogue(mode, 'browse')}
              className="text-[10px] text-[#59AEFF] hover:underline cursor-pointer"
            >
              Ver todos
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {filtered.map((pkg, idx) => {
              const applied = appliedIds.has(pkg.id);
              const canPlaceAbove = pkg.kind === 'filter' || pkg.kind === 'effect';
              return (
                <div
                  key={pkg.id}
                  draggable
                  onDragStart={(e) => writeDragData(e.dataTransfer, { kind: 'package', data: pkg })}
                  onDragEnd={() => clearActiveDrag()}
                  onMouseEnter={() => onHoverPackage?.(pkg)}
                  onMouseLeave={() => onHoverPackage?.(null)}
                  onClick={() => {
                    onHoverPackage?.(null);
                    onApplyPackage(pkg);
                  }}
                  title={`${pkg.name} — ${pkg.description} (Clic para aplicar o arrastra a la línea de tiempo)`}
                  className="group text-left flex flex-col gap-0.5 cursor-pointer"
                >
                  <div
                    className={`relative aspect-video w-full rounded-[3px] overflow-hidden border transition-all ${
                      applied
                        ? 'border-[#FFCC00] ring-1 ring-[#FFCC00]'
                        : 'border-black group-hover:border-[#0A84FF]'
                    }`}
                  >
                    {renderPackageThumbnail(pkg, idx)}
                    {applied && (
                      <div className="absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-[#FFCC00] text-black flex items-center justify-center shadow">
                        <Check className="w-2 h-2 stroke-[3]" />
                      </div>
                    )}
                    {canPlaceAbove && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlacePackageAbove(pkg);
                        }}
                        title="Poner como capa encima de los clips"
                        className="opacity-0 group-hover:opacity-100 absolute top-0.5 right-0.5 h-4 px-1 rounded-[2px] bg-[#0A84FF]/95 text-white text-[8px] font-bold flex items-center gap-0.5 shadow cursor-pointer"
                      >
                        <Layers className="w-2.5 h-2.5" /> Encima
                      </button>
                    )}
                  </div>
                  <span className="text-[9.5px] text-[var(--fg)] group-hover:text-white leading-tight line-clamp-1 px-0.5">
                    {pkg.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Search & Item Count Bar */}
      <div className="h-7 px-2 bg-[#1C1C1F] border-t border-black flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onOpenFullCatalogue(mode, 'browse')}
          title="Abrir vista ampliada de 3 columnas"
          className="text-[var(--fg-muted)] hover:text-white cursor-pointer shrink-0"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
        </button>
        <div className="flex-1 flex items-center bg-[#111113] border border-white/10 rounded-[3px] px-1.5 h-5">
          <Search className="w-3 h-3 text-[var(--fg-dim)] mr-1 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar"
            className="bg-transparent text-[10.5px] text-[var(--fg)] placeholder:text-[var(--fg-dim)] focus:outline-none w-full"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="text-[var(--fg-dim)] cursor-pointer">
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
        <span className="text-[10px] text-[var(--fg-dim)] font-lcd shrink-0">{filtered.length} ítems</span>
      </div>
    </aside>
  );
};
