import { Environment, Lightformer, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { nebulaFragmentShader, nebulaVertexShader } from '../shaders/nebulaShader'

// Космическое окружение: процедурная туманность, звёздное поле и HDRI-освещение
export function SpaceEnvironment() {
  return (
    <>
      {/* Мягкий фоновый свет, чтобы ночная сторона планет не была абсолютно чёрной */}
      <ambientLight intensity={0.14} color="#94a3b8" />

      {/* Процедурный скайбокс с туманностью и Млечным Путём */}
      <mesh scale={320}>
        <sphereGeometry args={[1, 32, 32]} />
        <shaderMaterial
          vertexShader={nebulaVertexShader}
          fragmentShader={nebulaFragmentShader}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Многослойное звёздное небо */}
      <Stars
        radius={160}
        depth={80}
        count={6500}
        factor={4.5}
        saturation={0.35}
        fade
        speed={0.35}
      />

      {/* Процедурная HDRI-карта окружения для реалистичных бликов на атмосфере и океанах */}
      <Environment resolution={256}>
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#fef3c7"
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={20}
        />
        <Lightformer
          form="rect"
          intensity={0.4}
          color="#38bdf8"
          position={[-30, -10, -30]}
          scale={[40, 20, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.35}
          color="#818cf8"
          position={[30, 15, 30]}
          scale={[40, 20, 1]}
        />
      </Environment>
    </>
  )
}
