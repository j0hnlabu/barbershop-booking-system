import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Home() {
    const navigate = useNavigate();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    // Carousel States
    const [activeServiceSlide, setActiveServiceSlide] = useState(0);
    const [activeTestimonialSlide, setActiveTestimonialSlide] = useState(0);

    const serviceSlides = [
        {
            title: "Signature Haircuts & Fades",
            description: "Premium hair cutting, styling, and texturizing tailored to your face shape and personal style.",
            image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800",
            details: ["Skin Fades & Tapers", "Classic Gentleman's Cut", "Buzz Cuts & Crew Cuts", "Undercuts & Styling Advice"],
            // icon: "✂️"
        },
        {
            title: "Traditional Shaving & Trims",
            description: "Experience the luxury of a classic hot towel straight-razor shave with premium pre-shave oils and rich hot lather.",
            image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=800",
            details: ["Hot Towel Straight Shave", "Beard Sculpting & Contouring", "Mustache Detailing", "Soothing Skin Balms"],
            // icon: "🪒"
        },
        {
            title: "Nourishing Hair & Scalp Care",
            description: "Restore and refresh your scalp health with deep-conditioning masks, premium washes, and relaxing head massages.",
            image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800",
            details: ["Anti-Dandruff Treatments", "Deep Conditioning Therapy", "Classic Wash & Blow Dry", "Relaxing Massage Therapy"],
            // icon: "🧴"
        },
        {
            title: "Expert Hair Styling & Pomades",
            description: "Complete your look with our collection of high-quality pomades, volume blowouts, and full or partial gray coverage coloring.",
            image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=800",
            details: ["Premium Pomade Styling", "Blowouts & Volume Work", "Gray Hair Coverage", "Trendy Color Treatments"],
            // icon: "💈"
        }
    ];

    const testimonials = [
        {
            name: "Daniel Ray",
            role: "Client since 2021",
            quote: "M.Co Barbershop provides the best haircut in town. The attention to detail is next level, and the team is incredibly friendly and professional.",
            rating: 5,
            avatar: "DR"
        },
        {
            name: "Marcus Lin",
            role: "Regular Customer",
            quote: "The booking process is seamless and the service is extremely prompt. Hafiz knows exactly what style suits my hair type best.",
            rating: 5,
            avatar: "ML"
        },
        {
            name: "Amirul Fitri",
            role: "Client since 2023",
            quote: "Absolutely love the traditional straight-razor shave. The hot towel treatment is ultra-relaxing and leaves my skin feeling amazing.",
            rating: 5,
            avatar: "AF"
        }
    ];

    // Carousel Helpers
    const nextServiceSlide = () => {
        setActiveServiceSlide((prev) => (prev === serviceSlides.length - 1 ? 0 : prev + 1));
    };

    const prevServiceSlide = () => {
        setActiveServiceSlide((prev) => (prev === 0 ? serviceSlides.length - 1 : prev - 1));
    };

    const nextTestimonial = () => {
        setActiveTestimonialSlide((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
    };

    const prevTestimonial = () => {
        setActiveTestimonialSlide((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
    };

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
                        <img src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800" alt="Barber 1" className="rounded-lg shadow-lg w-full h-48 object-cover" />
                        <img src="https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=800" alt="Barber 2" className="rounded-lg shadow-lg w-full h-48 object-cover mt-8" />
                    </div>
                </div>
            </section>

            {/* 4. SERVICES CAROUSEL SECTION */}
            <section id="services" className="py-20 bg-gray-50 border-y border-gray-100">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h3 className="text-yellow-600 font-bold uppercase tracking-widest mb-2">Our Offerings</h3>
                        <h2 className="text-4xl font-extrabold text-gray-900">Featured Services</h2>
                        <div className="w-20 h-1 bg-yellow-600 mx-auto mt-4"></div>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden relative transition-all duration-500">
                        <div className="grid md:grid-cols-12 items-stretch min-h-[420px]">
                            {/* Slide Text Content */}
                            <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="text-3xl bg-yellow-50 p-2.5 rounded-xl border border-yellow-100 text-yellow-600">
                                            {serviceSlides[activeServiceSlide].icon}
                                        </span>
                                        <span className="text-sm font-semibold tracking-wider text-yellow-600 uppercase">
                                            Service {activeServiceSlide + 1} of {serviceSlides.length}
                                        </span>
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-4 transition-all duration-300">
                                        {serviceSlides[activeServiceSlide].title}
                                    </h3>
                                    <p className="text-gray-600 leading-relaxed mb-6 text-base">
                                        {serviceSlides[activeServiceSlide].description}
                                    </p>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                                        {serviceSlides[activeServiceSlide].details.map((detail, idx) => (
                                            <li key={idx} className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                                                <span className="text-yellow-600 text-xs">✓</span>
                                                {detail}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-gray-100 pt-6">
                                    <button
                                        onClick={handleBookNow}
                                        className="w-full sm:w-auto px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-lg shadow transition duration-200 transform hover:-translate-y-0.5"
                                    >
                                        Book This Service &rarr;
                                    </button>

                                    {/* Slider Controls */}
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={prevServiceSlide}
                                            className="w-10 h-10 rounded-full border border-gray-200 hover:border-yellow-600 hover:text-yellow-600 text-gray-500 transition flex items-center justify-center bg-white shadow-sm hover:shadow"
                                            aria-label="Previous service"
                                        >
                                            &larr;
                                        </button>
                                        <button
                                            onClick={nextServiceSlide}
                                            className="w-10 h-10 rounded-full border border-gray-200 hover:border-yellow-600 hover:text-yellow-600 text-gray-500 transition flex items-center justify-center bg-white shadow-sm hover:shadow"
                                            aria-label="Next service"
                                        >
                                            &rarr;
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Slide Image */}
                            <div className="md:col-span-5 relative min-h-[300px] md:min-h-full">
                                <img
                                    src={serviceSlides[activeServiceSlide].image}
                                    alt={serviceSlides[activeServiceSlide].title}
                                    className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/30 via-transparent to-transparent"></div>
                            </div>
                        </div>
                    </div>

                    {/* Pagination Indicators */}
                    <div className="flex justify-center gap-2 mt-8">
                        {serviceSlides.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setActiveServiceSlide(idx)}
                                className={`h-2 rounded-full transition-all duration-300 ${activeServiceSlide === idx ? 'bg-yellow-600 w-8' : 'bg-gray-300 w-2 hover:bg-gray-400'}`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. PRICING SECTION (Dynamic) */}
            <section id="pricing" className="py-20 max-w-7xl mx-auto px-6">
                <div className="text-center mb-12">
                    <h3 className="text-yellow-600 font-bold uppercase tracking-widest mb-2">Pricing List</h3>
                    <h2 className="text-4xl font-bold text-gray-900">Barber Pricing</h2>
                    <p className="text-gray-500 mt-2">Transparent pricing for premium services.</p>
                    <div className="w-16 h-1 bg-yellow-600 mx-auto mt-4"></div>
                </div>

                {loading ? (
                    <div className="text-center text-gray-500 py-10">Loading Prices...</div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.map((service) => (
                            <div key={service.service_id} className="border border-gray-200 rounded-xl p-6 hover:border-yellow-600 hover:shadow-md transition duration-300 bg-white flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-3">
                                        <h4 className="font-bold text-lg text-gray-900">{service.service_name}</h4>
                                        <span className="bg-yellow-50 border border-yellow-100 text-yellow-700 font-bold px-3 py-1 rounded text-sm whitespace-nowrap">
                                            RM{service.service_price}
                                        </span>
                                    </div>
                                    <p className="text-gray-500 text-sm mb-4 leading-relaxed">{service.service_description}</p>
                                </div>
                                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider border-t border-gray-100 pt-3 flex justify-between">
                                    <span>{service.category_name}</span>
                                    <span>{service.service_duration} Mins</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* 6. TESTIMONIALS SECTION */}
            <section className="py-20 bg-gray-50 border-t border-gray-100">
                <div className="max-w-4xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <h3 className="text-yellow-600 font-bold uppercase tracking-widest mb-2">Reviews</h3>
                        <h2 className="text-3xl font-extrabold text-gray-900">What Our Clients Say</h2>
                        <div className="w-16 h-1 bg-yellow-600 mx-auto mt-4"></div>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-8 md:p-12 relative text-center">
                        <div className="text-yellow-500 flex justify-center gap-1 mb-6 text-xl">
                            {Array.from({ length: testimonials[activeTestimonialSlide].rating }).map((_, i) => (
                                <span key={i}>★</span>
                            ))}
                        </div>

                        <p className="text-gray-700 text-lg md:text-xl italic leading-relaxed mb-8">
                            "{testimonials[activeTestimonialSlide].quote}"
                        </p>

                        <div className="flex flex-col items-center">
                            <div className="w-12 h-12 rounded-full bg-yellow-600 text-white flex items-center justify-center font-bold text-sm mb-3">
                                {testimonials[activeTestimonialSlide].avatar}
                            </div>
                            <h4 className="font-bold text-gray-900">{testimonials[activeTestimonialSlide].name}</h4>
                            <span className="text-xs text-gray-500 uppercase tracking-wider">{testimonials[activeTestimonialSlide].role}</span>
                        </div>

                        {/* Navigation Arrows */}
                        <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-4 pointer-events-none">
                            <button
                                onClick={prevTestimonial}
                                className="pointer-events-auto w-10 h-10 rounded-full border border-gray-200 text-gray-500 hover:border-yellow-600 hover:text-yellow-600 hover:shadow-sm transition flex items-center justify-center bg-white shadow-sm"
                                aria-label="Previous testimonial"
                            >
                                &larr;
                            </button>
                            <button
                                onClick={nextTestimonial}
                                className="pointer-events-auto w-10 h-10 rounded-full border border-gray-200 text-gray-500 hover:border-yellow-600 hover:text-yellow-600 hover:shadow-sm transition flex items-center justify-center bg-white shadow-sm"
                                aria-label="Next testimonial"
                            >
                                &rarr;
                            </button>
                        </div>
                    </div>

                    {/* Pagination Indicators */}
                    <div className="flex justify-center gap-2 mt-6">
                        {testimonials.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setActiveTestimonialSlide(idx)}
                                className={`h-1.5 rounded-full transition-all duration-300 ${activeTestimonialSlide === idx ? 'bg-yellow-600 w-6' : 'bg-gray-300 w-1.5 hover:bg-gray-400'}`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* 7. FOOTER */}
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
                <div className="text-center mt-12 pt-8 border-t border-gray-800 text-sm flex flex-col sm:flex-row items-center justify-center gap-3">
                    <span>&copy; 2026 M.Co Barbershop. All rights reserved.</span>
                    <span className="hidden sm:inline text-gray-700">·</span>
                    <Link
                        to="/admin/login"
                        className="text-gray-600 hover:text-yellow-600 transition-colors duration-200"
                        title="Staff Portal"
                    >
                        Staff Portal
                    </Link>
                </div>
            </footer>
        </div>
    );
}