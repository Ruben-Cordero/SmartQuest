/* global __dirname */
const fs = require('fs');
const path = require('path');
const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

// Fronteras entre funcionalidades (arquitectura limpia): desde fuera de una funcionalidad
// solo se importa su index.js (todo lo público) o su api.js (lo público sin pantallas).
// Las zonas se generan a partir de las carpetas de src/features, así una funcionalidad
// nueva queda protegida sin tocar este archivo.
const FEATURES_DIR = path.join(__dirname, 'src/features');
const features = fs
  .readdirSync(FEATURES_DIR, { withFileTypes: true })
  .filter((entrada) => entrada.isDirectory())
  .map((entrada) => entrada.name);
const capasFuera = ['./src/app', './src/navigation', './src/shared', './src/config'];

const zonasEntreFuncionalidades = features.map((feature) => ({
  target: [
    ...capasFuera,
    ...features.filter((f) => f !== feature).map((f) => `./src/features/${f}`),
  ],
  from: `./src/features/${feature}`,
  except: ['./index.js', './api.js'],
  message: `Importa desde '${feature}' (index.js) o '${feature}/api' (api.js), no desde sus archivos internos.`,
}));

const zonaCompartido = {
  target: ['./src/shared', './src/config'],
  from: './src/features',
  message: 'shared/ y config/ no dependen de ninguna funcionalidad.',
};

module.exports = defineConfig([
  expoConfig,
  prettierRecommended,
  {
    files: ['src/**/*.{js,jsx}'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        { zones: [...zonasEntreFuncionalidades, zonaCompartido] },
      ],
    },
  },
  {
    // Pruebas (npm test): describe, it, expect, jest…
    files: ['src/**/__tests__/**/*.js'],
    languageOptions: {
      globals: Object.fromEntries(
        [
          'describe',
          'it',
          'test',
          'expect',
          'jest',
          'beforeEach',
          'afterEach',
          'beforeAll',
          'afterAll',
        ].map((nombre) => [nombre, 'readonly']),
      ),
    },
  },
  globalIgnores(['node_modules/*', '.expo/*', 'dist/*', 'web-build/*', 'android/*', 'ios/*']),
]);
