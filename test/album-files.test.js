import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { it } from 'node:test'
import { Album } from '../src/index.js'

it('does not treat resized images or thumbnails as sources on a rescan', async (t) => {
  const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'album-'))
  t.after(() => fs.rm(rootDir, { recursive: true, force: true }))
  const dir = path.join(rootDir, 'gallery')
  await fs.mkdir(dir)
  const originals = ['lake.view.png', 'alone_900x900.jpg', 'lake.view_123x123.jpg']
  const files = [
    ...originals,
    'lake.view_900x900.jpg',
    'lake.view_600x600.jpg',
    'lake.view_400x400.jpg',
    'lake.view_350x350.jpg',
    'lake.view_thumbnail.jpg',
    'lake.view_thumbnail.png',
    'lake.view_350x350_thumbnail.jpg',
  ]
  await Promise.all(files.map((name) => fs.writeFile(path.join(dir, name), '')))

  const album = new Album({
    rootDir,
    collection: { collectionName: 'albums' },
    albumUrl: '/gallery',
    albumImageUrl: '/images/gallery',
  })
  await album.init(dir, { metadata: true, sizes: true })

  assert.deepEqual(album.images.slice().sort(), originals.sort())
  assert.equal(album._numberOfImages, originals.length)
  assert.deepEqual((await fs.readdir(dir)).sort(), files.sort())
})
