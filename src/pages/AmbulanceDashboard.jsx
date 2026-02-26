import { useEffect, useState, useRef } from "react";
import { socket } from "../services/socket";
import { motion } from "framer-motion";

const API = "https://raksha-backend-2rnb.onrender.com";

export default function AmbulanceDashboard() {
  const [emergencies, setEmergencies] = useState([]);
  const [activeEmergency, setActiveEmergency] = useState(null);
  const [loading, setLoading] = useState(true);
  const alarmRef = useRef(null);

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
      .catch(() => {
        console.log("Backend sleeping...");
        setLoading(false);
      });
  }, []);

  /* ===============================
     SOCKET LISTENER
  ================================= */
  useEffect(() => {
    socket.on("newEmergency", (data) => {
      setActiveEmergency(data);

      if (alarmRef.current) {
        alarmRef.current.play().catch(() => {});
      }
    });

    socket.on("updateEmergency", (updated) => {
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
     ACCEPT EMERGENCY
  ================================= */
  const acceptEmergency = async (emergency) => {
    try {
      await fetch(`${API}/emergency/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: emergency._id,
          status: "DISPATCHED",
          dispatchedAt: new Date(),
        }),
      });

      stopAlarm();
      startNavigation(emergency);
    } catch (error) {
      console.log("Update error:", error);
    }
  };

  /* ===============================
     ARRIVED AT LOCATION
  ================================= */
  const markArrived = async (emergency) => {
    await fetch(`${API}/emergency/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: emergency._id,
        status: "ARRIVED",
        arrivedAt: new Date(),
      }),
    });
  };

  /* ===============================
     GOOGLE MAPS NAVIGATION
  ================================= */
  const startNavigation = (emergency) => {
    const { lat, lng } = emergency.location;

    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, "_blank");
  };

  /* ===============================
     STOP ALARM
  ================================= */
  const stopAlarm = () => {
    if (alarmRef.current) {
      alarmRef.current.pause();
      alarmRef.current.currentTime = 0;
    }
  };

  const activeList = emergencies.filter(
    e => e.status !== "COMPLETED"
  );

  /* ===============================
     UI
  ================================= */
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-black text-white p-6 md:p-12">

      <audio ref={alarmRef} src="/alarm.mp3" loop />

      <div className="max-w-6xl mx-auto">

        <h1 className="text-4xl md:text-5xl font-bold mb-10 text-red-500">
          🚑 Ambulance Command Center
        </h1>

        {/* LIVE ALERT */}
        {activeEmergency && (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-red-600 p-6 rounded-2xl shadow-2xl mb-10 animate-pulse"
          >
            <h2 className="text-xl font-bold">
              🚨 NEW ACCIDENT ALERT
            </h2>

            <p className="mt-2">
              District: {activeEmergency.district || "Unknown"}
            </p>

            <div className="mt-4 flex gap-4">
              <button
                onClick={() => acceptEmergency(activeEmergency)}
                className="bg-white text-red-600 px-6 py-2 rounded-lg font-semibold"
              >
                Accept & Navigate
              </button>

              <button
                onClick={stopAlarm}
                className="bg-gray-800 px-6 py-2 rounded-lg"
              >
                Silence
              </button>
            </div>
          </motion.div>
        )}

        {/* LIST */}
        <div className="space-y-6">

          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : activeList.length === 0 ? (
            <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-xl border border-white/20">
              No Active Emergencies
            </div>
          ) : (
            activeList.map(e => (
              <motion.div
                key={e._id}
                whileHover={{ scale: 1.02 }}
                className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-xl flex flex-col md:flex-row justify-between items-center gap-4"
              >
                <div>
                  <h2 className="text-xl font-semibold">
                    {e.district}
                  </h2>

                  <p className="text-gray-400 text-sm">
                    {new Date(e.createdAt).toLocaleString()}
                  </p>

                  <p className="text-sm mt-2">
                    Status:{" "}
                    <span className="font-bold">
                      {e.status}
                    </span>
                  </p>
                </div>

                <div className="flex gap-3">

                  <button
                    onClick={() => startNavigation(e)}
                    className="bg-blue-600 px-4 py-2 rounded-lg"
                  >
                    Navigate
                  </button>

                  {e.status !== "ARRIVED" && (
                    <button
                      onClick={() => markArrived(e)}
                      className="bg-green-600 px-4 py-2 rounded-lg"
                    >
                      Mark Arrived
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}

        </div>

      </div>
    </div>
  );
}