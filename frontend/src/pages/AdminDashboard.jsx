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

    // --- MODAL STATE ---
    const [modal, setModal] = useState(null);
    const [cancellationReason, setCancellationReason] = useState("");

    const showAlert = (title, message) =>
        new Promise(resolve => setModal({ type: 'alert', title, message, onResolve: resolve }));

    const showConfirm = (title, message) =>
        new Promise(resolve => setModal({ type: 'confirm', title, message, onResolve: resolve }));

    const showCancelReason = (title, message) =>
        new Promise(resolve => {
            setCancellationReason(""); // reset reason
            setModal({ type: 'cancel_reason', title, message, onResolve: resolve });
        });

    const closeModal = (result) => {
        if (modal?.onResolve) modal.onResolve(result);
        setModal(null);
    };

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
        const reason = await showCancelReason("Cancel Appointment", "Are you sure you want to cancel this appointment? Please provide a cancellation reason:");
        if (!reason) return;

        try {
            const token = localStorage.getItem("admin_token");
            await api.post(`/admin/appointments/${id}/cancel`, { reason }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await showAlert("Appointment Canceled", "The appointment has been successfully canceled.");
            // Refresh list
            window.location.reload();
        } catch (error) {
            await showAlert("Cancellation Failed", "Something went wrong. Please try again.");
        }
    };

    const handleComplete = async (id) => {
        const confirmed = await showConfirm("Complete Appointment", "Mark this appointment as completed?");
        if (!confirmed) return;

        try {
            const token = localStorage.getItem("admin_token");
            await api.post(`/admin/appointments/${id}/complete`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await showAlert("Success", "Appointment completed!");
            window.location.reload();
        } catch (error) {
            await showAlert("Error", "Failed to update status.");
        }
    };

    // --- CUSTOM MODAL COMPONENT ---
    // Moved outside of the component to prevent re-creation of DOM on every state update

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800 pb-12">
            {/* Custom Modal */}
            <Modal
                modal={modal}
                closeModal={closeModal}
                cancellationReason={cancellationReason}
                setCancellationReason={setCancellationReason}
            />
            <AdminNavbar />

            <div className="max-w-7xl mx-auto px-6">

                {/* 1. STATS CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <StatsCard title="Total Clients" value={stats.total_clients} color="border-l-4 border-yellow-600 text-yellow-600" onClick={() => navigate("/admin/clients")} />
                    <StatsCard title="Total Services" value={stats.total_services} color="border-l-4 border-yellow-600 text-yellow-600" onClick={() => navigate("/admin/services")} />
                    <StatsCard title="Employees" value={stats.total_employees} color="border-l-4 border-yellow-600 text-yellow-600" onClick={() => navigate("/admin/employees")} />
                    <StatsCard title="Appointments" value={stats.total_appointments} color="border-l-4 border-yellow-600 text-yellow-600" />
                </div>

                {/* 2. TABS & TABLE */}
                <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
                    {/* Tab Header */}
                    <div className="flex border-b border-gray-200 bg-gray-50">
                        <TabButton label="Upcoming Bookings" active={activeTab === "upcoming"} onClick={() => setActiveTab("upcoming")} />
                        <TabButton label="All Bookings" active={activeTab === "all"} onClick={() => setActiveTab("all")} />
                        <TabButton label="Canceled Bookings" active={activeTab === "canceled"} onClick={() => setActiveTab("canceled")} />
                    </div>

                    {/* Table Content */}
                    <div className="p-4 overflow-x-auto">
                        {loading ? (
                            <div className="text-center p-8 text-gray-500">Loading data...</div>
                        ) : appointments.length === 0 ? (
                            <div className="text-center p-12 text-gray-400">No bookings found in this category.</div>
                        ) : (
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Start Time</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Services</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Client</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Employee</th>
                                        {activeTab === "canceled" && <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Reason</th>}
                                        {activeTab === "upcoming" && <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Action</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {appointments.map((appt) => (
                                        <tr key={appt.appointment_id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {new Date(appt.start_time).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold">
                                                {appt.services_list}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {appt.client_name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {appt.employee_name}
                                            </td>
                                            {activeTab === "canceled" && (
                                                <td className="px-6 py-4 text-sm text-red-600 italic">
                                                    {appt.cancellation_reason}
                                                </td>
                                            )}
                                            {activeTab === "upcoming" && (
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                    {/* DONE BUTTON */}
                                                    <button
                                                        onClick={() => handleComplete(appt.appointment_id)}
                                                        className="bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1 rounded text-xs transition duration-150"
                                                    >
                                                        Done
                                                    </button>

                                                    {/* CANCEL BUTTON */}
                                                    <button
                                                        onClick={() => handleCancel(appt.appointment_id)}
                                                        className="bg-red-600 hover:bg-red-700 text-white font-semibold px-3 py-1 rounded text-xs transition duration-150"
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
            className={`bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex items-center justify-between ${color} ${onClick ? 'cursor-pointer hover:shadow-md hover:scale-[1.01] transition-all duration-200' : ''}`}
        >
            <div>
                <div className="text-xs font-bold uppercase mb-1 tracking-wider text-gray-500">{title}</div>
                <div className="text-3xl font-extrabold text-gray-900 mt-1">{value}</div>
            </div>
            <div className="text-3xl text-gray-300">{icon}</div>
        </div>
    );
}

// Custom Tab Button
function TabButton({ label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`flex-1 py-4 text-sm font-bold text-center focus:outline-none transition-all duration-300
                ${active 
                    ? "border-b-2 border-yellow-600 text-yellow-600 bg-white" 
                    : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"}`}
        >
            {label}
        </button>
    );
}

// --- MODAL COMPONENT (DECLARED OUTSIDE TO PREVENT RE-CREATION BUG) ---
function Modal({ modal, closeModal, cancellationReason, setCancellationReason }) {
    if (!modal) return null;
    const isConfirm = modal.type === 'confirm';
    const isCancelReason = modal.type === 'cancel_reason';
    const isFailed = modal.title.toLowerCase().includes('failed') || modal.title.toLowerCase().includes('error');

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', animation: 'modalFadeIn 0.15s ease' }}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 flex flex-col items-center text-center"
                style={{ animation: 'modalSlideUp 0.2s ease' }}
            >
                <h3 className="text-xl font-bold text-gray-900 mb-2">{modal.title}</h3>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">{modal.message}</p>

                {isCancelReason && (
                    <div className="w-full mb-6">
                        <textarea
                            value={cancellationReason}
                            onChange={(e) => setCancellationReason(e.target.value)}
                            placeholder="Enter cancellation reason..."
                            className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-yellow-600 text-sm resize-none h-24"
                        />
                    </div>
                )}

                {isConfirm || isCancelReason ? (
                    <div className="flex gap-3 w-full">
                        <button
                            onClick={() => closeModal(isCancelReason ? null : false)}
                            className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => closeModal(isCancelReason ? cancellationReason : true)}
                            disabled={isCancelReason && !cancellationReason.trim()}
                            className={`flex-1 py-3 rounded-xl text-white font-semibold transition shadow-md
                                ${isCancelReason && !cancellationReason.trim() ? 'bg-gray-300 cursor-not-allowed' : 'btn-gold'}`}
                        >
                            Confirm
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => closeModal(true)}
                        className={`w-full py-3 rounded-xl text-white font-semibold transition shadow-md
                            ${isFailed ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}
                        `}
                    >
                        Got it
                    </button>
                )}
            </div>

            <style>{`
                @keyframes modalFadeIn { from { opacity: 0 } to { opacity: 1 } }
                @keyframes modalSlideUp { from { transform: translateY(24px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
            `}</style>
        </div>
    );
}