import { Server } from "socket.io";
import { setSocketIO } from "./src/lib/server/socket-context";

export default (options = {}) => ({
	name: "socket.io",
	configureServer(server) {
		const io = new Server(server.httpServer, {
			cors: {
				origin: "http://localhost:3000",
				methods: ["GET", "POST"],
			},
		});
		// Doesnt work in differnt context
		setSocketIO(io);
		// Dont have access to this in serverFn or middleware
		server.io = io;

		// Cant get req in middleware so doesntwork
		server.middlewares.use((req, res, next) => {
			req.io = io;
			// Is there a way to tie this into context?
			next();
		});

		io.on("connection", (socket) => {
			console.log("User connected:", socket.id);

			socket.emit("message", {
				id: Date.now(),
				text: "Welcome! You are connected to the server.",
				sender: "server",
				timestamp: new Date().toISOString(),
			});

			socket.broadcast.emit("message", {
				id: Date.now(),
				text: `User ${socket.id} has joined the chat`,
				sender: "server",
				timestamp: new Date().toISOString(),
			});

			socket.on("message", (data) => {
				console.log("Received message:", data);

				io.emit("message", {
					id: Date.now(),
					text: data.text,
					sender: socket.id,
					timestamp: new Date().toISOString(),
				});
			});

			socket.on("ping", () => {
				socket.emit("pong", { time: Date.now() });
			});

			socket.on("disconnect", () => {
				console.log("User disconnected:", socket.id);

				socket.broadcast.emit("message", {
					id: Date.now(),
					text: `User ${socket.id} has left the chat`,
					sender: "server",
					timestamp: new Date().toISOString(),
				});
			});
		});
	},
});
