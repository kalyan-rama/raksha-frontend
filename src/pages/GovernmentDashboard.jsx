import { useEffect, useState } from "react";

export default function GovernmentDashboard() {
  const [emergencies, setEmergencies] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5001/emergency")
      .then(res => res.json())
      .then(data => setEmergencies(data));
  }, []);

  const active = emergencies.filter(
    e => e.status !== "COMPLETED"
  );

  const completed = emergencies.filter(
    e => e.status === "COMPLETED"
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 md:p-12">

      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-gray-800">
          National Emergency Command Center
        </h1>
        <p className="text-gray-500 mt-2">
          Real-time accident monitoring & response analytics
        </p>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8 mb-14">

        <StatCard
          title="Total Emergencies"
          value={emergencies.length}
          color="bg-white"
        />

        <StatCard
          title="Active Cases"
          value={active.length}
          color="bg-red-500 text-white"
        />

        <StatCard
          title="Completed"
          value={completed.length}
          color="bg-green-500 text-white"
        />

        <StatCard
          title="Response Efficiency"
          value={
            emergencies.length === 0
              ? "0%"
              : `${Math.round(
                  (completed.length /
                    emergencies.length) *
                    100
                )}%`
          }
          color="bg-blue-500 text-white"
        />

      </div>

      {/* Table Section */}
      <div className="bg-white rounded-3xl shadow-xl border p-8">

        <h2 className="text-2xl font-semibold mb-6 text-gray-800">
          Recent Emergency Activity
        </h2>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left">

            <thead>
              <tr className="border-b text-gray-600 text-sm uppercase tracking-wider">
                <th className="pb-4">District</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>

            <tbody>
              {emergencies.slice(0, 10).map(e => (
                <tr
                  key={e._id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="py-5 font-medium text-gray-800">
                    {e.district || "Unknown"}
                  </td>

                  <td>
                    <StatusBadge status={e.status} />
                  </td>

                  <td className="text-gray-500 text-sm">
                    {new Date(
                      e.createdAt
                    ).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </div>

    </div>
  );
}

/* ======================
   Modern Stat Card
====================== */
function StatCard({ title, value, color }) {
  return (
    <div
      className={`p-8 rounded-3xl shadow-xl transition hover:scale-105 duration-300 ${color}`}
    >
      <p className="text-sm opacity-70">
        {title}
      </p>
      <h2 className="text-4xl font-bold mt-3">
        {value}
      </h2>
    </div>
  );
}

/* ======================
   Status Badge
====================== */
function StatusBadge({ status }) {
  const styles = {
    CREATED:
      "bg-yellow-100 text-yellow-700",
    DISPATCHED:
      "bg-blue-100 text-blue-700",
    ARRIVED:
      "bg-purple-100 text-purple-700",
    COMPLETED:
      "bg-green-100 text-green-700",
  };

  return (
    <span
      className={`px-4 py-1 rounded-full text-sm font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}