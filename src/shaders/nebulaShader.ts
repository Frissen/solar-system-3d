// Процедурный шейдер космической туманности и Млечного Пути для заднего фона

export const nebulaVertexShader = /* glsl */ `
  varying vec3 vDirection;

  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const nebulaFragmentShader = /* glsl */ `
  varying vec3 vDirection;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.07;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vDirection);

    // Полоса галактической плоскости под лёгким наклоном
    float band = exp(-abs(dir.y * 0.85 + dir.x * 0.25) * 4.2);

    float n1 = fbm(dir * 3.5);
    float n2 = fbm(dir * 7.2 + vec3(2.4, -1.3, 0.8));

    vec3 deepSpace = vec3(0.008, 0.012, 0.028);
    vec3 nebulaBlue = vec3(0.04, 0.11, 0.26);
    vec3 nebulaViolet = vec3(0.14, 0.05, 0.24);
    vec3 nebulaCyan = vec3(0.03, 0.18, 0.25);

    vec3 col = deepSpace;
    col += nebulaBlue * band * n1 * 0.9;
    col += nebulaViolet * smoothstep(0.45, 0.85, n2) * (0.35 + 0.65 * band);
    col += nebulaCyan * smoothstep(0.55, 0.9, n1 * n2 * 2.0) * band * 0.7;

    gl_FragColor = vec4(col, 1.0);
  }
`
