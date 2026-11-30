import * as THREE from 'three'

export interface PlanetTextureSet {
  map: THREE.CanvasTexture
  bumpMap?: THREE.CanvasTexture
  cloudsMap?: THREE.CanvasTexture
  ringMap?: THREE.CanvasTexture
}

// Быстрый детерминированный 3D value noise для бесшовных сферических текстур
function hash3(x: number, y: number, z: number): number {
  let n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123
  return n - Math.floor(n)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t)
}

function noise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const iz = Math.floor(z)
  const fx = smooth(x - ix)
  const fy = smooth(y - iy)
  const fz = smooth(z - iz)

  const n000 = hash3(ix, iy, iz)
  const n100 = hash3(ix + 1, iy, iz)
  const n010 = hash3(ix, iy + 1, iz)
  const n110 = hash3(ix + 1, iy + 1, iz)
  const n001 = hash3(ix, iy, iz + 1)
  const n101 = hash3(ix + 1, iy, iz + 1)
  const n011 = hash3(ix, iy + 1, iz + 1)
  const n111 = hash3(ix + 1, iy + 1, iz + 1)

  const nx00 = lerp(n000, n100, fx)
  const nx10 = lerp(n010, n110, fx)
  const nx01 = lerp(n001, n101, fx)
  const nx11 = lerp(n011, n111, fx)

  const nxy0 = lerp(nx00, nx10, fy)
  const nxy1 = lerp(nx01, nx11, fy)

  return lerp(nxy0, nxy1, fz)
}

function fbm3D(x: number, y: number, z: number, octaves = 5): number {
  let value = 0
  let amp = 0.5
  let freq = 1
  for (let i = 0; i < octaves; i++) {
    value += amp * noise3D(x * freq, y * freq, z * freq)
    freq *= 2.05
    amp *= 0.5
  }
  return value
}

function mixRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t))
  return [
    Math.round(lerp(c1[0], c2[0], k)),
    Math.round(lerp(c1[1], c2[1], k)),
    Math.round(lerp(c1[2], c2[2], k)),
  ]
}

// Преобразование координат пикселя в точку на единичной сфере (без швов)
function uvToSphere(u: number, v: number): [number, number, number] {
  const phi = u * Math.PI * 2
  const theta = v * Math.PI
  const sinTheta = Math.sin(theta)
  return [
    sinTheta * Math.cos(phi),
    Math.cos(theta),
    sinTheta * Math.sin(phi),
  ]
}

function createCanvasTexture(
  width: number,
  height: number,
  pixelFn: (u: number, v: number, sx: number, sy: number, sz: number) => [number, number, number, number],
  isColor = true
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(width, height)
  const data = img.data

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1)
    for (let x = 0; x < width; x++) {
      const u = x / width
      const [sx, sy, sz] = uvToSphere(u, v)
      const [r, g, b, a] = pixelFn(u, v, sx, sy, sz)
      const idx = (y * width + x) * 4
      data[idx] = r
      data[idx + 1] = g
      data[idx + 2] = b
      data[idx + 3] = a
    }
  }

  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

function generateMercury(): PlanetTextureSet {
  const w = 768
  const h = 384
  const map = createCanvasTexture(w, h, (_u, _v, sx, sy, sz) => {
    const base = fbm3D(sx * 4.5 + 1.2, sy * 4.5, sz * 4.5, 5)
    const craters = Math.pow(Math.abs(noise3D(sx * 16, sy * 16, sz * 16) - 0.5) * 2, 0.6)
    const shade = Math.max(0, Math.min(1, base * 0.75 + craters * 0.25))
    const [r, g, b] = mixRgb([72, 68, 66], [192, 185, 178], shade)
    return [r, g, b, 255]
  })
  const bumpMap = createCanvasTexture(
    w,
    h,
    (_u, _v, sx, sy, sz) => {
      const n = fbm3D(sx * 8, sy * 8, sz * 8, 4)
      const c = Math.round(n * 255)
      return [c, c, c, 255]
    },
    false
  )
  return { map, bumpMap }
}

function generateVenus(): PlanetTextureSet {
  const w = 768
  const h = 384
  const map = createCanvasTexture(w, h, (_u, v, sx, sy, sz) => {
    const swirl = fbm3D(sx * 3.0 + sy * 1.5, sy * 6.0, sz * 3.0, 5)
    const bands = Math.sin(v * Math.PI * 10 + swirl * 4.5) * 0.5 + 0.5
    const val = bands * 0.45 + swirl * 0.55
    const [r, g, b] = mixRgb([168, 112, 52], [248, 224, 162], val)
    return [r, g, b, 255]
  })
  return { map }
}

