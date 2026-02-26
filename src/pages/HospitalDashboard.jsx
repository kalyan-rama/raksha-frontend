import { useEffect, useState } from "react";

export default function HospitalDashboard() {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5001/emergency")
      .then(res => res.json())
      .then(data => {
        setEmergencies(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("API Error:", err);
        setLoading(false);
      });
  }, []);

  const incoming = emergencies.filter(
    e => e.status === "DISPATCHED"
  );

  return (
    <div className="max-w-5xl mx-auto">

      <h1 className="text-2xl md:text-3xl font-bold mb-6">
        Hospital Emergency Intake
      </h1>

      <div className="bg-white border rounded-xl shadow-sm p-4 md:p-6">

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : incoming.length === 0 ? (
          <p className="text-gray-500">No incoming patients</p>
        ) : (
          <div className="space-y-4">
            {incoming.map(e => (
              <div
                key={e._id}
                className="border rounded-lg p-4"
              >
                <p className="font-semibold">
                  District: {e.district}
                </p>

                <p className="text-sm text-gray-500">
                  Arrival ETA: 12 mins
                </p>

                <span className="inline-block mt-3 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs md:text-sm">
                  Trauma Bay Preparing
                </span>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}