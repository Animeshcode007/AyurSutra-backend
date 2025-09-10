const { Server } = require('socket.io');

let io;
function initSocket(server) {
  io = new Server(server, { cors: { origin: '*' } });
  io.on('connection', (socket) => {
    console.log('Socket connected', socket.id);
    socket.on('join', (userId) => {
      if (!userId) return;
      socket.join(userId.toString());
    });
  });
  return io;
}

function emitToUser(userId, event, payload) {
  if (!io) return;
  io.to(userId.toString()).emit(event, payload);
}

module.exports = { initSocket, emitToUser };
