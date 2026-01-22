/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import ReactGA from "react-ga4";
import { auth } from "../firebase";
import { onAuthStateChanged, type User } from "firebase/auth";
import NameCard, { type NameData } from "./NameCard";
import LoadingSpinner from "./LoadingSpinner";
import "./NameGenerator.css";
import { originOptions, themeOptions } from "../data/nameGeneratorOptions";

interface FormData {
  gender: string;
  origin: string;
  vibe: string;
  startsWith: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const NameGenerator: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [savedNames, setSavedNames] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const userRef = useRef<User | null>(null);
  
  // Initialize state from sessionStorage to persist data across navigation
  const [names, setNames] = useState<NameData[]>(() => {
    try {
      const saved = sessionStorage.getItem("nameGen_names");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [step, setStep] = useState<number>(() => {
    try {
      const saved = sessionStorage.getItem("nameGen_step");
      return saved ? parseInt(saved, 10) : 1;
    } catch {
      return 1;
    }
  });

  const [formData, setFormData] = useState<FormData>(() => {
    try {
      const saved = sessionStorage.getItem("nameGen_formData");
      return saved ? JSON.parse(saved) : { gender: "neutral", origin: "", vibe: "", startsWith: "" };
    } catch {
      return { gender: "neutral", origin: "", vibe: "", startsWith: "" };
    }
  });

  const totalSteps = 4;

  const selectStyle: any = {
    appearance: "none",
    WebkitAppearance: "none",
    MozAppearance: "none",
    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23FF6B35' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 1rem center",
    backgroundSize: "16px 12px",
  };

  useEffect(() => {
    if (location.state?.reset) {
      setNames([]);
      setStep(1);
      setFormData({
        gender: "neutral",
        origin: "",
        vibe: "",
        startsWith: "",
      });
      // Clear the reset flag so it doesn't trigger again on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (userRef.current && !currentUser) {
        setNames([]);
        setStep(1);
        setFormData({
          gender: "neutral",
          origin: "",
          vibe: "",
          startsWith: "",
        });
      }
      userRef.current = currentUser;
      setUser(currentUser);
      if (currentUser) {
        fetch(`${API_BASE_URL}/api/names?userId=${currentUser.uid}`)
          .then((res) => res.json())
          .then((data) => {
            if (Array.isArray(data)) {
              setSavedNames(new Set(data.map((n: any) => n.name)));
            }
          })
          .catch((err) => console.error("Error fetching saved names:", err));
      } else {
        setSavedNames(new Set());
      }
    });
    return () => unsubscribe();
  }, []);

  // Persist state changes to sessionStorage
  useEffect(() => {
    sessionStorage.setItem("nameGen_names", JSON.stringify(names));
    sessionStorage.setItem("nameGen_step", step.toString());
    sessionStorage.setItem("nameGen_formData", JSON.stringify(formData));
  }, [names, step, formData]);

  const handleNext = () => setStep((prev) => Math.min(prev + 1, totalSteps));
  const handleBack = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setNames([]); // Clear previous results

    // Track the generation event
    ReactGA.event({
      category: "Generator",
      action: "Generate Names",
      label: formData.gender, // Track which gender is popular
    });

    try {
      // Prepare the payload for the backend
      const payload = {
        gender: formData.gender,
        origin: formData.origin,
        themes: formData.vibe ? [formData.vibe] : [], // Backend expects an array
        startsWith: formData.startsWith,
        count: 6, // Number of names to generate
        userId: user ? user.uid : null, // Send User ID for rate limiting
      };

      // Create a minimum delay promise (3 seconds)
      const minDelay = new Promise((resolve) => setTimeout(resolve, 3000));

      const fetchPromise = fetch(
        `${API_BASE_URL}/api/ai/generate-names`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      // Wait for both the API and the minimum delay
      const [, response] = await Promise.all([minDelay, fetchPromise]);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate names");
      }

      if (data.names) {
        // Attach the selected gender to the generated names so it gets saved
        const namesWithGender = data.names.map((n: any) => ({
          ...n,
          gender: formData.gender,
        }));
        setNames(namesWithGender);
      }
    } catch (error: any) {
      console.error("Error generating names:", error);
      let errorMessage = error.message || "The service is currently busy. Please try again later.";

      // Handle Google AI overload error gracefully
      if (errorMessage.includes("overloaded") || errorMessage.includes("503")) {
        errorMessage = "Our AI is currently experiencing high traffic. Please wait a moment and try again.";
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleStartOver = () => {
    setNames([]);
    setStep(1);
    setFormData({
      gender: "neutral",
      origin: "",
      vibe: "",
      startsWith: "",
    });
  };

  const handleSave = async (name: string) => {
    // Track save intent
    ReactGA.event({
      category: "Generator",
      action: "Save Name",
      label: name,
    });

    if (user) {
      if (savedNames.has(name)) return;
      
      const nameData = names.find((n) => n.name === name);
      if (!nameData) return;

      try {
        const response = await fetch(`${API_BASE_URL}/api/names`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.uid, ...nameData }),
        });
        if (response.ok) {
          setSavedNames((prev) => new Set(prev).add(name));
        }
      } catch (error) {
        console.error("Error saving name:", error);
      }
    } else {
      const nameToSave = names.find((n) => n.name === name);
      if (nameToSave) {
        const currentSavedNames = JSON.parse(localStorage.getItem("namesToSaveOnRegister") || "[]");
        if (!currentSavedNames.some((n: NameData) => n.name === nameToSave.name)) {
          localStorage.setItem("namesToSaveOnRegister", JSON.stringify([...currentSavedNames, nameToSave]));
        }
        navigate("/create-account");
      }
    }
  };

