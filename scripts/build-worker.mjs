import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const resources = (
  await readdir('dist', { recursive: true, withFileTypes: true })
)
  .filter(
    (entry) =>
      entry.isFile() &&
      !entry.parentPath.endsWith('/audio') &&
      entry.name !== 'sw.js',
  )
  .map((entry) => entry.parentPath.replace(/^.*?dist/, '') + '/' + entry.name)
const hash = createHash('sha256')
for (const resource of resources) hash.update(await readFile('dist' + resource))
const template = await readFile('scripts/worker.template.js', 'utf8')
await writeFile(
  'dist/sw.js',
  template
    .replace('SHELL_VERSION', hash.digest('hex').slice(0, 12))
    .replace('SHELL_FILES', JSON.stringify(resources)),
)
