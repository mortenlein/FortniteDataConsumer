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
  const [heartbeat, setHeartbeat] = useState<{ status: string, last_active: number | null }>({ status: 'waiting', last_active: null });
  const [debugMode, setDebugMode] = useState(false);
  const [rawLogs, setRawLogs] = useState<any[]>([]);

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to Backend');
    });

    socket.on('game_event', (data) => {
      console.log('Received event:', data);
      
      // Store in raw logs (limit to last 20)
      setRawLogs(prev => [data, ...prev].slice(0, 20));
      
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

    socket.on('heartbeat', (data) => {
      setHeartbeat(data);
    });

    return () => {
      socket.off('game_event');
      socket.off('heartbeat');
    };
  }, []);

  return (
    <div className="overlay-container">
      <MatchHeader 
        playersRemaining={playersRemaining} 
        stormPhase={stormPhase} 
      />
      
      <KillFeed eliminations={eliminations} />
      
      {/* Heartbeat / Status Indicator */}
      <div className="status-indicator">
        <button 
          className="debug-toggle"
          onClick={() => setDebugMode(!debugMode)}
          title="Toggle Raw Data JSON"
        >
          {debugMode ? 'HIDE JSON' : 'SHOW JSON'}
        </button>
        <div className={`status-dot ${heartbeat.status}`} />
        <span className="status-text">
          {heartbeat.status === 'alive' 
            ? `LIVE DATA - ${new Date(heartbeat.last_active!).toLocaleTimeString()}` 
            : 'WAITING FOR SOURCE...'}
        </span>
      </div>

      {/* Raw JSON Debug Stream */}
      {debugMode && (
        <div className="raw-data-stream">
          <div className="stream-header">LIVE JSON STREAM (LAST 20 EVENTS)</div>
          <div className="stream-content">
            {rawLogs.map((log, i) => (
              <div key={i} className="stream-item">
                <span className="stream-timestamp">[{new Date(log._timestamp).toLocaleTimeString()}]</span>
                <pre>{JSON.stringify(log, null, 2)}</pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visual Debug helper (hide in production) */}
      <div className="fixed bottom-4 left-4 text-[10px] text-white/20">
        SOCKET: {socket.connected ? 'OK' : 'OFFLINE'} | UDP: 4500
      </div>
    </div>
  );
}

export default App;
