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
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800 pb-12">
            <AdminNavbar />

            <div className="max-w-7xl mx-auto px-6">

                {/* TABS */}
                <div className="flex border-b border-gray-200 bg-white rounded-t-xl overflow-hidden mb-6">
                    <button 
                        onClick={() => setActiveTab("services")} 
                        className={`flex-1 py-4 font-bold text-center focus:outline-none transition-all duration-300 ${activeTab === "services" ? "border-b-2 border-yellow-600 text-yellow-600 bg-gray-50" : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"}`}
                    >
                        Services
                    </button>
                    <button 
                        onClick={() => setActiveTab("categories")} 
                        className={`flex-1 py-4 font-bold text-center focus:outline-none transition-all duration-300 ${activeTab === "categories" ? "border-b-2 border-yellow-600 text-yellow-600 bg-gray-50" : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"}`}
                    >
                        Categories
                    </button>
                </div>

                {/* SERVICES TAB */}
                {activeTab === "services" && (
                    <div className="bg-white border border-gray-200 shadow-sm rounded-b-xl p-6">
                        <button onClick={() => openServiceModal("add")} className="btn-gold px-4 py-2 mb-6 text-sm rounded-md shadow-sm font-bold">+ Add Service</button>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Category</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Price</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Duration</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {services.map(s => (
                                        <tr key={s.service_id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-900">{s.service_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600">{s.category ? s.category.category_name : "Uncategorized"}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700 font-medium">RM{s.service_price}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600">{s.service_duration} min</td>
                                            <td className="px-6 py-4 text-right text-sm font-medium space-x-4">
                                                <button onClick={() => openServiceModal("edit", s)} className="text-yellow-600 hover:text-yellow-700 font-semibold transition">Edit</button>
                                                <button onClick={() => handleDeleteService(s.service_id)} className="text-red-600 hover:text-red-800 font-semibold transition">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* CATEGORIES TAB */}
                {activeTab === "categories" && (
                    <div className="bg-white border border-gray-200 shadow-sm rounded-b-xl p-6">
                        <button onClick={() => openCatModal("add")} className="btn-gold px-4 py-2 mb-6 text-sm rounded-md shadow-sm font-bold">+ Add Category</button>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Category Name</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {categories.map(c => (
                                        <tr key={c.category_id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="px-6 py-4 text-sm text-gray-600">#{c.category_id}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-900">{c.category_name}</td>
                                            <td className="px-6 py-4 text-right text-sm font-medium space-x-4">
                                                {c.category_name.toLowerCase() !== "uncategorized" && (
                                                    <>
                                                        <button onClick={() => openCatModal("edit", c)} className="text-yellow-600 hover:text-yellow-700 font-semibold transition">Edit</button>
                                                        <button onClick={() => handleDeleteCat(c.category_id)} className="text-red-600 hover:text-red-800 font-semibold transition">Delete</button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL OVERLAY */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 border border-gray-150 relative z-50">
                        <h2 className="text-xl font-bold text-gray-900 mb-5">
                            {modalMode === "add" ? "Add New" : "Edit"} {activeTab === "services" ? "Service" : "Category"}
                        </h2>

                        {/* SERVICE FORM */}
                        {activeTab === "services" ? (
                            <form onSubmit={handleServiceSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Service Name</label>
                                    <input 
                                        className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition" 
                                        placeholder="e.g. Premium Haircut" 
                                        required
                                        value={serviceForm.service_name} 
                                        onChange={e => setServiceForm({ ...serviceForm, service_name: e.target.value })} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Category</label>
                                    <select 
                                        className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition bg-white" 
                                        required
                                        value={serviceForm.category_id} 
                                        onChange={e => setServiceForm({ ...serviceForm, category_id: e.target.value })}
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
                                    </select>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-1/2">
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Price (RM)</label>
                                        <input 
                                            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition" 
                                            placeholder="Price" 
                                            type="number" 
                                            step="0.01" 
                                            required
                                            value={serviceForm.service_price} 
                                            onChange={e => setServiceForm({ ...serviceForm, service_price: e.target.value })} 
                                        />
                                    </div>
                                    <div className="w-1/2">
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Duration (min)</label>
                                        <input 
                                            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition" 
                                            placeholder="Mins" 
                                            type="number" 
                                            required
                                            value={serviceForm.service_duration} 
                                            onChange={e => setServiceForm({ ...serviceForm, service_duration: e.target.value })} 
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Description</label>
                                    <textarea 
                                        className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition" 
                                        placeholder="Service details..." 
                                        rows="3" 
                                        required
                                        value={serviceForm.service_description} 
                                        onChange={e => setServiceForm({ ...serviceForm, service_description: e.target.value })}
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-3">
                                    <button type="button" onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700 transition font-semibold text-sm px-4 py-2">Cancel</button>
                                    <button type="submit" className="btn-gold px-6 py-2 text-sm shadow-sm rounded-md font-bold">Save</button>
                                </div>
                            </form>
                        ) : (
                            /* CATEGORY FORM */
                            <form onSubmit={handleCatSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Category Name</label>
                                    <input 
                                        className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600 outline-none transition" 
                                        placeholder="e.g. Hair Treatments" 
                                        required
                                        value={catForm.category_name} 
                                        onChange={e => setCatForm({ ...catForm, category_name: e.target.value })} 
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-3">
                                    <button type="button" onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700 transition font-semibold text-sm px-4 py-2">Cancel</button>
                                    <button type="submit" className="btn-gold px-6 py-2 text-sm shadow-sm rounded-md font-bold">Save</button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>

    );
}