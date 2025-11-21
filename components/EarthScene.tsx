import React, { useState, useEffect, useMemo } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { PrayerLines } from './PrayerLines';
import { getSunDirectionVector } from '../services/astronomy';

const EarthTexture = ({ date }: { date: Date }) => {
  const [colorMap, specularMap, normalMap] = useLoader(THREE.TextureLoader, [
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg',
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_specular_2048.jpg',
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_normal_2048.jpg'
  ]);

  return (
    <group>
      {/* Earth Mesh */}
      {/* -Math.PI/2 rotation on Y aligns the texture's Greenwich to our coordinate system's +Z */}
      <mesh rotation={[0, -Math.PI / 2, 0]}>
        <sphereGeometry args={[1, 128, 128]} />
        <meshPhongMaterial 
          map={colorMap} 
          specularMap={specularMap} 
          normalMap={normalMap}
          specular={new THREE.Color(0x333333)}
          shininess={5}
        />
      </mesh>
      
      {/* Atmosphere */}
      <mesh scale={[1.02, 1.02, 1.02]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial
          color="#4db2ff"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <PrayerLines date={date} />
    </group>
  );
};

interface SceneProps {
  isAutoRotate: boolean;
}

const Scene = ({ isAutoRotate }: SceneProps) => {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setDate(new Date());
    }, 1000); 
    return () => clearInterval(timer);
  }, []);

  const sunPosition = useMemo(() => getSunDirectionVector(date), [date]);

  return (
    <div className="w-full h-full absolute top-0 left-0 bg-black">
      <Canvas camera={{ position: [0, 0, 3.5], fov: 45 }} gl={{ antialias: true }}>
        {/* Increased Ambient Light for better night visibility */}
        <ambientLight intensity={0.4} color="#b0c4de" />
        <hemisphereLight skyColor="#ffffff" groundColor="#000000" intensity={0.2} />
        
        <directionalLight 
          position={sunPosition} 
          intensity={2.0} 
          color="#fff7e6" 
          castShadow 
        />
        
        {/* Rim light for aesthetics */}
        <pointLight position={[-sunPosition.x, -sunPosition.y, -sunPosition.z]} intensity={0.2} color="#4b5563" />
        
        <Stars radius={300} depth={60} count={20000} factor={4} saturation={0} fade speed={0.2} />
        
        {/* Earth Axis Tilt */}
        <group rotation={[0, 0, 23.4 * Math.PI / 180]}>
           <EarthTexture date={date} />
        </group>
        
        <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            minDistance={1.5} 
            maxDistance={8}
            rotateSpeed={0.5}
            dampingFactor={0.05}
            enableDamping={true}
            autoRotate={isAutoRotate}
            autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};

export default Scene;