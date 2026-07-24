import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Mail,
  Eye,
  EyeOff,
  User,
  Lock,
  GraduationCap,
  Users,
  Repeat,
  BookOpen,
  MessageCircle,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import "./Signup.css";

function Signup() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState("learner"); // "learner" | "teacher" | "both"
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState("");

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!agreedToTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy");
      return;
    }

    try {
      await register(name, username, email, password, role);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="signup-page">
      <div className="bg-circle bg1"></div>
      <div className="bg-circle bg2"></div>
      <div className="bg-circle bg3"></div>

      <div className="signup-container">
        {/* Left promo panel */}
        <div className="signup-promo">
          <div className="promo-logo">
            <span className="logo-icon"><Repeat size={16} /></span>
            SkillSwap
          </div>

          <h1 className="promo-heading">
            Create your <span className="highlight">SkillSwap</span> account
          </h1>
          <p className="promo-subtext">Join thousands of learners and mentors around the world.</p>

          <div className="promo-checklist">
            <div className="checklist-item">
              <span className="checklist-icon"><BookOpen size={18} /></span>
              <div>
                <p className="checklist-title">Learn new skills</p>
                <p className="checklist-desc">Discover and learn from experts</p>
              </div>
            </div>
            <div className="checklist-item">
              <span className="checklist-icon"><Users size={18} /></span>
              <div>
                <p className="checklist-title">Teach what you know</p>
                <p className="checklist-desc">Share your knowledge and grow</p>
              </div>
            </div>
            <div className="checklist-item">
              <span className="checklist-icon"><MessageCircle size={18} /></span>
              <div>
                <p className="checklist-title">Connect with people</p>
                <p className="checklist-desc">Build meaningful connections</p>
              </div>
            </div>
            <div className="checklist-item">
              <span className="checklist-icon"><TrendingUp size={18} /></span>
              <div>
                <p className="checklist-title">Grow together</p>
                <p className="checklist-desc">Achieve your goals as a community</p>
              </div>
            </div>
          </div>

          <div className="signup-illustration">
            <img
              src="/images/signup.png"
              alt="Learning illustration"
              className="hero-image"
            />
          </div>

          <div className="promo-quote">
            <span className="quote-mark">"</span> Knowledge grows when shared.
          </div>
        </div>

        {/* Right form panel */}
        <div className="signup-form-panel">
          <h2 className="form-title">Sign up</h2>
          <p className="form-subtitle">Create your account to get started</p>

          <form onSubmit={handleSubmit}>
            {error && <p className="signup-error">{error}</p>}

            <div className="input-row">
              <div className="input-with-icon">
                <span className="input-icon"><User size={18} /></span>
                <input
                  className="signup-input"
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="input-with-icon">
                <span className="input-icon"><User size={18} /></span>
                <input
                  className="signup-input"
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-with-icon">
              <span className="input-icon"><Mail size={18} /></span>
              <input
                className="signup-input"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-with-icon">
              <span className="input-icon"><Lock size={18} /></span>
              <input
                className="signup-input"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
              <span className="input-icon-right" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>

            <div className="input-with-icon">
              <span className="input-icon"><Lock size={18} /></span>
              <input
                className="signup-input"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <span className="input-icon-right" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>

            <p className="role-label">What best describes you?</p>
            <div className="role-toggle">
              <button
                type="button"
                className={`role-card ${role === "learner" ? "active" : ""}`}
                onClick={() => setRole("learner")}
              >
                <span className="role-icon"><GraduationCap size={22} /></span>
                <p className="role-title">I want to learn</p>
                <p className="role-desc">I want to gain new skills</p>
              </button>
              <button
                type="button"
                className={`role-card ${role === "teacher" ? "active" : ""}`}
                onClick={() => setRole("teacher")}
              >
                <span className="role-icon"><Users size={22} /></span>
                <p className="role-title">I want to teach</p>
                <p className="role-desc">I want to share my knowledge</p>
              </button>
              <button
                type="button"
                className={`role-card ${role === "both" ? "active" : ""}`}
                onClick={() => setRole("both")}
              >
                <span className="role-icon"><Repeat size={22} /></span>
                <p className="role-title">Both</p>
                <p className="role-desc">I want to learn and teach</p>
              </button>
            </div>

            <label className="terms-row">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
              />
              <span>
                I agree to the <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>
              </span>
            </label>

            <button className="signup-button" type="submit">
              <span>Create Account</span> <ArrowRight size={18} />
            </button>

            <div className="divider"><span></span><p>or continue with</p><span></span></div>

            <div className="social-row">
              <button type="button" className="social-button" disabled title="Not set up yet">
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l6-6C34.5 5.1 29.5 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.4-.1-2.8-.4-4.5z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.5 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l6-6C34.5 5.1 29.5 3 24 3c-7.7 0-14.4 4.4-17.7 10.7z" />
                  <path fill="#4CAF50" d="M24 45c5.4 0 10.3-1.8 14-5l-6.5-5.4c-2 1.4-4.6 2.4-7.5 2.4-5.3 0-9.7-3.4-11.3-8l-6.6 5.1C9.6 40.6 16.3 45 24 45z" />
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.5 5.4C40.5 36.5 43 30.9 43 24c0-1.4-.1-2.8-.4-4.5z" />
                </svg>
                Sign up with Google
              </button>

              <button type="button" className="social-button" disabled title="Not set up yet">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                </svg>
                Sign up with Facebook
              </button>
            </div>

            <p className="signup-footer">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Signup;