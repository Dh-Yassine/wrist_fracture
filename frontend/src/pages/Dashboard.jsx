import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import BoneInfoPanel from '../components/BoneInfoPanel';
import BoneSelectChips from '../components/BoneSelectChips';
import WristViewer3D from '../components/WristViewer3D';

export default function Dashboard() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [selectedBoneKey, setSelectedBoneKey] = useState(null);
  const [selectedMeshKey, setSelectedMeshKey] = useState(null);
  const [exiting, setExiting] = useState(false);

  const handleBoneChipSelect = (key) => {
    if (selectedBoneKey === key) {
      setSelectedBoneKey(null);
      setSelectedMeshKey(null);
      return;
    }
    setSelectedBoneKey(key);
    setSelectedMeshKey(null);
  };

  const handleBoneSelectFrom3D = (infoKey, meshKey) => {
    setSelectedBoneKey(infoKey);
    setSelectedMeshKey(meshKey ?? null);
  };

  const goAnalyze = () => {
    setExiting(true);
    setTimeout(() => navigate('/analyze'), 350);
  };

  return (
    <div
      className="flex flex-col lg:flex-row"
      style={{ minHeight: 'calc(100vh - 56px)' }}
    >
      {exiting && <div className="scan-line" style={{ animationDirection: 'reverse' }} aria-hidden />}

      <section
        className="flex w-full min-w-0 flex-col justify-between overflow-y-auto p-8 lg:w-[38%] lg:min-w-[340px] lg:max-w-[480px]"
        style={{ background: 'var(--bg-base)' }}
      >
        <div className="min-w-0">
          <p
            className="font-ui text-[10px] uppercase tracking-[0.2em]"
            style={{ color: 'var(--accent-cyan-dim)' }}
          >
            {t('dashboard.explorer')}
          </p>
          <h1 className="mt-4 font-display text-[48px] font-bold leading-[1.1]">
            <span style={{ color: 'var(--text-secondary)' }}>{t('dashboard.exploreLine1')}</span>
            <br />
            <span style={{ color: 'var(--text-primary)' }}>
              {t('dashboard.exploreLine2')}
              <span style={{ color: 'var(--accent-cyan)' }}>.</span>
            </span>
          </h1>
          <div className="glow-rule my-6 w-full" />
          <BoneSelectChips selectedBoneKey={selectedBoneKey} onSelect={handleBoneChipSelect} />
          <BoneInfoPanel selectedBoneKey={selectedBoneKey} selectedMeshKey={selectedMeshKey} />
        </div>

        <div className="mt-8">
          <p className="mb-2 font-ui text-[11px]" style={{ color: 'var(--text-dim)' }}>
            {t('dashboard.ready')}
          </p>
          <button type="button" className="btn-cta" data-cursor-hover onClick={goAnalyze}>
            {t('dashboard.submitXray')}
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              whileHover={{ opacity: 1, x: 0 }}
              className="inline-block"
            >
              →
            </motion.span>
          </button>
        </div>
      </section>

      <div className="glow-rule-vertical hidden lg:block" />
      <section className="relative min-h-[50vh] flex-1 lg:min-h-0">
        <WristViewer3D
          selectedBoneKey={selectedBoneKey}
          selectedMeshKey={selectedMeshKey}
          onBoneSelect={handleBoneSelectFrom3D}
        />
      </section>
    </div>
  );
}
