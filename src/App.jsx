import { BrowserRouter, Routes, Route } from "react-router-dom";

import SidebarLayout from "./components/SidebarLayout";
import Landing from "./pages/Landing";
import CrashDetection from "./pages/CrashDetection";
import AmbulanceDashboard from "./pages/AmbulanceDashboard";
import GovernmentDashboard from "./pages/GovernmentDashboard";
import HospitalDashboard from "./pages/HospitalDashboard";
import ControlRoom3D from "./pages/ControlRoom3D"; // ✅ FIX ADDED

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Landing Page */}
        <Route path="/" element={<Landing />} />

        {/* 3D Control Room */}
        <Route path="/control-room" element={<ControlRoom3D />} />

        {/* Dashboard Pages */}
        <Route
          path="/*"
          element={
            <SidebarLayout>
              <Routes>
                <Route
                  path="government"
                  element={<GovernmentDashboard />}
                />
                <Route
                  path="ambulance"
                  element={<AmbulanceDashboard />}
                />
                <Route
                  path="hospital"
                  element={<HospitalDashboard />}
                />
                <Route
                  path="crash"
                  element={<CrashDetection />}
                />
              </Routes>
            </SidebarLayout>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;