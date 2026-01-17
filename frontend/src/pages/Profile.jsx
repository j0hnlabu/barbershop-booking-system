import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Profile() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        full_name: "",
        client_email: "",
        phone_number: "",
        password: "",
        password_confirmation: ""
    });

    // Load User Data
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) navigate("/login");

        api.get("/user", { headers: { Authorization: `Bearer ${token}` } })
            .then(res => {
                setFormData(prev => ({
                    ...prev,
                    full_name: res.data.full_name,
                    client_email: res.data.client_email,
                    phone_number: res.data.phone_number
                }));
            })
            .catch(() => navigate("/login"));
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem("token");
            await api.put("/profile", formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Profile Updated Successfully!");
            setFormData(prev => ({ ...prev, password: "", password_confirmation: "" })); // Clear password fields
        } catch (error) {
            console.error(error);
            alert("Failed to update profile. Email might be taken or passwords don't match.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-lg mx-auto bg-white rounded-lg shadow p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Edit Profile</h2>
                    <button onClick={() => navigate("/dashboard")} className="text-sm text-blue-600 hover:underline">
                        &larr; Back to Dashboard
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required
                            className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                        <input type="text" name="phone_number" value={formData.phone_number} onChange={handleChange} required
                            className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email Address</label>
                        <input type="email" name="client_email" value={formData.client_email} onChange={handleChange} required
                            className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                    </div>

                    <div className="pt-4 border-t mt-4">
                        <h3 className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wide">Change Password (Optional)</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">New Password</label>
                                <input type="password" name="password" value={formData.password} onChange={handleChange}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded" placeholder="Leave blank to keep current" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
                                <input type="password" name="password_confirmation" value={formData.password_confirmation} onChange={handleChange}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={loading}
                        className="w-full mt-6 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 font-bold transition">
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                </form>
            </div>
        </div>
    );
}