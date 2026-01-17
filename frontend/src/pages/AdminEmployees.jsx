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
        <div className="min-h-screen bg-gray-100 font-sans">
            <AdminNavbar />

            <div className="max-w-7xl mx-auto px-6">

                {/* LIST VIEW */}
                {view === "list" && (
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-gray-800">Manage Employees</h2>
                            <button onClick={openAdd} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm font-bold">
                                + Add Employee
                            </button>
                        </div>
                        <div className="p-0 overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Full Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Manage</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {employees.map((emp) => (
                                        <tr key={emp.employee_id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{emp.full_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{emp.phone_number}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{emp.email}</td>
                                            <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                                                <button onClick={() => openEdit(emp)} className="text-blue-600 hover:text-blue-900">Edit</button>
                                                <button onClick={() => handleDelete(emp.employee_id)} className="text-red-600 hover:text-red-900">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {employees.length === 0 && (
                                        <tr><td colSpan="4" className="text-center p-6 text-gray-500">No employees found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* FORM VIEW (ADD/EDIT) */}
                {view === "form" && (
                    <div className="max-w-2xl mx-auto bg-white shadow rounded-lg p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">
                                {formData.employee_id ? "Edit Employee" : "Add New Employee"}
                            </h2>
                            <button onClick={() => setView("list")} className="text-gray-500 hover:text-gray-700">Cancel</button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input type="text" required className="mt-1 block w-full border p-2 rounded"
                                    value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                                    <input type="text" required className="mt-1 block w-full border p-2 rounded"
                                        value={formData.phone_number} onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Email</label>
                                    <input type="email" required className="mt-1 block w-full border p-2 rounded"
                                        value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-bold mt-4">
                                {loading ? "Saving..." : (formData.employee_id ? "Update Employee" : "Add Employee")}
                            </button>
                        </form>
                    </div>
                )}

            </div>
        </div>
    );
}