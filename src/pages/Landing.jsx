import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-800 text-white flex flex-col items-center justify-center text-center px-8">
      
      <motion.h1
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl font-bold mb-6"
      >
        Raksha — AI Road Accident Survival System
      </motion.h1>

      <p className="text-lg mb-8 max-w-2xl">
        Automatic crash detection. Real-time ambulance dispatch.
        Hospital preparation. Government analytics.
      </p>

      <Link
        to="/government"
        className="bg-white text-blue-600 px-8 py-4 rounded-2xl font-bold shadow-lg hover:scale-105 transition"
      >
        Enter Dashboard
      </Link>
    </div>
  );
}