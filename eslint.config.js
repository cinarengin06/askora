const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([expo, { ignores: ['.local/**', '.expo/**', 'dist/**', 'supabase/**'] }]);
