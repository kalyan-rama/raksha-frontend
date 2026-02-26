import { useState, useEffect, useRef } from "react";

export default function CrashDetection() {
  const [countdown, setCountdown] = useState(null);
  const [location, setLocation] = useState(null);
  const [triggered, setTriggered] = useState(false);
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
      () => {
        alert("Location permission denied");
      }
    );
  };

  /* ===============================
     START EMERGENCY PROTOCOL
  ================================= */
  const startEmergencyProtocol = () => {
    setCountdown(7);

    // Play alarm safely
    if (alarmRef.current) {
      alarmRef.current.play().catch(() => {
        console.log("Audio blocked or missing file");
      });
    }

    // Vibrate phone (mobile only)
    if (navigator.vibrate) {
      navigator.vibrate([500, 300, 500, 300, 500]);
    }

    // Voice message
    const speech = new SpeechSynthesisUtterance(
      "Accident detected. Sending emergency in seven seconds. Tap cancel if you are safe."
    );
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

    try {
      await fetch("http://localhost:5001/emergency", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ location }),
      });
    } catch (error) {
      console.log("Backend error:", error);
    }

    // Stop alarm
    if (alarmRef.current) {
      alarmRef.current.pause();
      alarmRef.current.currentTime = 0;
    }

    window.speechSynthesis.cancel();

    // WhatsApp FREE alert
    const familyNumber = "919703099495"; // 🔴 CHANGE THIS

    const mapLink = `https://www.google.com/maps?q=${location.lat},${location.lng}`;

    const message = encodeURIComponent(
      `🚨 RAKSHA EMERGENCY ALERT

Accident detected.

📍 Location:
${mapLink}

🚑 Ambulance has been notified.
🏥 Hospital has been alerted.`
    );

    window.open(
      `https://wa.me/${familyNumber}?text=${message}`,
      "_blank"
    );

    setCountdown(null);
    setTriggered(true);

    setTimeout(() => setTriggered(false), 5000);
  };

  /* ===============================
     CANCEL EMERGENCY
  ================================= */
  const cancelEmergency = () => {
    setCountdown(null);

    if (alarmRef.current) {
      alarmRef.current.pause();
      alarmRef.current.currentTime = 0;
    }

    window.speechSynthesis.cancel();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 md:p-12">

      {/* Alarm Audio */}
      <audio ref={alarmRef}>
        <source src="/alarm.mp3" type="audio/mpeg" />
      </audio>

      <div className="max-w-5xl mx-auto text-center space-y-8">

        <h1 className="text-4xl font-bold">
          🚨 Raksha Crash Detection Engine
        </h1>

        {countdown === null ? (
          <>
            <p className="text-gray-300">
              Press simulate to detect crash using your
              real GPS location.
            </p>

            <button
              onClick={getCurrentLocation}
              className="bg-red-600 hover:bg-red-700 px-10 py-4 rounded-2xl text-lg font-semibold shadow-lg transition"
            >
              Simulate Crash
            </button>
          </>
        ) : (
          <>
            <h2 className="text-2xl text-red-400 font-bold">
              🚨 Accident Detected
            </h2>

            <p className="text-3xl font-bold">
              Sending emergency in {countdown}s
            </p>

            <button
              onClick={cancelEmergency}
              className="bg-gray-600 hover:bg-gray-700 px-8 py-3 rounded-xl transition"
            >
              Cancel
            </button>
          </>
        )}

        {triggered && (
          <div className="bg-green-600 p-4 rounded-xl">
            Emergency Sent Successfully 🚑
          </div>
        )}

        {/* MAP PREVIEW */}
        {location && (
          <div className="mt-6 rounded-xl overflow-hidden shadow-lg">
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