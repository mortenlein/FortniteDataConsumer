const dgram = require('dgram');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// UDP Configuration
const UDP_PORT = 4500;
const udpServer = dgram.createSocket('udp4');

let lastHeartbeat = null;

udpServer.on('error', (err) => {
  console.log(`UDP Server Error:\n${err.stack}`);
  udpServer.close();
});

udpServer.on('message', (msg, rinfo) => {
  const message = msg.toString();
  lastHeartbeat = Date.now();
  console.log(`UDP Received: ${message} from ${rinfo.address}:${rinfo.port}`);
  
  try {
    const data = JSON.parse(message);
    io.emit('game_event', { ...data, _timestamp: lastHeartbeat });
    io.emit('heartbeat', { last_active: lastHeartbeat, status: 'alive' });
  } catch (e) {
    // Fallback for raw data
    io.emit('game_event', { type: 'raw', data: message, _timestamp: lastHeartbeat });
    io.emit('heartbeat', { last_active: lastHeartbeat, status: 'alive' });
  }
});

udpServer.on('listening', () => {
  const address = udpServer.address();
  console.log(`UDP Listener active on ${address.address}:${address.port}`);
});

udpServer.bind(UDP_PORT);

// SocketIO status
io.on('connection', (socket) => {
  console.log('Client connected to WebSocket');
  socket.emit('status', { data: 'Connected to Node Backend' });
  socket.emit('heartbeat', { 
    last_active: lastHeartbeat, 
    status: lastHeartbeat ? 'alive' : 'waiting' 
  });
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`HTTP/SocketIO Server running on http://localhost:${PORT}`);
});
