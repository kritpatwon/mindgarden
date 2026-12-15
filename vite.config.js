import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the built site sit in any folder of any host.
export default defineConfig({ base: './', plugins: [react()] });
