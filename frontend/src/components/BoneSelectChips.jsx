import { REGION_KEYS, CARPAL_KEYS, getBoneLabel, getBoneMarker } from '../constants/boneData';
import { useLanguage } from '../context/LanguageContext';

function Chip({ boneKey, active, onSelect, lang, t }) {
  const marker = getBoneMarker(boneKey);
  const label = getBoneLabel(boneKey, lang, t);
  return (
    <button
      type="button"
      role="option"
      aria-selected={active}
      title={label}
      data-cursor-hover
      className={`bone-chip ${active ? 'bone-chip--active' : ''}`}
      onClick={() => onSelect(boneKey)}
    >
      {marker != null && (
        <span className="mr-1.5 font-mono text-[10px] opacity-70">{marker}</span>
      )}
      {label}
    </button>
  );
}

export default function BoneSelectChips({ selectedBoneKey, onSelect }) {
  const { lang, t } = useLanguage();
  return (
    <section className="mt-6" aria-label="Select bone">
      <p
        className="mb-2 font-ui text-[9px] uppercase tracking-[0.18em]"
        style={{ color: 'var(--text-dim)' }}
      >
        {t('dashboard.regions')}
      </p>
      <div className="mb-4 flex flex-wrap gap-2" role="listbox" aria-label="Wrist regions">
        {REGION_KEYS.map((key) => (
          <Chip
            key={key}
            boneKey={key}
            active={selectedBoneKey === key}
            onSelect={onSelect}
            lang={lang}
            t={t}
          />
        ))}
      </div>
      <p
        className="mb-2 font-ui text-[9px] uppercase tracking-[0.18em]"
        style={{ color: 'var(--text-dim)' }}
      >
        {t('dashboard.carpals')}
      </p>
      <div className="flex flex-wrap gap-2" role="listbox" aria-label="Carpal bones">
        {CARPAL_KEYS.map((key) => (
          <Chip
            key={key}
            boneKey={key}
            active={selectedBoneKey === key}
            onSelect={onSelect}
            lang={lang}
            t={t}
          />
        ))}
      </div>
    </section>
  );
}
