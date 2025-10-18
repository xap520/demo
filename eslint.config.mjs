import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname
});

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      'no-unused-vars': 2,
      'react/display-name': 0,
      'react/react-in-jsx-scope': 0,
      '@typescript-eslint/no-explicit-any': 0,
      '@typescript-eslint/no-unused-vars': 2,
      'import/no-anonymous-default-export': 0,
      '@typescript-eslint/no-require-imports': 0,
      'react-hooks/exhaustive-deps': 0 // <--- THIS IS THE NEW RULE
    }
  }
];

export default eslintConfig;
