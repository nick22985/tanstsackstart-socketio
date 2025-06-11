// app/lib/socket-context.js
const ioContext = {
	io: null,
	isInitialized: false,
};

export const setSocketIO = (io) => {
	ioContext.io = io;
	ioContext.isInitialized = true;
};

export const getSocketIO = () => {
	if (!ioContext.isInitialized) {
		console.warn("Socket.io not initialized yet");
		return null;
	}
	return ioContext.io;
};

export const withSocketIO = (handler) => {
	return (...args) => {
		const io = getSocketIO();
		return handler(io, ...args);
	};
};
