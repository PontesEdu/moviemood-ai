import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

// ADR-0008: cores só por design tokens (src/app/globals.css), nunca valores soltos.
const DESIGN_TOKENS_MESSAGE =
  'Use um design token (src/app/globals.css) em vez de uma cor solta.'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Desliga as regras de estilo do ESLint: formatação é trabalho do Prettier.
  prettier,
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        // '#f5b544' como valor (ex.: style={{ color: '#f5b544' }})
        {
          selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
          message: DESIGN_TOKENS_MESSAGE,
        },
        // Classes do Tailwind com cor arbitrária (ex.: bg-[#f5b544], text-[rgb(...)])
        {
          selector: 'Literal[value=/-\\[(#|rgb|hsl|oklch)/]',
          message: DESIGN_TOKENS_MESSAGE,
        },
        {
          selector: 'TemplateElement[value.raw=/-\\[(#|rgb|hsl|oklch)/]',
          message: DESIGN_TOKENS_MESSAGE,
        },
      ],
    },
  },
  globalIgnores([
    // Pastas que o eslint-config-next ignora por padrão
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Cliente gerado pelo Prisma
    'src/generated/**',
  ]),
])

export default eslintConfig
