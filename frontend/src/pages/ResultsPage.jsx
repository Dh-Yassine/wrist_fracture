import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getExamen, validerExamen } from '../api/detection';
import { useLanguage } from '../context/LanguageContext';
import BracketedCard from '../components/BracketedCard';
import PageScan from '../components/PageScan';
import { useCountUp } from '../hooks/useCountUp';

export default function ResultsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [examen, setExamen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validating, setValidating] = useState(false);
  const [validated, setValidated] = useState(false);
  const [indexImg, setIndexImg] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const data = await getExamen(id);
        setExamen(data);
      } catch (e) {
        setError(e.response?.data?.error || e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const confMax = examen?.images?.reduce((max, img) => Math.max(max, img.confiance_max || 0), 0) ?? 0;
  const confidencePct = Math.round(confMax * 100);
  const confidenceDisplay = useCountUp(confidencePct, 1200, 0);

  const handleValidate = async () => {
    setValidating(true);
    try {
      await validerExamen(parseInt(id, 10));
      setValidated(true);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setValidating(false);
    }
  };

  if (loading) {
    return (
      <PageScan>
        <p className="py-20 text-center font-ui text-[12px]" style={{ color: 'var(--text-secondary)' }}>
          {t('results.loading')}
        </p>
      </PageScan>
    );
  }

  if (error && !examen) {
    return (
      <PageScan>
        <p className="py-20 text-center font-ui text-[12px]" style={{ color: 'var(--danger)' }}>
          {error}
        </p>
      </PageScan>
    );
  }

  const img = examen.images[indexImg];
  const barColor = examen.fracture_detectee ? 'var(--danger)' : 'var(--success)';

  return (
    <PageScan>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 lg:grid-cols-2 lg:gap-8 lg:px-12">
        <section>
          <BracketedCard className="overflow-hidden p-0">
            <div className="relative bg-black">
              {img && (
                <img
                  src={img.image_annotee_url || img.image_originale_url}
                  alt=""
                  className="w-full object-contain"
                  style={{ maxHeight: '58vh' }}
                />
              )}
            </div>
          </BracketedCard>

          {examen.images.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {examen.images.map((im, i) => (
                <button
                  key={im.id}
                  type="button"
                  className="overflow-hidden rounded"
                  style={{
                    width: 64,
                    height: 64,
                    outline: i === indexImg ? '2px solid var(--accent-cyan)' : '1px solid var(--border-dim)',
                  }}
                  data-cursor-hover
                  onClick={() => setIndexImg(i)}
                >
                  <img src={im.image_annotee_url || im.image_originale_url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {img?.fracture_detectee && (
            <p className="mt-2 font-ui text-[10px]" style={{ color: 'var(--danger)' }}>
              ■ {t('results.fractureZone')}
            </p>
          )}
        </section>

        <section>
          <p className="font-ui text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--text-dim)' }}>
            {t('results.report')}
          </p>
          <span className="font-data text-[10px]" style={{ color: 'var(--text-dim)' }}>
            #{examen.id}
          </span>

          <BracketedCard thick className="mt-4 p-5" style={{ borderTop: `3px solid ${barColor}` }}>
            <h2 className="font-display text-[22px] font-extrabold" style={{ color: barColor }}>
              {examen.fracture_detectee ? t('results.fractureYes') : t('results.fractureNo')}
            </h2>
            <p className="mt-1 font-ui text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              {examen.nom_patient} · {examen.lateralite_display}
            </p>

            {confMax > 0 && (
              <div className="mt-6">
                <p className="font-ui text-[9px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-dim)' }}>
                  {t('results.confidence')}
                </p>
                <p className="font-data text-[32px]" style={{ color: barColor }}>
                  {confidenceDisplay}%
                </p>
                <div className="mt-2 h-1 overflow-hidden rounded-sm" style={{ background: 'var(--border-dim)' }}>
                  <motion.div
                    className="h-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${confidencePct}%` }}
                    transition={{ duration: 1.2 }}
                    style={{ background: barColor }}
                  />
                </div>
              </div>
            )}

            <div className="mt-6 space-y-2">
              {examen.images.map((im, i) => (
                <div key={im.id} className="rounded border px-3 py-2 font-ui text-[12px]" style={{ borderColor: 'var(--border-dim)' }}>
                  <span style={{ color: 'var(--text-dim)' }}>{t('results.incidence')} {i + 1}</span>
                  <span className="ml-2" style={{ color: im.fracture_detectee ? 'var(--danger)' : 'var(--success)' }}>
                    {im.fracture_detectee
                      ? `${t('results.fractureYes')} (${im.nb_detections})`
                      : t('results.fractureNo')}
                  </span>
                </div>
              ))}
            </div>
          </BracketedCard>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn-outline" data-cursor-hover onClick={() => navigate('/analyze')}>
              {t('results.newAnalysis')}
            </button>
            <button type="button" className="btn-ghost" data-cursor-hover onClick={() => navigate('/dashboard')}>
              ← {t('nav.dashboard')}
            </button>
            <button
              type="button"
              className="btn-outline"
              data-cursor-hover
              onClick={handleValidate}
              disabled={validating || validated}
              style={{
                borderColor: validated ? 'var(--success)' : undefined,
                color: validated ? 'var(--success)' : undefined,
              }}
            >
              {validating ? '…' : validated ? t('results.validated') : t('results.validate')}
            </button>
            <button
              type="button"
              className="btn-cta"
              style={{ height: 40, width: 'auto', padding: '0 16px' }}
              data-cursor-hover
              onClick={() => navigate(`/correction/${id}`)}
            >
              {t('results.correct')}
            </button>
          </div>
        </section>
      </div>
    </PageScan>
  );
}
