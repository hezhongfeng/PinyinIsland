import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const rel = (entry) =>
  entry.parentPath.replace(/^.*?dist/, '') + '/' + entry.name

/**
 * 首屏关键资源才进预缓存：安装后立即可用，不为用不到的资源付首访流量。
 * 其余同源资源（靠岸图、海龟其余四态、拼音字体、512 图标）由 Service Worker
 * 运行时缓存，浏览过一次即可断网复用；音轨与岛屿专属图片只进岛屿离线包。
 */
const critical = (path) =>
  path === '/index.html' ||
  path === '/manifest.webmanifest' ||
  path === '/icon-192.png' ||
  path.startsWith('/assets/') ||
  path === '/art/home.jpg' ||
  path === '/art/turtle-idle.jpg' ||
  /^\/art\/islet-\d+\.jpg$/.test(path)

const resources = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && critical(rel(entry)))
  .map(rel)
  .sort()

const hash = createHash('sha256')
for (const resource of resources) hash.update(await readFile('dist' + resource))
const template = await readFile('scripts/worker.template.js', 'utf8')
await writeFile(
  'dist/sw.js',
  template
    .replace('SHELL_VERSION', hash.digest('hex').slice(0, 12))
    .replace('SHELL_FILES', JSON.stringify(resources)),
)
