import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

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
        if (!window.confirm("Are you sure you want to cancel this appointment?")) return;

        try {
            const token = localStorage.getItem("token");
            await api.post(`/appointments/${id}/cancel`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Appointment canceled.");
            loadData(); // Reload the list to show changes
        } catch (error) {
            alert("Failed to cancel.");
        }
    };

    if (loading) return <div className="p-10 text-center">Loading Dashboard...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <h1 className="text-xl font-bold text-gray-800 cursor-pointer" onClick={() => navigate('/')}>M.Co Barbershop</h1>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate("/profile")}
                                className="text-gray-600 text-sm hidden sm:inline hover:text-blue-600 hover:underline mr-4">
                                Hello, {user.username} (Edit Profile)
                            </button>
                            <button onClick={handleLogout} className="text-red-600 hover:text-red-800 font-medium text-sm">
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow rounded-lg mb-8">
                    <div className="px-4 py-5 sm:p-6 flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Your Dashboard</h2>
                            <p className="text-gray-500 mt-1">Manage your bookings.</p>
                        </div>
                        <button
                            onClick={() => navigate("/book")}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition shadow-sm"
                        >
                            + Book New Appointment
                        </button>
                    </div>
                </div>

                <div className="bg-white shadow overflow-hidden rounded-lg">
                    <div className="px-4 py-5 border-b border-gray-200 sm:px-6 bg-gray-50">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Appointment History</h3>
                    </div>

                    {appointments.length === 0 ? (
                        <div className="p-6 text-center text-gray-500">
                            You have no upcoming appointments.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Barber</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Services</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {appointments.map((appt) => (
                                        <tr key={appt.appointment_id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {new Date(appt.start_time).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {appt.barber_name}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {appt.services}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                    ${appt.status === '1' ? 'bg-red-100 text-red-800' :
                                                        'bg-green-100 text-green-800'}`}>
                                                    {/* In your DB, 'canceled' is 1 or 0. Let's assume 0 is active */}
                                                    {appt.canceled === 1 ? 'Canceled' : 'Active'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {appt.canceled === 0 && (
                                                    <button
                                                        onClick={() => handleCancel(appt.appointment_id)}
                                                        className="text-red-600 hover:text-red-900"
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