import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target } from 'lucide-react';

export interface Elimination {
  id: string;
  attacker: string;
  victim: string;
  weapon?: string;
}

interface KillFeedProps {
  eliminations: Elimination[];
}

const KillFeed: React.FC<KillFeedProps> = ({ eliminations }) => {
  return (
    <div className="kill-feed-container">
      <AnimatePresence initial={false}>
        {eliminations.map((elim) => (
          <motion.div
            key={elim.id}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50, transition: { duration: 0.2 } }}
            className="kill-item text-shadow"
          >
            <div className="kill-icon-bg">
              <Target size={20} color="white" />
            </div>
            
            <div className="kill-details">
              <span className="attacker-name">{elim.attacker}</span>
              <span className="kill-action">ELIMINATED</span>
              <span className="victim-name">{elim.victim}</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default KillFeed;
