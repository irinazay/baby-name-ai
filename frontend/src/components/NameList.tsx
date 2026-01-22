import React, { useState } from "react"; // Import useState
import { useNavigate } from "react-router-dom";

export interface GeneratedName {
  name: string;
  meaning?: string;
  origin?: string;
}

interface NameListProps {
  names: GeneratedName[];
  onStartOver: () => void;
}

const NameList: React.FC<NameListProps> = ({ names, onStartOver }) => {
  const navigate = useNavigate();
  const [selectedNames, setSelectedNames] = useState<string[]>([]);

  // Handler for checkbox changes
  const handleCheckboxChange = (name: string, isChecked: boolean) => {
    setSelectedNames((prevSelectedNames) => {
      if (isChecked) {
        // Add the name if it's checked and not already in the list
        return [...prevSelectedNames, name];
      } else {
        // Remove the name if it's unchecked
        return prevSelectedNames.filter((n) => n !== name);
      }
    });
  };

  const handleSaveNames = () => {
    // Only save the selected names
    if (selectedNames.length === 0) {
      alert("Please select at least one name to save!");
      return;
    }

    // Filter the original `names` array to get the full objects for selected names
    const namesToSave = names.filter(nameEntry =>
      selectedNames.includes(nameEntry.name)
    );

    localStorage.setItem('namesToSaveOnRegister', JSON.stringify(namesToSave));
    navigate('/create-account');
  };

  const handleStartOver = () => {
    // Clear selected names state when starting over
    setSelectedNames([]);
    onStartOver();
    localStorage.removeItem('namesToSaveOnRegister');
  };

  return (
    <>
      <h2 className="text-center">Your Perfect Names.</h2>
      <div className="name-list-container d-flex justify-content-center align-items-center">
        <ul className="name-list">
          {names.map((nameEntry, index) => (
            <li key={nameEntry.name + index} className="name-list-item d-flex align-items-center">
              <input
                type="checkbox"
                id={`name-${index}`} // Unique ID for each checkbox
                checked={selectedNames.includes(nameEntry.name)} // Check if name is in selectedNames
                onChange={(e) => handleCheckboxChange(nameEntry.name, e.target.checked)}
                className="form-check-input me-2" // Bootstrap styling
              />
              <label htmlFor={`name-${index}`} className="d-flex align-items-center flex-grow-1">
                <span className="name">{nameEntry.name}</span>
                {nameEntry.meaning && (
                  <span className="name-detail ms-2">- {nameEntry.meaning}</span>
                )}
                {nameEntry.origin && (
                  <span className="name-detail ms-2"> ({nameEntry.origin})</span>
                )}
              </label>
            </li>
          ))}
        </ul>
      </div>
      {/* New Buttons Section */}
      <div className="button-group d-flex justify-content-center mt-4">
        <button
          className="btn btn-primary me-2"
          onClick={handleSaveNames}
          disabled={selectedNames.length === 0} // Disable save button if nothing is selected
        >
          Save Selected Names ({selectedNames.length})
        </button>
        <button
          className="btn btn-secondary"
          onClick={handleStartOver}
        >
          Start Over
        </button>
      </div>
    </>
  );
};

export default NameList;
