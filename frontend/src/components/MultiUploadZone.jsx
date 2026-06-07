import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const ACCEPT = '.png,.jpg,.jpeg,.bmp,.tiff,.tif,.webp';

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

export default function MultiUploadZone({ fichiers, previews, onAdd, onRemove }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = useCallback(
    (files) => {
      if (!files?.length) return;
      onAdd(Array.from(files));
    },
    [onAdd]
  );

  return (
    <div>
      <div
        className="relative overflow-hidden rounded-md"
        style={{
          minHeight: 200,
          background: dragOver ? 'rgba(0, 229, 255, 0.04)' : 'var(--bg-panel)',
          border: dragOver ? '1px solid var(--accent-cyan)' : '1px dashed var(--border-dim)',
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
          multiple
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <motion.div animate={{ scale: dragOver ? 1.1 : 1 }}>
            <XrayIcon active={dragOver} />
          </motion.div>
          <p className="font-ui text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            GLISSER-DÉPOSER · OU CLIQUER
          </p>
          <p className="font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
            PNG · JPG · TIFF · BMP · WEBP — plusieurs fichiers
          </p>
        </div>
      </div>

      {previews.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {previews.map((p, i) => (
            <div
              key={`${p.nom}-${i}`}
              className="relative overflow-hidden rounded"
              style={{
                width: 96,
                height: 96,
                border: '1px solid var(--border-dim)',
                background: 'var(--bg-elevated)',
              }}
            >
              <img src={p.url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full border-0 font-ui text-[10px]"
                style={{ background: 'var(--danger)', color: '#fff' }}
                data-cursor-hover
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(i);
                }}
              >
                ✕
              </button>
              <p
                className="absolute bottom-0 left-0 right-0 truncate px-1 py-0.5 text-center font-ui text-[8px]"
                style={{ background: 'rgba(6,9,16,0.85)', color: 'var(--text-dim)' }}
              >
                {p.nom}
              </p>
            </div>
          ))}
          <button
            type="button"
            className="flex flex-col items-center justify-center rounded font-ui text-[11px]"
            style={{
              width: 96,
              height: 96,
              border: '1px dashed var(--border-dim)',
              color: 'var(--text-dim)',
              background: 'transparent',
            }}
            data-cursor-hover
            onClick={() => inputRef.current?.click()}
          >
            ＋
          </button>
        </div>
      )}
      {fichiers.length > 0 && (
        <p className="mt-2 font-ui text-[10px]" style={{ color: 'var(--accent-cyan-dim)' }}>
          {fichiers.length} image{fichiers.length > 1 ? 's' : ''} sélectionnée{fichiers.length > 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
}
