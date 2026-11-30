// Шейдеры для Солнца: анимированная турбулентная плазма и внешняя корона (Fresnel Glow)

export const sunVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const sunFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewPosition;

  // 3D Simplex-подобный шум для плавной солнечной грануляции
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amp * snoise(p);
      p *= 2.05;
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 pos = normalize(vPosition) * 2.4;
    float t = uTime * 0.14;

    // Многослойная конвекция солнечной плазмы
    float n1 = fbm(pos + vec3(t, -t * 0.6, t * 0.4));
    float n2 = fbm(pos * 2.1 - vec3(t * 0.8, t * 0.5, -t * 0.7) + n1 * 0.6);
    float plasma = clamp(n1 * 0.55 + n2 * 0.55 + 0.5, 0.0, 1.0);

    // Палитра: тёмные пятна -> насыщенный оранжевый -> яркий золотой -> бело-жёлтое ядро
    vec3 darkSpot = vec3(0.55, 0.12, 0.02);
    vec3 midFire  = vec3(1.0, 0.42, 0.06);
    vec3 bright   = vec3(1.35, 0.85, 0.25);
    vec3 hotCore  = vec3(1.85, 1.55, 0.95);

    vec3 color = mix(darkSpot, midFire, smoothstep(0.15, 0.45, plasma));
    color = mix(color, bright, smoothstep(0.45, 0.75, plasma));
    color = mix(color, hotCore, smoothstep(0.75, 0.96, plasma));

    // Лёгкое потемнение к краю диска + оранжевое краевое свечение
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = 1.0 - max(dot(normalize(vNormal), viewDir), 0.0);
    color += vec3(1.2, 0.35, 0.05) * pow(fresnel, 2.8) * 0.9;

    gl_FragColor = vec4(color, 1.0);
  }
`

export const coronaVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const coronaFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 viewDir = normalize(vViewPosition);
    // Мягкое затухание короны на внешней оболочке (BackSide)
    float rim = dot(normalize(vNormal), viewDir);
    float intensity = pow(clamp(0.65 - rim, 0.0, 1.0), 3.2);
    gl_FragColor = vec4(uColor * 1.4, intensity * 0.75);
  }
`
