import React from 'react';

export interface NameData {
  name: string;
  meaning?: string;
  origin?: string;
  gender?: string;
  explanation?: string;
}

interface NameCardProps {
  data: NameData;
  onSave: () => void;
  isSaved?: boolean;
}

const NameCard: React.FC<NameCardProps> = ({ data, onSave, isSaved }) => {
  return (
    <div className="name-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="card-header">
        <h2>{data.name}</h2>
        <button className={`save-btn ${isSaved ? 'saved' : ''}`} onClick={onSave} aria-label="Save to favorites">
          ♥ <span className="fs-6">{`${isSaved ? 'Saved' : 'Save'}`} </span>
        </button>
      </div>
      <div className="name-meta">
        {data.origin} • {data.gender || 'Neutral'}
      </div>
      <div className="name-meaning">"{data.meaning}"</div>
      <div className="name-explanation">
        {data.explanation}
      </div>
    </div>
  );
};

export default NameCard;