function generateEarth(): PlanetTextureSet {
  const w = 1024
  const h = 512

  const map = createCanvasTexture(w, h, (_u, _v, sx, sy, sz) => {
    const lat = Math.abs(sy)
    const cont = fbm3D(sx * 2.6 + 3.1, sy * 2.6 - 1.4, sz * 2.6 + 0.7, 6)
    const detail = fbm3D(sx * 12.0, sy * 12.0, sz * 12.0, 3)

    // Полярные ледяные шапки
    if (lat > 0.84 + (detail - 0.5) * 0.08) {
      return [238, 244, 250, 255]
    }

    // Океаны и суша
    if (cont < 0.505) {
      const depth = Math.max(0, Math.min(1, cont / 0.505))
      const [r, g, b] = mixRgb([8, 28, 78], [24, 104, 178], Math.pow(depth, 1.5))
      return [r, g, b, 255]
    } else {
      const elev = Math.max(0, Math.min(1, (cont - 0.505) / 0.35))
      const moisture = fbm3D(sx * 4.2 - 2.0, sy * 4.2, sz * 4.2 + 5.0, 4)
      let col: [number, number, number]
      if (elev < 0.08) {
        col = [194, 182, 138] // Побережье
      } else if (moisture < 0.44 && lat < 0.55) {
        col = mixRgb([196, 164, 108], [160, 128, 84], detail) // Пустыни
      } else {
        col = mixRgb([34, 98, 48], [74, 132, 66], detail) // Леса и равнины
      }
      if (elev > 0.55) {
        col = mixRgb(col, [128, 118, 108], (elev - 0.55) * 2.0) // Горы
      }
      if (elev > 0.82) {
        col = [235, 240, 245] // Снежные вершины
      }
      return [col[0], col[1], col[2], 255]
    }
  })

  const bumpMap = createCanvasTexture(
    w,
    h,
    (_u, _v, sx, sy, sz) => {
      const cont = fbm3D(sx * 2.6 + 3.1, sy * 2.6 - 1.4, sz * 2.6 + 0.7, 5)
      const hVal = cont < 0.505 ? 20 : Math.min(255, Math.round(((cont - 0.505) / 0.4) * 235 + 20))
      return [hVal, hVal, hVal, 255]
    },
    false
  )

  const cloudsMap = createCanvasTexture(w, h, (_u, _v, sx, sy, sz) => {
    const c = fbm3D(sx * 3.8 + 8.1, sy * 4.5, sz * 3.8 - 3.2, 5)
    const alpha = Math.max(0, Math.min(255, Math.round(((c - 0.48) / 0.35) * 230)))
    return [255, 255, 255, alpha]
  })

  return { map, bumpMap, cloudsMap }
}

function generateMars(): PlanetTextureSet {
  const w = 768
  const h = 384
  const map = createCanvasTexture(w, h, (_u, _v, sx, sy, sz) => {
    const lat = Math.abs(sy)
    const terrain = fbm3D(sx * 3.4 + 4.2, sy * 3.4, sz * 3.4 - 1.8, 5)
    const fine = fbm3D(sx * 14, sy * 14, sz * 14, 3)

    if (lat > 0.89 + (fine - 0.5) * 0.05) {
      return [240, 236, 232, 255] // Полярная шапка
    }

    const val = terrain * 0.75 + fine * 0.25
    const [r, g, b] = mixRgb([108, 44, 24], [218, 108, 58], val)
    return [r, g, b, 255]
  })

  const bumpMap = createCanvasTexture(
    w,
    h,
    (_u, _v, sx, sy, sz) => {
      const n = fbm3D(sx * 6, sy * 6, sz * 6, 4)
      const c = Math.round(n * 255)
      return [c, c, c, 255]
    },
    false
  )
  return { map, bumpMap }
}

function generateJupiter(): PlanetTextureSet {
  const w = 1024
  const h = 512
  const map = createCanvasTexture(w, h, (u, v, sx, sy, sz) => {
    const turb = fbm3D(sx * 4.5, sy * 10.0, sz * 4.5, 5)
    const bandPos = v * 16 + (turb - 0.5) * 1.4
    const band = Math.sin(bandPos * Math.PI) * 0.5 + 0.5

    let col = mixRgb([166, 114, 72], [236, 214, 180], band)
    const accent = Math.sin(bandPos * Math.PI * 2.1 + 1.2) * 0.5 + 0.5
    col = mixRgb(col, [198, 134, 84], accent * 0.35)

    // Большое красное пятно
    const du = (u - 0.35) * 2.2
    const dv = (v - 0.62) * 4.5
    const dist = Math.sqrt(du * du + dv * dv)
    if (dist < 0.22) {
      const spotFactor = Math.pow(1 - dist / 0.22, 1.4)
      col = mixRgb(col, [196, 74, 46], spotFactor * 0.85)
    }

    return [col[0], col[1], col[2], 255]
  })
  return { map }
}

