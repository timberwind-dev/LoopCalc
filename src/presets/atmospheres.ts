// Atmospheric presets for launch loop calculator
// All values from authoritative sources

import { createAtmosphericParams } from '../physics/atmosphere.ts';
import { MOLECULAR_WEIGHTS } from '../physics/constants.ts';
import type { AtmosphericParams } from '../physics/types.ts';
import { EARTH, MARS, TITAN, VENUS } from './bodies.ts';

/**
 * Earth atmosphere
 *
 * Standard sea level conditions.
 * The Lofstrom paper uses these values and targets ρ = 1.9×10⁻⁵ kg/m³
 * at the 80 km deck altitude.
 */
export const EARTH_ATMOSPHERE: AtmosphericParams = createAtmosphericParams(
  101325, // Pa - standard sea level pressure
  288.15, // K - standard temperature (15°C)
  MOLECULAR_WEIGHTS.earth,
  EARTH.surfaceGravity
);

/**
 * Mars atmosphere
 *
 * Very thin, mostly CO₂.
 * Surface pressure about 0.6% of Earth.
 */
export const MARS_ATMOSPHERE: AtmosphericParams = createAtmosphericParams(
  636, // Pa - average surface pressure
  210, // K - average temperature
  MOLECULAR_WEIGHTS.mars,
  MARS.surfaceGravity
);

/**
 * Titan atmosphere
 *
 * Dense, nitrogen-dominated with methane.
 * Surface pressure about 1.5× Earth's despite lower gravity.
 */
export const TITAN_ATMOSPHERE: AtmosphericParams = createAtmosphericParams(
  146700, // Pa - surface pressure
  94, // K - surface temperature
  MOLECULAR_WEIGHTS.titan,
  TITAN.surfaceGravity
);

/**
 * Venus atmosphere
 *
 * Extremely dense at surface, but thins rapidly with altitude.
 * At 50 km altitude, pressure and temperature are Earth-like.
 */
export const VENUS_ATMOSPHERE: AtmosphericParams = createAtmosphericParams(
  9.2e6, // Pa - surface pressure (92 bar)
  737, // K - surface temperature
  MOLECULAR_WEIGHTS.venus,
  VENUS.surfaceGravity
);

/**
 * Collection of all atmospheres
 */
export const ATMOSPHERES: Record<string, AtmosphericParams> = {
  earth: EARTH_ATMOSPHERE,
  mars: MARS_ATMOSPHERE,
  titan: TITAN_ATMOSPHERE,
  venus: VENUS_ATMOSPHERE,
};

/**
 * Get an atmosphere by body name
 */
export function getAtmosphere(bodyName: string): AtmosphericParams | undefined {
  return ATMOSPHERES[bodyName.toLowerCase()];
}
