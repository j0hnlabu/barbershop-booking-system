import { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            const response = await api.post("/login", { email, password });
            localStorage.setItem("token", response.data.token);
            navigate("/dashboard");
        } catch (err) {
            setError("Invalid email or password. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

                .auth-page {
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

                .auth-orb {
                    position: fixed;
                    border-radius: 50%;
                    filter: blur(90px);
                    opacity: 0.15;
                    animation: authFloat 14s ease-in-out infinite;
                    pointer-events: none;
                }
                .auth-orb-1 {
                    width: 550px; height: 550px;
                    background: radial-gradient(circle, #b8860b, #6b4f00);
                    top: -200px; left: -180px;
                    animation-delay: 0s;
                }
                .auth-orb-2 {
                    width: 420px; height: 420px;
                    background: radial-gradient(circle, #7a0000, #4a0000);
                    bottom: -120px; right: -100px;
                    animation-delay: -7s;
                }
                .auth-orb-3 {
                    width: 280px; height: 280px;
                    background: radial-gradient(circle, #d4a017, #a07010);
                    top: 50%; left: 55%;
                    animation-delay: -3.5s;
                    opacity: 0.07;
                }
                @keyframes authFloat {
                    0%, 100% { transform: translateY(0) scale(1); }
                    40% { transform: translateY(-35px) scale(1.06); }
                    70% { transform: translateY(18px) scale(0.96); }
                }

                .auth-grid {
                    position: fixed;
                    inset: 0;
                    background-image:
                        linear-gradient(rgba(212,160,23,0.025) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(212,160,23,0.025) 1px, transparent 1px);
                    background-size: 64px 64px;
                    pointer-events: none;
                }

                .auth-wrapper {
                    position: relative;
                    z-index: 10;
                    width: 100%;
                    max-width: 420px;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    align-items: center;
                }

                .auth-back {
                    display: flex;
                    align-items: center;
                    gap: 0.4rem;
                    color: rgba(255,255,255,0.35);
                    font-size: 0.8rem;
                    text-decoration: none;
                    align-self: flex-start;
                    transition: color 0.2s;
                }
                .auth-back:hover { color: rgba(212,160,23,0.75); }

                .auth-card {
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

                .auth-brand {
                    text-align: center;
                    margin-bottom: 2rem;
                }
                .auth-brand-logo {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    margin-bottom: 0.9rem;
                }
                .auth-brand-bar {
                    width: 32px; height: 2px;
                    background: linear-gradient(90deg, transparent, #d4a017);
                    border-radius: 2px;
                }
                .auth-brand-bar.right {
                    background: linear-gradient(90deg, #d4a017, transparent);
                }
                .auth-brand-name {
                    color: rgba(212,160,23,0.8);
                    font-size: 0.72rem;
                    font-weight: 600;
                    letter-spacing: 0.18em;
                    text-transform: uppercase;
                }
                .auth-title {
                    color: #fff;
                    font-size: 1.7rem;
                    font-weight: 700;
                    letter-spacing: -0.025em;
                    margin: 0 0 0.35rem 0;
                }
                .auth-subtitle {
                    color: rgba(255,255,255,0.3);
                    font-size: 0.88rem;
                    margin: 0;
                }

                .auth-error {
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

                .auth-field { margin-bottom: 1.1rem; }
                .auth-label {
                    display: block;
                    color: rgba(255,255,255,0.45);
                    font-size: 0.72rem;
                    font-weight: 600;
                    letter-spacing: 0.07em;
                    text-transform: uppercase;
                    margin-bottom: 0.42rem;
                }
                .auth-input-wrap { position: relative; }
                .auth-input {
                    width: 100%;
                    background: rgba(255,255,255,0.055);
                    border: 1px solid rgba(255,255,255,0.09);
                    border-radius: 10px;
                    padding: 0.78rem 1rem;
                    color: #fff;
                    font-size: 0.94rem;
                    font-family: 'Inter', sans-serif;
                    outline: none;
                    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
                    box-sizing: border-box;
                }
                .auth-input::placeholder { color: rgba(255,255,255,0.18); }
                .auth-input:focus {
                    border-color: rgba(212,160,23,0.55);
                    background: rgba(255,255,255,0.08);
                    box-shadow: 0 0 0 3px rgba(212,160,23,0.09);
                }
                .auth-input.padded-right { padding-right: 4.5rem; }
                .auth-pw-toggle {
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
                .auth-pw-toggle:hover { color: rgba(212,160,23,0.8); }

                .auth-submit {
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
                    margin-top: 0.4rem;
                    box-shadow: 0 4px 16px rgba(212,160,23,0.22);
                    letter-spacing: 0.01em;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                }
                .auth-submit:hover:not(:disabled) {
                    transform: translateY(-1px);
                    box-shadow: 0 7px 22px rgba(212,160,23,0.38);
                }
                .auth-submit:active:not(:disabled) { transform: translateY(0); }
                .auth-submit:disabled { opacity: 0.55; cursor: not-allowed; }

                .auth-spinner {
                    width: 15px; height: 15px;
                    border: 2px solid rgba(0,0,0,0.25);
                    border-top-color: #0a0a0f;
                    border-radius: 50%;
                    animation: spin 0.65s linear infinite;
                    flex-shrink: 0;
                }
                @keyframes spin { to { transform: rotate(360deg); } }

                .auth-divider {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin: 1.5rem 0 1rem;
                }
                .auth-divider-line {
                    flex: 1;
                    height: 1px;
                    background: rgba(255,255,255,0.07);
                }
                .auth-divider-text {
                    color: rgba(255,255,255,0.2);
                    font-size: 0.72rem;
                    letter-spacing: 0.06em;
                    text-transform: uppercase;
                    white-space: nowrap;
                }

                .auth-footer-text {
                    text-align: center;
                    color: rgba(255,255,255,0.3);
                    font-size: 0.85rem;
                }
                .auth-footer-link {
                    color: rgba(212,160,23,0.8);
                    text-decoration: none;
                    font-weight: 600;
                    transition: color 0.2s;
                }
                .auth-footer-link:hover { color: #d4a017; }
            `}</style>

            <div className="auth-page">
                <div className="auth-orb auth-orb-1" />
                <div className="auth-orb auth-orb-2" />
                <div className="auth-orb auth-orb-3" />
                <div className="auth-grid" />

                <div className="auth-wrapper">
                    <Link to="/" className="auth-back">← Back to home</Link>

                    <div className="auth-card">
                        {/* Brand */}
                        <div className="auth-brand">
                            <div className="auth-brand-logo">
                                <div className="auth-brand-bar" />
                                <span className="auth-brand-name">M.Co Barbershop</span>
                                <div className="auth-brand-bar right" />
                            </div>
                            <h1 className="auth-title">Welcome back</h1>
                            <p className="auth-subtitle">Sign in to manage your appointments</p>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="auth-error">
                                <span>⚠</span> {error}
                            </div>
                        )}

                        <form onSubmit={handleLogin}>
                            <div className="auth-field">
                                <label className="auth-label">Email Address</label>
                                <div className="auth-input-wrap">
                                    <input
                                        id="login-email"
                                        type="email"
                                        className="auth-input"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        autoComplete="email"
                                    />
                                </div>
                            </div>

                            <div className="auth-field">
                                <label className="auth-label">Password</label>
                                <div className="auth-input-wrap">
                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        className="auth-input padded-right"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        autoComplete="current-password"
                                    />
                                    <button
                                        type="button"
                                        className="auth-pw-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <button
                                id="login-submit"
                                type="submit"
                                className="auth-submit"
                                disabled={isLoading}
                            >
                                {isLoading && <span className="auth-spinner" />}
                                {isLoading ? "Signing in..." : "Sign In"}
                            </button>
                        </form>

                        <div className="auth-divider">
                            <div className="auth-divider-line" />
                            <span className="auth-divider-text">New here?</span>
                            <div className="auth-divider-line" />
                        </div>

                        <p className="auth-footer-text">
                            Don't have an account?{" "}
                            <Link to="/signup" className="auth-footer-link">
                                Create one free
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}