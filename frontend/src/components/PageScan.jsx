import { motion } from 'framer-motion';

const childVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.35 + i * 0.08, duration: 0.35, ease: 'easeOut' },
  }),
};

export default function PageScan({ children, exiting = false }) {
  return (
    <div className="relative min-h-full">
      {!exiting && <div className="scan-line" aria-hidden />}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 0 : 1 }}
        transition={{ duration: exiting ? 0.25 : 0.4, delay: exiting ? 0 : 0.2 }}
      >
        {Array.isArray(children)
          ? children.map((child, i) => (
              <motion.div key={i} custom={i} variants={childVariants} initial="hidden" animate="visible">
                {child}
              </motion.div>
            ))
          : (
              <motion.div custom={0} variants={childVariants} initial="hidden" animate="visible">
                {children}
              </motion.div>
            )}
      </motion.div>
    </div>
  );
}
