// Runs after `vite build`. Writes dist/login.html, register.html and
// dashboard.html: index.html plus the first screen of that page and early
// downloads for its code. vercel.json serves them.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const dist = path.resolve('dist')
const manifestPath = path.join(dist, '.vite/manifest.json')
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
const indexHtml = await readFile(path.join(dist, 'index.html'), 'utf8')
const ROOT = '<div id="app"></div>'
if (!indexHtml.includes(ROOT)) throw new Error(`index.html has no ${ROOT}`)

const temp = await mkdtemp(path.join(tmpdir(), 'prerender-'))
let screens
try {
  await build({
    logLevel: 'error',
    ssr: { noExternal: true },
    build: {
      ssr: 'src/prerender/index.tsx',
      outDir: temp,
      emptyOutDir: true,
      manifest: false,
      copyPublicDir: false,
      rollupOptions: { output: { entryFileNames: 'screens.mjs' } },
    },
  })
  screens = (await import(pathToFileURL(path.join(temp, 'screens.mjs')).href))
    .screens
} finally {
  await rm(temp, { recursive: true, force: true })
}

/** Files a route's component needs, without those index.html already loads */
const collect = (key, files) => {
  const chunk = manifest[key]
  if (!chunk) throw new Error(`No built file for ${key}`)
  if (chunk.isEntry || files.has(chunk.file)) return
  files.add(chunk.file)
  chunk.imports?.forEach((name) => collect(name, files))
}

// Removes the screen if it is not the page this visitor will get
const guard = (signedIn) =>
  `<script>(function(){var t;try{t=JSON.parse(localStorage.getItem('auth-storage')).state.token}catch(e){}if(!!t!==${signedIn})document.getElementById('app').textContent=''})()</script>`

for (const { path: name, routes, showWhenSignedIn, html } of screens) {
  const files = new Set()
  for (const route of routes) collect(`${route}?tsr-split=component`, files)
  const preloads = [...files]
    .map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`)
    .join('')
  const page = indexHtml
    .replace('</head>', () => `${preloads}</head>`)
    .replace(
      ROOT,
      () =>
        `<div id="app">${html}</div>${showWhenSignedIn === null ? '' : guard(showWhenSignedIn)}`,
    )
  await writeFile(path.join(dist, `${name}.html`), page)
  console.log(`dist/${name}.html  ${files.size} files loaded early`)
}
await rm(path.dirname(manifestPath), { recursive: true })
