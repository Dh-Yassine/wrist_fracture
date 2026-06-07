import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import BracketedCard from '../components/BracketedCard';

export default function Register() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password2: '',
    telephone: '',
    specialite: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (
      !form.username ||
      !form.first_name ||
      !form.last_name ||
      !form.email ||
      !form.password ||
      !form.password2
    ) {
      setError(t('auth.fillRequired'));
      return;
    }
    if (form.password !== form.password2) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      const { password2, ...payload } = form;
      await api.post('/auth/register/', { ...payload, role: 'medecin' });
      setSuccess(t('auth.registerSuccess'));
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object') {
        const messages = Object.entries(data)
          .map(([key, val]) => `${key} : ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('\n');
        setError(messages);
      } else {
        setError(t('auth.registerError'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <BracketedCard className="auth-card auth-card--wide">
        <p
          className="text-center font-ui text-[10px] uppercase tracking-[0.2em]"
          style={{ color: 'var(--accent-cyan-dim)' }}
        >
          {t('auth.registration')}
        </p>
        <h1
          className="mt-3 text-center font-display text-[28px] font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {t('auth.registerTitle')}
        </h1>
        <p
          className="mt-2 text-center font-ui text-[12px]"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t('auth.registerSubtitle')}
        </p>

        {error && (
          <div className="auth-alert auth-alert--error whitespace-pre-line">{error}</div>
        )}
        {success && <div className="auth-alert auth-alert--success">{success}</div>}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="auth-field">
              <label htmlFor="first_name">{t('auth.firstName')} *</label>
              <input
                id="first_name"
                type="text"
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                placeholder="Amina"
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="last_name">{t('auth.lastName')} *</label>
              <input
                id="last_name"
                type="text"
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                placeholder="Ben Salah"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="username">{t('auth.username')} *</label>
            <input
              id="username"
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="dr.bensalah"
              required
            />
            <p className="mt-1 font-ui text-[10px]" style={{ color: 'var(--text-dim)' }}>
              {t('auth.usernameHint')}
            </p>
          </div>

          <div className="auth-field">
            <label htmlFor="email">{t('auth.email')} *</label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="medecin@hopital.tn"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="telephone">{t('auth.phone')}</label>
            <input
              id="telephone"
              type="text"
              value={form.telephone}
              onChange={(e) => setForm({ ...form, telephone: e.target.value })}
              placeholder="+216 XX XXX XXX"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="specialite">{t('auth.specialty')}</label>
            <input
              id="specialite"
              type="text"
              value={form.specialite}
              onChange={(e) => setForm({ ...form, specialite: e.target.value })}
              placeholder="Orthopédie, Radiologie…"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="auth-field">
              <label htmlFor="password">{t('auth.password')} *</label>
              <input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="password2">{t('auth.confirmPassword')} *</label>
              <input
                id="password2"
                type="password"
                value={form.password2}
                onChange={(e) => setForm({ ...form, password2: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              className="auth-submit flex-1"
              disabled={loading}
              data-cursor-hover
            >
              {loading ? t('auth.creatingAccount') : t('auth.createAccount')}
            </button>
            <button
              type="button"
              className="btn-outline flex-1"
              data-cursor-hover
              onClick={() => navigate('/login')}
            >
              {t('auth.backToSignIn')}
            </button>
          </div>
        </form>

        <p className="mt-4 text-center font-ui text-[12px]" style={{ color: 'var(--text-secondary)' }}>
          {t('auth.hasAccount')}{' '}
          <button type="button" className="auth-link" data-cursor-hover onClick={() => navigate('/login')}>
            {t('auth.signIn')}
          </button>
        </p>
      </BracketedCard>
    </div>
  );
}