  return (
    <div className="generator-container">
      {names.length === 0 && !loading && !error && (
        <div className="wizard-progress-container">
          <div 
            className="wizard-progress-bar" 
            style={{ width: `${((step - 1) / totalSteps) * 100}%` }} 
          />
        </div>
      )}

      <div className="header">
        <h4>Find the perfect name with a touch of magic</h4>
        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}
      </div>

      {names.length === 0 && !loading && (!error || !error.includes("daily limit")) ? (
        <div className="controls" key={step}>
          {step === 1 && (
          <div className="name-input-group">
            <label>Gender</label>
            <select
              value={formData.gender}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setFormData({ ...formData, gender: e.target.value });
              }}
              style={selectStyle}
            >
              <option value="neutral">Neutral</option>
              <option value="girl">Girl</option>
              <option value="boy">Boy</option>
            </select>
          </div>
          )}

          {step === 2 && (
          <div className="name-input-group">
            <label>Origin (Optional)</label>
            <select
              value={formData.origin}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setFormData({ ...formData, origin: e.target.value });
              }}
              style={selectStyle}
            >
              <option value="">Any Origin</option>
              {originOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          )}

          {step === 3 && (
          <div className="name-input-group">
            <label>Vibe / Meaning</label>
            <select
              value={formData.vibe}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setFormData({ ...formData, vibe: e.target.value });
              }}
              style={selectStyle}
            >
              <option value="">Any Vibe</option>
              {themeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          )}

          {step === 4 && (
          <div className="name-input-group">
            <label>Starts With (Optional)</label>
            <input
              type="text"
              placeholder="e.g. A"
              maxLength={1}
              value={formData.startsWith}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                const val = e.target.value;
                // Only allow English letters
                if (/^[a-zA-Z]*$/.test(val)) {
                  console.log("StartsWith changed to:", val);
                  setFormData({ ...formData, startsWith: val });
                }
              }}
            />
          </div>
          )}

          <div className="button-group">
            {step > 1 && (
              <button className="nav-btn secondary" onClick={handleBack} disabled={loading}>
                Back
              </button>
            )}
            {step < totalSteps ? (
              <button className="nav-btn primary" onClick={handleNext} disabled={loading}>
                Next
              </button>
            ) : (
              <button className="generate-btn" onClick={handleGenerate} disabled={loading}>
                {loading ? "Generating..." : "Find Names"}
              </button>
            )}
          </div>
        </div>
      ) : null}

      {loading ? (
        <LoadingSpinner />
      ) : names.length > 0 ? (
        <div className="results-container">
          <button className="start-over-btn" onClick={handleStartOver}>
            ← Start Over
          </button>
          <div className="results-grid">
            {names.map((nameData, index) => (
              <div 
                key={index} 
                style={{ animation: `fadeInUp 0.5s ease-out forwards ${index * 0.1}s`, opacity: 0, height: '100%' }}
              >
                <NameCard
                  data={nameData}
                  onSave={() => handleSave(nameData.name)}
                  isSaved={savedNames.has(nameData.name)}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default NameGenerator;
