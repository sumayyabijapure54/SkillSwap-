import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Mail,
  Smartphone,
  QrCode,
  Eye,
  EyeOff,
  User,
  Lock,
  ArrowRight,
  Users,
  Repeat,
  Globe,
} from "lucide-react";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-page">
      <div className="bg-circle bg1"></div>
      <div className="bg-circle bg2"></div>
      <div className="bg-circle bg3"></div>

      <div className="login-container">
        {/* Left promo panel */}
        <div className="login-promo">
          <div className="promo-logo">
            <span className="logo-icon">S</span> SkillSwap
          </div>

          <div className="promo-pill">✦ Learn. Share. Grow Together.</div>

          <h1 className="promo-heading">
            Skill sharing is the fastest way to <span className="highlight">grow</span>
          </h1>
          <p className="promo-subtext">
            Connect with people, exchange skills and build your future together.
          </p>

          <div className="promo-features">
            <div className="feature-row">
              <div className="feature-icon"><Users size={18} /></div>
              <div>
                <p className="feature-title">Learn from experts</p>
                <p className="feature-desc">Access 1000+ skills</p>
              </div>
            </div>
            <div className="feature-row">
              <div className="feature-icon"><Repeat size={18} /></div>
              <div>
                <p className="feature-title">Teach & earn</p>
                <p className="feature-desc">Share your skills and help others</p>
              </div>
            </div>
            <div className="feature-row">
              <div className="feature-icon"><Globe size={18} /></div>
              <div>
                <p className="feature-title">Global community</p>
                <p className="feature-desc">Join learners from around the world</p>
              </div>
            </div>
          </div>

          <div className="promo-illustration">
            <img
              src="/images/login-hero.png"
              alt="Skill sharing illustration"
              className="hero-image"
            />
          </div>
        </div>

        {/* Right form panel */}
        <div className="login-form-panel">
          <Link to="/" className="back-link">&larr; Home</Link>

          <div className="welcome-block">
            <p className="welcome-title">Welcome back! 🌱</p>
            <p className="welcome-subtitle">Login to continue your learning journey</p>
          </div>

          <div className="login-tabs">
            <div className="tab active">
              <Mail size={16} /> Email
            </div>
            <div className="tab">
              <Smartphone size={16} /> Mobile
            </div>
            <div className="tab">
              <QrCode size={16} /> QR Code
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {error && <p className="login-error">{error}</p>}

            <label className="login-label">Email Address</label>
            <div className="input-with-icon">
              <span className="input-icon"><User size={18} /></span>
              <input
                className="login-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label className="login-label">Password</label>
            <div className="input-with-icon">
              <span className="input-icon"><Lock size={18} /></span>
              <input
                className="login-input"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span
                className="input-icon-right"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>
            <p className="forgot-link">Forgot password?</p>

            <button className="login-button" type="submit">
              <span>Login</span> <ArrowRight size={20} />
            </button>

            <p className="login-footer">
              Don't have an account? <Link to="/signup">Sign up</Link>
            </p>

            <div className="divider">
              <span></span>
              <p>Or</p>
              <span></span>
            </div>

            <button type="button" className="google-button" disabled title="Google sign-in not set up yet">
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l6-6C34.5 5.1 29.5 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.4-.1-2.8-.4-4.5z"/>
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.5 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l6-6C34.5 5.1 29.5 3 24 3c-7.7 0-14.4 4.4-17.7 10.7z"/>
                <path fill="#4CAF50" d="M24 45c5.4 0 10.3-1.8 14-5l-6.5-5.4c-2 1.4-4.6 2.4-7.5 2.4-5.3 0-9.7-3.4-11.3-8l-6.6 5.1C9.6 40.6 16.3 45 24 45z"/>
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.5 5.4C40.5 36.5 43 30.9 43 24c0-1.4-.1-2.8-.4-4.5z"/>
              </svg>
              Continue with Google
            </button>
          </form>
        </div>
      </div>

      <p className="trust-line">🛡 Trusted by 25,000+ learners worldwide</p>
    </div>
  );
}

export default Login;