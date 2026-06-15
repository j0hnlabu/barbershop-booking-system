import { Link, useLocation, useNavigate } from "react-router-dom";

export default function AdminNavbar() {
    const navigate = useNavigate();
    const location = useLocation();

    // Helper to check if link is active
    const isActive = (path) => location.pathname === path;
    const linkClasses = (path) => `px-3 py-2 text-sm font-medium transition relative ${isActive(path)
        ? "text-yellow-500 after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5 after:bg-yellow-500"
        : "text-gray-300 hover:text-white"
        }`;

    const handleLogout = () => {
        localStorage.removeItem("admin_token");
        navigate("/admin/login");
    };

    return (
        <nav className="bg-black text-white shadow-md sticky top-0 z-50 mb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Left Side: Logo & Links */}
                    <div className="flex items-center">
                        <Link to="/admin/dashboard" className="flex-shrink-0 flex items-center gap-2 group">
                            <span className="text-yellow-500 font-extrabold text-lg tracking-wider uppercase transition group-hover:text-yellow-400">M.CO ADMIN</span>
                        </Link>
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
                            className="border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-4 py-1.5 rounded-md text-sm font-semibold transition duration-200"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className="md:hidden flex justify-around bg-gray-900 border-t border-gray-800 p-2 text-xs text-gray-400 overflow-x-auto">
                <Link to="/admin/dashboard" className={`p-2 transition whitespace-nowrap ${isActive("/admin/dashboard") ? "text-yellow-500 font-bold" : "hover:text-white"}`}>Dashboard</Link>
                <Link to="/admin/clients" className={`p-2 transition whitespace-nowrap ${isActive("/admin/clients") ? "text-yellow-500 font-bold" : "hover:text-white"}`}>Clients</Link>
                <Link to="/admin/employees" className={`p-2 transition whitespace-nowrap ${isActive("/admin/employees") ? "text-yellow-500 font-bold" : "hover:text-white"}`}>Staff</Link>
                <Link to="/admin/services" className={`p-2 transition whitespace-nowrap ${isActive("/admin/services") ? "text-yellow-500 font-bold" : "hover:text-white"}`}>Services</Link>
                <Link to="/admin/schedule" className={`p-2 transition whitespace-nowrap ${isActive("/admin/schedule") ? "text-yellow-500 font-bold" : "hover:text-white"}`}>Schedule</Link>
            </div>
        </nav>
    );
}