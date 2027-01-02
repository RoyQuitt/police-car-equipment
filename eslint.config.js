import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'public/sw.js', 'docs'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // plain browser script served as-is from public/
    files: ['public/counter.js'],
    languageOptions: { globals: { window: 'readonly', document: 'readonly' } },
  },
);
