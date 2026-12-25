import js from "@eslint/js";
import globals from "globals";
export default [
  { ignores: ["site/file-app.js"] },
  js.configs.recommended,
  { files: ["site/**/*.js"], languageOptions: { globals: globals.browser } },
  {
    files: ["scripts/**/*.js", "tests/**/*.js"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
