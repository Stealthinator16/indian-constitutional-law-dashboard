import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileText, Terminal, X } from 'lucide-react';
import { useFilters } from '../context/FilterContext';

/**
 * Native modal <dialog> PDF & Replication Drawer following Modern Web Guidance:
 * - Uses native showModal() (no manual role="dialog", aria-modal, focus trap, or Esc handler)
 * - Uses closedby="any" + mandatory pointer-outside fallback for browsers lacking HTMLDialogElement.prototype.closedBy
 * - Scroll containment via dialog:modal and dialog::backdrop overscroll-behavior: contain
 */
export const PdfDrawer: React.FC = () => {
  const { pdfDrawer, closePdfDrawer } = useFilters();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const [copied, setCopied] = useState(false);

  // Sync React state -> native showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (pdfDrawer) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [pdfDrawer]);

  // Listen to native 'close' event (triggered by Esc, light-dismiss, or form[method="dialog"])
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      dialog.returnValue = '';
      closePdfDrawer();
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, [closePdfDrawer]);

  // Mandatory light-dismiss fallback for browsers without closedBy support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleCopyRepro = async () => {
    if (!pdfDrawer?.reproCommand) return;
    try {
      await navigator.clipboard.writeText(pdfDrawer.reproCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      className="editorial-dialog drawer-right"
    >
      {pdfDrawer && (
        <>
          <header
            className="flex items-start justify-between gap-4 px-5 py-4 border-b shrink-0"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider mb-1" style={{ color: 'var(--accent-oxford)' }}>
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>Manuscript &amp; Replication Archive</span>
                {pdfDrawer.studyId && (
                  <span className="font-mono-code opacity-80">· {pdfDrawer.studyId}</span>
                )}
              </div>
              <h1
                id={titleId}
                className="font-serif-display text-lg sm:text-xl font-semibold leading-snug m-0"
                style={{ color: 'var(--ink-primary)' }}
              >
                {pdfDrawer.title}
              </h1>
              {pdfDrawer.subtitle && (
                <p className="text-xs mt-1 m-0" style={{ color: 'var(--ink-secondary)' }}>
                  {pdfDrawer.subtitle}
                </p>
              )}
            </div>

            <form method="dialog" className="shrink-0">
              <button
                type="submit"
                autoFocus
                aria-label="Close manuscript drawer"
                className="inline-flex items-center justify-center w-8 h-8 rounded border cursor-pointer transition-colors"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--ink-primary)',
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </header>

          {/* Action bar: PDF download, CSV download, Repro one-liner */}
          <div
            className="px-5 py-3 border-b flex flex-wrap items-center gap-2.5 shrink-0"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-canvas)',
            }}
          >
            <a
              href={pdfDrawer.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border no-underline"
              style={{
                backgroundColor: 'var(--accent-oxford)',
                borderColor: 'var(--accent-oxford)',
                color: '#FFFFFF',
              }}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open PDF in New Tab
            </a>

            <a
              href={pdfDrawer.pdfUrl}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border no-underline"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </a>

            {pdfDrawer.csvUrl && (
              <a
                href={pdfDrawer.csvUrl}
                download
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border no-underline"
                style={{
                  backgroundColor: 'var(--accent-teal-soft)',
                  borderColor: 'var(--accent-teal)',
                  color: 'var(--accent-teal)',
                }}
              >
                <Download className="w-3.5 h-3.5" />
                Download Replication CSV
              </a>
            )}
          </div>

          {pdfDrawer.reproCommand && (
            <div
              className="px-5 py-2.5 border-b flex items-center justify-between gap-3 shrink-0"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <div className="flex items-center gap-2 min-w-0 text-xs">
                <Terminal className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                <span className="font-medium shrink-0" style={{ color: 'var(--ink-secondary)' }}>
                  Reproduce locally:
                </span>
                <code
                  className="font-mono-code text-[11px] truncate px-2 py-0.5 rounded border"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                  title={pdfDrawer.reproCommand}
                >
                  {pdfDrawer.reproCommand}
                </code>
              </div>
              <button
                type="button"
                onClick={handleCopyRepro}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}

          {/* Inline PDF viewer */}
          <div className="flex-1 min-h-0 relative" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <iframe
              src={pdfDrawer.pdfUrl}
              title={`PDF viewer: ${pdfDrawer.title}`}
              className="w-full h-full border-0 block"
            />
          </div>
        </>
      )}
    </dialog>
  );
};

export default PdfDrawer;
