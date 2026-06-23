import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/login.page.jsx";
import PatientDashboard from "./pages/patientDashboard.jsx";
import ReceptionistDashboard from "./pages/ReceptionistDashboard.jsx";
import "./App.css";

// Guard: redirects to "/" if no token, or if role doesn't match
function ProtectedRoute({ children, requiredRole }) {
  const token = sessionStorage.getItem("token");
  const role = sessionStorage.getItem("role");

  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/patient"
          element={
            <ProtectedRoute requiredRole="patient">
              <PatientDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/receptionist"
          element={
            <ProtectedRoute requiredRole="receptionist">
              <ReceptionistDashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch-all → login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;