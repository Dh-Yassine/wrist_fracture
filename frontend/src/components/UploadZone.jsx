import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';

function XrayIcon({ active }) {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden>
      <rect
        x="8"
        y="8"
        width="32"
        height="32"
        rx="2"
        stroke={active ? 'var(--accent-cyan)' : 'var(--text-dim)'}
        strokeWidth="1.5"
      />
      <path
        d="M14 34 L24 14 L34 34"
        stroke={active ? 'var(--accent-cyan)' : 'var(--text-dim)'}
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}

export default function UploadZone({ file, previewUrl, onFileSelect, onClear }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = useCallback(
    (files) => {
      const picked = files?.[0];
      if (!picked) return;
      onFileSelect(picked);
    },
    [onFileSelect]
  );

  return (
    <div
      className="relative overflow-hidden rounded-md"
      style={{
        height: 280,
        background: dragOver ? 'rgba(0, 229, 255, 0.04)' : 'var(--bg-panel)',
        border: dragOver ? '1px solid var(--accent-cyan)' : '1px dashed var(--border-dim)',
        boxShadow: dragOver ? 'inset 0 0 40px rgba(0,229,255,0.06)' : 'none',
        cursor: 'none',
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      data-cursor-hover
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,.dcm"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {dragOver && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, transparent, rgba(0,229,255,0.15), transparent)',
            animation: 'scan-sweep 1.2s linear infinite',
          }}
        />
      )}

      {!previewUrl ? (
        <div className="flex h-full flex-col items-center justify-center gap-3">
          <motion.div animate={{ scale: dragOver ? 1.15 : 1 }} transition={{ duration: 0.2 }}>
            <XrayIcon active={dragOver} />
          </motion.div>
          <p className="font-ui text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            DRAG & DROP X-RAY
          </p>
          <p className="font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
            PNG · JPEG · DICOM
          </p>
        </div>
      ) : (
        <div className="relative h-full w-full">
          <img src={previewUrl} alt="X-ray preview" className="h-full w-full object-contain p-4" />
          <div
            className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3"
            style={{ background: 'rgba(6, 9, 16, 0.7)' }}
          >
            <div>
              <p className="font-ui text-[12px]" style={{ color: 'var(--text-primary)' }}>
                {file?.name}
              </p>
              <p className="font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
                {file ? `${(file.size / 1024).toFixed(1)} KB` : ''}
              </p>
            </div>
            <button
              type="button"
              data-cursor-hover
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="font-ui border-0 bg-transparent text-[14px]"
              style={{ color: 'var(--text-dim)' }}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
