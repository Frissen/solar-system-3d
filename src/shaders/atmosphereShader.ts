// Fresnel-шейдер атмосферы планет с учётом направления на Солнце (день/ночь)

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform vec3 uSunPosition;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vNormalWorld);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 sunDir = normalize(uSunPosition - vWorldPosition);

    // Краевое свечение Френеля
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.4);

    // Плавный переход на ночную сторону планеты (терминатор)
    float sunFactor = smoothstep(-0.35, 0.55, dot(normal, sunDir));
    float alpha = fresnel * uIntensity * (0.15 + 0.85 * sunFactor);

    gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.85));
  }
`
