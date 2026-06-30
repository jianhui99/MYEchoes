import { motion } from 'framer-motion';

const CANVAS_SIZE = 10000;

export function EmptyDesktop() {
  return (
    <div
      style={{
        position: 'absolute',
        left: CANVAS_SIZE / 2,
        top: CANVAS_SIZE / 2,
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 24,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 320,
          height: 320,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)',
          transform: 'translate(-50%, -50%)',
          top: '50%',
          left: '50%',
        }}
      />
      <motion.p
        animate={{ opacity: [0.2, 0.38, 0.2] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          fontFamily: '"Caveat", KaiTi, STKaiti, cursive',
          fontSize: 20,
          color: 'rgba(255,255,255,0.55)',
          margin: 0,
          letterSpacing: '0.05em',
          position: 'relative',
        }}
      >
        这个月还没有留下痕迹...
      </motion.p>
    </div>
  );
}
