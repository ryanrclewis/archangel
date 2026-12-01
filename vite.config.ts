import { cloudflare } from "@cloudflare/vite-plugin";
import vinext from "vinext";
import { defineConfig } from "vite";

/*
 * Node.js built-in modules referenced exclusively by local filesystem
 * administration API routes under app/api/administration/. They are marked
 * external so that Rollup excludes them from the Cloudflare Worker bundle.
 * Those routes are not invoked in the deployed Cloudflare Worker environment.
 */
const LOCAL_ADMINISTRATION_EXTERNAL_MODULES = ["fs", "path", "child_process"];

export default defineConfig({
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
    }),
  ],
  build: {
    rollupOptions: {
      external: LOCAL_ADMINISTRATION_EXTERNAL_MODULES,
    },
  },
  ssr: {
    external: LOCAL_ADMINISTRATION_EXTERNAL_MODULES,
  },
});
