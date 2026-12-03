import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Clapperboard, Download, Trash2 } from 'lucide-react';
import type { ModelInfo } from '../types/concat';
import { formatBytes } from '../utils/timecode';
import { GhostButton, ModalDialog } from '../components/UiPrimitives';

interface SettingsScreenProps {
  models: ModelInfo[];
  onDownloadModel: (id: string) => void;
  onDeleteModel: (id: string) => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  models,
  onDownloadModel,
  onDeleteModel,
  onBack,
}) => {
  const [confirmRemove, setConfirmRemove] = useState<ModelInfo | null>(null);
  const captionModels = models.filter((m) => m.group === 'captions');
  const speechModels = models.filter((m) => m.group === 'speech');

  const renderGroup = (title: string, list: ModelInfo[]) => (
    <section className="flex flex-col gap-2">
      <h2 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--fg-dim)]">{title}</h2>
      <div className="rounded-[5px] bg-[var(--panel)] border border-black divide-y divide-black/70 overflow-hidden shadow">
        {list.map((m) => (
          <div key={m.id} className="p-3.5 flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--fg)] truncate">{m.name}</span>
                <span className="text-[10.5px] text-[var(--fg-dim)] font-lcd">{formatBytes(m.sizeBytes)}</span>
              </div>
              <p className="text-[11px] text-[var(--fg-muted)] mt-0.5">{m.description}</p>
              {m.downloading && (
                <div className="mt-2 h-1.5 w-full max-w-xs rounded-[2px] bg-[var(--well)] overflow-hidden">
                  <div
                    className="h-full bg-[#0A84FF] transition-all duration-150"
                    style={{ width: `${Math.round((m.progress ?? 0) * 100)}%` }}
                  />
                </div>
              )}
            </div>
            <div className="shrink-0">
              {m.installed ? (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--green)]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Instalado
                  </span>
                  {m.id !== 'whisper-tiny.en' && m.id !== 'tts-system' && (
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(m)}
                      title="Eliminar modelo"
                      className="w-7 h-7 rounded-[4px] hover:bg-[#2B1717] text-[var(--fg-muted)] hover:text-[var(--danger)] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : m.downloading ? (
                <span className="text-[11px] font-semibold text-[#59AEFF] font-lcd">
                  {Math.round((m.progress ?? 0) * 100)}%
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onDownloadModel(m.id)}
                  className="h-7 px-2.5 rounded-[4px] bg-[var(--raised)] hover:bg-[var(--field-active)] border border-black/60 text-[11px] font-semibold text-[var(--fg)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3 h-3 text-[#0A84FF]" /> Descargar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--fg)] flex flex-col select-none">
      <header className="sticky top-0 z-20 h-11 px-4 bg-[var(--chrome)] border-b border-black flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBack}
              className="w-3 h-3 rounded-full bg-[#FF5F57] border border-black/40 cursor-pointer"
            />
            <span className="w-3 h-3 rounded-full bg-[#FEBC2E]/40 border border-black/30" />
            <span className="w-3 h-3 rounded-full bg-[#28C840]/40 border border-black/30" />
          </div>
          <button
            type="button"
            onClick={onBack}
            className="h-7 px-2.5 rounded-[4px] bg-[var(--raised)] hover:bg-[var(--field-active)] border border-black/60 inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg)] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver al editor
          </button>
          <h1 className="text-xs font-semibold">Ajustes de Final Cut Pro</h1>
        </div>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {renderGroup('Modelos de transcripción y subtítulos', captionModels)}
        {renderGroup('Voces de narración (Texto a voz)', speechModels)}

        <section className="flex flex-col gap-2">
          <h2 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--fg-dim)]">Sistema</h2>
          <div className="rounded-[5px] bg-[var(--panel)] border border-black p-4 flex items-center justify-between shadow">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[5px] bg-[var(--well)] border border-white/10 flex items-center justify-center text-[#0A84FF]">
                <Clapperboard className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--fg)]">Final Cut Pro · Estación de edición</div>
                <div className="text-[11px] text-[var(--fg-muted)] font-lcd">
                  Motor Canvas Web · 30fps SMPTE · 157 paquetes FX
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <ModalDialog open={!!confirmRemove} title="Eliminar modelo" onClose={() => setConfirmRemove(null)}>
        <div className="flex flex-col gap-3.5">
          <p className="text-xs text-[var(--fg-muted)]">
            ¿Eliminar <span className="text-white font-semibold">{confirmRemove?.name}</span> de la caché local?
          </p>
          <div className="flex justify-end gap-2">
            <GhostButton onClick={() => setConfirmRemove(null)}>Cancelar</GhostButton>
            <button
              type="button"
              onClick={() => {
                if (confirmRemove) onDeleteModel(confirmRemove.id);
                setConfirmRemove(null);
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
