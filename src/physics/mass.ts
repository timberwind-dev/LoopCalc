// System mass rollup calculations for launch loop
// Summarizes all components into total system mass

import type { LoopGeometry, RotorParams, TrackParams } from './types.ts';

/**
 * Mass budget components from the Lofstrom paper
 *
 * For the reference Earth design:
 * - Rotor: 3 kg/m × 5,200 km circumference ≈ 15,600 metric tons
 * - Track: 7.1 kg/m × 2,000 km ≈ 14,200 metric tons
 * - Incline sheath: ~10 kg/m × 312 km × 4 ≈ 12,480 metric tons
 * - Stations: 5,726 metric tons × 2 ≈ 11,452 metric tons
 * - Cables: ~3,430 metric tons total
 * - Deflectors: ~5,000 metric tons × 2 ≈ 10,000 metric tons
 */

export interface MassBreakdown {
  rotor: number; // Total rotor mass in kg
  track: number; // Total track mass in kg
  inclineSheath: number; // Incline sheath mass in kg
  stations: number; // East and west station mass in kg
  cables: number; // Anchor cable mass in kg
  deflectors: number; // Deflector magnet mass in kg
  total: number; // Sum of all components in kg
}

/**
 * Calculate total rotor mass
 *
 * The rotor circulates around the entire loop:
 * - Two inclines (up and down on each side = 4 total)
 * - Two 180° deflector arcs
 * - Launch track (top)
 * - Return track (bottom, same length)
 *
 * @param rotorMassPerLength - Rotor mass per unit length in kg/m
 * @param totalRotorPathLength - Total rotor path length in meters
 * @returns Total rotor mass in kg
 */
export function totalRotorMass(
  rotorMassPerLength: number,
  totalRotorPathLength: number
): number {
  return rotorMassPerLength * totalRotorPathLength;
}

/**
 * Calculate total track mass
 *
 * The track only exists along the launch path (not inclines or deflectors).
 * There are two tracks: launch (top) and return (bottom).
 *
 * @param trackMassPerLength - Track mass per unit length in kg/m
 * @param accelerationPathLength - Length of launch track in meters
 * @returns Total track mass in kg
 */
export function totalTrackMass(
  trackMassPerLength: number,
  accelerationPathLength: number
): number {
  // Two tracks: launch and return
  return trackMassPerLength * accelerationPathLength * 2;
}

/**
 * Calculate incline sheath mass
 *
 * The inclines need vacuum sheaths to protect the rotor.
 * Sheath mass is approximately 10 kg/m.
 *
 * There are 4 incline sections:
 * - West incline up (forward rotor)
 * - West incline down (return rotor)
 * - East incline up (return rotor)
 * - East incline down (forward rotor)
 *
 * @param inclineLength - Length of each incline in meters
 * @param sheathMassPerLength - Sheath mass per unit length (default 10 kg/m)
 * @returns Total incline sheath mass in kg
 */
export function inclineSheathMass(
  inclineLength: number,
  sheathMassPerLength: number = 10
): number {
  // 4 inclines (2 at each end, for forward and return rotor)
  return sheathMassPerLength * inclineLength * 4;
}

/**
 * Calculate station mass
 *
 * From the paper: station + elevator mass ≈ 5,726 metric tons per rotor.
 * With two rotors (forward and return), total per station is ~11,452 metric tons.
 * There are two stations (east and west).
 *
 * This scales roughly with the rotor deflection force, which scales with
 * rotor mass and velocity squared.
 *
 * @param rotorMassPerLength - Rotor mass per unit length in kg/m
 * @param rotorVelocity - Rotor velocity in m/s
 * @param referenceRotorMass - Reference rotor mass (3 kg/m default)
 * @param referenceVelocity - Reference velocity (14,000 m/s default)
 * @returns Total station mass for both stations in kg
 */
export function stationMass(
  rotorMassPerLength: number,
  rotorVelocity: number,
  referenceRotorMass: number = 3,
  referenceVelocity: number = 14000
): number {
  const REFERENCE_STATION_MASS = 11452e3; // 11,452 metric tons per station × 2

  // Scale with m × V²
  const scale =
    (rotorMassPerLength / referenceRotorMass) *
    Math.pow(rotorVelocity / referenceVelocity, 2);

  return REFERENCE_STATION_MASS * scale;
}

