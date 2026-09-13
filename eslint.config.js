// Flat ESLint config shared by every package in the monorepo.
// Enforces the code-quality rules from docs/00-assumptions.md §2.2:
// no magic numbers/strings, no implicit any, bounded complexity.
import tseslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import sonarjs from "eslint-plugin-sonarjs";
import prettierConfig from "eslint-config-prettier";

const NUMBERS_ALLOWED_EVERYWHERE = [-1, 0, 1];

export default [
  {
    ignores: ["**/dist/**", "**/node_modules/**", "**/.turbo/**"],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: true,
        sourceType: "module",
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
      sonarjs,
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      ...sonarjs.configs.recommended.rules,

      "@typescript-eslint/no-magic-numbers": [
        "error",
        {
          ignore: NUMBERS_ALLOWED_EVERYWHERE,
          ignoreArrayIndexes: true,
          ignoreEnums: true,
          ignoreNumericLiteralTypes: true,
          ignoreReadonlyClassProperties: true,
          enforceConst: true,
        },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/explicit-function-return-type": [
        "error",
        { allowExpressions: true },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
      "sonarjs/cognitive-complexity": ["error", 12],
      "no-restricted-syntax": [
        "error",
        {
          selector: "TSEnumDeclaration:not([const=true])",
          message:
            "Prefer `as const` string unions or `const enum` over plain enums for domain vocabulary.",
        },
      ],
    },
  },
  prettierConfig,
];
