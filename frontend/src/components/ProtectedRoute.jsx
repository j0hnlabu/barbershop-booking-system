import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, admin = false }) {
    const token = localStorage.getItem(admin ? "admin_token" : "token");

    if (!token) {
        return <Navigate to={admin ? "/admin/login" : "/login"} replace />;
    }

    return children;
}

