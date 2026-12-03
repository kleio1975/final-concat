import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, Film, Loader2 } from 'lucide-react';
import type { ExportPreset, ProjectView } from '../types/concat';
import { EXPORT_PRESETS, formatShortTimecode } from '../utils/timecode';
import { renderProjectFrame } from './PreviewCanvas';
import { AccentButton, BottomSheet, GhostButton } from './UiPrimitives';

interface ExportSheetProps {
  open: boolean;
  project: ProjectView;
  onClose: () => void;
}

export const ExportSheet: React.FC<ExportSheetProps> = ({ open, project, onClose }) => {
  const [preset, setPreset] = useState<ExportPreset>(EXPORT_PRESETS[1]);
  const [status, setStatus] = useState<'idle' | 'rendering' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [fileExt, setFileExt] = useState<'webm' | 'png'>('webm');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const cancelRef = useRef(false);

  const handleClose = () => {
    cancelRef.current = true;
    setStatus('idle');
    setProgress(0);
    onClose();
  };

  const handleStartExport = async () => {
    cancelRef.current = false;
    setErrorMsg(null);
    setDownloadUrl(null);

    const dur = Math.max(0.5, project.duration);
    const aspect = project.width / Math.max(1, project.height);
    const outW = aspect >= 1 ? Math.round(preset.scale * aspect) : preset.scale;
    const outH = aspect >= 1 ? preset.scale : Math.round(preset.scale / aspect);

    const canvas = document.createElement('canvas');
    canvas.width = outW - (outW % 2);
    canvas.height = outH - (outH % 2);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setStatus('error');
      setErrorMsg('El contexto Canvas 2D no está disponible.');
      return;
    }

    // Check MediaRecorder support for real WebM video export
    const canRecord = typeof MediaRecorder !== 'undefined' && typeof canvas.captureStream === 'function';
    if (!canRecord) {
      // Fallback: render cover frame PNG
      renderProjectFrame(ctx, project, 0, canvas.width, canvas.height, false);
      const pngUrl = canvas.toDataURL('image/png');
      setDownloadUrl(pngUrl);
      setFileExt('png');
      setProgress(1);
      setStatus('done');
      return;
    }

    setStatus('rendering');
    setProgress(0);

    try {
      const stream = canvas.captureStream(preset.fps);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: preset.bitrate } : undefined);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      });

      recorder.start(100);
      const totalMs = dur * 1000;
      const startTs = performance.now();

      await new Promise<void>((resolve) => {
        const tick = (now: number) => {
          if (cancelRef.current) {
            resolve();
            return;
          }
          const elapsed = now - startTs;
          const t = Math.min(dur, elapsed / 1000);
          renderProjectFrame(ctx, project, t, canvas.width, canvas.height, true);
          setProgress(Math.min(0.99, elapsed / totalMs));
          if (elapsed < totalMs) {
            requestAnimationFrame(tick);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(tick);
      });

      recorder.stop();
      if (cancelRef.current) return;
      const blob = await donePromise;
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setFileExt('webm');
      setProgress(1);
      setStatus('done');
    } catch {
      setStatus('error');
      setErrorMsg('El navegador no pudo inicializar la codificación de vídeo WebM.');
    }
  };

  return (
    <BottomSheet open={open} onClose={handleClose} title="Compartir — Archivo maestro">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between p-3 rounded-[4px] bg-[var(--well)] border border-black/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[4px] bg-[var(--raised)] border border-white/10 flex items-center justify-center text-[#0A84FF]">
              <Film className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[var(--fg)]">{project.name}</div>
              <div className="text-[11px] text-[var(--fg-muted)] font-lcd">
                {project.width}×{project.height} · {preset.fps}p · {formatShortTimecode(project.duration)}
              </div>
            </div>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[3px] bg-[var(--raised)] border border-white/10 text-[#5AC8FA]">
            WebM / VP9
          </span>
        </div>

        {status === 'idle' && (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Formato y resolución
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {EXPORT_PRESETS.map((p) => {
                  const active = preset.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPreset(p)}
                      className={`p-3 rounded-[4px] border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[#0A84FF]'
                          : 'bg-[var(--well)] border-black/80 hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--fg)]">{p.label}</div>
                      <div className="text-[10.5px] text-[var(--fg-muted)] mt-0.5">{p.sublabel}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-black/80">
              <GhostButton onClick={handleClose}>Cancelar</GhostButton>
              <AccentButton onClick={handleStartExport} disabled={project.clips.length === 0}>
                <Download className="w-3.5 h-3.5" /> Guardar {preset.label}…
              </AccentButton>
            </div>
          </>
        )}

        {status === 'rendering' && (
          <div className="py-4 flex flex-col gap-3 items-center text-center">
            <Loader2 className="w-7 h-7 text-[#0A84FF] animate-spin" />
            <div className="text-xs font-semibold text-[var(--fg)] font-lcd">
              Renderizando archivo maestro… {Math.round(progress * 100)}%
            </div>
            <div className="w-full h-2 rounded-[2px] bg-[var(--well)] border border-black overflow-hidden">
              <div
                className="h-full bg-[#0A84FF] transition-all duration-100"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <GhostButton onClick={handleClose}>Cancelar render</GhostButton>
          </div>
        )}

        {status === 'done' && downloadUrl && (
          <div className="py-3 flex flex-col gap-3 items-center text-center">
            <CheckCircle2 className="w-8 h-8 text-[var(--green)]" />
            <div className="text-sm font-semibold text-[var(--fg)]">Compartición completada</div>
            <p className="text-xs text-[var(--fg-muted)]">
              Tu archivo maestro {preset.label} está listo para descargar.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <GhostButton onClick={() => setStatus('idle')}>Exportar otro</GhostButton>
              <a
                href={downloadUrl}
                download={`${project.name.replace(/[^a-z0-9-_]+/gi, '_')}.${fileExt}`}
                className="h-7 px-3 rounded-[5px] bg-[#0A84FF] hover:bg-[#2E97FF] text-white font-semibold text-[11.5px] inline-flex items-center gap-1.5 border border-black/50"
              >
                <Download className="w-3.5 h-3.5" /> Descargar .{fileExt}
              </a>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="py-3 flex flex-col gap-3 items-center text-center">
            <div className="text-xs text-[var(--danger)]">{errorMsg}</div>
            <GhostButton onClick={() => setStatus('idle')}>Volver</GhostButton>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
