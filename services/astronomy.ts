
import { SunPosition, Vector3 } from '../types';
import * as THREE from 'three';

const PI = Math.PI;
const RAD = PI / 180;
const DEG = 180 / PI;

// Standard Three.js Spherical conversion:
// Radius, Phi (polar angle from +Y), Theta (equator angle from +Z counter-clockwise)
const toVector3 = (lat: number, lng: number, radius: number): Vector3 => {
    const phi = (90 - lat) * RAD;
    const theta = lng * RAD;

    const x = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.cos(theta);
    return { x, y, z };
};

export const calculateSunPosition = (date: Date): SunPosition => {
  const start = new Date(Date.UTC(2000, 0, 1, 12, 0, 0));
  const d = (date.getTime() - start.getTime()) / 86400000;
  
  const L = (280.466 + 0.9856474 * d) % 360;
  const g = (357.528 + 0.9856003 * d) % 360;
  
  const gRad = g * RAD;
  const LRad = L * RAD;

  const lambda = L + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad);
  const lambdaRad = lambda * RAD;
  
  const epsilon = 23.439 - 0.0000004 * d;
  const epsilonRad = epsilon * RAD;

  const delta = Math.asin(Math.sin(epsilonRad) * Math.sin(lambdaRad)); 

  const y = Math.tan(epsilonRad / 2) * Math.tan(epsilonRad / 2);
  const eot = 4 * DEG * (y * Math.sin(2 * LRad) - 2 * 0.01671 * Math.sin(gRad) + 4 * 0.01671 * y * Math.sin(gRad) * Math.cos(2 * LRad) - 0.5 * y * y * Math.sin(4 * LRad) - 1.25 * 0.01671 * 0.01671 * Math.sin(2 * gRad));

  const utHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  
  let sunLng = -15 * (utHours - 12 + eot / 60);
  
  while (sunLng > 180) sunLng -= 360;
  while (sunLng < -180) sunLng += 360;
  
  return {
    declination: delta, 
    equationOfTime: eot,
    gha: sunLng 
  };
};

export const getSunDirectionVector = (date: Date): THREE.Vector3 => {
    const pos = calculateSunPosition(date);
    const v = toVector3(pos.declination * DEG, pos.gha, 50);
    return new THREE.Vector3(v.x, v.y, v.z);
};

export const getPrayerCurves = (date: Date) => {
    const sunPos = calculateSunPosition(date);
    const R = 1.005; 
    const sunDec = sunPos.declination;
    const sunGha = sunPos.gha; 

    const getHourAngle = (latRad: number, hRad: number): number | null => {
        const num = Math.sin(hRad) - Math.sin(latRad) * Math.sin(sunDec);
        const den = Math.cos(latRad) * Math.cos(sunDec);
        
        // Clamp to handle float imprecision near poles
        let cosT = num / den;
        if (cosT > 1.0) cosT = 1.0;
        if (cosT < -1.0) cosT = -1.0;
        
        // Strictly check if it's physically possible
        // If denominator is near zero (Poles), we handle separately or clamp
        if (Math.abs(den) < 0.0001) return null;
        
        // Check limits again after clamp just in case
        if (cosT < -1 || cosT > 1) return null; 
        
        return Math.acos(cosT) * DEG; 
    };

    const generateCurve = (
        altitudeFunc: (latRad: number) => number, 
        direction: 'west' | 'east'
    ): Vector3[] => {
        const points: Vector3[] = [];
        // High resolution scan to ensure smoothness and prevent "jumping"
        // Scan almost to the pole but stop just short to avoid singularity
        for (let i = -89.5; i <= 89.5; i += 0.5) {
            const latRad = i * RAD;
            const h = altitudeFunc(latRad);
            
            const t = getHourAngle(latRad, h);
            
            if (t !== null && !isNaN(t)) {
                let lng = direction === 'west' ? (sunGha - t) : (sunGha + t);
                points.push(toVector3(i, lng, R));
            }
        }
        return points;
    };

    const fajr = generateCurve(() => -18 * RAD, 'west');
    const sunrise = generateCurve(() => -0.833 * RAD, 'west');
    const maghrib = generateCurve(() => -0.833 * RAD, 'east');
    const isha = generateCurve(() => -18 * RAD, 'east');

    // Dhuhr: Solar Noon Meridian
    // Generates a perfect semi-circle from North to South pole
    // Increased resolution for smoother visual line
    const dhuhr: Vector3[] = [];
    for(let i = 90; i >= -90; i-=0.5) {
        dhuhr.push(toVector3(i, sunGha, R));
    }

    // Asr: Shadow Factor 1
    const asr = generateCurve((latRad) => {
        // Prevent infinity at poles if lat == declination + 90 (unlikely but possible mathematically)
        let val = Math.abs(latRad - sunDec);
        // Clamp val to avoid tan(90)
        if (val > 89.9 * RAD) val = 89.9 * RAD; 
        
        const shadowLen = 1 + Math.tan(val);
        return Math.atan(1 / shadowLen);
    }, 'east');


    return { fajr, sunrise, dhuhr, asr, maghrib, isha, sunPos };
}