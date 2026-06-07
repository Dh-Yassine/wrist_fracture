import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import BracketedCard from '../components/BracketedCard';
import PageScan from '../components/PageScan';
import MultiUploadZone from '../components/MultiUploadZone';
import { useAnalysis } from '../hooks/useAnalysis';
import { useLanguage } from '../context/LanguageContext';

const FORMATS = ['png', 'jpg', 'jpeg', 'bmp', 'tiff', 'tif', 'webp'];

function ProcessingSteps({ error, complete, t }) {
  const steps = [
    { id: 1, label: t('analyze.step1'), delay: 0 },
    { id: 2, label: t('analyze.step2'), delay: 600 },
    { id: 3, label: t('analyze.step3'), delay: 1800 },
    { id: 4, label: t('analyze.step4'), delay: 3200 },
  ];
  const [visible, setVisible] = useState([]);

  useEffect(() => {
    const timers = steps.map((step) =>
      setTimeout(() => setVisible((v) => [...v, step.id]), step.delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="space-y-3 py-4">
      {steps.map((step) => {
        const show = visible.includes(step.id);
        const done = complete && show;
        const spinning = show && !done && !error;
        if (!show) return null;
        return (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between font-ui text-[13px]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span className="flex items-center gap-3">
              <span className={spinning ? 'spin-icon' : ''} style={{ color: done ? 'var(--success)' : 'var(--accent-cyan)' }}>
                {done ? '✓' : spinning ? '⟳' : '○'}
              </span>
              {step.label}
            </span>
          </motion.div>
        );
      })}
      {error && (
        <div className="mt-4 rounded px-4 py-3 font-ui text-[12px]" style={{ background: 'rgba(255,69,96,0.1)', border: '1px solid var(--danger)', color: 'var(--danger)' }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default function AnalyzePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { submitAnalysis, error } = useAnalysis();
  const [nomPatient, setNomPatient] = useState('');
  const [lateralite, setLateralite] = useState('G');
  const [fichiers, setFichiers] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [stepsComplete, setStepsComplete] = useState(false);
  const [resultId, setResultId] = useState(null);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (stepsComplete && resultId) {
      const timer = setTimeout(() => navigate(`/results/${resultId}`), 400);
      return () => clearTimeout(timer);
    }
  }, [stepsComplete, resultId, navigate]);

  const ajouterFichiers = (files) => {
    const valides = [];
    const rejetes = [];
    files.forEach((f) => {
      const ext = f.name.split('.').pop().toLowerCase();
      if (FORMATS.includes(ext)) valides.push(f);
      else rejetes.push(f.name);
    });
    if (rejetes.length) setFormError(`${t('analyze.formatError')}: ${rejetes.join(', ')}`);
    else setFormError(null);
    if (!valides.length) return;

    const exist = new Set(fichiers.map((f) => f.name));
    const nouveaux = valides.filter((f) => !exist.has(f.name));
    const tous = [...fichiers, ...nouveaux];
    setFichiers(tous);
    setPreviews(
      tous.map((f) => ({
        nom: f.name,
        url: URL.createObjectURL(f),
        size: `${(f.size / 1024).toFixed(0)} Ko`,
      }))
    );
  };

  const supprimerFichier = (index) => {
    const next = fichiers.filter((_, i) => i !== index);
    setFichiers(next);
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nomPatient.trim()) {
      setFormError(t('analyze.patientRequired'));
      return;
    }
    if (!fichiers.length) {
      setFormError(t('analyze.imagesRequired'));
      return;
    }
    setFormError(null);
    setProcessing(true);
    setStepsComplete(false);

    const analysisPromise = submitAnalysis({ nomPatient: nomPatient.trim(), lateralite, fichiers })
      .then((id) => setResultId(id))
      .catch(() => setProcessing(false));

    setTimeout(() => setStepsComplete(true), 3600);
    await analysisPromise;
  };

  return (
    <PageScan>
      <div className="mx-auto max-w-[720px] px-4 py-16">
        <Link to="/dashboard" className="font-ui text-[11px] no-underline" style={{ color: 'var(--text-dim)' }} data-cursor-hover>
          ← {t('nav.dashboard')}
        </Link>

        <div className="mt-8 text-center">
          <h1 className="font-display text-[36px] font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {t('analyze.title')}
          </h1>
          <p className="mt-2 font-ui text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            {t('analyze.subtitle')}
          </p>
        </div>
        <div className="glow-rule my-8 w-full" />

        <AnimatePresence mode="wait">
          {!processing ? (
            <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-1.5 block font-ui text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-dim)' }}>
                  {t('analyze.patientName')}
                </label>
                <input className="input-deep" value={nomPatient} onChange={(e) => setNomPatient(e.target.value)} placeholder={t('analyze.patientPlaceholder')} required />
              </div>

              <div>
                <label className="mb-1.5 block font-ui text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-dim)' }}>
                  {t('analyze.laterality')}
                </label>
                <div className="flex gap-3">
                  {['G', 'D'].map((lat) => (
                    <button
                      key={lat}
                      type="button"
                      className="flex-1 rounded py-2 font-ui text-[12px] uppercase tracking-wider"
                      style={{
                        border: lateralite === lat ? '1px solid var(--accent-cyan)' : '1px solid var(--border-dim)',
                        background: lateralite === lat ? 'rgba(0,229,255,0.1)' : 'var(--bg-elevated)',
                        color: lateralite === lat ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                      }}
                      data-cursor-hover
                      onClick={() => setLateralite(lat)}
                    >
                      {lat === 'G' ? t('analyze.left') : t('analyze.right')}
                    </button>
                  ))}
                </div>
              </div>

              <MultiUploadZone fichiers={fichiers} previews={previews} onAdd={ajouterFichiers} onRemove={supprimerFichier} />

              {(formError || error) && (
                <p className="font-ui text-[12px]" style={{ color: 'var(--danger)' }}>
                  {formError || error}
                </p>
              )}

              <button type="submit" className="btn-cta" style={{ height: 52 }} disabled={!fichiers.length} data-cursor-hover>
                {t('analyze.run')} {fichiers.length > 0 ? `(${fichiers.length})` : ''}
              </button>
            </motion.form>
          ) : (
            <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <BracketedCard className="p-6">
                <ProcessingSteps error={error} complete={stepsComplete} t={t} />
              </BracketedCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } .spin-icon { display:inline-block; animation: spin 1s linear infinite; }`}</style>
    </PageScan>
  );
}