function generateSaturn(): PlanetTextureSet {
  const w = 768
  const h = 384
  const map = createCanvasTexture(w, h, (_u, v, sx, sy, sz) => {
    const turb = fbm3D(sx * 3.0, sy * 12.0, sz * 3.0, 4)
    const band = Math.sin(v * Math.PI * 22 + turb * 1.2) * 0.5 + 0.5
    const [r, g, b] = mixRgb([188, 162, 114], [238, 222, 178], band * 0.6 + turb * 0.4)
    return [r, g, b, 255]
  })

  // Радиальная текстура колец Сатурна (u = расстояние от внутреннего края к внешнему)
  const rw = 512
  const rh = 16
  const canvas = document.createElement('canvas')
  canvas.width = rw
  canvas.height = rh
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(rw, rh)

  for (let x = 0; x < rw; x++) {
    const t = x / (rw - 1)
    // Щель Кассини около t = 0.62..0.68
    const cassini = t > 0.61 && t < 0.67 ? 0.08 : 1.0
    const encke = t > 0.86 && t < 0.88 ? 0.25 : 1.0
    const edgeFade = Math.sin(Math.min(1, t * 8) * (Math.PI / 2)) * Math.sin(Math.min(1, (1 - t) * 10) * (Math.PI / 2))
    const ripples = 0.65 + 0.35 * Math.sin(t * 95) * Math.cos(t * 37)
    const alpha = Math.round(Math.max(0, Math.min(1, edgeFade * cassini * encke * ripples)) * 225)
    const [r, g, b] = mixRgb([165, 146, 118], [235, 220, 190], ripples)

    for (let y = 0; y < rh; y++) {
      const idx = (y * rw + x) * 4
      img.data[idx] = r
      img.data[idx + 1] = g
      img.data[idx + 2] = b
      img.data[idx + 3] = alpha
    }
  }
  ctx.putImageData(img, 0, 0)
  const ringMap = new THREE.CanvasTexture(canvas)
  ringMap.colorSpace = THREE.SRGBColorSpace
  ringMap.needsUpdate = true

  return { map, ringMap }
}

function generateUranus(): PlanetTextureSet {
  const w = 512
  const h = 256
  const map = createCanvasTexture(w, h, (_u, v, sx, sy, sz) => {
    const haze = fbm3D(sx * 2.5, sy * 6.0, sz * 2.5, 4)
    const band = Math.sin(v * Math.PI * 8) * 0.5 + 0.5
    const [r, g, b] = mixRgb([112, 208, 224], [176, 238, 246], band * 0.4 + haze * 0.6)
    return [r, g, b, 255]
  })
  return { map }
}

function generateNeptune(): PlanetTextureSet {
  const w = 768
  const h = 384
  const map = createCanvasTexture(w, h, (_u, v, sx, sy, sz) => {
    const swirl = fbm3D(sx * 4.0, sy * 9.0, sz * 4.0, 5)
    const band = Math.sin(v * Math.PI * 12 + swirl * 2.0) * 0.5 + 0.5
    let col = mixRgb([28, 62, 168], [62, 128, 238], band * 0.5 + swirl * 0.5)
    // Высотные белые метановые облака
    if (swirl > 0.72) {
      col = mixRgb(col, [215, 232, 255], (swirl - 0.72) * 3.0)
    }
    return [col[0], col[1], col[2], 255]
  })
  return { map }
}

export function generateMoonTexture(): THREE.CanvasTexture {
  return createCanvasTexture(512, 256, (_u, _v, sx, sy, sz) => {
    const maria = fbm3D(sx * 3.0, sy * 3.0, sz * 3.0, 5)
    const craters = Math.pow(Math.abs(noise3D(sx * 18, sy * 18, sz * 18) - 0.5) * 2, 0.55)
    const val = maria * 0.7 + craters * 0.3
    const [r, g, b] = mixRgb([88, 90, 96], [202, 204, 208], val)
    return [r, g, b, 255]
  })
}

const generators: Record<string, () => PlanetTextureSet> = {
  mercury: generateMercury,
  venus: generateVenus,
  earth: generateEarth,
  mars: generateMars,
  jupiter: generateJupiter,
  saturn: generateSaturn,
  uranus: generateUranus,
  neptune: generateNeptune,
}

const textureCache: Record<string, PlanetTextureSet> = {}
let moonTextureCache: THREE.CanvasTexture | null = null

export function getPlanetTextures(id: string): PlanetTextureSet | undefined {
  return textureCache[id]
}

export function getMoonTexture(): THREE.CanvasTexture {
  if (!moonTextureCache) {
    moonTextureCache = generateMoonTexture()
  }
  return moonTextureCache
}

// Асинхронная предзагрузка всех процедурных текстур с отчётом о прогрессе
export async function preloadAllTextures(onProgress: (percent: number) => void): Promise<void> {
  const keys = Object.keys(generators)
  const total = keys.length + 1 // +1 для Луны

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]
    if (!textureCache[key]) {
      // Небольшая уступка потоку рендеринга, чтобы прогресс-бар плавно обновлялся
      await new Promise((resolve) => setTimeout(resolve, 16))
      textureCache[key] = generators[key]()
    }
    onProgress(Math.round(((i + 1) / total) * 100))
  }

  if (!moonTextureCache) {
    await new Promise((resolve) => setTimeout(resolve, 16))
    moonTextureCache = generateMoonTexture()
  }
  onProgress(100)
}
