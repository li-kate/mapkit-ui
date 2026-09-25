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
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'MapkitUI',
      formats: ['es'],
      fileName: () => 'mapkit-ui.js',
    },
    rollupOptions: {
      // Anything declared as a peer dependency must not be bundled.
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react-icons',
        '@emotion/react',
        '@emotion/styled',
        /^@mui\//,
        /^ol($|\/)/,
        'ol-mapbox-style',
      ],
    },
  },
});
