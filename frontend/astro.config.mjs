import node from '@astrojs/node'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

export default defineConfig({
  devToolbar: {
    enabled: false,
  },
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  security: {
    allowedDomains: [
      { hostname: '127.0.0.1', protocol: 'http', port: '4321' },
    ],
  },
  integrations: [
    vue(),
  ],
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
})
