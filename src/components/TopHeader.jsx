import { useEffect, useState } from "react";
import { Menu } from "lucide-react";

export default function TopHeader({ onMenuClick }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white border-b px-4 md:px-10 py-4 flex justify-between items-center shadow-sm">

      <div className="flex items-center gap-4">

        {/* Mobile Menu Button */}
        <button
          onClick={onMenuClick}
          className="md:hidden text-gray-700"
        >
          <Menu size={26} />
        </button>

        <div>
          <h2 className="text-lg md:text-xl font-semibold text-gray-800">
            National Emergency Response System
          </h2>
          <p className="text-xs md:text-sm text-gray-500">
            Real-time Monitoring
          </p>
        </div>
      </div>

      <div className="text-right">
        <p className="text-xs md:text-sm text-gray-500">
          {time.toLocaleDateString()}
        </p>
        <p className="text-sm md:text-lg font-semibold text-gray-800">
          {time.toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}