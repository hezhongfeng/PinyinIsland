import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const rel = (entry) =>
  entry.parentPath.replace(/^.*?dist/, '') + '/' + entry.name

const resources = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter((entry) => {
    if (!entry.isFile()) return false
    const path = rel(entry)
    if (entry.name === 'sw.js') return false
    if (path.startsWith('/audio/')) return false
    // 岛屿专属图片只进岛屿离线包；外壳预缓存公共资源（首页海景、庆祝、海龟、岛屿小图）。
    if (path.startsWith('/art/options/')) return false
    if (/^\/art\/(island-\d+|night)\.jpg$/.test(path)) return false
    return true
  })
  .map(rel)

const hash = createHash('sha256')
for (const resource of resources) hash.update(await readFile('dist' + resource))
const template = await readFile('scripts/worker.template.js', 'utf8')
await writeFile(
  'dist/sw.js',
  template
    .replace('SHELL_VERSION', hash.digest('hex').slice(0, 12))
    .replace('SHELL_FILES', JSON.stringify(resources)),
)
