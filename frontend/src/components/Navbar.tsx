import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onIdTokenChanged, signOut, type User } from "firebase/auth"; // Import User type
import { auth } from "../firebase"; // Ensure this path is correct for your Firebase auth instance
import "./NameGenerator.css";
import "./Navbar.css";

const Navbar: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null); // State to hold the authenticated user
  const [, setForceUpdate] = useState(0); // Dummy state to force re-render
  const [isNavCollapsed, setIsNavCollapsed] = useState(true);
  const navigate = useNavigate();

  // Effect to listen for authentication state changes
  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, (user) => {
      setCurrentUser(user); // Update state with the current user (or null if logged out)
      setForceUpdate((prev) => prev + 1); // Force React to re-render even if user ref is same
    });

    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, []); // Empty dependency array means this effect runs only once on mount

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsNavCollapsed(true);
      navigate("/"); // Redirect to home page after logout
    } catch (error) {
      console.error("Error logging out:", error);
      alert(`Logout failed: ${error}`); // Provide feedback to the user
    }
  };

  const handleNavCollapse = () => setIsNavCollapsed(!isNavCollapsed);
  const closeNav = () => setIsNavCollapsed(true);

  // Define links to reuse in both mobile and desktop views
  const renderNavLinks = (className = "") => (
    <ul className={`navbar-nav ${className}`}>
      {currentUser ? (
        <>
          <li className="nav-item">
            <span className="nav-link" style={{ color: "#ff8042" }}>
              Hi, {currentUser.displayName || "User"}!{" "}
            </span>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/dashboard" onClick={closeNav}>
              Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/profile" onClick={closeNav}>
              Profile
            </Link>
          </li>
          <li className="nav-item">
            <button
              className="btn btn-link nav-link"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </li>
        </>
      ) : (
        <li className="nav-item">
          <Link className="btn btn-brand" to="/create-account" onClick={closeNav}>
            Join / Sign In
          </Link>
        </li>
      )}
    </ul>
  );

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light" style={{ position: "relative" }}>
      <div className="container-fluid">
        {/* Logo/Home Link */}
        <Link className="navbar-brand" to="/" onClick={closeNav}>
          <span>My Baby Name</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="navbarNav"
          aria-expanded={!isNavCollapsed}
          aria-label="Toggle navigation"
          onClick={handleNavCollapse}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Desktop Menu */}
        <div
          className="collapse navbar-collapse justify-content-end d-none d-lg-flex"
          id="navbarNav"
        >
          {renderNavLinks()}
        </div>

        {/* Mobile Menu */}
        <div
          className={`${isNavCollapsed ? "collapse" : ""} d-lg-none navbar-collapse-mobile`}
        >
          {renderNavLinks("align-items-end")}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
