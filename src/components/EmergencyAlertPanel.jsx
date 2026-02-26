import { motion } from "framer-motion";

export default function EmergencyAlertPanel({ active }) {
  if (!active) return null;

  return (
    <motion.div
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 w-full bg-red-600 text-white text-center py-4 text-lg font-bold shadow-xl z-50"
    >
      🚨 ACTIVE EMERGENCY IN PROGRESS 🚨
    </motion.div>
  );
}