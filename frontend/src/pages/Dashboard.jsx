import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- MODAL STATE ---
    const [modal, setModal] = useState(null);
    // modal shape: { type: 'confirm' | 'alert', title, message, onResolve }

    const showAlert = (title, message) =>
        new Promise(resolve => setModal({ type: 'alert', title, message, onResolve: resolve }));

    const showConfirm = (title, message) =>
        new Promise(resolve => setModal({ type: 'confirm', title, message, onResolve: resolve }));

    const closeModal = (result) => {
        if (modal?.onResolve) modal.onResolve(result);
        setModal(null);
    };

    const loadData = () => {
        const token = localStorage.getItem("token");
        if (!token) { navigate("/login"); return; }

        Promise.all([
            api.get("/user", { headers: { Authorization: `Bearer ${token}` } }),
            api.get("/appointments", { headers: { Authorization: `Bearer ${token}` } })
        ])
            .then(([userRes, apptRes]) => {
                setUser(userRes.data);
                setAppointments(apptRes.data);
                setLoading(false);
            })
            .catch(() => {
                localStorage.removeItem("token");
                navigate("/login");
            });
    };

    useEffect(() => {
        loadData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/"); // Redirect to Home instead of Login
    };

    const handleCancel = async (id) => {
        const confirmed = await showConfirm("Cancel Appointment", "Are you sure you want to cancel this appointment?");
        if (!confirmed) return;

        try {
            const token = localStorage.getItem("token");
            await api.post(`/appointments/${id}/cancel`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await showAlert("Success", "Appointment canceled successfully.");
            loadData(); // Reload the list to show changes
        } catch (error) {
            await showAlert("Error", "Failed to cancel appointment.");
        }
    };

    // --- CUSTOM MODAL COMPONENT ---
    // Moved outside of the component to prevent re-creation of DOM on every state update

    if (loading) return <div className="p-10 text-center">Loading Dashboard...</div>;

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
            {/* Custom Modal */}
            <Modal modal={modal} closeModal={closeModal} />
            <nav className="bg-black text-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <h1 className="text-xl font-extrabold text-yellow-500 cursor-pointer hover:text-yellow-400 uppercase tracking-wider transition" onClick={() => navigate('/')}>
                            M.Co Barbershop
                        </h1>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate("/profile")}
                                className="text-gray-300 text-sm hidden sm:inline hover:text-yellow-500 hover:underline transition mr-4"
                            >
                                Hello, {user.username} (Edit Profile)
                            </button>
                            <button 
                                onClick={handleLogout} 
                                className="border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-4 py-1.5 rounded-md text-sm font-semibold transition duration-200"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden mb-8">
                    <div className="px-6 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Your Dashboard</h2>
                            <p className="text-gray-500 mt-1">Manage and track your appointments.</p>
                        </div>
                        <button
                            onClick={() => navigate("/book")}
                            className="btn-gold px-5 py-2.5 rounded-md shadow-md text-sm font-bold"
                        >
                            + Book New Appointment
                        </button>
                    </div>
                </div>

                <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                        <h3 className="text-lg leading-6 font-bold text-gray-900">Appointment History</h3>
                    </div>

                    {appointments.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            You have no upcoming appointments.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Barber</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Services</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {appointments.map((appt) => (
                                        <tr key={appt.appointment_id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                                                {new Date(appt.start_time).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                                {appt.barber_name}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {appt.services}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full border ${
                                                    appt.canceled === 1 
                                                        ? 'bg-red-50 text-red-700 border-red-200' 
                                                        : appt.is_completed === 1
                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                            : 'bg-blue-50 text-blue-700 border-blue-200'
                                                }`}>
                                                    {appt.canceled === 1 ? 'Canceled' : appt.is_completed === 1 ? 'Completed' : 'Active'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold">
                                                {appt.canceled === 0 && appt.is_completed === 0 && (
                                                    <button
                                                        onClick={() => handleCancel(appt.appointment_id)}
                                                        className="text-red-600 hover:text-red-800 transition"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

// --- MODAL COMPONENT (DECLARED OUTSIDE TO PREVENT RE-CREATION BUG) ---
function Modal({ modal, closeModal }) {
    if (!modal) return null;
    const isConfirm = modal.type === 'confirm';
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
                <p className="text-gray-500 text-sm mb-8 leading-relaxed">{modal.message}</p>

                {isConfirm ? (
                    <div className="flex gap-3 w-full">
                        <button
                            onClick={() => closeModal(false)}
                            className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => closeModal(true)}
                            className="btn-gold flex-1 py-3 rounded-xl text-white font-semibold transition shadow-md"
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