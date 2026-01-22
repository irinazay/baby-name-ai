import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom"; // Import routing components
import ReactGA from "react-ga4";
import NameGenerator from './components/NameGenerator';
import CreateAccountPage from "./CreateAccountPage";
import DashboardPage from "./DashboardPage";
import NavBar from "./components/Navbar"
import ProfilePage from "./ProfilePage";
export interface GeneratedName {
  name: string;
  meaning?: string;
  origin?: string;
}

// Main App component with routing
function App() {
  const location = useLocation();

  useEffect(() => {
    ReactGA.send({ hitType: "pageview", page: location.pathname + location.search });
  }, [location]);

  return (
    <div className="App">
       <NavBar />
      <Routes>
        {/* The default or home page route */}
        <Route path="/" element={<NameGenerator />} />

        {/* Route for creating an account or logging in */}
        <Route path="/create-account" element={<CreateAccountPage />} />

        {/* Route for the user's dashboard (often a protected route) */}
        <Route path="/dashboard" element={<DashboardPage />} />

        {/* Route for user profile and settings */}
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </div>
  );
}

export default App;
