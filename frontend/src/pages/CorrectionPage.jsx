import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getExamen, enregistrerCorrection } from '../api/detection';
import { useLanguage } from '../context/LanguageContext';
import BracketedCard from '../components/BracketedCard';
import PageScan from '../components/PageScan';
import XrayBoxEditor from '../components/XrayBoxEditor';

export default function CorrectionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [examen, setExamen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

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

  const handleSave = async (corrections) => {
    setSaving(true);
    setError(null);
    try {
      await enregistrerCorrection({ examenId: parseInt(id, 10), corrections });
    } catch (e) {
      const msg = e.response?.data?.error || e.message;
      setError(msg);
      throw e;
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageScan>
        <p className="py-20 text-center font-ui text-[12px]" style={{ color: 'var(--text-secondary)' }}>
          {t('correction.loading')}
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

  return (
    <PageScan>
      <div className="mx-auto max-w-5xl px-4 py-12">
        <Link to={`/results/${id}`} className="font-ui text-[11px] no-underline" style={{ color: 'var(--text-dim)' }} data-cursor-hover>
          ← {t('correction.backResults')}
        </Link>

        <h1 className="mt-6 font-display text-[28px] font-bold" style={{ color: 'var(--text-primary)' }}>
          {t('correction.title')}
        </h1>
        <p className="mt-1 font-ui text-[13px]" style={{ color: 'var(--text-secondary)' }}>
          {examen.nom_patient} · {examen.lateralite_display}
        </p>
        <div className="glow-rule my-6 w-full" />

        {error && (
          <p className="mb-4 font-ui text-[12px]" style={{ color: 'var(--danger)' }}>
            {error}
          </p>
        )}

        <BracketedCard className="p-6">
          <XrayBoxEditor examen={examen} onSave={handleSave} saving={saving} />
        </BracketedCard>

        <div className="mt-6 flex gap-3">
          <button type="button" className="btn-outline" data-cursor-hover onClick={() => navigate(`/results/${id}`)}>
            {t('correction.backResults')}
          </button>
        </div>
      </div>
    </PageScan>
  );
}
