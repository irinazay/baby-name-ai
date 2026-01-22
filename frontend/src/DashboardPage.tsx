import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReactGA from "react-ga4";
import { auth } from "./firebase"; // Import your Firebase instances
import { onAuthStateChanged, type User } from "firebase/auth";
import "./DashboardPage.css";

export interface GeneratedName {
  // Assuming it's defined or re-defined here for clarity
  id?: number;
  name: string;
  meaning?: string;
  origin?: string;
  gender?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [savedNames, setSavedNames] = useState<GeneratedName[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);

        // 1. Sync pending names from localStorage to Backend
        const storedNamesStr = localStorage.getItem("namesToSaveOnRegister");
        if (storedNamesStr) {
          const storedNames: GeneratedName[] = JSON.parse(storedNamesStr);
          if (storedNames.length > 0) {
            for (const nameData of storedNames) {
              await saveNameToBackend(user.uid, nameData);
            }
            localStorage.removeItem("namesToSaveOnRegister");
          }
        }

        // 2. Fetch saved names from Backend
        try {
          const response = await fetch(
            `${API_BASE_URL}/api/names?userId=${user.uid}`
          );
          if (response.ok) {
            const data = await response.json();
            setSavedNames(data);
          }
        } catch (error) {
          console.error("Error fetching saved names:", error);
        } finally {
          setLoading(false);
        }
      } else {
        // User is not logged in, redirect to login/create account
        sessionStorage.removeItem("nameGen_names");
        sessionStorage.removeItem("nameGen_step");
        sessionStorage.removeItem("nameGen_formData");
        navigate("/create-account");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const saveNameToBackend = async (userId: string, nameData: GeneratedName) => {
    try {
      await fetch(`${API_BASE_URL}/api/names`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          ...nameData,
        }),
      });
    } catch (error) {
      console.error("Failed to sync name:", nameData.name, error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!currentUser) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/names/${id}?userId=${currentUser.uid}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setSavedNames((prev) => prev.filter((n) => n.id !== id));
        ReactGA.event({
          category: "Dashboard",
          action: "Remove Name",
        });
      } else {
        const text = await response.text();
        try {
          const data = JSON.parse(text);
          alert(data.error || "Failed to delete name.");
        } catch (error) {
          console.error("Failed to delete name. Server response:", text);
          console.error("Error deleting name:", error);
          alert("Failed to delete name. Server returned an error.");
        }
      }
    } catch (error) {
      console.error("Error deleting name:", error);
    }
  };

  const handleGenerateMore = () => {
    sessionStorage.removeItem("nameGen_names");
    sessionStorage.removeItem("nameGen_step");
    sessionStorage.removeItem("nameGen_formData");
    navigate("/", { state: { reset: true } });
  };

  if (loading) {
    return <p className="text-center mt-5">Loading user data...</p>;
  }

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Welcome to your Dashboard!</h2>
      {currentUser && <p className="text-center"></p>}

      <h3 className="mt-4 text-center mb-4 collection-title">
        Your Saved Collection
      </h3>
      {savedNames.length > 0 ? (
        <div className="row">
          {savedNames.map((nameEntry, index) => (
            <div key={nameEntry.id || index} className="col-md-4 col-sm-6 mb-4">
              <div className="card h-100 text-center p-3 shadow-sm name-card">
                <div className="card-body d-flex flex-column align-items-center">
                  <div className="mb-2 gender-label">
                    {nameEntry.gender === "girl"
                      ? "Baby girl 🎀"
                      : nameEntry.gender === "boy"
                      ? "Baby boy 🧢"
                      : "Baby neutral ✨"}
                  </div>
                  <h4 className="name-title">{nameEntry.name}</h4>

                  <div className="mb-3 text-muted">
                    {nameEntry.origin && (
                      <span className="d-block text-uppercase origin-text">
                        {nameEntry.origin}
                      </span>
                    )}
                    {nameEntry.meaning && (
                      <span className="d-block fst-italic mt-1 meaning-text">
                        "{nameEntry.meaning}"
                      </span>
                    )}
                  </div>

                  <div className="mt-auto">
                    <button
                      onClick={() => nameEntry.id && handleDelete(nameEntry.id)}
                      className="btn btn-link text-decoration-underline remove-btn"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-muted">
          No names saved yet. Generate some and save them!
        </p>
      )}

      <div className="d-flex justify-content-center mt-4">
        <button className="start-over-btn" onClick={handleGenerateMore}>
          Generate more names
        </button>
      </div>
    </div>
  );
}

export default DashboardPage;
