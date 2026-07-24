import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav>
      <Link to="/">SkillSwap</Link>

      {user && (
        <>
          <Link to="/schedule">Schedule</Link>
          <Link to="/ai-assistant">AI Assistant</Link>
          <Link to="/live-map">Live Map</Link>
          <Link to="/video-call">Video Call</Link>
        </>
      )}

      {user ? (
        <button onClick={logout}>Logout ({user.name})</button>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/signup">Signup</Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;