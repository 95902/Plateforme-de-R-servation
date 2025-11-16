import { defineConfig } from 'vite'
import path from 'path'

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/widget.ts'),
      name: 'BookingWidget',
      fileName: (format) => `booking-widget.${format}.js`,
      formats: ['iife', 'umd'],
    },
    outDir: 'dist',
    sourcemap: true,
    minify: 'terser',
  },
})
