// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import { reactRefresh } from "eslint-plugin-react-refresh";
import { importX } from "eslint-plugin-import-x";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "storybook-static", ".features-gen"] },
  {
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
    ],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    settings: {
      "import-x/resolver-next": [createTypeScriptImportResolver()],
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh.plugin,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["error", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-import-type-side-effects": "error",
      // NOTE: TypeScript already checks default imports, e.g. `import React from "react"`
      "import-x/default": "off",
      "import-x/no-named-as-default-member": "off",
      "import-x/no-internal-modules": [
        "error",
        {
          allow: [
            "@reduxjs/toolkit/query/**",
            "@testing-library/jest-dom/**",
            "msw/**",
            "vitest/**",
            "react-dom/**",
            "storybook/**",
            "**/utils/testing",
          ],
        },
      ],
    },
  },
  {
    files: [
      "**/*.spec.ts",
      "**/*.spec.tsx",
      "**/*.stories.tsx",
      "**/*.mock.tsx",
      "**/*.isolate.tsx",
      ".storybook/**",
    ],
    rules: {
      "import-x/no-internal-modules": "off",
    },
  },
  {
    files: ["e2e/**/*.ts"],
    rules: {
      "import-x/no-internal-modules": "off",
      "react-hooks/rules-of-hooks": "off",
      "no-empty-pattern": "off",
    },
  },
  storybook.configs["flat/recommended"],
);
