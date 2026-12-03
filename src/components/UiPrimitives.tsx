import React from 'react';
import { X } from 'lucide-react';

interface IconActionProps {
  onClick: () => void;
  title: string;
  disabled?: boolean;
  active?: boolean;
  danger?: boolean;
  size?: 'xs' | 'sm' | 'md';
  children: React.ReactNode;
}

export const IconAction: React.FC<IconActionProps> = ({
  onClick,
  title,
  disabled = false,
  active = false,
  danger = false,
  size = 'md',
  children,
}) => {
  const dim = size === 'xs' ? 'w-6 h-6 rounded-[4px]' : size === 'sm' ? 'w-7 h-7 rounded-[5px]' : 'w-8 h-8 rounded-[6px]';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={`${dim} inline-flex items-center justify-center border transition-colors select-none cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
        active
          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[#59AEFF]'
          : danger
          ? 'bg-[#2C1818] border-[var(--danger)]/40 text-[var(--danger)] hover:bg-[#3A1E1E]'
          : 'bg-[var(--raised)] border-black/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] text-[var(--fg)] hover:bg-[var(--field-active)]'
      }`}
    >
      {children}
    </button>
  );
};

interface AccentButtonProps {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const AccentButton: React.FC<AccentButtonProps> = ({
  onClick,
  disabled = false,
  className = '',
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`h-7 px-3 rounded-[5px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--on-accent)] font-semibold text-[11.5px] inline-flex items-center justify-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] border border-black/50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${className}`}
  >
    {children}
  </button>
);

export const GhostButton: React.FC<AccentButtonProps> = ({
  onClick,
  disabled = false,
  className = '',
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`h-7 px-3 rounded-[5px] bg-[var(--raised)] hover:bg-[var(--field-active)] border border-black/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] text-[var(--fg)] font-medium text-[11.5px] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${className}`}
  >
    {children}
  </button>
);

interface ChoiceChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  small?: boolean;
}

export const ChoiceChip: React.FC<ChoiceChipProps> = ({ label, selected, onClick, small }) => (
  <button
    type="button"
    onClick={onClick}
    className={`${small ? 'h-6 px-2 text-[10.5px]' : 'h-7 px-2.5 text-[11px]'} rounded-[4px] border font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
      selected
        ? 'bg-[var(--accent)] border-black/60 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
        : 'bg-[var(--launch-field)] border-black/60 text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--raised)]'
    }`}
  >
    {label}
  </button>
);

interface ValueSliderProps {
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}

export const ValueSlider: React.FC<ValueSliderProps> = ({
  label,
  valueText,
  value,
  min,
  max,
  step = 0.01,
  onChange,
}) => (
  <div className="grid grid-cols-[96px_1fr_52px] items-center gap-2 w-full">
    <span className="text-[11px] text-[var(--fg-muted)] truncate text-right">{label}</span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full"
    />
    <span className="h-5 px-1.5 rounded-[3px] bg-[var(--well)] border border-white/10 text-[10.5px] font-medium text-[var(--fg)] tnum flex items-center justify-end">
      {valueText}
    </span>
  </div>
);

interface ToolPanelProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

export const ToolPanel: React.FC<ToolPanelProps> = ({
  title,
  subtitle,
  onClose,
  rightAction,
  children,
}) => (
  <div className="bg-[var(--panel)] border-t border-black px-3 py-2.5 flex flex-col gap-2.5">
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-baseline gap-2 min-w-0">
        <span className="text-[11px] font-semibold text-[var(--fg)] truncate">{title}</span>
        {subtitle && <span className="text-[10.5px] text-[var(--fg-dim)] truncate">{subtitle}</span>}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {rightAction}
        <button
          type="button"
          onClick={onClose}
          title="Close"
          className="h-6 px-2 rounded-[4px] bg-[var(--raised)] hover:bg-[var(--field-active)] text-[10.5px] font-semibold text-[var(--fg)] cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
    {children}
  </div>
);

interface ToolButtonProps {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
  badge?: string | number;
}

export const ToolButton: React.FC<ToolButtonProps> = ({
  label,
  icon,
  onClick,
  active = false,
  disabled = false,
  danger = false,
  badge,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`relative shrink-0 h-7 px-2 rounded-[4px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap ${
      active
        ? 'bg-[var(--accent)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
        : danger
        ? 'text-[var(--danger)] hover:bg-[#2B1717]'
        : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--raised)]'
    }`}
  >
    <div className="relative flex items-center justify-center">
      {icon}
      {badge !== undefined && badge !== 0 && badge !== '' && (
        <span className="ml-1 px-1 rounded bg-black/40 text-[9px] font-bold tnum">
          {badge}
        </span>
      )}
    </div>
    <span className="text-[11px] font-medium leading-none">{label}</span>
  </button>
);

interface ModalDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}

export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  title,
  onClose,
  maxWidth = 'max-w-md',
  children,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`w-full ${maxWidth} bg-[var(--panel)] border border-white/15 rounded-lg shadow-2xl overflow-hidden`}>
        <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--chrome)] border-b border-black">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              title="Close"
              className="w-3 h-3 rounded-full bg-[#FF5F57] border border-black/30 hover:brightness-110 cursor-pointer"
            />
            <span className="w-3 h-3 rounded-full bg-[#FEBC2E]/40 border border-black/20" />
            <span className="w-3 h-3 rounded-full bg-[#28C840]/40 border border-black/20" />
          </div>
          <h2 className="text-xs font-semibold text-[var(--fg)]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-[4px] hover:bg-[var(--raised)] text-[var(--fg-muted)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  title,
  onClose,
  headerRight,
  children,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[86vh] flex flex-col bg-[var(--panel)] border border-white/15 rounded-lg shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--chrome)] border-b border-black shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              title="Close"
              className="w-3 h-3 rounded-full bg-[#FF5F57] border border-black/30 hover:brightness-110 cursor-pointer"
            />
            <h2 className="text-xs font-semibold text-[var(--fg)]">{title}</h2>
          </div>
          <div className="flex items-center gap-2">
            {headerRight}
            <button
              type="button"
              onClick={onClose}
              className="w-6 h-6 rounded-[4px] hover:bg-[var(--raised)] text-[var(--fg-muted)] flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
};
