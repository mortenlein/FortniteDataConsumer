const dgram = require('dgram');
const client = dgram.createSocket('udp4');

const UDP_PORT = 4500;
const UDP_IP = '127.0.0.1';

const players = ["Ninja", "Tfue", "Bugha", "Mongraal", "Benjyfishy", "Clix", "Savage", "Aqua", "Zayt", "Saf"];
const victims = ["DefaultSkin", "Peely", "Fishstick", "SkullTrooper", "RenegadeRaider", "Ruby", "Aura", "Focus"];

function sendEvent(data) {
  const message = Buffer.from(JSON.stringify(data));
  client.send(message, 0, message.length, UDP_PORT, UDP_IP, (err) => {
    if (err) console.error(err);
    else console.log(`Sent: ${JSON.stringify(data)}`);
  });
}

function simulate() {
  console.log("Starting Fortnite Node.js Simulation...");
  let playersRemaining = 100;
  let stormPhase = 1;

  // Initial stats
  sendEvent({ type: "match_info", players_remaining: playersRemaining, storm_phase: stormPhase.toString() });

  const interval = setInterval(() => {
    if (playersRemaining <= 1) {
      clearInterval(interval);
      console.log("Simulation Finished.");
      client.close();
      return;
    }

    const eventType = Math.random() > 0.2 ? "elimination" : "storm_update";

    if (eventType === "elimination") {
      const attacker = players[Math.floor(Math.random() * players.length)];
      const victim = victims[Math.floor(Math.random() * victims.length)];
      playersRemaining--;
      sendEvent({ type: "elimination", attacker, victim });
      sendEvent({ type: "match_info", players_remaining: playersRemaining });
    } else {
      stormPhase++;
      sendEvent({ type: "match_info", storm_phase: stormPhase.toString() });
      console.log(`Storm updated to Phase ${stormPhase}`);
    }
  }, 3000);
}

simulate();
