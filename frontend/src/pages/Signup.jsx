import { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        full_name: "",
        username: "",
        email: "",
        phone_number: "",
        password: "",
        password_confirmation: ""
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setErrors({});
        setIsLoading(true);
        try {
            const response = await api.post("/register", formData);
            localStorage.setItem("token", response.data.token);
            navigate("/dashboard");
        } catch (err) {
            if (err.response && err.response.status === 422) {
                setErrors(err.response.data.errors);
            } else {
                setErrors({ general: ["Something went wrong. Please try again."] });
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

                .su-page {
                    font-family: 'Inter', sans-serif;
                    min-height: 100vh;
                    background: #0a0a0f;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    overflow: hidden;
                    padding: 2rem 1.5rem;
                }

                .su-orb {
                    position: fixed;
                    border-radius: 50%;
                    filter: blur(90px);
                    pointer-events: none;
                    animation: suFloat 14s ease-in-out infinite;
                }
                .su-orb-1 {
                    width: 520px; height: 520px;
                    background: radial-gradient(circle, #b8860b, #6b4f00);
                    opacity: 0.14;
                    top: -180px; right: -150px;
                    animation-delay: 0s;
                }
                .su-orb-2 {
                    width: 400px; height: 400px;
                    background: radial-gradient(circle, #7a0000, #3a0000);
                    opacity: 0.13;
                    bottom: -100px; left: -120px;
                    animation-delay: -7s;
                }
                .su-orb-3 {
                    width: 260px; height: 260px;
                    background: radial-gradient(circle, #d4a017, #8b6000);
                    opacity: 0.06;
                    top: 45%; left: 20%;
                    animation-delay: -3s;
                }
                @keyframes suFloat {
                    0%, 100% { transform: translateY(0) scale(1); }
                    40% { transform: translateY(-28px) scale(1.05); }
                    70% { transform: translateY(16px) scale(0.97); }
                }

                .su-grid {
                    position: fixed;
                    inset: 0;
                    background-image:
                        linear-gradient(rgba(212,160,23,0.022) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(212,160,23,0.022) 1px, transparent 1px);
                    background-size: 64px 64px;
                    pointer-events: none;
                }

                .su-wrapper {
                    position: relative;
                    z-index: 10;
                    width: 100%;
                    max-width: 480px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 1rem;
                }

                .su-back {
                    display: flex;
                    align-items: center;
                    gap: 0.4rem;
                    color: rgba(255,255,255,0.35);
                    font-size: 0.8rem;
                    text-decoration: none;
                    align-self: flex-start;
                    transition: color 0.2s;
                }
                .su-back:hover { color: rgba(212,160,23,0.75); }

                .su-card {
                    width: 100%;
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 20px;
                    padding: 2.5rem 2rem;
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    box-shadow:
                        0 0 0 1px rgba(212,160,23,0.05),
                        0 30px 60px rgba(0,0,0,0.5),
                        inset 0 1px 0 rgba(255,255,255,0.07);
                }

                .su-brand {
                    text-align: center;
                    margin-bottom: 2rem;
                }
                .su-brand-logo {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    margin-bottom: 0.9rem;
                }
                .su-brand-bar {
                    width: 32px; height: 2px;
                    background: linear-gradient(90deg, transparent, #d4a017);
                    border-radius: 2px;
                }
                .su-brand-bar.right {
                    background: linear-gradient(90deg, #d4a017, transparent);
                }
                .su-brand-name {
                    color: rgba(212,160,23,0.8);
                    font-size: 0.72rem;
                    font-weight: 600;
                    letter-spacing: 0.18em;
                    text-transform: uppercase;
                }
                .su-title {
                    color: #fff;
                    font-size: 1.65rem;
                    font-weight: 700;
                    letter-spacing: -0.025em;
                    margin: 0 0 0.35rem 0;
                }
                .su-subtitle {
                    color: rgba(255,255,255,0.3);
                    font-size: 0.88rem;
                    margin: 0;
                }

                /* Two-column grid for fields */
                .su-grid-form {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 0 1rem;
                }
                .su-field { margin-bottom: 1rem; }
                .su-field.full { grid-column: 1 / -1; }

                .su-label {
                    display: block;
                    color: rgba(255,255,255,0.45);
                    font-size: 0.72rem;
                    font-weight: 600;
                    letter-spacing: 0.07em;
                    text-transform: uppercase;
                    margin-bottom: 0.42rem;
                }
                .su-input-wrap { position: relative; }
                .su-input {
                    width: 100%;
                    background: rgba(255,255,255,0.055);
                    border: 1px solid rgba(255,255,255,0.09);
                    border-radius: 10px;
                    padding: 0.75rem 0.95rem;
                    color: #fff;
                    font-size: 0.93rem;
                    font-family: 'Inter', sans-serif;
                    outline: none;
                    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
                    box-sizing: border-box;
                }
                .su-input::placeholder { color: rgba(255,255,255,0.18); }
                .su-input:focus {
                    border-color: rgba(212,160,23,0.55);
                    background: rgba(255,255,255,0.08);
                    box-shadow: 0 0 0 3px rgba(212,160,23,0.09);
                }
                .su-input.error-input {
                    border-color: rgba(220,50,50,0.4);
                }
                .su-input.padded-right { padding-right: 4.5rem; }

                .su-pw-toggle {
                    position: absolute;
                    right: 0.9rem; top: 50%;
                    transform: translateY(-50%);
                    background: none; border: none;
                    color: rgba(255,255,255,0.3);
                    font-size: 0.72rem;
                    font-weight: 600;
                    font-family: 'Inter', sans-serif;
                    letter-spacing: 0.05em;
                    text-transform: uppercase;
                    cursor: pointer;
                    padding: 0;
                    transition: color 0.2s;
                }
                .su-pw-toggle:hover { color: rgba(212,160,23,0.8); }

                .su-field-error {
                    color: #ff7070;
                    font-size: 0.75rem;
                    margin-top: 0.35rem;
                    display: flex;
                    align-items: center;
                    gap: 0.3rem;
                }

                .su-general-error {
                    background: rgba(139,0,0,0.18);
                    border: 1px solid rgba(220,50,50,0.25);
                    border-radius: 8px;
                    padding: 0.65rem 0.9rem;
                    color: #ff8080;
                    font-size: 0.82rem;
                    margin-bottom: 1.1rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .su-submit {
                    width: 100%;
                    background: linear-gradient(135deg, #d4a017, #a07010);
                    color: #0a0a0f;
                    font-weight: 700;
                    font-size: 0.94rem;
                    font-family: 'Inter', sans-serif;
                    border: none;
                    border-radius: 10px;
                    padding: 0.88rem;
                    cursor: pointer;
                    transition: transform 0.15s, box-shadow 0.15s, opacity 0.15s;
                    margin-top: 0.5rem;
                    box-shadow: 0 4px 16px rgba(212,160,23,0.22);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    letter-spacing: 0.01em;
                }
                .su-submit:hover:not(:disabled) {
                    transform: translateY(-1px);
                    box-shadow: 0 7px 22px rgba(212,160,23,0.38);
                }
                .su-submit:active:not(:disabled) { transform: translateY(0); }
                .su-submit:disabled { opacity: 0.55; cursor: not-allowed; }

                .su-spinner {
                    width: 15px; height: 15px;
                    border: 2px solid rgba(0,0,0,0.25);
                    border-top-color: #0a0a0f;
                    border-radius: 50%;
                    animation: suSpin 0.65s linear infinite;
                    flex-shrink: 0;
                }
                @keyframes suSpin { to { transform: rotate(360deg); } }

                .su-divider {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin: 1.5rem 0 1rem;
                }
                .su-divider-line {
                    flex: 1; height: 1px;
                    background: rgba(255,255,255,0.07);
                }
                .su-divider-text {
                    color: rgba(255,255,255,0.2);
                    font-size: 0.72rem;
                    letter-spacing: 0.06em;
                    text-transform: uppercase;
                    white-space: nowrap;
                }

                .su-footer-text {
                    text-align: center;
                    color: rgba(255,255,255,0.3);
                    font-size: 0.85rem;
                }
                .su-footer-link {
                    color: rgba(212,160,23,0.8);
                    text-decoration: none;
                    font-weight: 600;
                    transition: color 0.2s;
                }
                .su-footer-link:hover { color: #d4a017; }

                /* Steps indicator */
                .su-steps {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.4rem;
                    margin-bottom: 1.75rem;
                }
                .su-step-dot {
                    width: 6px; height: 6px;
                    border-radius: 50%;
                    background: rgba(255,255,255,0.12);
                    transition: background 0.2s, width 0.2s;
                }
                .su-step-dot.active {
                    width: 20px;
                    border-radius: 3px;
                    background: linear-gradient(90deg, #d4a017, #a07010);
                }

                @media (max-width: 480px) {
                    .su-grid-form {
                        grid-template-columns: 1fr;
                    }
                    .su-field.full { grid-column: 1; }
                }
            `}</style>

            <div className="su-page">
                <div className="su-orb su-orb-1" />
                <div className="su-orb su-orb-2" />
                <div className="su-orb su-orb-3" />
                <div className="su-grid" />

                <div className="su-wrapper">
                    <Link to="/" className="su-back">← Back to home</Link>

                    <div className="su-card">
                        {/* Brand */}
                        <div className="su-brand">
                            <div className="su-brand-logo">
                                <div className="su-brand-bar" />
                                <span className="su-brand-name">M.Co Barbershop</span>
                                <div className="su-brand-bar right" />
                            </div>
                            <h1 className="su-title">Create your account</h1>
                            <p className="su-subtitle">Join us to book your appointments online</p>
                        </div>

                        {/* Step dots (decorative) */}
                        <div className="su-steps">
                            <div className="su-step-dot active" />
                            <div className="su-step-dot" />
                            <div className="su-step-dot" />
                        </div>

                        {/* General error */}
                        {errors.general && (
                            <div className="su-general-error">
                                <span>⚠</span> {errors.general[0]}
                            </div>
                        )}

                        <form onSubmit={handleSignup}>
                            <div className="su-grid-form">
                                {/* Full Name */}
                                <div className="su-field full">
                                    <label className="su-label">Full Name</label>
                                    <div className="su-input-wrap">
                                        <input
                                            id="signup-fullname"
                                            type="text"
                                            name="full_name"
                                            className={`su-input${errors.full_name ? " error-input" : ""}`}
                                            placeholder="Ahmad Razif"
                                            onChange={handleChange}
                                            required
                                            autoComplete="name"
                                        />
                                    </div>
                                    {errors.full_name && (
                                        <div className="su-field-error">⚠ {errors.full_name[0]}</div>
                                    )}
                                </div>

                                {/* Username */}
                                <div className="su-field">
                                    <label className="su-label">Username</label>
                                    <div className="su-input-wrap">
                                        <input
                                            id="signup-username"
                                            type="text"
                                            name="username"
                                            className={`su-input${errors.username ? " error-input" : ""}`}
                                            placeholder="ahmad99"
                                            onChange={handleChange}
                                            required
                                            autoComplete="username"
                                        />
                                    </div>
                                    {errors.username && (
                                        <div className="su-field-error">⚠ {errors.username[0]}</div>
                                    )}
                                </div>

                                {/* Phone */}
                                <div className="su-field">
                                    <label className="su-label">Phone Number</label>
                                    <div className="su-input-wrap">
                                        <input
                                            id="signup-phone"
                                            type="text"
                                            name="phone_number"
                                            className={`su-input${errors.phone_number ? " error-input" : ""}`}
                                            placeholder="0123456789"
                                            onChange={handleChange}
                                            required
                                            autoComplete="tel"
                                        />
                                    </div>
                                    {errors.phone_number && (
                                        <div className="su-field-error">⚠ {errors.phone_number[0]}</div>
                                    )}
                                </div>

                                {/* Email */}
                                <div className="su-field full">
                                    <label className="su-label">Email Address</label>
                                    <div className="su-input-wrap">
                                        <input
                                            id="signup-email"
                                            type="email"
                                            name="email"
                                            className={`su-input${errors.email ? " error-input" : ""}`}
                                            placeholder="you@example.com"
                                            onChange={handleChange}
                                            required
                                            autoComplete="email"
                                        />
                                    </div>
                                    {errors.email && (
                                        <div className="su-field-error">⚠ {errors.email[0]}</div>
                                    )}
                                </div>

                                {/* Password */}
                                <div className="su-field">
                                    <label className="su-label">Password</label>
                                    <div className="su-input-wrap">
                                        <input
                                            id="signup-password"
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            className={`su-input padded-right${errors.password ? " error-input" : ""}`}
                                            placeholder="••••••••"
                                            onChange={handleChange}
                                            required
                                            autoComplete="new-password"
                                        />
                                        <button
                                            type="button"
                                            className="su-pw-toggle"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <div className="su-field-error">⚠ {errors.password[0]}</div>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div className="su-field">
                                    <label className="su-label">Confirm</label>
                                    <div className="su-input-wrap">
                                        <input
                                            id="signup-confirm"
                                            type={showConfirm ? "text" : "password"}
                                            name="password_confirmation"
                                            className="su-input padded-right"
                                            placeholder="••••••••"
                                            onChange={handleChange}
                                            required
                                            autoComplete="new-password"
                                        />
                                        <button
                                            type="button"
                                            className="su-pw-toggle"
                                            onClick={() => setShowConfirm(!showConfirm)}
                                            aria-label={showConfirm ? "Hide password" : "Show password"}
                                        >
                                            {showConfirm ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <button
                                id="signup-submit"
                                type="submit"
                                className="su-submit"
                                disabled={isLoading}
                            >
                                {isLoading && <span className="su-spinner" />}
                                {isLoading ? "Creating account..." : "Create Account"}
                            </button>
                        </form>

                        <div className="su-divider">
                            <div className="su-divider-line" />
                            <span className="su-divider-text">Already a member?</span>
                            <div className="su-divider-line" />
                        </div>

                        <p className="su-footer-text">
                            Already have an account?{" "}
                            <Link to="/login" className="su-footer-link">Sign in</Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}