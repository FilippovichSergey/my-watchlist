import js from "@eslint/js";
import next from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

// Put together by hand: eslint-config-next brings plugins that do not support ESLint 10 yet.
export default defineConfig([
  globalIgnores([".next/**", "next-env.d.ts"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  next.configs["core-web-vitals"],
  reactHooks.configs.flat.recommended,
  // CommonJS config files; TypeScript checks undefined names in the rest
  { files: ["**/*.js"], languageOptions: { globals: { module: "writable", require: "readonly" } } },
]);
