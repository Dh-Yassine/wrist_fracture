import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import BracketedCard from '../components/BracketedCard';

export default function Accueil() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const features = [t('landing.feat3d'), t('landing.featXray'), t('landing.featAi')];

  return (
    <div
      className="relative flex min-h-screen items-center justify-center px-4 py-16"
      style={{ background: 'var(--bg-base)' }}
    >
      <div className="mx-auto w-full max-w-xl">
        <BracketedCard className="p-10 md:p-12">
          <p
            className="font-ui text-[10px] uppercase tracking-[0.22em]"
            style={{ color: 'var(--accent-cyan-dim)' }}
          >
            {t('landing.tag')}
          </p>

          <h1 className="mt-5 font-display text-[36px] font-bold leading-[1.08] md:text-[48px]">
            <span style={{ color: 'var(--text-primary)' }}>{t('landing.title')}</span>
            <span className="mt-2 block text-[28px] md:text-[36px]" style={{ color: 'var(--accent-cyan)' }}>
              {t('landing.titleAccent')}
            </span>
          </h1>

          <p
            className="mt-5 font-ui text-[14px] leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('landing.description')}
          </p>

          <div className="landing-actions mt-8">
            <button
              type="button"
              className="landing-btn landing-btn--primary"
              data-cursor-hover
              onClick={() => navigate('/login')}
            >
              {t('landing.signIn')}
            </button>
            <button
              type="button"
              className="landing-btn landing-btn--secondary"
              data-cursor-hover
              onClick={() => navigate('/register')}
            >
              {t('landing.createAccount')}
            </button>
          </div>

          <div className="landing-features mt-8">
            {features.map((label) => (
              <span key={label} className="landing-feature">
                {label}
              </span>
            ))}
          </div>

          <p
            className="mt-8 border-t pt-6 text-center font-ui text-[10px] uppercase tracking-[0.18em]"
            style={{ borderColor: 'var(--border-dim)', color: 'var(--text-dim)' }}
          >
            {t('landing.lab')}
          </p>
        </BracketedCard>
      </div>
    </div>
  );
}
