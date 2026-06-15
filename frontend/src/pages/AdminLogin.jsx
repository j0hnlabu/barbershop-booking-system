import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        try {
            const response = await api.post("/admin/login", { email, password });
            localStorage.setItem("admin_token", response.data.token);
            navigate("/admin/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Invalid credentials. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

                .admin-login-body {
                    font-family: 'Inter', sans-serif;
                    min-height: 100vh;
                    background: #0a0a0f;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    overflow: hidden;
                    padding: 1.5rem;
                }

                /* Animated background orbs */
                .orb {
                    position: fixed;
                    border-radius: 50%;
                    filter: blur(80px);
                    opacity: 0.18;
                    animation: float 12s ease-in-out infinite;
                    pointer-events: none;
                }
                .orb-1 {
                    width: 500px; height: 500px;
                    background: radial-gradient(circle, #b8860b, #8b6914);
                    top: -150px; left: -150px;
                    animation-delay: 0s;
                }
                .orb-2 {
                    width: 400px; height: 400px;
                    background: radial-gradient(circle, #8b0000, #6b0000);
                    bottom: -100px; right: -100px;
                    animation-delay: -6s;
                }
                .orb-3 {
                    width: 300px; height: 300px;
                    background: radial-gradient(circle, #d4a017, #b8860b);
                    top: 40%; left: 60%;
                    animation-delay: -3s;
                    opacity: 0.08;
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px) scale(1); }
                    33% { transform: translateY(-30px) scale(1.05); }
                    66% { transform: translateY(20px) scale(0.97); }
                }

                /* Grid overlay */
                .grid-overlay {
                    position: fixed;
                    inset: 0;
                    background-image:
                        linear-gradient(rgba(212,160,23,0.03) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(212,160,23,0.03) 1px, transparent 1px);
                    background-size: 60px 60px;
                    pointer-events: none;
                }

                .login-wrapper {
                    position: relative;
                    z-index: 10;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    width: 100%;
                    max-width: 440px;
                    gap: 1rem;
                }

                /* Back link */
                .back-link {
                    display: flex;
                    align-items: center;
                    gap: 0.4rem;
                    color: rgba(255,255,255,0.4);
                    font-size: 0.82rem;
                    text-decoration: none;
                    align-self: flex-start;
                    transition: color 0.2s;
                    margin-bottom: 0.25rem;
                }
                .back-link:hover { color: rgba(212,160,23,0.8); }

                /* Main card */
                .login-card {
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 20px;
                    padding: 2.5rem 2rem;
                    width: 100%;
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    box-shadow:
                        0 0 0 1px rgba(212,160,23,0.06),
                        0 25px 50px rgba(0,0,0,0.6),
                        inset 0 1px 0 rgba(255,255,255,0.08);
                }

                /* Brand header */
                .brand-header {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    margin-bottom: 2rem;
                    gap: 0.75rem;
                }
                .brand-icon {
                    width: 56px; height: 56px;
                    background: linear-gradient(135deg, #d4a017, #b8860b);
                    border-radius: 14px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 1.6rem;
                    box-shadow: 0 8px 20px rgba(212,160,23,0.3);
                }
                .brand-title {
                    color: #fff;
                    font-size: 1.45rem;
                    font-weight: 700;
                    letter-spacing: -0.02em;
                    margin: 0;
                }
                .brand-sub {
                    color: rgba(255,255,255,0.35);
                    font-size: 0.82rem;
                    margin: 0;
                    letter-spacing: 0.06em;
                    text-transform: uppercase;
                }

                /* Form */
                .form-group { margin-bottom: 1.1rem; }
                .form-label {
                    display: block;
                    color: rgba(255,255,255,0.55);
                    font-size: 0.78rem;
                    font-weight: 500;
                    margin-bottom: 0.4rem;
                    letter-spacing: 0.04em;
                    text-transform: uppercase;
                }
                .input-wrapper { position: relative; }
                .form-input {
                    width: 100%;
                    background: rgba(255,255,255,0.06);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 10px;
                    padding: 0.75rem 1rem;
                    color: #fff;
                    font-size: 0.95rem;
                    font-family: 'Inter', sans-serif;
                    outline: none;
                    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
                    box-sizing: border-box;
                }
                .form-input::placeholder { color: rgba(255,255,255,0.2); }
                .form-input:focus {
                    border-color: rgba(212,160,23,0.6);
                    background: rgba(255,255,255,0.08);
                    box-shadow: 0 0 0 3px rgba(212,160,23,0.1);
                }
                .form-input.has-toggle { padding-right: 3rem; }
                .toggle-pw {
                    position: absolute;
                    right: 0.85rem; top: 50%;
                    transform: translateY(-50%);
                    background: none; border: none;
                    color: rgba(255,255,255,0.3);
                    cursor: pointer; font-size: 1rem;
                    padding: 0; line-height: 1;
                    transition: color 0.2s;
                }
                .toggle-pw:hover { color: rgba(212,160,23,0.8); }

                /* Error */
                .error-box {
                    background: rgba(139,0,0,0.2);
                    border: 1px solid rgba(220,50,50,0.3);
                    border-radius: 8px;
                    padding: 0.65rem 0.9rem;
                    color: #ff8080;
                    font-size: 0.83rem;
                    margin-bottom: 1rem;
                    display: flex; align-items: center; gap: 0.5rem;
                }

                /* Submit button */
                .submit-btn {
                    width: 100%;
                    background: linear-gradient(135deg, #d4a017, #b8860b);
                    color: #0a0a0f;
                    font-weight: 700;
                    font-size: 0.95rem;
                    font-family: 'Inter', sans-serif;
                    border: none;
                    border-radius: 10px;
                    padding: 0.85rem;
                    cursor: pointer;
                    transition: transform 0.15s, box-shadow 0.15s, opacity 0.15s;
                    margin-top: 0.5rem;
                    box-shadow: 0 4px 15px rgba(212,160,23,0.25);
                    letter-spacing: 0.02em;
                }
                .submit-btn:hover:not(:disabled) {
                    transform: translateY(-1px);
                    box-shadow: 0 6px 20px rgba(212,160,23,0.4);
                }
                .submit-btn:active:not(:disabled) { transform: translateY(0); }
                .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

                /* Spinner */
                .spinner {
                    display: inline-block;
                    width: 16px; height: 16px;
                    border: 2px solid rgba(0,0,0,0.3);
                    border-top-color: #0a0a0f;
                    border-radius: 50%;
                    animation: spin 0.7s linear infinite;
                    vertical-align: middle;
                    margin-right: 0.4rem;
                }
                @keyframes spin { to { transform: rotate(360deg); } }

                /* Info box */
                .info-box {
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.07);
                    border-radius: 12px;
                    padding: 1rem 1.1rem;
                    width: 100%;
                }
                .info-box-title {
                    color: rgba(212,160,23,0.75);
                    font-size: 0.72rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.07em;
                    margin: 0 0 0.5rem 0;
                    display: flex; align-items: center; gap: 0.4rem;
                }
                .info-box p {
                    color: rgba(255,255,255,0.3);
                    font-size: 0.78rem;
                    line-height: 1.6;
                    margin: 0;
                }
                .info-box code {
                    background: rgba(255,255,255,0.07);
                    border-radius: 4px;
                    padding: 0.1rem 0.35rem;
                    font-size: 0.75rem;
                    color: rgba(212,160,23,0.7);
                    font-family: 'Courier New', monospace;
                }
            `}</style>

            <div className="admin-login-body">
                {/* Animated background */}
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="orb orb-3" />
                <div className="grid-overlay" />

                <div className="login-wrapper">
                    {/* Back to site link */}
                    <Link to="/" className="back-link">
                        ← Back to site
                    </Link>

                    {/* Main card */}
                    <div className="login-card">
                        {/* Brand header */}
                        <div className="brand-header">
                            <h1 className="brand-title">Staff Portal</h1>
                            <p className="brand-sub">M.Co Barbershop · Admin Access</p>
                        </div>

                        {/* Error message */}
                        {error && (
                            <div className="error-box">
                                <span>⚠</span> {error}
                            </div>
                        )}

                        <form onSubmit={handleLogin}>
                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <div className="input-wrapper">
                                    <input
                                        id="admin-email"
                                        type="email"
                                        className="form-input"
                                        placeholder="admin@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        autoComplete="email"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <div className="input-wrapper">
                                    <input
                                        id="admin-password"
                                        type={showPassword ? "text" : "password"}
                                        className="form-input has-toggle"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        autoComplete="current-password"
                                    />
                                    <button
                                        type="button"
                                        className="toggle-pw"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <button
                                id="admin-login-btn"
                                type="submit"
                                className="submit-btn"
                                disabled={isLoading}
                            >
                                {isLoading && <span className="spinner" />}
                                {isLoading ? "Signing in..." : "Sign In"}
                            </button>
                        </form>
                    </div>

                    {/* Info box — no self-signup explanation */}
                    <div className="info-box">
                        <p className="info-box-title">Admin Access</p>
                        <p>
                            Admin accounts are managed by the system administrator and cannot be self-registered.
                            To create a new admin account, contact your system admin.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}