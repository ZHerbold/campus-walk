import { copyFile, mkdir } from 'node:fs/promises'

const vendor = new URL('../public/vendor/', import.meta.url)
const packageRoot = new URL('../node_modules/three/', import.meta.url)
await mkdir(new URL('addons/utils/', vendor), { recursive: true })
for (const file of ['three.module.js', 'three.core.js']) {
  await copyFile(new URL('build/' + file, packageRoot), new URL(file, vendor))
}
await copyFile(
  new URL('examples/jsm/utils/BufferGeometryUtils.js', packageRoot),
  new URL('addons/utils/BufferGeometryUtils.js', vendor),
)
