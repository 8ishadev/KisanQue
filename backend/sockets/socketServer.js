const { Server } = require('socket.io');
const { env } = require('../config/env');

let ioInstance = null;

const getCentreRoom = (centreId) => `centre:${String(centreId)}`;
const getFarmerRoom = (farmerId) => `farmer:${String(farmerId)}`;

const initSocketServer = (httpServer) => {
  const allowedOrigins = env.clientUrl.split(',').map((origin) => origin.trim());

  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PATCH', 'PUT'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join:centre', ({ centreId } = {}) => {
      if (centreId) {
        socket.join(getCentreRoom(centreId));
      }
    });

    socket.on('leave:centre', ({ centreId } = {}) => {
      if (centreId) {
        socket.leave(getCentreRoom(centreId));
      }
    });

    socket.on('join:farmer', ({ farmerId } = {}) => {
      if (farmerId) {
        socket.join(getFarmerRoom(farmerId));
      }
    });

    socket.on('leave:farmer', ({ farmerId } = {}) => {
      if (farmerId) {
        socket.leave(getFarmerRoom(farmerId));
      }
    });
  });

  return ioInstance;
};

const getIO = () => ioInstance;

const emitQueueUpdated = (centreId, payload) => {
  if (!ioInstance || !centreId) return;
  ioInstance.to(getCentreRoom(centreId)).emit('queue:updated', payload);
};

const emitFarmerNotification = (farmerId, notification) => {
  if (!ioInstance || !farmerId) return;
  ioInstance.to(getFarmerRoom(farmerId)).emit('notification:new', notification);
};

const emitProcurementUpdated = (centreId, farmerId, payload) => {
  if (!ioInstance) return;
  if (centreId) {
    ioInstance.to(getCentreRoom(centreId)).emit('procurement:updated', payload);
  }
  if (farmerId) {
    ioInstance.to(getFarmerRoom(farmerId)).emit('procurement:updated', payload);
  }
};

module.exports = {
  initSocketServer,
  getIO,
  emitQueueUpdated,
  emitFarmerNotification,
  emitProcurementUpdated,
};
