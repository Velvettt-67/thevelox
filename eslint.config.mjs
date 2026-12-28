import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: ['.next/**', 'out/**', 'node_modules/**'],
  },
  {
    rules: {
      // Official album artwork is streamed directly from Apple's mzstatic CDN with 600w/1200w srcSet.
      '@next/next/no-img-element': 'off',
    },
  },
];

export default eslintConfig;
