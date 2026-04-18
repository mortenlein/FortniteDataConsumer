import React from 'react';
import { Users, Wind } from 'lucide-react';

interface MatchHeaderProps {
  playersRemaining: number;
  stormPhase: string;
}

const MatchHeader: React.FC<MatchHeaderProps> = ({ playersRemaining, stormPhase }) => {
  return (
    <div className="match-header-container text-shadow">
      <div className="header-stat">
        <span className="stat-label">Players Remaining</span>
        <div className="stat-value-container">
          <Users size={28} className="stat-icon" />
          <span className="stat-value">{playersRemaining}</span>
        </div>
      </div>
      
      <div className="header-divider" />
      
      <div className="header-stat">
        <span className="stat-label">Storm Phase</span>
        <div className="stat-value-container">
          <Wind size={28} className="stat-icon storm" />
          <span className="stat-value">{stormPhase}</span>
        </div>
      </div>
    </div>
  );
};

export default MatchHeader;
