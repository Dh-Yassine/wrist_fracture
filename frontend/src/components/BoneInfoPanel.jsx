import { motion, AnimatePresence } from 'framer-motion';
import { BONE_DATA, getBoneDetail, getBoneLabel, getMeshDisplayName } from '../constants/boneData';
import { useLanguage } from '../context/LanguageContext';

export default function BoneInfoPanel({ selectedBoneKey, selectedMeshKey }) {
  const { lang, t } = useLanguage();
  const bone = selectedBoneKey ? BONE_DATA[selectedBoneKey] : null;

  const riskLabels = {
    high: { text: t('dashboard.riskHigh'), className: 'risk-high' },
    moderate: { text: t('dashboard.riskModerate'), className: 'risk-moderate' },
    low: { text: t('dashboard.riskLow'), className: 'risk-low' },
  };

  return (
    <div className="flex flex-1 flex-col justify-center py-6">
      <AnimatePresence mode="wait">
        {!bone ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            <div className="shimmer-row" style={{ width: '60%' }} />
            <div className="shimmer-row" style={{ width: '80%' }} />
            <div className="shimmer-row" style={{ width: '45%' }} />
            <p
              className="pt-4 text-center font-ui text-[11px]"
              style={{ color: 'var(--text-dim)' }}
            >
              {t('dashboard.selectBoneHint')}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key={selectedBoneKey}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="space-y-5"
          >
            <div className="min-w-0">
              <h3
                className="font-display text-[22px] font-extrabold leading-tight break-words sm:text-[26px]"
                style={{ color: 'var(--text-primary)' }}
              >
                {getBoneLabel(selectedBoneKey, lang, t)}
              </h3>
              <p
                className="font-ui text-[12px] tracking-[0.08em] break-words"
                style={{ color: 'var(--accent-cyan-dim)' }}
              >
                {selectedMeshKey && selectedMeshKey !== selectedBoneKey
                  ? getMeshDisplayName(selectedMeshKey, lang, t)
                  : getBoneDetail(selectedBoneKey, 'latin', lang, t)}
              </p>
              {selectedMeshKey && selectedMeshKey !== selectedBoneKey && (
                <p className="mt-1 font-ui text-[11px] break-words" style={{ color: 'var(--text-dim)' }}>
                  {getBoneDetail(selectedBoneKey, 'latin', lang, t)}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <p className="mb-1 font-ui text-[9px] uppercase tracking-[0.15em]" style={{ color: 'var(--text-dim)' }}>
                {t('dashboard.position')}
              </p>
              <p className="font-ui text-[13px] leading-relaxed break-words" style={{ color: 'var(--text-secondary)' }}>
                {getBoneDetail(selectedBoneKey, 'location', lang, t)}
              </p>
            </div>

            <div
              className="min-w-0 border-l-2 pl-3"
              style={{ borderColor: 'rgba(0, 229, 255, 0.4)' }}
            >
              <p className="mb-1 font-ui text-[9px] uppercase tracking-[0.15em]" style={{ color: 'var(--text-dim)' }}>
                {t('dashboard.clinical')}
              </p>
              <p className="font-ui text-[12px] leading-relaxed break-words" style={{ color: 'var(--text-secondary)' }}>
                {getBoneDetail(selectedBoneKey, 'clinical', lang, t)}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-ui text-[10px] ${riskLabels[bone.risk].className}`}
            >
              <span>●</span>
              {riskLabels[bone.risk].text}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
