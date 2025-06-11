import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import viteSocketIo from "./viteSocketIo";

const ReactCompilerConfig = {
	target: "19",
};

export default defineConfig(() => {
	return {
		server: {
			port: 3000,
		},
		plugins: [
			tsConfigPaths({
				projects: ["./tsconfig.json"],
			}),
			tailwindcss(),
			tanstackStart({
				target: "bun",
				react: {
					babel: {
						// https://react.dev/learn/react-compiler
						plugins: [["babel-plugin-react-compiler", ReactCompilerConfig]],
					},
				},
			}),
			viteSocketIo(),
		],
		// server: {
		// 	watch: {
		// 		usePolling: true,
		// 	},
		// 	hmr: {
		// 		port: 60104,
		// 		clientPort: 60100,
		// 	},
		// },
	};
});
