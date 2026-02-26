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
import { motion } from "framer-motion";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";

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
      .map(e => [
        e.location.lat,
        e.location.lng,
        0.8,
      ]);

    const heat = L.heatLayer(points, {
      radius: 30,
      blur: 20,
    }).addTo(map);

    return () => {
      map.removeLayer(heat);
    };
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
    fetch("http://localhost:5001/emergency")
      .then(res => res.json())
      .then(data => setEmergencies(data));
  }, []);

  /* ===============================
     Socket Live Updates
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

    socket.on("governmentAlert", data => {
      setLiveAlert("⚠ " + data.message);
      setTimeout(() => setLiveAlert(null), 6000);
    });

    return () => {
      socket.off("newEmergency");
      socket.off("updateEmergency");
      socket.off("governmentAlert");
    };
  }, []);

  /* ===============================
     Calculations
  ================================= */

  const completed = emergencies.filter(e => e.arrivedAt);

  const avgResponse = useMemo(() => {
    if (completed.length === 0) return 0;

    const total = completed.reduce((sum, e) => {
      const diff =
        new Date(e.arrivedAt) -
        new Date(e.createdAt);
      return sum + diff;
    }, 0);

    return (total / completed.length / 60000).toFixed(2);
  }, [completed]);

  /* Golden Hour Saves */
  const goldenHourSaves = completed.filter(e => {
    const mins =
      (new Date(e.arrivedAt) -
        new Date(e.createdAt)) /
      60000;
    return mins <= 60;
  }).length;

  /* SLA Delay ( >10 mins dispatch ) */
  const delayedCases = emergencies.filter(e => {
    if (!e.dispatchedAt) return false;
    const mins =
      (new Date(e.dispatchedAt) -
        new Date(e.createdAt)) /
      60000;
    return mins > 10;
  }).length;

  /* District Ranking */
  const districtStats = {};
  emergencies.forEach(e => {
    if (!districtStats[e.district])
      districtStats[e.district] = 0;
    districtStats[e.district]++;
  });

  const districtRanking = Object.entries(
    districtStats
  )
    .map(([district, count]) => ({
      district,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  /* Risk Level */
  const riskLevel =
    emergencies.length > 15
      ? "HIGH"
      : emergencies.length > 7
      ? "MEDIUM"
      : "LOW";

  /* Pie Chart */
  const statusCounts = {
    CREATED: 0,
    DISPATCHED: 0,
    ARRIVED: 0,
    COMPLETED: 0,
  };

  emergencies.forEach(e => {
    statusCounts[e.status]++;
  });

  const pieData = Object.entries(statusCounts).map(
    ([name, value]) => ({ name, value })
  );

  const COLORS = ["#facc15", "#3b82f6", "#a855f7", "#22c55e"];

  /* Line Chart */
  const chartData = completed.map((e, index) => ({
    name: `E${index + 1}`,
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
    <div className="text-white">

      {liveAlert && (
        <div className="mb-6 bg-red-600 p-4 rounded-xl font-bold animate-pulse">
          {liveAlert}
        </div>
      )}

      <h1 className="text-4xl font-bold mb-8 text-red-500">
        🏛 National Command Center
      </h1>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-10">
        <StatCard
          title="Total Emergencies"
          value={emergencies.length}
        />
        <StatCard
          title="Golden Hour Saves"
          value={goldenHourSaves}
          color="text-green-400"
        />
        <StatCard
          title="Avg Response (mins)"
          value={avgResponse}
          color="text-blue-400"
        />
        <StatCard
          title="SLA Delays"
          value={delayedCases}
          color="text-yellow-400"
        />
      </div>

      {/* Risk Level */}
      <div className="mb-8">
        <h2 className="text-xl">
          National Risk Level:
          <span
            className={`ml-3 font-bold ${
              riskLevel === "HIGH"
                ? "text-red-500"
                : riskLevel === "MEDIUM"
                ? "text-yellow-400"
                : "text-green-400"
            }`}
          >
            {riskLevel}
          </span>
        </h2>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-8">

        <div className="bg-gray-900 p-6 rounded-2xl shadow-xl">
          <h3 className="mb-4 font-semibold">
            Response Trend
          </h3>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="response"
                stroke="#3b82f6"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-900 p-6 rounded-2xl shadow-xl">
          <h3 className="mb-4 font-semibold">
            Status Distribution
          </h3>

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
                  <Cell
                    key={index}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* District Ranking */}
      <div className="bg-gray-900 p-6 rounded-2xl shadow-xl mt-10">
        <h3 className="mb-4 font-semibold">
          District Risk Ranking
        </h3>

        {districtRanking.map((d, index) => (
          <div
            key={index}
            className="flex justify-between border-b border-gray-700 py-2"
          >
            <span>
              {index + 1}. {d.district}
            </span>
            <span>{d.count}</span>
          </div>
        ))}
      </div>

      {/* Heatmap */}
      <div className="bg-gray-900 rounded-2xl shadow-xl mt-10 overflow-hidden">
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
   Reusable Stat Card
================================ */
function StatCard({ title, value, color }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-gray-900 p-6 rounded-2xl shadow-xl"
    >
      <p className="text-gray-400">{title}</p>
      <h2 className={`text-3xl font-bold ${color}`}>
        {value}
      </h2>
    </motion.div>
  );
}