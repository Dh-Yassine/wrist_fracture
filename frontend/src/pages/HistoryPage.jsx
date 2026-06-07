import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getHistorique } from '../api/detection';
import { useLanguage } from '../context/LanguageContext';
import PageScan from '../components/PageScan';
import BracketedCard from '../components/BracketedCard';

export default function HistoryPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [examens, setExamens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getHistorique();
        setExamens(data);
      } catch {
        setExamens([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <PageScan>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Link to="/dashboard" className="font-ui text-[11px] no-underline" style={{ color: 'var(--text-dim)' }} data-cursor-hover>
          ← {t('nav.dashboard')}
        </Link>
        <h1 className="mt-6 font-display text-[32px] font-extrabold" style={{ color: 'var(--text-primary)' }}>
          {t('history.title')}
        </h1>
        <div className="glow-rule my-6 w-full" />

        {loading && (
          <p className="font-ui text-[12px]" style={{ color: 'var(--text-dim)' }}>
            {t('history.loading')}
          </p>
        )}

        {!loading && examens.length === 0 && (
          <p className="font-ui text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            {t('history.empty')}
          </p>
        )}

        <div className="space-y-3">
          {examens.map((row) => {
            const conf = row.images?.reduce((m, i) => Math.max(m, i.confiance_max || 0), 0) ?? 0;
            return (
              <div
                key={row.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/results/${row.id}`)}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/results/${row.id}`)}
                data-cursor-hover
              >
              <BracketedCard className="flex items-center justify-between p-4">
                <div>
                  <p className="font-data text-[11px]" style={{ color: 'var(--text-dim)' }}>
                    #{row.id}
                  </p>
                  <p className="font-ui text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {row.nom_patient}
                  </p>
                  <p className="font-ui text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {row.lateralite_display} · {row.images?.length || 0} {t('history.images')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-ui text-[11px]" style={{ color: row.fracture_detectee ? 'var(--danger)' : 'var(--success)' }}>
                    {row.fracture_detectee ? t('results.fractureYes') : t('results.fractureNo')}
                  </p>
                  {conf > 0 && (
                    <p className="font-data text-[12px]" style={{ color: 'var(--accent-cyan)' }}>
                      {(conf * 100).toFixed(1)}%
                    </p>
                  )}
                </div>
              </BracketedCard>
              </div>
            );
          })}
        </div>
      </div>
    </PageScan>
  );
}
