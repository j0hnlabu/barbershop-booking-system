import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import api from "../api";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ total_clients: 0, total_services: 0, total_employees: 0, total_appointments: 0 });
    const [appointments, setAppointments] = useState([]);
    const [activeTab, setActiveTab] = useState("upcoming"); // upcoming, all, canceled
    const [loading, setLoading] = useState(true);

    // Fetch Stats on Mount
    useEffect(() => {
        const token = localStorage.getItem("admin_token");
        if (!token) { navigate("/admin/login"); return; }

        api.get("/admin/stats", { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setStats(res.data))
            .catch(() => navigate("/admin/login"));
    }, [navigate]);

    // Fetch Appointments when Tab changes
    useEffect(() => {
        const token = localStorage.getItem("admin_token");
        setLoading(true);
        api.get(`/admin/appointments?type=${activeTab}`, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => {
                setAppointments(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [activeTab]);

    const handleCancel = async (id) => {
        const reason = prompt("Enter cancellation reason:");
        if (!reason) return;

        try {
            const token = localStorage.getItem("admin_token");
            await api.post(`/admin/appointments/${id}/cancel`, { reason }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Appointment canceled");
            // Refresh list
            window.location.reload();
        } catch (error) {
            alert("Failed to cancel");
        }
    };

    const handleComplete = async (id) => {
        if (!confirm("Mark this appointment as completed?")) return;

        try {
            const token = localStorage.getItem("admin_token");
            await api.post(`/admin/appointments/${id}/complete`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Appointment completed!");
            window.location.reload();
        } catch (error) {
            alert("Failed to update status");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            <AdminNavbar />

            <div className="max-w-7xl mx-auto px-6">

                {/* 1. STATS CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <StatsCard title="Total Clients" value={stats.total_clients} color="border-l-4 border-blue-500 text-blue-500" icon="👥" onClick={() => navigate("/admin/clients")} />
                    <StatsCard title="Total Services" value={stats.total_services} color="border-l-4 border-green-500 text-green-500" icon="✂️" onClick={() => navigate("/admin/services")} />
                    <StatsCard title="Employees" value={stats.total_employees} color="border-l-4 border-cyan-500 text-cyan-500" icon="👔" onClick={() => navigate("/admin/employees")} />
                    <StatsCard title="Appointments" value={stats.total_appointments} color="border-l-4 border-yellow-500 text-yellow-500" icon="📅" />
                </div>

                {/* 2. TABS & TABLE */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    {/* Tab Header */}
                    <div className="flex border-b bg-gray-50">
                        <TabButton label="Upcoming Bookings" active={activeTab === "upcoming"} onClick={() => setActiveTab("upcoming")} />
                        <TabButton label="All Bookings" active={activeTab === "all"} onClick={() => setActiveTab("all")} />
                        <TabButton label="Canceled Bookings" active={activeTab === "canceled"} onClick={() => setActiveTab("canceled")} />
                    </div>

                    {/* Table Content */}
                    <div className="p-4 overflow-x-auto">
                        {loading ? (
                            <div className="text-center p-4">Loading data...</div>
                        ) : appointments.length === 0 ? (
                            <div className="text-center p-10 text-gray-500">No bookings found in this category.</div>
                        ) : (
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Time</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Services</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                                        {activeTab === "canceled" && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>}
                                        {activeTab === "upcoming" && <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {appointments.map((appt) => (
                                        <tr key={appt.appointment_id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {new Date(appt.start_time).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                                                {appt.services_list}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {appt.client_name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {appt.employee_name}
                                            </td>
                                            {activeTab === "canceled" && (
                                                <td className="px-6 py-4 text-sm text-red-500 italic">
                                                    {appt.cancellation_reason}
                                                </td>
                                            )}
                                            {activeTab === "upcoming" && (
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                    {/* DONE BUTTON */}
                                                    <button
                                                        onClick={() => handleComplete(appt.appointment_id)}
                                                        className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-xs"
                                                    >
                                                        Done
                                                    </button>

                                                    {/* CANCEL BUTTON */}
                                                    <button
                                                        onClick={() => handleCancel(appt.appointment_id)}
                                                        className="text-white bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-xs"
                                                    >
                                                        Cancel
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Sub-components for cleaner code
function StatsCard({ title, value, color, icon, onClick }) {
    return (
        <div
            onClick={onClick}
            className={`bg-white shadow rounded-lg p-4 flex items-center justify-between ${color} ${onClick ? 'cursor-pointer hover:shadow-lg transition' : ''}`}
        >
            <div>
                <div className="text-xs font-bold uppercase mb-1 tracking-wider">{title}</div>
                <div className="text-2xl font-bold text-gray-800">{value}</div>
            </div>
            <div className="text-3xl text-gray-300">{icon}</div>
        </div>
    );
}

function TabButton({ label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`flex-1 py-4 text-sm font-medium text-center focus:outline-none transition 
                ${active ? "border-b-2 border-cyan-500 text-cyan-600 bg-white" : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"}`}
        >
            {label}
        </button>
    );
}