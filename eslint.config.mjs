import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitalsRules from "eslint-config-next/core-web-vitals";
import nextTypeScriptRules from "eslint-config-next/typescript";

const staticAnalysisConfiguration = defineConfig([
  ...nextCoreWebVitalsRules,
  ...nextTypeScriptRules,
  globalIgnores([
    ".next/**",
    "dist/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default staticAnalysisConfiguration;
