import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Home() {
    const navigate = useNavigate();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch services for the Pricing Section
    useEffect(() => {
        api.get("/services")
            .then((res) => {
                setServices(res.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const handleBookNow = () => {
        const token = localStorage.getItem("token");
        if (token) {
            navigate("/book");
        } else {
            navigate("/login");
        }
    };

    return (
        <div className="bg-white min-h-screen font-sans text-gray-800">
            
            {/* 1. NAVBAR */}
            <nav className="bg-black text-white py-4 px-6 fixed w-full top-0 z-50">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="text-2xl font-bold tracking-wider uppercase">M.Co Barbershop</div>
                    <div className="space-x-6 hidden md:block">
                        <a href="#home" className="hover:text-yellow-500 transition">Home</a>
                        <a href="#about" className="hover:text-yellow-500 transition">About</a>
                        <a href="#services" className="hover:text-yellow-500 transition">Services</a>
                        <a href="#pricing" className="hover:text-yellow-500 transition">Pricing</a>
                    </div>
                    <div>
                        <Link to="/login" className="px-4 py-2 border border-white rounded hover:bg-white hover:text-black transition mr-2">Login</Link>
                        <Link to="/signup" className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition">Sign Up</Link>
                    </div>
                </div>
            </nav>

            {/* 2. HERO SECTION */}
            <section id="home" className="h-screen bg-gray-900 flex items-center justify-center relative overflow-hidden" 
                style={{
                    backgroundImage: "url('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074&auto=format&fit=crop')",
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }}>
                <div className="absolute inset-0 bg-black bg-opacity-60"></div> {/* Overlay */}
                <div className="relative z-10 text-center text-white px-4">
                    <h1 className="text-5xl md:text-7xl font-bold mb-4">Not Just a Haircut.</h1>
                    <p className="text-xl md:text-2xl mb-8 font-light text-gray-300">It's an experience for those who appreciate quality.</p>
                    <button 
                        onClick={handleBookNow}
                        className="px-8 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold text-lg rounded shadow-lg transform hover:scale-105 transition"
                    >
                        Book Appointment
                    </button>
                </div>
            </section>

            {/* 3. ABOUT SECTION */}
            <section id="about" className="py-20 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h3 className="text-yellow-600 font-bold uppercase tracking-widest mb-2">Since 2017</h3>
                    <h2 className="text-4xl font-bold text-gray-900">M.Co Barbershop</h2>
                    <div className="w-20 h-1 bg-yellow-600 mx-auto mt-4"></div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <p className="text-lg text-gray-600 leading-relaxed mb-6">
                            A barber is a person whose occupation is mainly to cut, dress, groom, style and shave men's and boys' hair. A barber's place of work is known as a "barbershop" or a "barber's". Barbershops are also places of social interaction and public discourse.
                        </p>
                        <p className="text-lg text-gray-600 leading-relaxed">
                            We pride ourselves on providing premium quality, time efficiency, and a flawless look for every client who walks through our doors.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <img src="https://images.unsplash.com/photo-1503951914875-befbb7470d03?auto=format&fit=crop&q=80&w=800" alt="Barber 1" className="rounded-lg shadow-lg w-full h-48 object-cover" />
                        <img src="https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=800" alt="Barber 2" className="rounded-lg shadow-lg w-full h-48 object-cover mt-8" />
                    </div>
                </div>
            </section>

            {/* 4. SERVICES ICONS */}
            <section id="services" className="py-20 bg-gray-100">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold">Our Services</h2>
                        <div className="w-16 h-1 bg-gray-400 mx-auto mt-4"></div>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8 text-center">
                        {[
                            { title: "Haircut Styles", icon: "✂️" },
                            { title: "Beard Trimming", icon: "🪒" },
                            { title: "Hair Treatment", icon: "🧴" },
                            { title: "Hair Styling", icon: "💈" }
                        ].map((item, index) => (
                            <div key={index} className="bg-white p-8 rounded shadow hover:shadow-xl transition">
                                <div className="text-4xl mb-4">{item.icon}</div>
                                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                                <p className="text-gray-500 text-sm">Professional care for your best look.</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. PRICING SECTION (Dynamic) */}
            <section id="pricing" className="py-20 max-w-7xl mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold">Barber Pricing</h2>
                    <p className="text-gray-500 mt-2">Transparent pricing for premium services.</p>
                </div>

                {loading ? (
                    <div className="text-center">Loading Prices...</div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.map((service) => (
                            <div key={service.service_id} className="border border-gray-200 rounded-lg p-6 hover:border-yellow-500 transition relative">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-lg">{service.service_name}</h4>
                                    <span className="bg-gray-100 text-yellow-700 font-bold px-3 py-1 rounded text-sm">
                                        RM{service.service_price}
                                    </span>
                                </div>
                                <p className="text-gray-500 text-sm mb-4">{service.service_description}</p>
                                <div className="text-xs text-gray-400 uppercase tracking-wide">
                                    {service.category_name} • {service.service_duration} Mins
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* 6. FOOTER */}
            <footer className="bg-black text-gray-400 py-12">
                <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8 text-center md:text-left">
                    <div>
                        <h4 className="text-white text-lg font-bold mb-4">M.Co Barbershop</h4>
                        <p>Our barbershop is created for men who appreciate premium quality, time, and a flawless look.</p>
                    </div>
                    <div>
                        <h4 className="text-white text-lg font-bold mb-4">Headquarters</h4>
                        <p>F-YG-17 Jalan Plumbum Y7/Y</p>
                        <p>Seksyen 7, 40000 Shah Alam</p>
                        <p className="mt-2 text-yellow-500">(+60) 18 789 6855</p>
                    </div>
                    <div>
                        <h4 className="text-white text-lg font-bold mb-4">Opening Hours</h4>
                        <ul>
                            <li>Mon - Sun: 10:30am - 10:00pm</li>
                        </ul>
                    </div>
                </div>
                <div className="text-center mt-12 pt-8 border-t border-gray-800 text-sm">
                    &copy; 2026 M.Co Barbershop. All rights reserved.
                </div>
            </footer>
        </div>
    );
}