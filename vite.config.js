/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'
import { VitePWA } from 'vite-plugin-pwa'
import packageJson from './package.json' with { type: 'json' }

const icon = (name, size, purpose) => ({ src: `icons/${name}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose })

export default defineConfig({
  // Relative, so the build also works when hosted under a sub-path.
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,txt}'],
      },
      manifest: {
        name: 'The WoodWorker Toolbox',
        short_name: 'Woodworker',
        description: 'Offline calculators, references and lists for the woodworking shop.',
        id: 'twwt',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#28231e',
        background_color: '#1b1815',
        icons: [icon('icon-192', 192, 'any'), icon('icon-512', 512, 'any'), icon('maskable-512', 512, 'maskable')],
      },
    }),
    svelteTesting(),
  ],
  test: {
    environment: 'jsdom',
    // Node 25+ defines its own localStorage, which hides jsdom's.
    execArgv: ['--no-experimental-webstorage'],
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,svelte}'],
      exclude: ['src/**/*.test.js', 'src/test/**', 'src/main.js'],
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
})
