import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import MatchHeader from './components/MatchHeader';
import KillFeed from './components/KillFeed';
import type { Elimination } from './components/KillFeed';

const socket = io('http://localhost:8080');

function App() {
  const [playersRemaining, setPlayersRemaining] = useState(100);
  const [stormPhase, setStormPhase] = useState('1');
  const [eliminations, setEliminations] = useState<Elimination[]>([]);

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to Backend');
    });

    socket.on('game_event', (data) => {
      console.log('Received event:', data);
      
      if (data.type === 'elimination') {
        const newElim: Elimination = {
          id: Math.random().toString(36).substr(2, 9),
          attacker: data.attacker,
          victim: data.victim
        };
        
        setEliminations(prev => [newElim, ...prev].slice(0, 8));
        
        // Auto-remove after 7 seconds
        setTimeout(() => {
          setEliminations(prev => prev.filter(e => e.id !== newElim.id));
        }, 7000);
      }

      if (data.type === 'match_info') {
        if (data.players_remaining !== undefined) setPlayersRemaining(data.players_remaining);
        if (data.storm_phase !== undefined) setStormPhase(data.storm_phase);
      }
    });

    return () => {
      socket.off('game_event');
    };
  }, []);

  return (
    <div className="overlay-container">
      <MatchHeader 
        playersRemaining={playersRemaining} 
        stormPhase={stormPhase} 
      />
      
      <KillFeed eliminations={eliminations} />
      
      {/* Visual Debug helper (hide in production) */}
      <div className="fixed bottom-4 left-4 text-[10px] text-white/20">
        SOCKET STATUS: {socket.connected ? 'ONLINE' : 'OFFLINE'} | BIND: 127.0.0.1:4500
      </div>
    </div>
  );
}

export default App;
