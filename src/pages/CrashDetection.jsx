import { useState, useEffect, useRef } from "react";

const API = "https://raksha-backend-2rnb.onrender.com";

export default function CrashDetection() {
  const [countdown, setCountdown] = useState(null);
  const [location, setLocation] = useState(null);
  const [triggered, setTriggered] = useState(false);
  const [loading, setLoading] = useState(false);
  const alarmRef = useRef(null);

  /* ===============================
     GET CURRENT GPS LOCATION
  ================================= */
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setLocation(coords);
        startEmergencyProtocol();
      },
      (error) => {
        alert("Location permission denied or unavailable");
        console.log(error);
      },
      { enableHighAccuracy: true }
    );
  };

  /* ===============================
     START EMERGENCY PROTOCOL
  ================================= */
  const startEmergencyProtocol = () => {
    if (countdown !== null) return; // prevent duplicate

    setCountdown(7);

    // Play alarm safely
    if (alarmRef.current) {
      alarmRef.current.play().catch(() => {
        console.log("Audio autoplay blocked");
      });
    }

    // Vibrate phone
    if (navigator.vibrate) {
      navigator.vibrate([400, 200, 400, 200, 400]);
    }

    // Voice message
    const speech = new SpeechSynthesisUtterance(
      "Accident detected. Sending emergency in seven seconds. Tap cancel if you are safe."
    );
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  };

  /* ===============================
     COUNTDOWN LOGIC
  ================================= */
  useEffect(() => {
    if (countdown === null) return;

    if (countdown === 0) {
      triggerEmergency();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  /* ===============================
     TRIGGER EMERGENCY
  ================================= */
  const triggerEmergency = async () => {
    if (!location) return;

    setLoading(true);

    try {
      // Wake up Render if sleeping
      await fetch(API);

      await fetch(`${API}/emergency`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          location,
          district: "Hyderabad",
        }),
      });

      setTriggered(true);
    } catch (error) {
      console.log("Backend error:", error);
      alert("Server error. Try again.");
    }

    stopAllAlerts();

    setCountdown(null);
    setLoading(false);

    setTimeout(() => setTriggered(false), 5000);
  };

  /* ===============================
     STOP ALARM + VOICE
  ================================= */
  const stopAllAlerts = () => {
    if (alarmRef.current) {
      alarmRef.current.pause();
      alarmRef.current.currentTime = 0;
    }

    window.speechSynthesis.cancel();
  };

  /* ===============================
     CANCEL EMERGENCY
  ================================= */
  const cancelEmergency = () => {
    setCountdown(null);
    stopAllAlerts();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-black text-white p-6 md:p-12">

      {/* Alarm Audio */}
      <audio ref={alarmRef}>
        <source src="/alarm.mp3" type="audio/mpeg" />
      </audio>

      <div className="max-w-5xl mx-auto text-center space-y-10">

        <h1 className="text-4xl md:text-5xl font-bold text-red-500">
          🚨 Raksha Crash Detection Engine
        </h1>

        {countdown === null ? (
          <>
            <p className="text-gray-300">
              Press simulate to trigger crash detection using real GPS location.
            </p>

            <button
              onClick={getCurrentLocation}
              className="bg-red-600 hover:bg-red-700 px-12 py-4 rounded-2xl text-lg font-semibold shadow-xl transition"
            >
              {loading ? "Processing..." : "Simulate Crash"}
            </button>
          </>
        ) : (
          <>
            <h2 className="text-2xl text-red-400 font-bold">
              🚨 Accident Detected
            </h2>

            <p className="text-4xl font-bold">
              {countdown}s
            </p>

            <button
              onClick={cancelEmergency}
              className="bg-gray-600 hover:bg-gray-700 px-8 py-3 rounded-xl transition"
            >
              Cancel Emergency
            </button>
          </>
        )}

        {triggered && (
          <div className="bg-green-600 p-5 rounded-xl shadow-lg animate-pulse">
            🚑 Emergency Sent Successfully
          </div>
        )}

        {/* MAP PREVIEW */}
        {location && (
          <div className="mt-8 rounded-xl overflow-hidden shadow-2xl">
            <iframe
              width="100%"
              height="300"
              src={`https://maps.google.com/maps?q=${location.lat},${location.lng}&z=15&output=embed`}
              title="Location"
            />
          </div>
        )}
      </div>
    </div>
  );
}