// Celestial body presets for launch loop calculator
// All values from authoritative sources (JPL, NASA)

import { createCelestialBody } from '../physics/orbital.ts';
import type { CelestialBody } from '../physics/types.ts';

/**
 * Earth - The reference body for Lofstrom's launch loop design
 *
 * Sources:
 * - Mass, radius: JPL Solar System Dynamics
 * - Rotation period: IERS
 */
export const EARTH: CelestialBody = createCelestialBody(
  'Earth',
  5.972168e24, // kg
  6.371e6, // m (mean radius)
  86164.0905 // seconds (sidereal day)
);

/**
 * Mars - Potential future launch loop site
 *
 * Lower gravity and thinner atmosphere make loops potentially
 * easier to build, though far from industrial infrastructure.
 */
export const MARS: CelestialBody = createCelestialBody(
  'Mars',
  6.4171e23, // kg
  3.3895e6, // m
  88642.6848 // seconds
);

/**
 * Titan - Saturn's moon, thick atmosphere
 *
 * Dense atmosphere but very low gravity.
 * Interesting case study for loop feasibility.
 */
export const TITAN: CelestialBody = createCelestialBody(
  'Titan',
  1.3452e23, // kg
  2.5747e6, // m
  1377648 // seconds (synchronous with Saturn)
);

/**
 * Venus - Dense atmosphere, slow rotation
 *
 * Very slow retrograde rotation presents unique challenges.
 * High surface pressure but thin at altitude.
 */
export const VENUS: CelestialBody = createCelestialBody(
  'Venus',
  4.8675e24, // kg
  6.0518e6, // m
  -20996797 // seconds (negative = retrograde)
);

/**
 * Moon - No atmosphere
 *
 * From the paper: "A 200 km Launch Loop on the Moon can be operated
 * entirely on the surface, without elevating ramps."
 * No atmospheric considerations needed.
 */
export const MOON: CelestialBody = createCelestialBody(
  'Moon',
  7.342e22, // kg
  1.7374e6, // m
  2360591.5 // seconds (sidereal month)
);

/**
 * Collection of all celestial bodies
 */
export const CELESTIAL_BODIES: Record<string, CelestialBody> = {
  earth: EARTH,
  mars: MARS,
  titan: TITAN,
  venus: VENUS,
  moon: MOON,
};

/**
 * Get a celestial body by name
 */
export function getCelestialBody(name: string): CelestialBody | undefined {
  return CELESTIAL_BODIES[name.toLowerCase()];
}
