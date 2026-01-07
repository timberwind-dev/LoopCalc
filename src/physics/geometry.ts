// Geometric calculations for launch loop
// Acceleration path, deflector radius, inclines

/**
 * Calculate acceleration path length
 * From kinematics: v² = v₀² + 2aL
 * Solving for L when starting from rest (v₀ = 0):
 * L = v² / (2a)
 *
 * @param targetVelocity - Final velocity in m/s
 * @param acceleration - Acceleration in m/s²
 * @param initialVelocity - Initial velocity in m/s (default 0)
 * @returns Path length in meters
 */
export function accelerationPathLength(
  targetVelocity: number,
  acceleration: number,
  initialVelocity: number = 0
): number {
  if (acceleration <= 0) {
    throw new Error('Acceleration must be positive');
  }
  return (targetVelocity * targetVelocity - initialVelocity * initialVelocity) / (2 * acceleration);
}

/**
 * Calculate deflector radius for rotor turnaround
 * Centripetal acceleration: a = v² / r
 * Solving for r: r = v² / a
 *
 * Lofstrom paper uses R = 14 km for V_r = 14 km/s
 * giving a = 14,000 m/s² (about 1430 g)
 *
 * @param rotorVelocity - Rotor velocity in m/s
 * @param maxDeflectorAcceleration - Max allowable centripetal acceleration in m/s²
 * @returns Deflector radius in meters
 */
export function deflectorRadius(
  rotorVelocity: number,
  maxDeflectorAcceleration: number
): number {
  if (maxDeflectorAcceleration <= 0) {
    throw new Error('Max deflector acceleration must be positive');
  }
  return (rotorVelocity * rotorVelocity) / maxDeflectorAcceleration;
}

/**
 * Calculate incline geometry
 * Connects surface-level deflectors to the elevated deck
 *
 * @param deckAltitude - Deck altitude in meters
 * @param inclineAngle - Incline angle in radians
 * @returns Object with incline length and horizontal extent
 */
export function inclineGeometry(
  deckAltitude: number,
  inclineAngle: number
): { length: number; horizontalExtent: number } {
  if (deckAltitude <= 0) {
    throw new Error('Deck altitude must be positive');
  }
  if (inclineAngle <= 0 || inclineAngle >= Math.PI / 2) {
    throw new Error('Incline angle must be between 0 and 90 degrees');
  }

  const length = deckAltitude / Math.sin(inclineAngle);
  const horizontalExtent = deckAltitude / Math.tan(inclineAngle);

  return { length, horizontalExtent };
}

/**
 * Calculate total rotor path length (loop circumference)
 * The rotor travels: west incline → west deflector (180°) → launch track →
 *                   east deflector (180°) → east incline → return
 *
 * Simplified model:
 * - Two inclines (up and down)
 * - Two 180° deflector arcs (semicircles)
 * - Launch track (acceleration path)
 * - Return track (same length as launch track, below it)
 *
 * @param inclineLength - Length of each incline in meters
 * @param deflectorRadius - Radius of deflector turns in meters
 * @param accelerationPath - Length of acceleration track in meters
 * @returns Total rotor path length in meters
 */
export function totalRotorPathLength(
  inclineLength: number,
  deflectorRadius: number,
  accelerationPath: number
): number {
  // Two inclines (one at each end, rotor goes up and down)
  const inclines = 4 * inclineLength;

  // Two 180° turns (semicircles)
  const deflectorArcs = 2 * Math.PI * deflectorRadius;

  // Upper track (launch) + lower track (return) - both same length
  const tracks = 2 * accelerationPath;

  return inclines + deflectorArcs + tracks;
}

/**
 * Convert degrees to radians
 */
export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Convert radians to degrees
 */
export function radiansToDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}
