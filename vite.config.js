import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Packages that reach the site without showing up as modules: Tailwind's generated
// CSS, the Geist font (inlined by a CSS @import), and Vite's preload helper.
const alwaysIncluded = ['tailwindcss', '@fontsource-variable/geist', 'vite']

// Ships THIRD_PARTY_NOTICES.md plus the license of every npm package that ends up
// in the bundle as /third-party-notices.txt, so the notices travel with the code.
// Fails the build if a bundled package has no license file.
function thirdPartyNotices() {
  return {
    name: 'third-party-notices',
    apply: 'build',
    generateBundle() {
      // The whole module graph, so CSS imports like the font count too.
      const packages = new Set(alwaysIncluded)
      for (const id of this.getModuleIds()) {
        const match = id.match(/node_modules\/((?:@[^/]+\/)?[^/]+)\//)
        if (match) packages.add(match[1])
      }

      const sections = [...packages].sort().map((name) => {
        const dir = join('node_modules', name)
        const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
        const licenseFile = readdirSync(dir).find((f) => /^(licen[cs]e|copying)/i.test(f))
        if (!licenseFile) throw new Error(`${name} is bundled but has no license file`)
        return `${name}@${pkg.version}\n\n${readFileSync(join(dir, licenseFile), 'utf8').trim()}`
      })

      const rule = `\n\n${'-'.repeat(72)}\n\n`
      this.emitFile({
        type: 'asset',
        fileName: 'third-party-notices.txt',
        source: `${readFileSync('THIRD_PARTY_NOTICES.md', 'utf8').trim()}${rule}BUNDLED PACKAGES${rule}${sections.join(rule)}\n`,
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), thirdPartyNotices()],
})
