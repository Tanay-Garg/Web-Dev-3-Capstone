const { Server } = require('socket.io');
const { getFirebaseAdmin } = require('../config/firebaseAdmin');

function createSocketServer(httpServer) {
  const io = new Server(httpServer, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true } });
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const firebase = getFirebaseAdmin();
      if (!token || !firebase) return next(new Error('Authentication is required.'));
      const decoded = await firebase.auth().verifyIdToken(token);
      socket.firebaseUid = decoded.uid;
      next();
    } catch { next(new Error('Session could not be verified.')); }
  });
  io.on('connection', (socket) => socket.join(socket.firebaseUid));
  return io;
}

module.exports = { createSocketServer };
