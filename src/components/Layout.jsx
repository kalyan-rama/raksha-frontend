import { Link, useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { socket } from "../services/socket";

export default function Layout({ children }) {
  const location = useLocation();
  const [showAlert, setShowAlert] = useState(false);
  const [isLive, setIsLive] = useState(false);

  // 🔔 Audio reference
  const alarmRef = useRef(null);

  useEffect(() => {
    // Create audio once
    alarmRef.current = new Audio("/siren.mp3");
    alarmRef.current.loop = true;

  

  socket.on("ambulanceAlert", () => {
    alert("🚑 Ambulance dispatched");
  });

  socket.on("hospitalAlert", () => {
    alert("🏥 Hospital preparing trauma bay");
  });

  socket.on("bloodBankAlert", () => {
    alert("🩸 Blood bank preparing units");
  });

  socket.on("familyNotification", (data) => {
    alert("📞 Family notified");
  });

  socket.on("governmentAlert", (data) => {
    alert("⚠ Government Alert: " + data.message);
  });

  socket.on("riskUpdate", () => {
    console.log("AI Risk Updated");
  });

}, []);useEffect(() => {

  socket.on("ambulanceAlert", () => {
    alert("🚑 Ambulance dispatched");
  });

  socket.on("hospitalAlert", () => {
    alert("🏥 Hospital preparing trauma bay");
  });

  socket.on("bloodBankAlert", () => {
    alert("🩸 Blood bank preparing units");
  });

  socket.on("familyNotification", (data) => {
    alert("📞 Family notified");
  });

  socket.on("governmentAlert", (data) => {
    alert("⚠ Government Alert: " + data.message);
  });

  socket.on("riskUpdate", () => {
    console.log("AI Risk Updated");
  });


    socket.on("newEmergency", () => {
      setShowAlert(true);
      setIsLive(true);

      // 🔥 Play alarm
      if (alarmRef.current) {
        alarmRef.current.currentTime = 0;
        alarmRef.current.play().catch(() => {
          console.log("Autoplay blocked. Click page once.");
        });
      }

      // Hide banner after 6 seconds
      setTimeout(() => setShowAlert(false), 6000);
    });

    socket.on("updateEmergency", (data) => {
      if (data.status === "COMPLETED") {
        setIsLive(false);

        // 🛑 Stop alarm
        if (alarmRef.current) {
          alarmRef.current.pause();
          alarmRef.current.currentTime = 0;
        }
      }
    });

    return () => {
      socket.off("newEmergency");
      socket.off("updateEmergency");
    };
  }, []);

  const navItem = (path, label) => (
    <Link
      to={path}
      className={`px-4 py-2 rounded-lg transition ${
        location.pathname === path
          ? "bg-red-600 text-white"
          : "text-gray-300 hover:bg-gray-700"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white relative">

      {/* 🚨 Emergency Banner */}
      {showAlert && (
        <div className="fixed top-0 left-0 w-full bg-red-600 text-white text-center py-3 font-bold animate-pulse z-50 shadow-lg">
          ⚠ ACTIVE EMERGENCY DETECTED ⚠
        </div>
      )}

      {/* Navbar */}
      <div className="flex justify-between items-center px-8 py-4 bg-gray-800 shadow-lg">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-red-500">
            🚑 Raksha Emergency System
          </h1>

          {isLive && (
            <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm animate-pulse">
              LIVE
            </span>
          )}
        </div>

        <div className="flex gap-4">
          {navItem("/crash", "Crash")}
          {navItem("/ambulance", "Ambulance")}
          {navItem("/hospital", "Hospital")}
          {navItem("/government", "Government")}
        </div>
      </div>

      <div className="p-8">{children}</div>
    </div>
  );
}