import { useEffect, useState, useMemo } from "react";
import { socket } from "../services/socket";
import { motion } from "framer-motion";

const API = "https://raksha-backend-2rnb.onrender.com";

export default function HospitalDashboard() {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveAlert, setLiveAlert] = useState(null);

  /* ===============================
     FETCH INITIAL DATA
  ================================= */
  useEffect(() => {
    fetch(API)
      .then(() => fetch(`${API}/emergency`))
      .then(res => res.json())
      .then(data => {
        setEmergencies(data);
        setLoading(false);
      })
      .catch(err => {
        console.log("Backend sleeping...");
        setLoading(false);
      });
  }, []);

  /* ===============================
     SOCKET LIVE UPDATES
  ================================= */
  useEffect(() => {
    socket.on("newEmergency", data => {
      if (data.status === "DISPATCHED") {
        setLiveAlert("🚑 Incoming Emergency Patient");
        setTimeout(() => setLiveAlert(null), 5000);
      }
      setEmergencies(prev => [data, ...prev]);
    });

    socket.on("updateEmergency", updated => {
      setEmergencies(prev =>
        prev.map(e =>
          e._id === updated._id ? updated : e
        )
      );
    });

    return () => {
      socket.off("newEmergency");
      socket.off("updateEmergency");
    };
  }, []);

  /* ===============================
     FILTER INCOMING
  ================================= */
  const incoming = emergencies.filter(
    e => e.status === "DISPATCHED"
  );

  /* ===============================
     AUTO ETA CALCULATION
  ================================= */
  const calculateETA = createdAt => {
    const mins =
      (Date.now() - new Date(createdAt)) / 60000;
    return Math.max(15 - mins, 3).toFixed(0);
  };

  /* ===============================
     BED SIMULATION
  ================================= */
  const availableBeds = 12 - incoming.length;

  /* ===============================
     UI
  ================================= */
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-black text-white p-6 md:p-12">

      {liveAlert && (
        <div className="mb-6 bg-red-600 p-4 rounded-xl font-bold animate-pulse">
          {liveAlert}
        </div>
      )}

      <h1 className="text-4xl md:text-5xl font-bold mb-10 text-blue-400">
        🏥 Hospital Command Center
      </h1>

      {/* KPI ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">

        <StatCard
          title="Incoming Patients"
          value={incoming.length}
        />

        <StatCard
          title="Available Trauma Beds"
          value={availableBeds}
          color={
            availableBeds < 4
              ? "text-red-500"
              : "text-green-400"
          }
        />

        <StatCard
          title="ER Load Status"
          value={
            incoming.length > 6
              ? "HIGH"
              : incoming.length > 3
              ? "MEDIUM"
              : "STABLE"
          }
          color={
            incoming.length > 6
              ? "text-red-500"
              : incoming.length > 3
              ? "text-yellow-400"
              : "text-green-400"
          }
        />
      </div>

      {/* INCOMING LIST */}
      <div className="space-y-6">

        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : incoming.length === 0 ? (
          <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-xl border border-white/20">
            <p className="text-gray-300 text-lg">
              No incoming patients 🚑
            </p>
          </div>
        ) : (
          incoming.map(e => (
            <motion.div
              key={e._id}
              whileHover={{ scale: 1.02 }}
              className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-xl"
            >
              <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">

                <div>
                  <h2 className="text-xl font-semibold">
                    District: {e.district || "Unknown"}
                  </h2>

                  <p className="text-gray-400 text-sm">
                    Reported:{" "}
                    {new Date(e.createdAt).toLocaleTimeString()}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-green-400">
                    ETA: {calculateETA(e.createdAt)} mins
                  </p>

                  <span className="inline-block mt-2 px-3 py-1 bg-blue-600/30 text-blue-300 rounded-full text-sm">
                    Trauma Bay Preparing
                  </span>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

/* ===============================
   REUSABLE STAT CARD
================================ */
function StatCard({ title, value, color = "text-white" }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-xl"
    >
      <p className="text-gray-400">{title}</p>
      <h2 className={`text-3xl font-bold ${color}`}>
        {value}
      </h2>
    </motion.div>
  );
}