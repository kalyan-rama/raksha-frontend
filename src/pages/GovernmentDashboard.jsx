import { useEffect, useState, useMemo } from "react";
import { socket } from "../services/socket";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import { motion } from "framer-motion";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";

/* ===============================
   CONFIG
================================ */
const API = "https://raksha-backend-2rnb.onrender.com";

/* ===============================
   Fix Leaflet Marker Icons
================================ */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* ===============================
   Heatmap Layer
================================ */
function HeatmapLayer({ emergencies }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const points = emergencies
      .filter(e => e.location)
      .map(e => [e.location.lat, e.location.lng, 0.7]);

    const heat = L.heatLayer(points, {
      radius: 35,
      blur: 25,
    }).addTo(map);

    return () => map.removeLayer(heat);
  }, [emergencies, map]);

  return null;
}

/* ===============================
   MAIN COMPONENT
================================ */
export default function GovernmentDashboard() {
  const [emergencies, setEmergencies] = useState([]);
  const [liveAlert, setLiveAlert] = useState(null);

  /* ===============================
     Fetch Initial Data
  ================================= */
  useEffect(() => {
    fetch(API)
      .then(() => fetch(`${API}/emergency`))
      .then(res => res.json())
      .then(data => setEmergencies(data))
      .catch(() => console.log("Backend sleeping..."));
  }, []);

  /* ===============================
     SOCKET LIVE UPDATES
  ================================= */
  useEffect(() => {
    socket.on("newEmergency", data => {
      setLiveAlert("🚨 New Emergency Detected");
      setEmergencies(prev => [data, ...prev]);
      setTimeout(() => setLiveAlert(null), 5000);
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
     CALCULATIONS
  ================================= */
  const completed = emergencies.filter(e => e.arrivedAt);

  const avgResponse = useMemo(() => {
    if (completed.length === 0) return 0;

    const total = completed.reduce((sum, e) => {
      return (
        sum +
        (new Date(e.arrivedAt) -
          new Date(e.createdAt))
      );
    }, 0);

    return (total / completed.length / 60000).toFixed(2);
  }, [completed]);

  const goldenHour = completed.filter(e => {
    const mins =
      (new Date(e.arrivedAt) -
        new Date(e.createdAt)) /
      60000;
    return mins <= 60;
  }).length;

  const riskLevel =
    emergencies.length > 15
      ? "HIGH"
      : emergencies.length > 7
      ? "MEDIUM"
      : "LOW";

  const statusCounts = {
    CREATED: 0,
    DISPATCHED: 0,
    ARRIVED: 0,
    COMPLETED: 0,
  };

  emergencies.forEach(e => {
    if (statusCounts[e.status] !== undefined)
      statusCounts[e.status]++;
  });

  const pieData = Object.entries(statusCounts).map(
    ([name, value]) => ({ name, value })
  );

  const COLORS = ["#facc15", "#3b82f6", "#a855f7", "#22c55e"];

  const chartData = completed.map((e, i) => ({
    name: `E${i + 1}`,
    response: (
      (new Date(e.arrivedAt) -
        new Date(e.createdAt)) /
      60000
    ).toFixed(2),
  }));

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

      <h1 className="text-4xl md:text-5xl font-bold mb-10 text-red-500">
        🏛 National Command Center
      </h1>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <StatCard title="Total Cases" value={emergencies.length} />
        <StatCard title="Golden Hour Saves" value={goldenHour} color="text-green-400" />
        <StatCard title="Avg Response (mins)" value={avgResponse} color="text-blue-400" />
        <StatCard title="Risk Level" value={riskLevel} color={
          riskLevel === "HIGH"
            ? "text-red-500"
            : riskLevel === "MEDIUM"
            ? "text-yellow-400"
            : "text-green-400"
        } />
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-12">

        <GlassCard title="Response Trend">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <XAxis dataKey="name" stroke="#aaa" />
              <YAxis stroke="#aaa" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="response"
                stroke="#3b82f6"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard title="Status Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* HEATMAP */}
      <div className="rounded-2xl overflow-hidden shadow-2xl border border-gray-700">
        <MapContainer
          center={[17.385, 78.4867]}
          zoom={7}
          className="h-[500px]"
        >
          <TileLayer
            attribution="© OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <HeatmapLayer emergencies={emergencies} />
        </MapContainer>
      </div>
    </div>
  );
}

/* ===============================
   Reusable Components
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

function GlassCard({ title, children }) {
  return (
    <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-xl">
      <h3 className="mb-4 font-semibold text-lg">{title}</h3>
      {children}
    </div>
  );
}