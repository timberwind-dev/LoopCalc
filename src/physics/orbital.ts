// Orbital mechanics calculations for launch loop
// Reference velocities needed for launch loop design

import { G } from './constants.ts';
import type { CelestialBody } from './types.ts';

/**
 * Calculate circular orbital velocity at a given altitude
 * V_circular = sqrt(GM / r)
 *
 * @param altitude - Altitude above surface in meters
 * @param body - Celestial body parameters
 * @returns Orbital velocity in m/s
 */
export function orbitalVelocity(altitude: number, body: CelestialBody): number {
  const r = body.radius + altitude;
  return Math.sqrt(body.mu / r);
}

/**
 * Calculate escape velocity at a given altitude
 * V_escape = sqrt(2GM / r) = sqrt(2) × V_circular
 *
 * @param altitude - Altitude above surface in meters
 * @param body - Celestial body parameters
 * @returns Escape velocity in m/s
 */
export function escapeVelocity(altitude: number, body: CelestialBody): number {
  const r = body.radius + altitude;
  return Math.sqrt((2 * body.mu) / r);
}

/**
 * Calculate planetary rotation velocity at a given radius and latitude
 * V_rotation = ω × r × cos(latitude)
 *
 * @param altitude - Altitude above surface in meters
 * @param body - Celestial body parameters
 * @param latitude - Latitude in radians (0 = equator)
 * @returns Rotation velocity in m/s (eastward)
 */
export function rotationVelocity(
  altitude: number,
  body: CelestialBody,
  latitude: number = 0
): number {
  const r = body.radius + altitude;
  const omega = (2 * Math.PI) / body.rotationPeriod; // rad/s
  return omega * r * Math.cos(latitude);
}

/**
 * Calculate surface-relative velocity needed for orbit
 * For an equatorial eastward launch, planet rotation helps
 * V_surface_relative = V_circular - V_rotation
 *
 * @param altitude - Orbital altitude in meters
 * @param body - Celestial body parameters
 * @param latitude - Launch latitude in radians (0 = equator)
 * @returns Surface-relative velocity in m/s
 */
export function surfaceRelativeVelocity(
  altitude: number,
  body: CelestialBody,
  latitude: number = 0
): number {
  const vOrbit = orbitalVelocity(altitude, body);
  const vRotation = rotationVelocity(altitude, body, latitude);
  return vOrbit - vRotation;
}

/**
 * Calculate the eastward velocity boost from planetary rotation at the surface
 * This is the "free" velocity a launch loop gets by being built on a rotating planet
 *
 * @param body - Celestial body parameters
 * @param latitude - Latitude in radians (0 = equator)
 * @returns Rotation boost in m/s
 */
export function rotationalBoost(body: CelestialBody, latitude: number = 0): number {
  return rotationVelocity(0, body, latitude);
}

/**
 * Create a CelestialBody from basic parameters
 * Derives mu (GM) and surface gravity
 */
export function createCelestialBody(
  name: string,
  mass: number,
  radius: number,
  rotationPeriod: number
): CelestialBody {
  const mu = G * mass;
  const surfaceGravity = mu / (radius * radius);

  return {
    name,
    mass,
    radius,
    rotationPeriod,
    surfaceGravity,
    mu,
  };
}
