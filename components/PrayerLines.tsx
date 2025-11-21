
import React, { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { getPrayerCurves } from '../services/astronomy';
import * as THREE from 'three';

const COLORS = {
  FAJR: '#22d3ee',    // Cyan 400
  SUNRISE: '#fbbf24', // Amber 400
  DHUHR: '#fef08a',   // Yellow 200
  ASR: '#f97316',     // Orange 500
  MAGHRIB: '#ef4444', // Red 500
  ISHA: '#8b5cf6'     // Violet 500
};

const PrayerLine = ({ points, color, dashed = false, opacity = 1, lineWidth = 1 }: { points: any[], color: string, dashed?: boolean, opacity?: number, lineWidth?: number }) => {
  if (!points || points.length < 2) return null;
  
  const geometryPoints = points.map(p => new THREE.Vector3(p.x, p.y, p.z));

  return (
    <Line
      points={geometryPoints}
      color={color}
      lineWidth={lineWidth} 
      dashed={dashed}
      dashScale={20}
      dashSize={0.1}
      gapSize={0.1}
      opacity={opacity}
      transparent
      toneMapped={false}
    />
  );
};

interface PrayerLinesProps {
    date: Date;
}

export const PrayerLines = ({ date }: PrayerLinesProps) => {
  const curves = useMemo(() => getPrayerCurves(date), [date]);
  const sunPos = curves.sunPos;
  
  // Sun Light Position Calculation
  const R = 2.0; // Push light further out
  const phi = (90 - (sunPos.declination * 180 / Math.PI)) * (Math.PI / 180);
  const theta = sunPos.gha * (Math.PI / 180);
  const sunX = R * Math.sin(phi) * Math.sin(theta);
  const sunY = R * Math.cos(phi);
  const sunZ = R * Math.sin(phi) * Math.cos(theta);

  return (
    <group>
      <PrayerLine points={curves.fajr} color={COLORS.FAJR} lineWidth={2} opacity={0.9} />
      <PrayerLine points={curves.sunrise} color={COLORS.SUNRISE} dashed lineWidth={1} opacity={0.6} />
      <PrayerLine points={curves.dhuhr} color={COLORS.DHUHR} dashed lineWidth={1} opacity={0.4} />
      <PrayerLine points={curves.asr} color={COLORS.ASR} lineWidth={2} opacity={0.9} />
      <PrayerLine points={curves.maghrib} color={COLORS.MAGHRIB} lineWidth={2} opacity={0.9} />
      <PrayerLine points={curves.isha} color={COLORS.ISHA} lineWidth={2} opacity={0.9} />
      
      {/* Light source representing the sun, but no visible sphere */}
      <pointLight position={[sunX, sunY, sunZ]} distance={5} intensity={2} color="#ffaa00" />
    </group>
  );
};
