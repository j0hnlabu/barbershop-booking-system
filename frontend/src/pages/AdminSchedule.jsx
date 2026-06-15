import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import AdminNavbar from "../components/AdminNavbar";

// Helper to calculate common hours or detect mixed shifts
const getScheduleSummary = (schedule = []) => {
    if (!schedule || schedule.length === 0) return { text: "No Schedule Set", type: "none" };

    // Group by time signature "09:00-17:00"
    const timeCounts = {};
    let maxCount = 0;
    let commonTime = "";

    schedule.forEach(day => {
        // Strip seconds
        const from = day.from_hour.substring(0, 5);
        const to = day.to_hour.substring(0, 5);
        const key = `${from} - ${to}`;

        timeCounts[key] = (timeCounts[key] || 0) + 1;
        if (timeCounts[key] > maxCount) {
            maxCount = timeCounts[key];
            commonTime = key; // e.g., "09:00 - 18:00"
        }
    });

    // If the most common shift is used for all active days, show it.
    // Otherwise, indicate mixed shifts.
    const isMixed = Object.keys(timeCounts).length > 1;

    // Calculate total hours/week
    let totalHours = 0;
    schedule.forEach(day => {
        const start = parseInt(day.from_hour.split(':')[0]);
        const end = parseInt(day.to_hour.split(':')[0]);
        totalHours += (end - start);
    });

    return {
        text: isMixed ? "Mixed Shifts" : `${commonTime}`,
        subtext: isMixed ? `Mainly ${commonTime}` : `${schedule.length} days/week`,
        totalHours,
        isMixed
    };
};

