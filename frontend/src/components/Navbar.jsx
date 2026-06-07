import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

function WristIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 4c0 2 1 3 2 4s2 2 2 4-1 4-2 5-2 5 2 0 4-2 5-4 2-6 0-8-2-4-4-4-5 0-5 2Z"
        stroke="var(--accent-cyan)"
        strokeWidth="1.2"
        fill="rgba(0,229,255,0.08)"
      />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const email = user?.email || user?.username || 'user';
  const displayEmail = email.length > 20 ? `${email.slice(0, 17)}...` : email;

  const linkClass = ({ isActive }) =>
    `font-ui relative px-1 pb-1 text-[13px] uppercase tracking-[0.1em] no-underline transition-colors ${
      isActive ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <header
      className="sticky top-0 z-50 flex h-14 items-center border-b px-6"
      style={{
        background: 'rgba(6, 9, 16, 0.85)',
        backdropFilter: 'blur(12px)',
        borderColor: 'var(--border-dim)',
      }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <WristIcon />
        <span
          className="font-display text-[15px] font-bold tracking-[0.15em]"
          style={{ color: 'var(--text-primary)' }}
        >
          WRIST·AI
        </span>
        <span className="h-5 w-px" style={{ background: 'var(--border-dim)' }} />
        <span className="font-ui text-[11px]" style={{ color: 'var(--text-secondary)' }}>
          Fattouma Bourguiba Lab
        </span>
      </div>

      <nav className="hidden items-center gap-8 md:flex">
        <NavLink to="/dashboard" className={linkClass}>
          {({ isActive }) => (
            <>
              {t('nav.dashboard')}
              {isActive && (
                <span
                  className="absolute -bottom-px left-0 right-0 h-0.5"
                  style={{ background: 'var(--accent-cyan)' }}
                />
              )}
            </>
          )}
        </NavLink>
        <NavLink to="/analyze" className={linkClass}>
          {({ isActive }) => (
            <>
              {t('nav.analyze')}
              {isActive && (
                <span
                  className="absolute -bottom-px left-0 right-0 h-0.5"
                  style={{ background: 'var(--accent-cyan)' }}
                />
              )}
            </>
          )}
        </NavLink>
        <NavLink to="/history" className={linkClass}>
          {({ isActive }) => (
            <>
              {t('nav.history')}
              {isActive && (
                <span
                  className="absolute -bottom-px left-0 right-0 h-0.5"
                  style={{ background: 'var(--accent-cyan)' }}
                />
              )}
            </>
          )}
        </NavLink>
        {user?.role === 'admin' && (
          <NavLink to="/admin" className={linkClass}>
            {({ isActive }) => (
              <>
                {t('nav.admin')}
                {isActive && (
                  <span
                    className="absolute -bottom-px left-0 right-0 h-0.5"
                    style={{ background: 'var(--warning)' }}
                  />
                )}
              </>
            )}
          </NavLink>
        )}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <span
          className="hidden font-ui rounded-full px-3 py-1 text-[11px] sm:inline-block"
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-dim)',
            color: 'var(--text-secondary)',
          }}
        >
          {displayEmail}
        </span>
        <LanguageSwitcher className="lang-switcher--nav" />
        <button
          type="button"
          data-cursor-hover
          onClick={logout}
          className="font-ui border-0 bg-transparent text-[11px] uppercase tracking-[0.08em]"
          style={{ color: 'var(--text-dim)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--danger)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-dim)';
          }}
        >
          {t('nav.signOut')}
        </button>
      </div>
    </header>
  );
}
