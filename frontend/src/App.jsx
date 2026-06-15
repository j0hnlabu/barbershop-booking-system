import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import BookingWizard from "./pages/BookingWizard";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminClients from "./pages/AdminClients";
import AdminEmployees from "./pages/AdminEmployees";
import AdminServices from "./pages/AdminServices";
import AdminSchedule from "./pages/AdminSchedule";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Routes - require login */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/book" element={<ProtectedRoute><BookingWizard /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute admin={true}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/clients" element={<ProtectedRoute admin={true}><AdminClients /></ProtectedRoute>} />
        <Route path="/admin/employees" element={<ProtectedRoute admin={true}><AdminEmployees /></ProtectedRoute>} />
        <Route path="/admin/services" element={<ProtectedRoute admin={true}><AdminServices /></ProtectedRoute>} />
        <Route path="/admin/schedule" element={<ProtectedRoute admin={true}><AdminSchedule /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;