/**
 * Calculate anchor cable mass
 *
 * From the paper:
 * - Main diagonal cables: 2,150 metric tons per rotor
 * - Incline cables: 1,280 metric tons per rotor
 * Total: ~3,430 metric tons per rotor, ~6,860 for both rotors
 *
 * Cable mass scales with incline length and the force they must support.
 *
 * @param inclineLength - Incline length in meters
 * @param deckAltitude - Deck altitude in meters
 * @param referenceInclineLength - Reference incline length (312 km default)
 * @param referenceDeckAltitude - Reference deck altitude (80 km default)
 * @returns Total cable mass in kg
 */
export function cableMass(
  inclineLength: number,
  deckAltitude: number,
  referenceInclineLength: number = 312e3,
  referenceDeckAltitude: number = 80e3
): number {
  const REFERENCE_CABLE_MASS = 6860e3; // ~6,860 metric tons total

  // Scale with incline length and altitude
  const lengthScale = inclineLength / referenceInclineLength;
  const altitudeScale = deckAltitude / referenceDeckAltitude;

  // Combined scaling (roughly linear with both)
  return REFERENCE_CABLE_MASS * lengthScale * altitudeScale;
}

/**
 * Calculate deflector mass
 *
 * The 180° deflector sections at each end are massive magnetic structures.
 * From the paper: ~5,000 metric tons each.
 *
 * Deflector mass scales with radius and the force they must handle.
 *
 * @param deflectorRadius - Deflector radius in meters
 * @param rotorMassPerLength - Rotor mass per unit length in kg/m
 * @param rotorVelocity - Rotor velocity in m/s
 * @param referenceRadius - Reference radius (14 km default)
 * @param referenceRotorMass - Reference rotor mass (3 kg/m default)
 * @param referenceVelocity - Reference velocity (14,000 m/s default)
 * @returns Total deflector mass for both deflectors in kg
 */
export function deflectorMass(
  deflectorRadius: number,
  rotorMassPerLength: number,
  rotorVelocity: number,
  referenceRadius: number = 14e3,
  referenceRotorMass: number = 3,
  referenceVelocity: number = 14000
): number {
  const REFERENCE_DEFLECTOR_MASS = 10000e3; // 5,000 metric tons × 2

  // Centripetal force scales with m × V² / R
  // Deflector mass scales with force × radius (roughly)
  const forceScale =
    (rotorMassPerLength / referenceRotorMass) *
    Math.pow(rotorVelocity / referenceVelocity, 2) *
    (referenceRadius / deflectorRadius);

  const radiusScale = deflectorRadius / referenceRadius;

  return REFERENCE_DEFLECTOR_MASS * forceScale * radiusScale;
}

/**
 * Calculate complete mass breakdown for a launch loop
 *
 * @param geometry - Loop geometry parameters
 * @param rotor - Rotor parameters
 * @param track - Track parameters
 * @returns Complete mass breakdown in kg
 */
export function calculateMassBreakdown(
  geometry: LoopGeometry,
  rotor: RotorParams,
  track: TrackParams
): MassBreakdown {
  const rotorTotal = totalRotorMass(rotor.massPerLength, geometry.totalRotorLength);
  const trackTotal = totalTrackMass(track.massPerLength, geometry.accelerationPathLength);
  const inclineTotal = inclineSheathMass(geometry.inclineLength);
  const stationsTotal = stationMass(rotor.massPerLength, rotor.velocity);
  const cablesTotal = cableMass(geometry.inclineLength, geometry.deckAltitude);
  const deflectorsTotal = deflectorMass(
    geometry.deflectorRadius,
    rotor.massPerLength,
    rotor.velocity
  );

  return {
    rotor: rotorTotal,
    track: trackTotal,
    inclineSheath: inclineTotal,
    stations: stationsTotal,
    cables: cablesTotal,
    deflectors: deflectorsTotal,
    total:
      rotorTotal + trackTotal + inclineTotal + stationsTotal + cablesTotal + deflectorsTotal,
  };
}

/**
 * Format mass breakdown for display
 *
 * @param breakdown - Mass breakdown object
 * @returns Formatted string representation
 */
export function formatMassBreakdown(breakdown: MassBreakdown): string {
  const toMetricTons = (kg: number) => (kg / 1000).toFixed(0);

  return `
Mass Breakdown (metric tons):
  Rotor:         ${toMetricTons(breakdown.rotor)} t
  Track:         ${toMetricTons(breakdown.track)} t
  Incline Sheath: ${toMetricTons(breakdown.inclineSheath)} t
  Stations:      ${toMetricTons(breakdown.stations)} t
  Cables:        ${toMetricTons(breakdown.cables)} t
  Deflectors:    ${toMetricTons(breakdown.deflectors)} t
  ─────────────────────────
  TOTAL:         ${toMetricTons(breakdown.total)} t
`.trim();
}