export default function AdminSchedule() {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [selectedEmpId, setSelectedEmpId] = useState(null);
    const [editSchedule, setEditSchedule] = useState({}); // The schedule being edited

    const daysMap = [
        { id: 1, name: "Mon" }, { id: 2, name: "Tue" }, { id: 3, name: "Wed" },
        { id: 4, name: "Thu" }, { id: 5, name: "Fri" }, { id: 6, name: "Sat" }, { id: 7, name: "Sun" },
    ];

    // LOAD DATA
    const fetchEmployees = () => {
        const token = localStorage.getItem("admin_token");
        if (!token) return navigate("/admin/login");

        api.get("/admin/schedule/employees", { headers: { Authorization: `Bearer ${token}` } })
            .then(res => {
                setEmployees(res.data);
                setLoading(false);
            })
            .catch(() => navigate("/admin/login"));
    };

    useEffect(() => { fetchEmployees(); }, []);

    // --- MODAL HANDLERS ---

    const openConfigure = (emp) => {
        setSelectedEmpId(emp.employee_id);

        // Convert DB array to Edit Object structure
        const initialSchedule = {};
        daysMap.forEach(d => initialSchedule[d.id] = { active: false, from: "09:00", to: "18:00" });

        if (emp.schedule) {
            emp.schedule.forEach(row => {
                initialSchedule[row.day_id] = {
                    active: true,
                    from: row.from_hour.substring(0, 5),
                    to: row.to_hour.substring(0, 5)
                };
            });
        }
        setEditSchedule(initialSchedule);
        setShowModal(true);
    };

    const handleEditChange = (dayId, field, value) => {
        setEditSchedule(prev => ({
            ...prev,
            [dayId]: { ...prev[dayId], [field]: value }
        }));
    };

    const handleSave = async () => {
        // Prepare Payload
        const scheduleArray = Object.keys(editSchedule).map(dayId => ({
            day_id: dayId,
            active: editSchedule[dayId].active,
            from_hour: editSchedule[dayId].from,
            to_hour: editSchedule[dayId].to
        }));

        try {
            const token = localStorage.getItem("admin_token");
            await api.post("/admin/schedule", {
                employee_id: selectedEmpId,
                schedule: scheduleArray
            }, { headers: { Authorization: `Bearer ${token}` } });

            alert("Schedule Updated!");
            setShowModal(false);
            fetchEmployees(); // Refresh the cards
        } catch (e) {
            alert("Save failed.");
        }
    };

    // --- CALCULATE STATS ---
    const totalEmps = employees.length;
    const activeToday = employees.filter(e => {
        const todayId = new Date().getDay() || 7; // JS Sunday is 0, DB is 7
        return e.schedule.some(s => s.day_id === todayId);
    }).length;

    const grandTotalHours = employees.reduce((acc, curr) => acc + getScheduleSummary(curr.schedule).totalHours, 0);
    const avgHours = totalEmps ? (grandTotalHours / totalEmps).toFixed(1) : 0;

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800 pb-12">
            <AdminNavbar />

            <div className="max-w-7xl mx-auto px-6 mb-12">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Employee Schedules</h1>
                    <p className="text-gray-500 mt-1">Manage and configure work schedules for your team</p>
                </div>

                {/* 1. STATS ROW */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <StatCard label="Total Employees" value={totalEmps} />
                    <StatCard label="Active Today" value={activeToday} />
                    <StatCard label="Avg. Hours/Week" value={avgHours} />
                    <StatCard label="Coverage Rate" value="98%" />
                </div>

                {/* 2. EMPLOYEE LIST (CARDS) */}
                <div className="space-y-4">
                    {loading ? <div className="text-center py-10 text-gray-400">Loading...</div> : employees.map(emp => {
                        const summary = getScheduleSummary(emp.schedule);
                        const initials = emp.full_name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

                        return (
                            <div key={emp.employee_id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition flex flex-col md:flex-row items-center justify-between gap-6">

                                {/* Avatar & Info */}
                                <div className="flex items-center gap-4 w-full md:w-1/4">
                                    <div className="w-14 h-14 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-600 flex items-center justify-center font-bold text-xl">
                                        {initials}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900">{emp.full_name}</h3>
                                        <div className="text-sm text-gray-500">{emp.phone_number}</div>
                                    </div>
                                </div>

                                {/* Schedule Summary */}
                                <div className="flex-1 w-full">
                                    <div className="flex items-center gap-3 mb-2 text-sm text-gray-700">
                                        <span className="font-semibold">{summary.text}</span>
                                        {summary.isMixed && <span className="bg-yellow-100 border border-yellow-250 text-yellow-800 text-xs px-2.5 py-0.5 rounded-full">Mixed</span>}
                                    </div>

                                    {/* Days Visualizer (Pills) */}
                                    <div className="flex gap-1 flex-wrap">
                                        {daysMap.map(day => {
                                            const shift = emp.schedule.find(s => s.day_id === day.id);
                                            const isActive = !!shift;

                                            return (
                                                <div
                                                    key={day.id}
                                                    title={isActive ? `${day.name}: ${shift.from_hour.substring(0, 5)} - ${shift.to_hour.substring(0, 5)}` : "Off Day"}
                                                    className={`w-10 h-10 flex items-center justify-center rounded-lg text-xs font-bold transition cursor-help
                                                        ${isActive ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}`}
                                                >
                                                    {day.name}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Action */}
                                <div>
                                    <button
                                        onClick={() => openConfigure(emp)}
                                        className="btn-gold px-6 py-2.5 text-sm shadow-sm rounded-md font-bold"
                                    >
                                        Configure
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 3. MODAL FOR CONFIGURATION */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-150 relative z-50">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-lg text-gray-900">Edit Schedule</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>

                        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-3">
                            {daysMap.map(day => {
                                const dayData = editSchedule[day.id];
                                return (
                                    <div key={day.id} className={`flex items-center justify-between p-3 border border-gray-200 rounded-lg transition ${dayData.active ? 'bg-yellow-50/30 border-yellow-600/30' : 'bg-white'}`}>
                                        <div className="flex items-center gap-3 w-1/3">
                                            <input
                                                type="checkbox"
                                                className="w-5 h-5 accent-yellow-600 cursor-pointer"
                                                checked={dayData.active}
                                                onChange={(e) => handleEditChange(day.id, 'active', e.target.checked)}
                                            />
                                            <span className={`font-bold transition-colors ${dayData.active ? 'text-yellow-600' : 'text-gray-500'}`}>{day.name}</span>
                                        </div>

                                        {dayData.active ? (
                                            <div className="flex items-center gap-2">
                                                <input type="time" value={dayData.from} onChange={(e) => handleEditChange(day.id, 'from', e.target.value)} className="border border-gray-300 rounded p-1 text-center w-24 text-sm focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition bg-white" />
                                                <span className="text-gray-400">-</span>
                                                <input type="time" value={dayData.to} onChange={(e) => handleEditChange(day.id, 'to', e.target.value)} className="border border-gray-300 rounded p-1 text-center w-24 text-sm focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition bg-white" />
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm italic pr-4">Off Day</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500 hover:text-gray-700 transition font-semibold text-sm">Cancel</button>
                            <button onClick={handleSave} className="btn-gold px-6 py-2 text-sm shadow-sm rounded-md font-bold">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Simple Stat Card Component
function StatCard({ label, value, icon }) {
    return (
        <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 flex items-center justify-between">
            <div>
                <div className="text-gray-500 text-sm font-semibold mb-1">{label}</div>
                <div className="text-3xl font-extrabold text-gray-900 mt-1">{value}</div>
            </div>
            <div className="text-4xl opacity-40">{icon}</div>
        </div>
    );
}