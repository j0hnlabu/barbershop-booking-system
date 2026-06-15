import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function BookingWizard() {
    const navigate = useNavigate();

    // --- STATE ---
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Data
    const [services, setServices] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [slots, setSlots] = useState([]);
    const [datesList, setDatesList] = useState([]); // Array of next 14 days

    // Selections
    const [selectedServices, setSelectedServices] = useState([]); // Array of IDs
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [selectedDate, setSelectedDate] = useState(""); // Format: "YYYY-MM-DD"
    const [selectedTime, setSelectedTime] = useState("");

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

    // --- INITIAL DATA FETCH ---
    useEffect(() => {
        const token = localStorage.getItem("token");

        // redirect to login if not authenticated
        if (!token) {
            navigate("/login");
            return;
        }

        // Generate next 14 days for the Date Picker
        const days = [];
        const today = new Date();
        for (let i = 0; i < 14; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            days.push({
                fullDate: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, // 2026-01-19 (local date, not UTC)
                dayName: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(), // MON
                dateStr: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) // 19 Jan
            });
        }
        setDatesList(days);

        // Fetch Services & Employees
        const fetchData = async () => {
            try {
                const [srvRes, empRes] = await Promise.all([
                    api.get("/services", { headers: { Authorization: `Bearer ${token}` } }),
                    api.get("/employees", { headers: { Authorization: `Bearer ${token}` } })
                ]);
                setServices(srvRes.data);
                setEmployees(empRes.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    // --- FETCH TIME SLOTS ---
    useEffect(() => {
        if (step === 3 && selectedDate && selectedEmployee) {
            setLoading(true);
            setSlots([]); // Clear old slots
            const token = localStorage.getItem("token");

            // Calculate total duration
            const totalDuration = services
                .filter(s => selectedServices.includes(s.service_id))
                .reduce((sum, s) => sum + s.service_duration, 0);

            api.get(`/appointments/availability?date=${selectedDate}&employee_id=${selectedEmployee}&duration=${totalDuration}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
                .then(res => {
                    setSlots(res.data);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        }
    }, [selectedDate, selectedEmployee, step]);

    // --- LOGIC ---
    const toggleService = (id) => {
        if (selectedServices.includes(id)) {
            setSelectedServices(selectedServices.filter(sId => sId !== id));
        } else {
            setSelectedServices([...selectedServices, id]);
        }
    };

    const handleConfirm = async () => {
        const confirmed = await showConfirm("Confirm Booking", "Are you sure you want to book this appointment?");
        if (!confirmed) return;
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            await api.post("/appointments", {
                employee_id: selectedEmployee,
                service_ids: selectedServices,
                start_time: `${selectedDate} ${selectedTime}`
            }, { headers: { Authorization: `Bearer ${token}` } });

            await showAlert("Booking Confirmed!", "Your appointment has been successfully booked. We'll see you soon!");
            navigate("/dashboard");
        } catch (error) {
            await showAlert("Booking Failed", "Something went wrong. Please try again.");
            setLoading(false);
        }
    };

    const handleCancelBooking = async () => {
        const confirmed = await showConfirm("Cancel Booking", "Are you sure you want to cancel this booking? Any selections you have made will be lost.");
        if (confirmed) {
            navigate("/dashboard");
        }
    };

    // Calculate Totals
    const selectedServiceObjects = services.filter(s => selectedServices.includes(s.service_id));
    const totalPrice = selectedServiceObjects.reduce((sum, s) => sum + parseFloat(s.service_price), 0);

    // --- UI HELPERS ---
    const StepIndicator = ({ num, label }) => {
        const isActive = step === num;
        const isCompleted = step > num;

        return (
            <div className="relative pl-10 pb-12 last:pb-0">
                {/* Connecting Line */}
                {num !== 4 && (
                    <div className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${isCompleted ? 'bg-yellow-600' : 'bg-gray-200'}`}></div>
                )}

                {/* Circle */}
                <div className={`absolute left-0 top-1 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all
                    ${isActive ? 'border-yellow-600 bg-yellow-50 ring-2 ring-yellow-100' : isCompleted ? 'border-yellow-600 bg-yellow-600' : 'border-gray-300 bg-white'}
                `}>
                    {isCompleted ? <span className="text-white text-xs">✓</span> : <div className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-yellow-600' : 'bg-transparent'}`}></div>}
                </div>

                {/* Text */}
                <div>
                    <div className={`text-base font-bold ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>{label}</div>
                    {isActive && <div className="text-xs text-gray-400 mt-0.5">In Progress</div>}
                </div>
            </div>
        );
    };

    // --- CUSTOM MODAL COMPONENT ---
    const Modal = () => {
        if (!modal) return null;
        const isConfirm = modal.type === 'confirm';
        const isFailed = modal.title.toLowerCase().includes('failed');

        return (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', animation: 'modalFadeIn 0.15s ease' }}
            >
                <div
                    className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 flex flex-col items-center text-center"
                    style={{ animation: 'modalSlideUp 0.2s ease' }}
                >
                    {/* Icon */}
                    {/* <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-5 text-3xl
                        ${isConfirm ? 'bg-yellow-50' : isFailed ? 'bg-red-50' : 'bg-green-50'}`}>
                        {isConfirm ? '📋' : isFailed ? '❌' : '✅'}
                    </div> */}

                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{modal.title}</h3>

                    {/* Message */}
                    <p className="text-gray-500 text-sm mb-8 leading-relaxed">{modal.message}</p>

                    {/* Actions */}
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
    };

    return (
        <div className="flex flex-col md:flex-row h-full min-h-[600px]">

            {/* CUSTOM MODAL */}
            <Modal />

            {/* LEFT SIDEBAR (TIMELINE) */}
            <div className="w-full md:w-1/4 bg-gray-50 p-8 border-r border-gray-200 hidden md:block">
                <div className="sticky top-8">
                    <h2 className="font-bold text-gray-800 mb-8 text-xl">Progress</h2>
                    <div className="flex flex-col">
                        <StepIndicator num={1} label="Services" />
                        <StepIndicator num={2} label="Barber" />
                        <StepIndicator num={3} label="Date & Time" />
                        <StepIndicator num={4} label="Confirm" />
                    </div>
                </div>
            </div>

            {/* RIGHT CONTENT */}
            <div className="w-full md:w-3/4 p-6 md:p-12 bg-white">

                {/* --- STEP 1: SERVICES --- */}
                {step === 1 && (
                    <div className="max-w-3xl mx-auto animate-fade-in">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">Select Services</h2>
                        <div className="space-y-4">
                            {services.map(s => (
                                <div
                                    key={s.service_id}
                                    onClick={() => toggleService(s.service_id)}
                                    className={`flex items-center justify-between p-6 border rounded-xl cursor-pointer transition hover:shadow-md
                                        ${selectedServices.includes(s.service_id) ? 'border-yellow-600 bg-yellow-50/40' : 'border-gray-200 bg-white'}
                                    `}
                                >
                                    <div className="flex items-center gap-5">
                                        <div className={`w-6 h-6 rounded border flex items-center justify-center transition
                                            ${selectedServices.includes(s.service_id) ? 'bg-yellow-600 border-yellow-600' : 'border-gray-300 bg-white'}
                                        `}>
                                            {selectedServices.includes(s.service_id) && <span className="text-white text-xs">✓</span>}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-900 text-lg">{s.service_name}</div>
                                            <div className="text-sm text-gray-500">{s.service_duration} min</div>
                                        </div>
                                    </div>
                                    <div className="font-bold text-gray-900 text-xl">RM{s.service_price}</div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-10 flex justify-between items-center border-t pt-8">
                            <button
                                onClick={handleCancelBooking}
                                className="text-red-500 font-medium hover:text-red-700 transition"
                            >
                                Cancel Booking
                            </button>
                            <button
                                onClick={() => selectedServices.length > 0 ? setStep(2) : showAlert("No Service Selected", "Please select at least one service to continue.")}
                                className={`px-8 py-3 rounded-lg font-bold text-white transition shadow-lg
                                    ${selectedServices.length > 0 ? 'btn-gold' : 'bg-gray-300 cursor-not-allowed'}
                                `}
                            >
                                Next: Choose Barber &rarr;
                            </button>
                        </div>
                    </div>
                )}

                {/* --- STEP 2: BARBER --- */}
                {step === 2 && (
                    <div className="max-w-3xl mx-auto animate-fade-in">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">Choose Your Barber</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {employees.map(emp => (
                                <div
                                    key={emp.employee_id}
                                    onClick={() => setSelectedEmployee(emp.employee_id)}
                                    className={`p-6 border rounded-xl cursor-pointer transition text-center hover:shadow-md flex flex-col items-center gap-4
                                        ${selectedEmployee === emp.employee_id ? 'border-yellow-600 bg-yellow-50 ring-2 ring-yellow-100' : 'border-gray-200 bg-white'}
                                    `}
                                >
                                    <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold transition
                                        ${selectedEmployee === emp.employee_id ? 'bg-yellow-600 text-white' : 'bg-gray-100 text-gray-500'}
                                    `}>
                                        {emp.full_name.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="font-bold text-xl text-gray-900">{emp.full_name}</div>
                                        <div className="text-sm text-gray-500">Barber</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-10 flex justify-between items-center border-t pt-8">
                            <div className="flex items-center gap-6">
                                <button onClick={() => setStep(1)} className="text-gray-500 font-medium hover:text-gray-800">Back</button>
                                <span className="text-gray-300">|</span>
                                <button
                                    onClick={handleCancelBooking}
                                    className="text-red-500 font-medium hover:text-red-700 transition"
                                >
                                    Cancel Booking
                                </button>
                            </div>
                            <button
                                onClick={() => selectedEmployee ? setStep(3) : showAlert("No Barber Selected", "Please choose a barber to continue.")}
                                className={`px-8 py-3 rounded-lg font-bold text-white transition shadow-lg
                                    ${selectedEmployee ? 'btn-gold' : 'bg-gray-300 cursor-not-allowed'}
                                `}
                            >
                                Next: Select Date &rarr;
                            </button>
                        </div>
                    </div>
                )}

                {/* --- STEP 3: DATE & TIME (Redesigned) --- */}
                {step === 3 && (
                    <div className="max-w-4xl mx-auto animate-fade-in">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Select Date & Time</h2>
                        <p className="text-gray-500 mb-8">Availability for {employees.find(e => e.employee_id === selectedEmployee)?.full_name}</p>

                        {/* DATE CARDS ROW */}
                        <div className="flex gap-4 overflow-x-auto pb-4 mb-8">
                            {datesList.map((d, index) => {
                                const isSelected = selectedDate === d.fullDate;
                                return (
                                    <button
                                        key={index}
                                        onClick={() => { setSelectedDate(d.fullDate); setSelectedTime(""); }}
                                        className={`flex-shrink-0 w-24 h-24 rounded-lg border-2 flex flex-col items-center justify-center transition
                                            ${isSelected
                                                ? 'bg-black border-black text-white shadow-lg scale-105'
                                                : 'bg-white border-gray-200 text-gray-900 hover:border-gray-400'}
                                        `}
                                    >
                                        <div className={`text-xs font-bold mb-1 ${isSelected ? 'text-gray-400' : 'text-gray-500'}`}>{d.dayName}</div>
                                        <div className="text-xl font-bold">{d.dateStr}</div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* TIME SLOTS GRID */}
                        {selectedDate && (
                            <div className="animate-fade-in-up">
                                {loading ? (
                                    <div className="p-8 text-center text-gray-500">Checking availability...</div>
                                ) : (
                                    <>
                                        {slots.length > 0 ? (
                                            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                                {slots.map(slot => (
                                                    <button
                                                        key={slot}
                                                        onClick={() => setSelectedTime(slot)}
                                                        className={`py-3 rounded-lg text-sm font-bold border-2 transition
                                                            ${selectedTime === slot
                                                                ? 'bg-yellow-600 text-white border-yellow-600 shadow-md'
                                                                : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-500'}
                                                        `}
                                                    >
                                                        {slot}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="bg-red-50 text-red-600 p-4 rounded-lg text-center font-medium border border-red-100">
                                                No slots available on this date.
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        <div className="mt-12 flex justify-between items-center border-t pt-8">
                            <div className="flex items-center gap-6">
                                <button onClick={() => setStep(2)} className="text-gray-500 font-medium hover:text-gray-800">Back</button>
                                <span className="text-gray-300">|</span>
                                <button
                                    onClick={handleCancelBooking}
                                    className="text-red-500 font-medium hover:text-red-700 transition"
                                >
                                    Cancel Booking
                                </button>
                            </div>
                            <button
                                onClick={() => (selectedDate && selectedTime) ? setStep(4) : showAlert("Incomplete Selection", "Please pick both a date and a time slot.")}
                                className={`px-8 py-3 rounded-lg font-bold text-white transition shadow-lg
                                    ${(selectedDate && selectedTime) ? 'btn-gold' : 'bg-gray-300 cursor-not-allowed'}
                                `}
                            >
                                Next: Summary &rarr;
                            </button>
                        </div>
                    </div>
                )}

                {/* --- STEP 4: CONFIRM --- */}
                {step === 4 && (
                    <div className="max-w-2xl mx-auto animate-fade-in">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">Confirm Booking</h2>

                        <div className="bg-gray-50 p-8 rounded-2xl border border-gray-200 mb-8 space-y-6">
                            <div className="flex justify-between border-b border-gray-200 pb-4">
                                <span className="text-gray-500">Barber</span>
                                <span className="font-bold text-gray-900 text-lg">{employees.find(e => e.employee_id === selectedEmployee)?.full_name}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-200 pb-4">
                                <span className="text-gray-500">Date & Time</span>
                                <span className="font-bold text-gray-900 text-lg">{selectedDate} @ {selectedTime}</span>
                            </div>
                            <div className="border-b border-gray-200 pb-4">
                                <span className="text-gray-500 block mb-3">Selected Services</span>
                                <ul className="space-y-2">
                                    {selectedServiceObjects.map(s => (
                                        <li key={s.service_id} className="flex justify-between text-base">
                                            <span className="text-gray-800">{s.service_name}</span>
                                            <span className="font-medium text-gray-900">RM{s.service_price}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex justify-between text-2xl font-bold pt-2">
                                <span>Total Price</span>
                                <span className="text-yellow-600">RM{totalPrice.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="flex justify-between items-center border-t pt-8 mt-12">
                            <div className="flex items-center gap-6">
                                <button onClick={() => setStep(3)} className="text-gray-500 font-medium hover:text-gray-800">Back</button>
                                <span className="text-gray-300">|</span>
                                <button
                                    onClick={handleCancelBooking}
                                    className="text-red-500 font-medium hover:text-red-700 transition"
                                >
                                    Cancel Booking
                                </button>
                            </div>
                            <button
                                onClick={handleConfirm}
                                disabled={loading}
                                className="btn-gold px-8 py-3 rounded-lg font-bold shadow-lg transition duration-200 transform hover:-translate-y-0.5"
                            >
                                {loading ? "Processing..." : "Confirm & Book Appointment"}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}