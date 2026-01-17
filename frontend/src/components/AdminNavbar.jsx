import { Link, useLocation, useNavigate } from "react-router-dom";

export default function AdminNavbar() {
    const navigate = useNavigate();
    const location = useLocation();

    // Helper to check if link is active
    const isActive = (path) => location.pathname === path;
    const linkClasses = (path) => `px-3 py-2 rounded-md text-sm font-medium transition ${isActive(path)
            ? "bg-gray-900 text-white"
            : "text-gray-300 hover:bg-gray-700 hover:text-white"
        }`;

    const handleLogout = () => {
        localStorage.removeItem("admin_token");
        navigate("/admin/login");
    };

    return (
        <nav className="bg-gray-800 shadow-lg mb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Left Side: Logo & Links */}
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-white font-bold text-xl tracking-wider">✂️ BARBER ADMIN</span>
                        </div>
                        <div className="hidden md:block">
                            <div className="ml-10 flex items-baseline space-x-4">
                                <Link to="/admin/dashboard" className={linkClasses("/admin/dashboard")}>Dashboard</Link>
                                <Link to="/admin/clients" className={linkClasses("/admin/clients")}>Clients</Link>
                                <Link to="/admin/employees" className={linkClasses("/admin/employees")}>Employees</Link>
                                <Link to="/admin/services" className={linkClasses("/admin/services")}>Services</Link>
                                <Link to="/admin/schedule" className={linkClasses("/admin/schedule")}>Schedule</Link>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Logout */}
                    <div>
                        <button
                            onClick={handleLogout}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-md text-sm font-bold transition"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu (Optional simple version) */}
            <div className="md:hidden flex justify-around bg-gray-900 p-2 text-xs text-gray-300 overflow-x-auto">
                <Link to="/admin/dashboard" className="p-2">Dashboard</Link>
                <Link to="/admin/clients" className="p-2">Clients</Link>
                <Link to="/admin/employees" className="p-2">Staff</Link>
                <Link to="/admin/services" className="p-2">Services</Link>
                <Link to="/admin/schedule" className="p-2">Schedule</Link>
            </div>
        </nav>
    );
}