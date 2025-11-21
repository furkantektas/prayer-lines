export interface Coordinate {
  lat: number;
  lng: number;
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export enum PrayerType {
  FAJR = 'Fajr',
  DHUHR = 'Dhuhr',
  ASR = 'Asr',
  MAGHRIB = 'Maghrib',
  ISHA = 'Isha'
}

export interface SunPosition {
  declination: number; // Radians
  equationOfTime: number; // Minutes
  gha: number; // Greenwich Hour Angle in Radians
}