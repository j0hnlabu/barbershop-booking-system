import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function BookAppointment() {
    const navigate = useNavigate();

    // Data Lists
    const [services, setServices] = useState([]);
    const [employees, setEmployees] = useState([]);

    // Form State
    const [selectedService, setSelectedService] = useState("");
    const [selectedEmployee, setSelectedEmployee] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");

    const [loading, setLoading] = useState(true);

    // Load Data on Page Load
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        Promise.all([
            api.get("/services", { headers: { Authorization: `Bearer ${token}` } }),
            api.get("/employees", { headers: { Authorization: `Bearer ${token}` } })
        ])
            .then(([servicesRes, employeesRes]) => {
                setServices(servicesRes.data);
                setEmployees(employeesRes.data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                alert("Failed to load booking data.");
            });
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Combine Date and Time into one string (YYYY-MM-DD HH:MM:SS)
        const start_time = `${date} ${time}`;

        try {
            const token = localStorage.getItem("token");
            await api.post("/appointments", {
                service_id: selectedService,
                employee_id: selectedEmployee,
                start_time: start_time
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert("Appointment Booked Successfully!");
            navigate("/dashboard");

        } catch (error) {
            alert("Booking failed. Please try a different time.");
        }
    };

    if (loading) return <div className="p-10 text-center">Loading options...</div>;

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center py-10">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">Book Appointment</h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* 1. Select Service */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Select Service</label>
                        <select
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={selectedService}
                            onChange={(e) => setSelectedService(e.target.value)}
                            required
                        >
                            <option value="">-- Choose a Service --</option>
                            {services.map(s => (
                                <option key={s.service_id} value={s.service_id}>
                                    {s.category_name} - {s.service_name} (${s.service_price})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* 2. Select Barber */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Select Barber</label>
                        <select
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={selectedEmployee}
                            onChange={(e) => setSelectedEmployee(e.target.value)}
                            required
                        >
                            <option value="">-- Choose a Barber --</option>
                            {employees.map(e => (
                                <option key={e.employee_id} value={e.employee_id}>
                                    {e.full_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* 3. Date & Time */}
                    <div className="flex gap-4">
                        <div className="w-1/2">
                            <label className="block text-sm font-medium text-gray-700">Date</label>
                            <input
                                type="date"
                                className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>
                        <div className="w-1/2">
                            <label className="block text-sm font-medium text-gray-700">Time</label>
                            <input
                                type="time"
                                className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="pt-4 flex gap-4">
                        <button
                            type="button"
                            onClick={() => navigate("/dashboard")}
                            className="w-1/2 py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="w-1/2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                        >
                            Confirm Booking
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}