// Default values and presets for launch loop calculator
// Earth reference design from Lofstrom paper is the primary preset

import { EARTH, MARS, MOON } from './bodies.ts';
import { EARTH_ATMOSPHERE, MARS_ATMOSPHERE } from './atmospheres.ts';
import type {
  CelestialBody,
  AtmosphericParams,
} from '../physics/types.ts';

/**
 * User-configurable input parameters
 * These are the values users can modify
 */
export interface UserInputs {
  // Celestial body selection
  bodyName: string;

  // Payload parameters
  payloadMass: number; // kg
  launchVelocity: number; // m/s (target velocity at release)
  acceleration: number; // m/s² (launch acceleration, typically 3g)

  // Rotor parameters
  rotorVelocity: number; // m/s (typically 14 km/s for Earth)
  rotorRadius: number; // m (tube radius)
  rotorWallThickness: number; // m

  // Geometry parameters
  targetAtmosphericDensity: number; // kg/m³ (deck altitude target)
  inclineAngle: number; // degrees
  maxDeflectorAcceleration: number; // m/s² (for deflector radius)

  // Thermal parameters
  maxRotorTemp: number; // K
  ambientTemp: number; // K

  // Deflection control
  maxDeflection: number; // m (max rotor deflection during vehicle passage)
  kappa: number; // control force multiplier
}

/**
 * Complete preset definition
 */
export interface Preset {
  name: string;
  description: string;
  body: CelestialBody;
  atmosphere: AtmosphericParams | null; // null for airless bodies
  inputs: UserInputs;
}

/**
 * Earth reference design - Lofstrom paper values
 *
 * This is the ground truth preset. All calculations should match
 * the paper values when using these inputs.
 *
 * Key output targets:
 * - Deck altitude: 80 km
 * - Acceleration path: ~2000 km
 * - Rotor mass: 3 kg/m
 * - Track mass: 7.1 kg/m
 * - Deflector radius: 14 km
 * - Thermal limit: ~80 vehicles/hour
 * - Total rotor mass: ~15,600 metric tons
 */
export const EARTH_REFERENCE: Preset = {
  name: 'Earth Reference',
  description: 'Lofstrom paper reference design for Earth',
  body: EARTH,
  atmosphere: EARTH_ATMOSPHERE,
  inputs: {
    bodyName: 'earth',

    // Payload: 5 metric tons to near-escape velocity
    payloadMass: 5000, // kg
    launchVelocity: 10500, // m/s (paper: "up to 10.5 km/s")
    acceleration: 30, // m/s² (3g)

    // Rotor: 14 km/s, 5 cm diameter, 2.4 mm wall
    rotorVelocity: 14000, // m/s
    rotorRadius: 0.025, // m (2.5 cm)
    rotorWallThickness: 0.0024, // m (2.4 mm)

    // Geometry
    targetAtmosphericDensity: 1.9e-5, // kg/m³ (paper value at 80 km)
    inclineAngle: 15, // degrees (paper: 9-20°, average ~15°)
    maxDeflectorAcceleration: 14000, // m/s² (~1430 g)

    // Thermal
    maxRotorTemp: 900, // K (below Curie point)
    ambientTemp: 250, // K (mesopause temperature)

    // Deflection control
    maxDeflection: 0.005, // m (0.5 cm from paper)
    kappa: 0.5, // low-speed regime
  },
};

/**
 * Earth LEO - Lower velocity launches to Low Earth Orbit
 */
export const EARTH_LEO: Preset = {
  name: 'Earth LEO',
  description: 'Earth launch loop optimized for LEO missions',
  body: EARTH,
  atmosphere: EARTH_ATMOSPHERE,
  inputs: {
    ...EARTH_REFERENCE.inputs,
    launchVelocity: 7800, // m/s (LEO velocity)
    payloadMass: 5000,
  },
};

/**
 * Mars surface launch loop
 *
 * Mars has lower gravity (0.38g) and much thinner atmosphere.
 * This allows a lower deck altitude and smaller system.
 */
export const MARS_SURFACE: Preset = {
  name: 'Mars Surface',
  description: 'Launch loop on Mars surface',
  body: MARS,
  atmosphere: MARS_ATMOSPHERE,
  inputs: {
    bodyName: 'mars',

    // Payload
    payloadMass: 5000,
    launchVelocity: 5000, // m/s (Mars escape ~5 km/s)
    acceleration: 15, // m/s² (lower due to weaker materials in cold)

    // Rotor: scaled for Mars
    rotorVelocity: 8000, // m/s
    rotorRadius: 0.025,
    rotorWallThickness: 0.0024,

    // Geometry - Mars atmosphere is much thinner
    targetAtmosphericDensity: 1.9e-5, // Same target density
    inclineAngle: 12, // degrees
    maxDeflectorAcceleration: 8000, // m/s²

    // Thermal
    maxRotorTemp: 900,
    ambientTemp: 200, // K (Mars surface ~210K average)

    // Deflection
    maxDeflection: 0.005,
    kappa: 0.5,
  },
};

/**
 * Lunar surface launch loop
 *
 * No atmosphere means no deck altitude needed.
 * Can operate entirely on surface per Lofstrom.
 */
export const LUNAR_SURFACE: Preset = {
  name: 'Lunar Surface',
  description: '200 km surface loop on the Moon (Lofstrom concept)',
  body: MOON,
  atmosphere: null, // No atmosphere
  inputs: {
    bodyName: 'moon',

    // Payload
    payloadMass: 1000, // kg (smaller for lunar ops)
    launchVelocity: 2400, // m/s (lunar escape ~2.4 km/s)
    acceleration: 20, // m/s² (~2g)

    // Rotor
    rotorVelocity: 4000, // m/s
    rotorRadius: 0.02,
    rotorWallThickness: 0.002,

    // Geometry - no altitude needed, loop on surface
    targetAtmosphericDensity: 0, // N/A - no atmosphere
    inclineAngle: 0, // degrees (flat on surface)
    maxDeflectorAcceleration: 4000, // m/s²

    // Thermal - radiates to space
    maxRotorTemp: 900,
    ambientTemp: 100, // K (cold lunar night)

    // Deflection
    maxDeflection: 0.005,
    kappa: 0.5,
  },
};

/**
 * Collection of all presets
 */
export const PRESETS: Record<string, Preset> = {
  'earth-reference': EARTH_REFERENCE,
  'earth-leo': EARTH_LEO,
  'mars-surface': MARS_SURFACE,
  'lunar-surface': LUNAR_SURFACE,
};

/**
 * Get a preset by name
 */
export function getPreset(name: string): Preset | undefined {
  return PRESETS[name.toLowerCase()];
}

/**
 * Get the default preset (Earth Reference)
 */
export function getDefaultPreset(): Preset {
  return EARTH_REFERENCE;
}

/**
 * List all available presets
 */
export function listPresets(): Array<{ id: string; name: string; description: string }> {
  return Object.entries(PRESETS).map(([id, preset]) => ({
    id,
    name: preset.name,
    description: preset.description,
  }));
}
