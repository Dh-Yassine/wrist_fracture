import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import BracketedCard from '../components/BracketedCard';

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.error ||
          t('auth.authError')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <BracketedCard className="auth-card">
        <p
          className="text-center font-ui text-[10px] uppercase tracking-[0.2em]"
          style={{ color: 'var(--accent-cyan-dim)' }}
        >
          {t('auth.portal')}
        </p>
        <h1
          className="mt-3 text-center font-display text-[26px] font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {t('auth.signInTitle')}
        </h1>
        <p
          className="mt-2 text-center font-ui text-[12px]"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t('auth.signInSubtitle')}
        </p>

        {error && <div className="auth-alert auth-alert--error">{error}</div>}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="username">{t('auth.username')}</label>
            <input
              id="username"
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="dr.nom"
              required
              autoComplete="username"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">{t('auth.password')}</label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="auth-submit" disabled={loading} data-cursor-hover>
            {loading ? t('auth.signingIn') : t('auth.signIn')}
          </button>
        </form>

        <p className="mt-5 text-center font-ui text-[12px]" style={{ color: 'var(--text-secondary)' }}>
          {t('auth.noAccount')}{' '}
          <button
            type="button"
            className="auth-link"
            data-cursor-hover
            onClick={() => navigate('/register')}
          >
            {t('auth.createAccount')}
          </button>
        </p>
      </BracketedCard>
    </div>
  );
}
