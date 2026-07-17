import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    ignores: ["dist/**", ".wrangler/**", "coverage/**"],
  },
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        console: "readonly",
        document: "readonly",
        Intl: "readonly",
        Date: "readonly",
        process: "readonly",
        URL: "readonly",
      },
    },
  },
];
