// TypeScript, vite.config.ts, Vite, pacote offline
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({plugins:[viteSingleFile()],base:'./',build:{target:'es2022'}})
