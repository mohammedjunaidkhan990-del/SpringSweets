import { motion } from 'framer-motion';

export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-10 h-10 rounded-full border-4 border-t-transparent"
        style={{ borderColor: '#EAE2D6', borderTopColor: '#D4A373' }}
      />
      <p className="text-sm font-medium" style={{ color: '#6B7280' }}>Loading...</p>
    </div>
  );
}
