import { resolve } from "path";
import { defineConfig, type ElectronViteConfigExport } from "electron-vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(async () => {
	// Needed so we use the overlayed electron.
	const overlayedElectron = await import("@overlayed/electron");
	process.env.ELECTRON_EXEC_PATH = overlayedElectron.default as string;

	return {
		renderer: {
			resolve: {
				alias: {
					"@renderer": resolve("src/renderer/src"),
				},
			},
			plugins: [vue(), tailwindcss()],
		},
		main: {
			build: {
				externalizeDeps: {
					exclude: ["@overlayed/app"],
				},
				// Use rolldownOptions, not rollupOptions: Vite 8 ignores rollupOptions when
				// both are set. electron-vite 6 already keeps electron external; it is
				// repeated here because bundling electron's CJS launcher stub into the ESM
				// output crashes at startup ("__dirname is not defined in ES module scope").
				rolldownOptions: {
					external: ["electron", /^electron\/.+/],
					output: {
						format: "es",
						// Strangely preload needs this.
						entryFileNames: "index.mjs",
					},
				},
			},
		},
		preload: {
			build: {
				rolldownOptions: {
					external: ["electron", /^electron\/.+/],
					output: {
						format: "cjs",
					},
				},
			},
		},
	} satisfies ElectronViteConfigExport;
});
