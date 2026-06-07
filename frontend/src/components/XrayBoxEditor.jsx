import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

function detectionsToBoxes(detections = []) {
  return detections.map((d) => {
    if (d.cx_norm != null) {
      return { cx: d.cx_norm, cy: d.cy_norm, w: d.w_norm, h: d.h_norm, source: 'yolo' };
    }
    const S = 640;
    return {
      cx: ((d.x1 + d.x2) / 2) / S,
      cy: ((d.y1 + d.y2) / 2) / S,
      w: (d.x2 - d.x1) / S,
      h: (d.y2 - d.y1) / S,
      source: 'yolo',
    };
  });
}

export default function XrayBoxEditor({ examen, onSave, saving }) {
  const { t } = useLanguage();
  const [indexImg, setIndexImg] = useState(0);
  const [modeEdit, setModeEdit] = useState(false);
  const [allBoxes, setAllBoxes] = useState({});
  const [saved, setSaved] = useState(false);

  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const drawingRef = useRef(false);
  const startRef = useRef({ x: 0, y: 0 });
  const liveBoxRef = useRef(null);

  useEffect(() => {
    if (!examen?.images) return;
    const init = {};
    examen.images.forEach((img) => {
      init[img.id] = detectionsToBoxes(img.detections_json);
    });
    setAllBoxes(init);
  }, [examen]);

  const imageActuelle = examen?.images?.[indexImg];
  const boxesActuelles = allBoxes[imageActuelle?.id] || [];

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !img.naturalWidth) return;

    const W = img.clientWidth;
    const H = img.clientHeight;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    boxesActuelles.forEach((box) => {
      const px = (box.cx - box.w / 2) * W;
      const py = (box.cy - box.h / 2) * H;
      const pw = box.w * W;
      const ph = box.h * H;
      const color = box.source === 'yolo' ? '#f0a500' : '#ff4560';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px, py, pw, ph);
    });

    if (liveBoxRef.current && modeEdit) {
      const b = liveBoxRef.current;
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 3]);
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.setLineDash([]);
    }
  }, [boxesActuelles, modeEdit]);

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth) drawCanvas();
  }, [drawCanvas, indexImg, allBoxes]);

  const handleClick = (e) => {
    if (modeEdit) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const W = img.clientWidth;
    const H = img.clientHeight;

    const idx = boxesActuelles.findIndex((box) => {
      const px = (box.cx - box.w / 2) * W;
      const py = (box.cy - box.h / 2) * H;
      return mx >= px && mx <= px + box.w * W && my >= py && my <= py + box.h * H;
    });

    if (idx >= 0) {
      setAllBoxes((prev) => ({
        ...prev,
        [imageActuelle.id]: prev[imageActuelle.id].filter((_, i) => i !== idx),
      }));
    }
  };

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onMouseDown = (e) => {
    if (!modeEdit) return;
    drawingRef.current = true;
    const pos = getPos(e);
    startRef.current = pos;
    liveBoxRef.current = { x: pos.x, y: pos.y, w: 0, h: 0 };
  };

  const onMouseMove = (e) => {
    if (!modeEdit || !drawingRef.current) return;
    const pos = getPos(e);
    liveBoxRef.current = {
      x: startRef.current.x,
      y: startRef.current.y,
      w: pos.x - startRef.current.x,
      h: pos.y - startRef.current.y,
    };
    drawCanvas();
  };

  const onMouseUp = () => {
    if (!modeEdit || !drawingRef.current) return;
    drawingRef.current = false;
    const b = liveBoxRef.current;
    if (!b || Math.abs(b.w) < 10 || Math.abs(b.h) < 10) {
      liveBoxRef.current = null;
      drawCanvas();
      return;
    }

    const img = imgRef.current;
    const W = img.clientWidth;
    const H = img.clientHeight;
    const xC = b.w < 0 ? b.x + b.w : b.x;
    const yC = b.h < 0 ? b.y + b.h : b.y;
    const wC = Math.abs(b.w);
    const hC = Math.abs(b.h);

    const newBox = {
      cx: (xC + wC / 2) / W,
      cy: (yC + hC / 2) / H,
      w: wC / W,
      h: hC / H,
      source: 'manuel',
    };

    setAllBoxes((prev) => ({
      ...prev,
      [imageActuelle.id]: [...(prev[imageActuelle.id] || []), newBox],
    }));
    liveBoxRef.current = null;
  };

  const handleSave = async () => {
    const corrections = examen.images.map((img) => ({
      image_id: img.id,
      boxes: (allBoxes[img.id] || []).map((box) => ({
        class_id: 3,
        cx: parseFloat(box.cx.toFixed(6)),
        cy: parseFloat(box.cy.toFixed(6)),
        w_norm: parseFloat(box.w.toFixed(6)),
        h_norm: parseFloat(box.h.toFixed(6)),
      })),
    }));
    await onSave(corrections);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (!examen?.images?.length) return null;

  const total = examen.images.length;
  const nbYolo = boxesActuelles.filter((b) => b.source === 'yolo').length;
  const nbManuel = boxesActuelles.filter((b) => b.source === 'manuel').length;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4 font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-sm" style={{ background: '#f0a500' }} />
            {t('correction.legendYolo')}
          </span>
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-sm" style={{ background: '#ff4560' }} />
            {t('correction.legendManual')}
          </span>
        </div>
        <button type="button" className="btn-cta" style={{ height: 40, width: 'auto', padding: '0 20px' }} data-cursor-hover onClick={handleSave} disabled={saving}>
          {saving ? t('correction.saving') : t('correction.saveAll')}
        </button>
      </div>

      {saved && (
        <p className="mb-4 font-ui text-[12px]" style={{ color: 'var(--success)' }}>
          {t('correction.saved')}
        </p>
      )}

      <div
        className="flex justify-center rounded p-4"
        style={{ background: '#000', border: '1px solid var(--border-dim)' }}
      >
        <div className="relative inline-block leading-none">
          <img
            ref={imgRef}
            src={imageActuelle.image_originale_url}
            alt=""
            className="max-h-[58vh] max-w-full object-contain"
            onLoad={() => {
              const canvas = canvasRef.current;
              const img = imgRef.current;
              if (canvas && img) {
                canvas.width = img.clientWidth;
                canvas.height = img.clientHeight;
                drawCanvas();
              }
            }}
          />
          <canvas
            ref={canvasRef}
            className="absolute left-0 top-0 h-full w-full"
            style={{ cursor: modeEdit ? 'crosshair' : 'pointer', zIndex: 10 }}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onClick={handleClick}
          />
        </div>
      </div>

      <p className="mt-2 text-center font-ui text-[11px]" style={{ color: 'var(--text-secondary)' }}>
        {t('correction.imageOf')} {indexImg + 1} / {total} — {nbYolo} IA · {nbManuel} {t('correction.manual')}
      </p>

      <div className="mt-6 flex flex-col items-center gap-4">
        <div className="flex items-center gap-4">
          <button type="button" className="btn-outline" data-cursor-hover disabled={indexImg === 0} onClick={() => { setIndexImg((i) => i - 1); setModeEdit(false); }}>
            ←
          </button>
          <span className="font-ui text-[12px]" style={{ color: 'var(--text-primary)' }}>
            {indexImg + 1} / {total}
          </span>
          <button type="button" className="btn-outline" data-cursor-hover disabled={indexImg >= total - 1} onClick={() => { setIndexImg((i) => i + 1); setModeEdit(false); }}>
            →
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className={modeEdit ? 'btn-cta' : 'btn-outline'}
            style={modeEdit ? { height: 36, width: 'auto', padding: '0 16px' } : {}}
            data-cursor-hover
            onClick={() => setModeEdit(!modeEdit)}
          >
            {modeEdit ? t('correction.drawActive') : t('correction.addBox')}
          </button>
          {nbYolo > 0 && (
            <button
              type="button"
              className="btn-ghost"
              data-cursor-hover
              onClick={() =>
                setAllBoxes((prev) => ({
                  ...prev,
                  [imageActuelle.id]: (prev[imageActuelle.id] || []).filter((b) => b.source !== 'yolo'),
                }))
              }
            >
              {t('correction.clearYolo')} ({nbYolo})
            </button>
          )}
          <button type="button" className="btn-ghost" data-cursor-hover onClick={() => setAllBoxes((prev) => ({ ...prev, [imageActuelle.id]: [] }))}>
            {t('correction.clearAll')}
          </button>
        </div>

        {modeEdit && (
          <p className="font-ui text-[11px]" style={{ color: 'var(--accent-cyan)' }}>
            {t('correction.hint')}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {examen.images.map((img, i) => {
          const nb = (allBoxes[img.id] || []).length;
          return (
            <button
              key={img.id}
              type="button"
              className="relative overflow-hidden rounded"
              style={{
                width: 72,
                height: 72,
                outline: i === indexImg ? '2px solid var(--accent-cyan)' : '1px solid var(--border-dim)',
              }}
              data-cursor-hover
              onClick={() => { setIndexImg(i); setModeEdit(false); }}
            >
              <img src={img.image_originale_url} alt="" className="h-full w-full object-cover" />
              <span
                className="absolute bottom-0 left-0 right-0 py-0.5 text-center font-ui text-[8px]"
                style={{
                  background: nb > 0 ? 'rgba(255,69,96,0.85)' : 'rgba(0,224,150,0.85)',
                  color: '#fff',
                }}
              >
                {nb > 0 ? `${nb}` : '✓'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
