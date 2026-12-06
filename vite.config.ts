import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

// Library-mode build. Emits an ESM bundle plus type declarations into dist/.
// Peer dependencies (React, OpenLayers, MUI, etc.) are externalized so the
// consuming app provides a single copy at runtime.
export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['src'],
      rollupTypes: true,
    }),
  ],
  build: {
    lib: {
      // Multiple entries: the router-agnostic core, plus an opt-in react-router
      // adapter kept separate so the core never pulls in react-router-dom.
      entry: {
        'react-mapkit-ui': resolve(__dirname, 'src/index.ts'),
        'react-router': resolve(__dirname, 'src/react-router.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      // Anything declared as a peer dependency must not be bundled.
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react-icons',
        'react-router-dom',
        '@emotion/react',
        '@emotion/styled',
        /^@mui\//,
        /^ol($|\/)/,
        'ol-mapbox-style',
      ],
      output: {
        // Keep stable, predictable file names per entry.
        entryFileNames: '[name].js',
      },
    },
  },
});
