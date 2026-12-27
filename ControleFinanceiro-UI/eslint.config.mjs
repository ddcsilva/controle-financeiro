import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

export default defineConfig(
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended, angular.configs.tsRecommended],
    // As telas com formulários assíncronos ainda usam Zone.js e detecção Eager.
    rules: { '@angular-eslint/prefer-on-push-component-change-detection': 'off' },
    processor: angular.createProcessor(),
  },
  { files: ['**/*.html'], extends: [angular.configs.templateRecommended] },
);
