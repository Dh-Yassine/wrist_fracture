import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher({ className = '' }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`lang-switcher ${className}`.trim()}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        className={`lang-switcher__btn ${lang === 'fr' ? 'lang-switcher__btn--active' : ''}`}
        onClick={() => setLang('fr')}
        aria-pressed={lang === 'fr'}
      >
        FR
      </button>
      <button
        type="button"
        className={`lang-switcher__btn ${lang === 'en' ? 'lang-switcher__btn--active' : ''}`}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
    </div>
  );
}
