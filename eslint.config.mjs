import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    ignores: [
      "dist/**",
      ".wrangler/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        console: "readonly",
        Date: "readonly",
        document: "readonly",
        fetch: "readonly",
        Intl: "readonly",
        process: "readonly",
        setTimeout: "readonly",
        URL: "readonly",
      },
    },
  },
];
