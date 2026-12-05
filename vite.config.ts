import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const VIRTUAL_ID = 'virtual:public-images'
const RESOLVED_ID = `\0${VIRTUAL_ID}`
const IMAGE_EXT = /\.(webp|avif|jpe?g|png)$/i

/**
 * Exposes the list of image files in /public as `virtual:public-images`, so components can show
 * a placeholder for images that don't exist yet instead of requesting them and getting a 404.
 * In dev, adding or removing an image reloads the list.
 */
function publicImages(): Plugin {
  let publicDir = ''

  const listImages = () => {
    const files = readdirSync(publicDir, { recursive: true, encoding: 'utf8' })
    return files
      .filter((file) => IMAGE_EXT.test(file))
      .map((file) => `/${relative(publicDir, join(publicDir, file)).split(sep).join('/')}`)
      .sort()
  }

  return {
    name: 'tint:public-images',
    configResolved(config) {
      publicDir = config.publicDir
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined
      return `export default ${JSON.stringify(listImages())}`
    },
    configureServer(server) {
      const onChange = (file: string) => {
        if (!file.startsWith(publicDir) || !IMAGE_EXT.test(file)) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', onChange)
      server.watcher.on('unlink', onChange)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), publicImages()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
