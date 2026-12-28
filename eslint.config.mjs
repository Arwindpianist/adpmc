import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    // Existing components that predate the React Compiler lint rules.
    files: [
      "app/oauth/zoho/callback/page.tsx",
      "app/payment-success/page.tsx",
      "app/projects/ProjectsDynamicContent.tsx",
      "components/BookCallForm.tsx",
      "components/PaymentModal.tsx",
      "components/theme-provider.tsx",
      "components/theme-transition.tsx",
      "components/ui/dither.tsx",
    ],
    rules: {
      "react-hooks/error-boundaries": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", ".cursor/**", "public/**"]),
])

export default eslintConfig
