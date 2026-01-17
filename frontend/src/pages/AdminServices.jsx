import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import api from "../api";

export default function AdminServices() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("services"); // 'services' or 'categories'

    // Data State
    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("add"); // 'add' or 'edit'

    // Form Data
    const [serviceForm, setServiceForm] = useState({
        service_id: null, service_name: "", service_description: "", service_price: "", service_duration: "", category_id: ""
    });
    const [catForm, setCatForm] = useState({ category_id: null, category_name: "" });

    // Load Data
    const fetchData = async () => {
        const token = localStorage.getItem("admin_token");
        if (!token) return navigate("/admin/login");

        try {
            const [srvRes, catRes] = await Promise.all([
                api.get("/admin/services", { headers: { Authorization: `Bearer ${token}` } }),
                api.get("/admin/categories", { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setServices(srvRes.data);
            setCategories(catRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- SERVICE HANDLERS ---
    const handleServiceSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("admin_token");
        try {
            if (modalMode === "add") {
                await api.post("/admin/services", serviceForm, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                await api.put(`/admin/services/${serviceForm.service_id}`, serviceForm, { headers: { Authorization: `Bearer ${token}` } });
            }
            setShowModal(false);
            fetchData();
        } catch (error) {
            alert("Failed to save service. Check inputs.");
        }
    };

    const handleDeleteService = async (id) => {
        if (!confirm("Delete this service?")) return;
        try {
            await api.delete(`/admin/services/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem("admin_token")}` } });
            fetchData();
        } catch (e) { alert("Delete failed"); }
    };

    // --- CATEGORY HANDLERS ---
    const handleCatSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("admin_token");
        try {
            if (modalMode === "add") {
                await api.post("/admin/categories", catForm, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                await api.put(`/admin/categories/${catForm.category_id}`, catForm, { headers: { Authorization: `Bearer ${token}` } });
            }
            setShowModal(false);
            fetchData();
        } catch (error) {
            alert("Failed to save category.");
        }
    };

    const handleDeleteCat = async (id) => {
        if (!confirm("Delete this category?")) return;
        try {
            await api.delete(`/admin/categories/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem("admin_token")}` } });
            fetchData();
        } catch (e) { alert("Cannot delete category (it might be in use or default)."); }
    };

    // Helper to open modals
    const openServiceModal = (mode, data = null) => {
        setModalMode(mode);
        if (data) setServiceForm(data);
        else setServiceForm({ service_id: null, service_name: "", service_description: "", service_price: "", service_duration: "", category_id: categories[0]?.category_id || "" });
        setShowModal(true);
    };

    const openCatModal = (mode, data = null) => {
        setModalMode(mode);
        if (data) setCatForm(data);
        else setCatForm({ category_id: null, category_name: "" });
        setShowModal(true);
    };

    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            <AdminNavbar />

            <div className="max-w-7xl mx-auto px-6">

                {/* TABS */}
                <div className="flex border-b bg-white rounded-t-lg overflow-hidden mb-4">
                    <button onClick={() => setActiveTab("services")} className={`flex-1 py-3 font-bold ${activeTab === "services" ? "bg-blue-600 text-white" : "hover:bg-gray-100 text-gray-600"}`}>Services</button>
                    <button onClick={() => setActiveTab("categories")} className={`flex-1 py-3 font-bold ${activeTab === "categories" ? "bg-blue-600 text-white" : "hover:bg-gray-100 text-gray-600"}`}>Categories</button>
                </div>

                {/* SERVICES TAB */}
                {activeTab === "services" && (
                    <div className="bg-white shadow rounded-b-lg p-6">
                        <button onClick={() => openServiceModal("add")} className="bg-green-600 text-white px-4 py-2 rounded mb-4 font-bold">+ Add Service</button>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead>
                                <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                                    <th className="px-6 py-3">Name</th>
                                    <th className="px-6 py-3">Category</th>
                                    <th className="px-6 py-3">Price</th>
                                    <th className="px-6 py-3">Duration</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {services.map(s => (
                                    <tr key={s.service_id}>
                                        <td className="px-6 py-4">{s.service_name}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{s.category ? s.category.category_name : "Uncategorized"}</td>
                                        <td className="px-6 py-4">RM{s.service_price}</td>
                                        <td className="px-6 py-4">{s.service_duration} min</td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button onClick={() => openServiceModal("edit", s)} className="text-blue-600">Edit</button>
                                            <button onClick={() => handleDeleteService(s.service_id)} className="text-red-600">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* CATEGORIES TAB */}
                {activeTab === "categories" && (
                    <div className="bg-white shadow rounded-b-lg p-6">
                        <button onClick={() => openCatModal("add")} className="bg-green-600 text-white px-4 py-2 rounded mb-4 font-bold">+ Add Category</button>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead>
                                <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                                    <th className="px-6 py-3">ID</th>
                                    <th className="px-6 py-3">Category Name</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {categories.map(c => (
                                    <tr key={c.category_id}>
                                        <td className="px-6 py-4">{c.category_id}</td>
                                        <td className="px-6 py-4 font-medium">{c.category_name}</td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            {c.category_name.toLowerCase() !== "uncategorized" && (
                                                <>
                                                    <button onClick={() => openCatModal("edit", c)} className="text-blue-600">Edit</button>
                                                    <button onClick={() => handleDeleteCat(c.category_id)} className="text-red-600">Delete</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* MODAL OVERLAY */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                        <h2 className="text-xl font-bold mb-4">
                            {modalMode === "add" ? "Add New" : "Edit"} {activeTab === "services" ? "Service" : "Category"}
                        </h2>

                        {/* SERVICE FORM */}
                        {activeTab === "services" ? (
                            <form onSubmit={handleServiceSubmit} className="space-y-3">
                                <input className="w-full border p-2 rounded" placeholder="Service Name" required
                                    value={serviceForm.service_name} onChange={e => setServiceForm({ ...serviceForm, service_name: e.target.value })} />
                                <select className="w-full border p-2 rounded" required
                                    value={serviceForm.category_id} onChange={e => setServiceForm({ ...serviceForm, category_id: e.target.value })}>
                                    <option value="">Select Category</option>
                                    {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
                                </select>
                                <div className="flex gap-2">
                                    <input className="w-1/2 border p-2 rounded" placeholder="Price (RM)" type="number" step="0.01" required
                                        value={serviceForm.service_price} onChange={e => setServiceForm({ ...serviceForm, service_price: e.target.value })} />
                                    <input className="w-1/2 border p-2 rounded" placeholder="Duration (min)" type="number" required
                                        value={serviceForm.service_duration} onChange={e => setServiceForm({ ...serviceForm, service_duration: e.target.value })} />
                                </div>
                                <textarea className="w-full border p-2 rounded" placeholder="Description" rows="3" required
                                    value={serviceForm.service_description} onChange={e => setServiceForm({ ...serviceForm, service_description: e.target.value })}></textarea>
                                <div className="flex justify-end gap-2 mt-4">
                                    <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-bold">Save</button>
                                </div>
                            </form>
                        ) : (
                            /* CATEGORY FORM */
                            <form onSubmit={handleCatSubmit} className="space-y-4">
                                <input className="w-full border p-2 rounded" placeholder="Category Name" required
                                    value={catForm.category_name} onChange={e => setCatForm({ ...catForm, category_name: e.target.value })} />
                                <div className="flex justify-end gap-2 mt-4">
                                    <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-bold">Save</button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}