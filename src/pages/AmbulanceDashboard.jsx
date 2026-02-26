import { useEffect, useState, useRef } from "react";
import { socket } from "../services/socket";

export default function AmbulanceDashboard() {
  const [emergencies, setEmergencies] = useState([]);
  const [activeEmergency, setActiveEmergency] = useState(null);
  const alarmRef = useRef(null);

  useEffect(() => {
    fetch("http://localhost:5001/emergency")
      .then(res => res.json())
      .then(data => setEmergencies(data));
  }, []);

  // Listen for new crash
  useEffect(() => {
    socket.on("newEmergency", (data) => {
      setActiveEmergency(data);

      // Play alarm
      if (alarmRef.current) {
        alarmRef.current.play();
      }
    });

    return () => {
      socket.off("newEmergency");
    };
  }, []);

  const startNavigation = (emergency) => {
    const accidentLat = emergency.location.lat;
    const accidentLng = emergency.location.lng;

    // Open Google Maps directions
    const url = `https://www.google.com/maps/dir/?api=1&destination=${accidentLat},${accidentLng}`;

    window.open(url, "_blank");

    // Stop alarm
    if (alarmRef.current) {
      alarmRef.current.pause();
      alarmRef.current.currentTime = 0;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 p-8">

      {/* Alarm Sound */}
      <audio ref={alarmRef} src="/alarm.mp3" loop />

      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-bold mb-8">
          🚑 Ambulance Command Panel
        </h1>

        {/* NEW EMERGENCY ALERT */}
        {activeEmergency && (
          <div className="bg-red-600 text-white p-6 rounded-2xl shadow-xl mb-8 animate-pulse">

            <h2 className="text-xl font-bold">
              🚨 NEW ACCIDENT ALERT
            </h2>

            <p className="mt-2">
              District: {activeEmergency.district}
            </p>

            <button
              onClick={() => startNavigation(activeEmergency)}
              className="mt-4 bg-white text-red-600 px-6 py-2 rounded-lg font-semibold"
            >
              Accept & Navigate
            </button>
          </div>
        )}

        {/* EXISTING LIST */}
        <div className="bg-white rounded-3xl shadow-xl p-6">

          <h2 className="text-lg font-semibold mb-6">
            Active Emergencies
          </h2>

          {emergencies.length === 0 ? (
            <p>No emergencies</p>
          ) : (
            emergencies.map(e => (
              <div
                key={e._id}
                className="border-b py-4 flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold">
                    {e.district}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(e.createdAt).toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={() => startNavigation(e)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                >
                  Navigate
                </button>
              </div>
            ))
          )}

        </div>

      </div>
    </div>
  );
}