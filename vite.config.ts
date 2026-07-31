import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    // Vite normally injects a small inline bootstrap script to handle
    // module preloading, which trips the strict Content-Security-Policy
    // set in firebase.json (script-src 'self', no inline scripts).
    // Disabling it avoids the CSP violation without loosening the policy.
    modulePreload: false,
  },
})
