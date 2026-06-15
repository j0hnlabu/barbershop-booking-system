import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import api from "../api";

export default function AdminEmployees() {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [view, setView] = useState("list"); // 'list', 'form'
    const [formData, setFormData] = useState({ employee_id: null, full_name: "", phone_number: "", email: "" });
    const [loading, setLoading] = useState(false);

    // Fetch Employees
    const loadEmployees = () => {
        const token = localStorage.getItem("admin_token");
        if (!token) { navigate("/admin/login"); return; }

        api.get("/admin/employees", { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setEmployees(res.data))
            .catch(err => {
                if (err.response && err.response.status === 401) navigate("/admin/login");
            });
    };

    useEffect(() => { loadEmployees(); }, []);

    // Handle Form Submit (Add or Edit)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const token = localStorage.getItem("admin_token");

        try {
            if (formData.employee_id) {
                // Update
                await api.put(`/admin/employees/${formData.employee_id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Employee Updated!");
            } else {
                // Create
                await api.post("/admin/employees", formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Employee Added!");
            }
            setView("list");
            loadEmployees();
        } catch (error) {
            console.error(error);
            alert("Operation failed. Email might be duplicate.");
        } finally {
            setLoading(false);
        }
    };

    // Handle Delete
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this employee?")) return;

        try {
            const token = localStorage.getItem("admin_token");
            await api.delete(`/admin/employees/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Employee deleted.");
            loadEmployees();
        } catch (error) {
            alert("Failed to delete employee.");
        }
    };

    // Open Edit Form
    const openEdit = (emp) => {
        setFormData(emp);
        setView("form");
    };

    // Open Add Form
    const openAdd = () => {
        setFormData({ employee_id: null, full_name: "", phone_number: "", email: "" });
        setView("form");
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800 pb-12">
            <AdminNavbar />

            <div className="max-w-7xl mx-auto px-6">

                {/* LIST VIEW */}
                {view === "list" && (
                    <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-gray-900">Manage Employees</h2>
                            <button onClick={openAdd} className="btn-gold px-4 py-2 text-sm shadow-sm rounded-md font-bold">
                                + Add Employee
                            </button>
                        </div>
                        <div className="p-0 overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Full Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Phone</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Email</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Manage</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {employees.map((emp) => (
                                        <tr key={emp.employee_id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-900">{emp.full_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600">{emp.phone_number}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600">{emp.email}</td>
                                            <td className="px-6 py-4 text-right text-sm font-medium space-x-4">
                                                <button onClick={() => openEdit(emp)} className="text-yellow-600 hover:text-yellow-700 font-semibold transition">Edit</button>
                                                <button onClick={() => handleDelete(emp.employee_id)} className="text-red-600 hover:text-red-800 font-semibold transition">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {employees.length === 0 && (
                                        <tr><td colSpan="4" className="text-center p-8 text-gray-400">No employees found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* FORM VIEW (ADD/EDIT) */}
                {view === "form" && (
                    <div className="max-w-2xl mx-auto bg-white border border-gray-200 shadow-sm rounded-xl p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900">
                                {formData.employee_id ? "Edit Employee" : "Add New Employee"}
                            </h2>
                            <button onClick={() => setView("list")} className="text-gray-500 hover:text-gray-700 transition font-medium">Cancel</button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                                <input 
                                    type="text" 
                                    required 
                                    className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition"
                                    value={formData.full_name} 
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} 
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
                                    <input 
                                        type="text" 
                                        required 
                                        className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition"
                                        value={formData.phone_number} 
                                        onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                                    <input 
                                        type="email" 
                                        required 
                                        className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition"
                                        value={formData.email} 
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                                    />
                                </div>
                            </div>
                            <button type="submit" disabled={loading} className="w-full btn-gold py-3 mt-6 rounded-lg font-bold shadow-sm">
                                {loading ? "Saving..." : (formData.employee_id ? "Update Employee" : "Add Employee")}
                            </button>
                        </form>
                    </div>
                )}

            </div>
        </div>
    );
}