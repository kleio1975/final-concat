import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';

export interface ContextMenuItem {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
  divider?: boolean;
  danger?: boolean;
  onClick?: () => void;
  children?: ContextMenuItem[];
}

interface ContextMenuProps {
  open: boolean;
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ open, x, y, items, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ left: x, top: y });
  const [hoverSubIdx, setHoverSubIdx] = useState<number | null>(null);

  useEffect(() => {
    setHoverSubIdx(null);
  }, [open, x, y]);

  useLayoutEffect(() => {
    if (!open || !menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const pad = 8;
    const maxX = Math.max(pad, window.innerWidth - rect.width - pad);
    const maxY = Math.max(pad, window.innerHeight - rect.height - pad);
    setCoords({
      left: Math.min(Math.max(pad, x), maxX),
      top: Math.min(Math.max(pad, y), maxY),
    });
  }, [open, x, y, items]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, onClose]);

  if (!open || items.length === 0) return null;

  const openSubLeft = coords.left + 250 + 180 > window.innerWidth;

  return (
    <div
      ref={menuRef}
      onContextMenu={(e) => e.preventDefault()}
      style={{ left: coords.left, top: coords.top }}
      className="fixed z-[100] min-w-[248px] max-w-[300px] rounded-[7px] bg-[#242428]/95 backdrop-blur-xl border border-white/18 shadow-[0_16px_42px_rgba(0,0,0,0.75)] py-1 text-[11.5px] text-[#EBEBF0] select-none"
    >
      {items.map((item, idx) => {
        if (item.divider) {
          return <div key={`div-${idx}`} className="my-1 border-t border-white/12" />;
        }
        const hasChildren = Boolean(item.children && item.children.length > 0);
        const subOpen = hasChildren && hoverSubIdx === idx && !item.disabled;

        return (
          <div
            key={`${item.label}-${idx}`}
            className="relative px-1"
            onMouseEnter={() => setHoverSubIdx(hasChildren ? idx : null)}
          >
            <button
              type="button"
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                if (hasChildren) {
                  setHoverSubIdx(hoverSubIdx === idx ? null : idx);
                  return;
                }
                onClose();
                item.onClick?.();
              }}
              className={`w-full px-3 py-1.5 rounded-[4px] text-left flex items-center justify-between gap-6 transition-colors ${
                item.disabled
                  ? 'opacity-35 cursor-default'
                  : item.danger
                  ? 'text-[#FF453A] hover:bg-[#FF3B30] hover:text-white cursor-pointer'
                  : 'hover:bg-[#0A84FF] hover:text-white cursor-pointer'
              }`}
            >
              <span className="flex items-center gap-1.5 truncate">
                {items.some((it) => it.checked !== undefined) && (
                  <span className="w-3 inline-flex items-center justify-center text-[10px] shrink-0">
                    {item.checked ? '✓' : ''}
                  </span>
                )}
                <span className="truncate">{item.label}</span>
              </span>
              {hasChildren ? (
                <ChevronRight className="w-3 h-3 opacity-75 shrink-0" />
              ) : item.shortcut ? (
                <span
                  className={`text-[10.5px] font-lcd shrink-0 ${
                    item.danger ? 'opacity-90' : 'opacity-65'
                  }`}
                >
                  {item.shortcut}
                </span>
              ) : null}
            </button>

            {subOpen && item.children && (
              <div
                className={`absolute top-0 min-w-[175px] rounded-[7px] bg-[#242428]/98 backdrop-blur-xl border border-white/18 shadow-2xl py-1 px-1 z-[110] ${
                  openSubLeft ? 'right-full mr-1' : 'left-full ml-1'
                }`}
              >
                {item.children.map((sub, sIdx) =>
                  sub.divider ? (
                    <div key={`sdiv-${sIdx}`} className="my-1 border-t border-white/12" />
                  ) : (
                    <button
                      key={`${sub.label}-${sIdx}`}
                      type="button"
                      disabled={sub.disabled}
                      onClick={() => {
                        if (sub.disabled) return;
                        onClose();
                        sub.onClick?.();
                      }}
                      className="w-full px-2.5 py-1 rounded-[4px] text-left flex items-center justify-between gap-3 hover:bg-[#0A84FF] hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span className="w-3 inline-flex items-center justify-center text-[10px]">
                          {sub.checked ? '✓' : ''}
                        </span>
                        <span className="truncate">{sub.label}</span>
                      </span>
                      {sub.shortcut && (
                        <span className="text-[10px] opacity-65 font-lcd shrink-0">{sub.shortcut}</span>
                      )}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
