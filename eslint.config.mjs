import stylistic from "@stylistic/eslint-plugin";

export default [
  {
    ignores: [
      "**/node_modules/**",
      "d2bs/kolbot/libs/json2.js",
      "d2bs/kolbot/libs/common/BigInt.js",
      "d2bs/kolbot/data/**",
      "d2bs/kolbot/logs/**",
      "d2bs/logs/**",
      "limedrop/",
    ]
  },
  {
    files: ["**/*.{js,dbj}"],

    plugins: {
      "@stylistic": stylistic
    },

    rules: {
      "@stylistic/indent": ["warn", 2, { SwitchCase: 0 }],
      "@stylistic/linebreak-style": ["off", "unix"],
      "@stylistic/semi": ["error", "always"],
      "@stylistic/comma-spacing": ["error", { before: false, after: true }],
      "@stylistic/keyword-spacing": ["error", { before: true, after: true }],
      "@stylistic/object-curly-spacing": ["error", "always"],
      "@stylistic/brace-style": ["error", "1tbs", { allowSingleLine: true }],
      "@stylistic/space-infix-ops": "error",
      "@stylistic/space-unary-ops": ["error", { words: true, nonwords: false }],
      "@stylistic/arrow-spacing": "error",
      "@stylistic/space-before-blocks": "error",
      "@stylistic/space-before-function-paren": ["error", { anonymous: "always", named: "always", asyncArrow: "always" }],
      "@stylistic/key-spacing": ["error", { mode: "strict", beforeColon: false, afterColon: true }],
      "@stylistic/no-tabs": "error",
      "@stylistic/no-mixed-spaces-and-tabs": "error",
      "@stylistic/no-trailing-spaces": ["warn", { ignoreComments: true, skipBlankLines: true }],
      "@stylistic/no-whitespace-before-property": "error",
      "@stylistic/comma-style": ["error", "last"],
      "@stylistic/eol-last": ["error", "always"],
      "@stylistic/no-floating-decimal": "error",
      "@stylistic/no-multi-spaces": ["error", { ignoreEOLComments: true }],
      "@stylistic/quotes": ["warn", "double", { avoidEscape: true }],
      "@stylistic/max-len": ["warn", {
        code: 120,
        ignoreComments: true,
        ignoreUrls: true,
        ignoreStrings: true
      }],

      "prefer-const": ["warn", { destructuring: "all" }],
      "no-redeclare": "warn",
      "no-shadow": "warn",
      "no-restricted-syntax": ["warn", {
        selector: ":matches(FunctionDeclaration, FunctionExpression, ArrowFunctionExpression) VariableDeclaration[kind='var']",
        message: "Use let or const for function-local variables."
      }, {
        selector: "ArrowFunctionExpression",
        message: "Avoid arrow functions where a regular function works."
      }]
    }
  }
];