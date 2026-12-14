import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import MainLayout from "./components/layout/MainLayout";
import Landing from "./pages/Landing";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsAndConditions from "./pages/TermsAndConditions";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import EmergencyManagement from "./pages/EmergencyManagement";
import Allocations from "./pages/Allocations";
import Disasters from "./pages/Disasters";
import Resources from "./pages/Resources";
import Shelters from "./pages/Shelters";
import Hospitals from "./pages/Hospitals";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Legal Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Authenticated / Command Center Layout Routes */}
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/emergency" element={<EmergencyManagement />} />
            <Route path="/allocations" element={<Allocations />} />
            <Route path="/disasters" element={<Disasters />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/shelters" element={<Shelters />} />
            <Route path="/hospitals" element={<Hospitals />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
