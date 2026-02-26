import { NavLink } from "react-router-dom";
import { useState } from "react";
import TopHeader from "./TopHeader";

export default function SidebarLayout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed md:static z-50 top-0 left-0 h-full w-64 bg-white border-r shadow-sm p-6 transform transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0`}
      >
        <h1 className="text-2xl font-bold text-red-600 mb-8">
          🚑 RAKSHA
        </h1>

        <nav className="space-y-2">
          <NavItem to="/crash" label="Crash Detection" setOpen={setOpen} />
          <NavItem to="/ambulance" label="Ambulance" setOpen={setOpen} />
          <NavItem to="/hospital" label="Hospital" setOpen={setOpen} />
          <NavItem to="/government" label="Government" setOpen={setOpen} />
        </nav>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col md:ml-64">

        {/* Top Header */}
        <TopHeader onMenuClick={() => setOpen(true)} />

        <div className="p-4 md:p-10 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

function NavItem({ to, label, setOpen }) {
  return (
    <NavLink
      to={to}
      onClick={() => setOpen(false)}
      className={({ isActive }) =>
        `block px-4 py-3 rounded-lg font-medium transition ${
          isActive
            ? "bg-red-500 text-white"
            : "text-gray-700 hover:bg-gray-200"
        }`
      }
    >
      {label}
    </NavLink>
  );
}