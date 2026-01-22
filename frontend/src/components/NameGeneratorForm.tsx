// src/components/NameGeneratorForm.js

import React, { useState } from "react";
import {
  genderOptions,
  originOptions,
  themeOptions,
} from "../data/nameGeneratorOptions";

export interface NameGenerationFormData {
  gender: string;
  origin: string;
  themes: string[];
  startsWith: string;
  count: number;
}

interface NameGeneratorFormProps {
  onGenerate: (userData: NameGenerationFormData) => void;
}

const NameGeneratorForm: React.FC<NameGeneratorFormProps> = ({
  onGenerate,
}) => {
  const [gender, setGender] = useState<string>("");
  const [origin, setOrigin] = useState<string>("");
  const [themes, setThemes] = useState<string[]>([]);
  const [startsWith, setStartsWith] = useState<string>("");
  const [currentStep, setCurrentStep] = useState<number>(1); // Start at step 1

  // Handlers for state updates (these remain largely the same)
  const handleGenderChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setGender(e.target.value);
  const handleOriginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setOrigin(value); // assuming setOrigin is your state setter
  };
  const handleThemeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setThemes((prevThemes) =>
      checked
        ? [...prevThemes, value]
        : prevThemes.filter((theme) => theme !== value)
    );
  };
  const handleStartsWithChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setStartsWith(e.target.value.toLowerCase().slice(0, 1));
  // --- NEW: Navigation handlers for steps ---
  const handleNextStep = () => {
    setCurrentStep((prevStep) => prevStep + 1);
  };

  const handlePrevStep = () => {
    setCurrentStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = () => {
    // If this is the final step and they click submit
    if (currentStep === 4) {
      // Assuming 5 steps for your categories
      const userData: NameGenerationFormData = {
        gender,
        origin,
        themes,
        startsWith,
        count: 6,
      };

      if (onGenerate) {
        onGenerate(userData);
      }
    }
  };

  // --- NEW: Render method for each step ---
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="form-step">
            {/* <h3>Gender Preference</h3> */}
            <div className="form-group">
              <label>Gender:</label>
              <div className="radio-group d-flex flex-column">
                {genderOptions.map((option) => (
                  <label key={option.value}>
                    <input
                      type="radio"
                      name="gender"
                      value={option.value}
                      checked={gender === option.value}
                      onChange={handleGenderChange}
                      required
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
            <button type="button" onClick={handleNextStep} disabled={!gender}>
              Next
            </button>
          </div>
        );
      case 2:
        return (
          <div className="form-step">
            {/* <h3>Origin/Culture</h3> */}
            <div className="form-group">
              <label>Origin/Culture:</label>
              <div className="radio-group d-flex flex-column">
                {originOptions.map((option) => (
                  <label key={option.value}>
                    <input
                      type="radio"
                      value={option.value}
                      checked={origin === option.value}
                      onChange={handleOriginChange}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="navigation-buttons">
              <button type="button" onClick={handlePrevStep}>
                Previous
              </button>
              <button type="button" onClick={handleNextStep}>
                Next
              </button>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="form-step">
            <h3>Themes/Meaning/Vibe</h3>
            <div className="form-group">
              <label>Themes/Vibe (select all that apply):</label>
              <div className="checkbox-group d-flex flex-column">
                {themeOptions.map((option) => (
                  <label key={option.value}>
                    <input
                      type="checkbox"
                      value={option.value}
                      checked={themes.includes(option.value)}
                      onChange={handleThemeChange}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="navigation-buttons">
              <button type="button" onClick={handlePrevStep}>
                Previous
              </button>
              <button type="button" onClick={handleNextStep}>
                Next
              </button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="form-step">
            <h3>Letter Constraints</h3>
            <div className="form-group inline-inputs">
              <label>Starts with:</label>
              <input
                type="text"
                maxLength={1}
                value={startsWith}
                onChange={handleStartsWithChange}
                className="letter-input"
                aria-label="Starts with letter"
              />
            </div>
            <div className="navigation-buttons">
              <button type="button" onClick={handlePrevStep}>
                Previous
              </button>
              {/* REMOVE type="submit" and add an onClick handler */}
              <button
                type="button" // Change to type="button"
                onClick={handleSubmit}
                className="generate-button"
              >
                Generate Names
              </button>
            </div>
          </div>
        );
      default:
        return null; // Should not happen
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center">
      <form onSubmit={handleSubmit} className="name-generator-form">
        <h2>Generate Baby Names</h2>
        {renderStep()}
      </form>
    </div>
  );
};

export default NameGeneratorForm;
