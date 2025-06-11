import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Send, Wifi, WifiOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { getSocketIO } from "~/lib/server/socket-context";

let socket: Socket;

interface Message {
	id: number;
	text: string;
	sender: string;
	timestamp: string;
}

const socketServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
	const io = getSocketIO();
	console.log("io", io);

	// if (!serverSocket) return console.log("no server context");
	// serverSocket.broadcast.emit("message", {
	// 	id: Date.now(),
	// 	text: `test sending from a server function`,
	// 	sender: "server",
	// 	timestamp: new Date().toISOString(),
	// });
});

export const Route = createFileRoute("/")({
	component: Home,
	loader: ({ context }) => {
		return { auth: context.auth };
	},
	head: () => ({}),
});

function Home() {
	const { auth } = Route.useLoaderData();

	const [messages, setMessages] = useState<Message[]>([]);
	const [inputValue, setInputValue] = useState("");
	const [isConnected, setIsConnected] = useState(false);
	const [connectionId, setConnectionId] = useState<string>("");
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	useEffect(() => {
		socket = io("http://localhost:3000", {
			reconnection: true,
			reconnectionAttempts: 5,
			reconnectionDelay: 1000,
		});

		socket.on("connect", () => {
			console.log("Connected to server");
			setIsConnected(true);
			setConnectionId(socket.id || "");
			socketServerFn();
		});

		socket.on("disconnect", () => {
			console.log("Disconnected from server");
			setIsConnected(false);
			setConnectionId("");
		});

		socket.on("message", (message: Message) => {
			console.log("Received message:", message);
			setMessages((prev) => [...prev, message]);
		});

		socket.on("pong", (data) => {
			const latency = Date.now() - data.time;
			console.log(`Latency: ${latency}ms`);
		});

		socket.on("connect_error", (error) => {
			console.error("Connection error:", error.message);
		});

		return () => {
			socket.off("connect");
			socket.off("disconnect");
			socket.off("message");
			socket.off("pong");
			socket.off("connect_error");
			socket.disconnect();
		};
	}, []);

	const sendMessage = (e: React.FormEvent) => {
		e.preventDefault();

		if (inputValue.trim() && isConnected) {
			socket.emit("message", {
				text: inputValue,
				timestamp: new Date().toISOString(),
			});
			setInputValue("");
		}
	};

	const testPing = () => {
		if (isConnected) {
			socket.emit("ping");
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 p-4 dark:bg-gray-900">
			<div className="mx-auto max-w-4xl">
				<div className="rounded-lg bg-white p-6 shadow-lg dark:bg-gray-800">
					{/* Header */}
					<div className="mb-6">
						<h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
							Socket.io Demo
						</h1>

						<div className="flex items-center gap-2">
							{isConnected ? (
								<>
									<Wifi className="h-5 w-5 text-green-500" />
									<span className="text-sm text-green-500">
										Connected (ID: {connectionId})
									</span>
								</>
							) : (
								<>
									<WifiOff className="h-5 w-5 text-red-500" />
									<span className="text-sm text-red-500">Disconnected</span>
								</>
							)}

							{isConnected && (
								<button
									onClick={testPing}
									className="ml-auto text-sm text-blue-500 hover:text-blue-600"
								>
									Test Ping
								</button>
							)}
						</div>
					</div>

					<div className="mb-4 h-96 overflow-y-auto rounded-lg border border-gray-200 p-4 dark:border-gray-700">
						{messages.length === 0 ? (
							<div className="text-center text-gray-500 dark:text-gray-400">
								No messages yet. Start a conversation!
							</div>
						) : (
							<div className="space-y-2">
								{messages.map((message) => (
									<div
										key={message.id}
										className={`rounded-lg p-3 ${
											message.sender === "server"
												? "bg-gray-100 dark:bg-gray-700"
												: message.sender === connectionId
													? "ml-auto max-w-[70%] bg-blue-100 dark:bg-blue-900"
													: "max-w-[70%] bg-green-100 dark:bg-green-900"
										}`}
									>
										<div className="mb-1 text-xs text-gray-500 dark:text-gray-400">
											{message.sender === "server"
												? "Server"
												: message.sender === connectionId
													? "You"
													: `User ${message.sender.substring(0, 8)}...`}
											{" • "}
											{new Date(message.timestamp).toLocaleTimeString()}
										</div>
										<div className="text-gray-900 dark:text-white">{message.text}</div>
									</div>
								))}
								<div ref={messagesEndRef} />
							</div>
						)}
					</div>

					<form onSubmit={sendMessage} className="flex gap-2">
						<input
							type="text"
							value={inputValue}
							onChange={(e) => setInputValue(e.target.value)}
							placeholder="Type a message..."
							disabled={!isConnected}
							className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
						/>
						<button
							type="submit"
							disabled={!isConnected || !inputValue.trim()}
							className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
						>
							<Send className="h-4 w-4" />
							Send
						</button>
					</form>
				</div>
			</div>
		</div>
	);
}
