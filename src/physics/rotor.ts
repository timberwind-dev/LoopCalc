// Rotor and track mass scaling calculations
// Based on Lofstrom paper equations (44) and (66)

/**
 * Calculate rotor mass per unit length
 *
 * From equation (66), the maximum deflection during payload passage is:
 * Δz_max = (M_p / m_r)² × (0.0071 × a_g) / (κ × V_o²)
 *
 * Inverting for m_r given a maximum allowable deflection:
 * m_r = M_p × sqrt((0.0071 × a_g) / (κ × V_o² × Δz_max))
 *
 * Where:
 * - M_p = payload mass (kg)
 * - m_r = rotor mass per unit length (kg/m)
 * - a_g = surface gravity (m/s²)
 * - κ = control force multiplier (dimensionless)
 *       κ = -0.5 at low vehicle speeds (downward force)
 *       κ increases toward 36 as vehicle approaches orbital velocity
 * - V_o = orbital velocity at deck altitude (m/s)
 * - Δz_max = maximum allowable deflection (m)
 *
 * The constant 0.0071 comes from the Lofstrom derivation and has units
 * that make the equation dimensionally consistent.
 *
 * @param payloadMass - Payload mass in kg
 * @param maxDeflection - Maximum allowable deflection in meters
 * @param surfaceGravity - Surface gravity in m/s²
 * @param orbitalVelocity - Orbital velocity at deck altitude in m/s
 * @param kappa - Control force multiplier (use absolute value)
 * @returns Rotor mass per unit length in kg/m
 */
export function rotorMassPerLength(
  payloadMass: number,
  maxDeflection: number,
  surfaceGravity: number,
  orbitalVelocity: number,
  kappa: number = 0.5
): number {
  if (maxDeflection <= 0) {
    throw new Error('Max deflection must be positive');
  }
  if (kappa <= 0) {
    throw new Error('Kappa must be positive (use absolute value)');
  }

  // The 0.0071 constant from Lofstrom's derivation
  // This incorporates various geometric and dynamic factors
  const LOFSTROM_CONSTANT = 0.0071;

  const numerator = LOFSTROM_CONSTANT * surfaceGravity;
  const denominator = kappa * orbitalVelocity * orbitalVelocity * maxDeflection;

  return payloadMass * Math.sqrt(numerator / denominator);
}

/**
 * Calculate track mass per unit length
 *
 * From equation (44), the track must balance the rotor's excess centripetal force.
 * The rotor travels faster than orbital velocity, so it has excess centripetal
 * acceleration that tries to fly away. The track hangs below, providing the
 * reaction force.
 *
 * m_s / m_r = (V_r / V_o)² - 1
 *
 * Where:
 * - m_s = track (sheath) mass per unit length (kg/m)
 * - m_r = rotor mass per unit length (kg/m)
 * - V_r = rotor velocity (m/s)
 * - V_o = orbital velocity at deck altitude (m/s)
 *
 * @param rotorMass - Rotor mass per unit length in kg/m
 * @param rotorVelocity - Rotor velocity in m/s
 * @param orbitalVelocity - Orbital velocity at deck altitude in m/s
 * @returns Track mass per unit length in kg/m
 */
export function trackMassPerLength(
  rotorMass: number,
  rotorVelocity: number,
  orbitalVelocity: number
): number {
  if (rotorVelocity <= orbitalVelocity) {
    throw new Error('Rotor velocity must exceed orbital velocity');
  }

  const velocityRatio = rotorVelocity / orbitalVelocity;
  const massRatio = velocityRatio * velocityRatio - 1;

  return rotorMass * massRatio;
}

/**
 * Calculate track-to-rotor mass ratio
 *
 * @param rotorVelocity - Rotor velocity in m/s
 * @param orbitalVelocity - Orbital velocity at deck altitude in m/s
 * @returns Dimensionless mass ratio
 */
export function trackToRotorRatio(
  rotorVelocity: number,
  orbitalVelocity: number
): number {
  if (rotorVelocity <= orbitalVelocity) {
    throw new Error('Rotor velocity must exceed orbital velocity');
  }

  const velocityRatio = rotorVelocity / orbitalVelocity;
  return velocityRatio * velocityRatio - 1;
}

/**
 * Calculate rotor tube geometry for a given mass per length
 *
 * For a thin-walled tube: m = ρ × 2πR × t
 * where R is radius and t is wall thickness
 *
 * Given a target mass per length and material density,
 * we can solve for R given t, or t given R.
 *
 * @param massPerLength - Target mass per unit length in kg/m
 * @param density - Material density in kg/m³
 * @param wallThickness - Wall thickness in meters
 * @returns Tube radius in meters
 */
export function rotorTubeRadius(
  massPerLength: number,
  density: number,
  wallThickness: number
): number {
  // m = ρ × 2πR × t
  // R = m / (2π × ρ × t)
  return massPerLength / (2 * Math.PI * density * wallThickness);
}

/**
 * Calculate velocity-dependent kappa
 *
 * At low vehicle speeds relative to track, κ ≈ -0.5 (downward magnetic force)
 * As vehicle approaches orbital velocity, κ increases toward 36
 *
 * This is a simplified model; the real relationship is more complex
 * and depends on the magnetic control system design.
 *
 * @param vehicleVelocity - Vehicle velocity in m/s
 * @param orbitalVelocity - Orbital velocity at deck altitude in m/s
 * @returns Kappa value (absolute, always positive for calculations)
 */
export function velocityDependentKappa(
  vehicleVelocity: number,
  orbitalVelocity: number
): number {
  // Simplified linear interpolation between regimes
  // Low speed: κ = 0.5
  // High speed (near orbital): κ = 36

  const velocityRatio = vehicleVelocity / orbitalVelocity;

  if (velocityRatio < 0.1) {
    return 0.5;
  } else if (velocityRatio > 0.9) {
    return 36;
  } else {
    // Linear interpolation in the middle regime
    const t = (velocityRatio - 0.1) / 0.8;
    return 0.5 + t * (36 - 0.5);
  }
}

/**
 * Calculate minimum rotor mass across all vehicle velocities
 *
 * The rotor must be sized for the worst-case (minimum kappa) condition,
 * which occurs at low vehicle speeds.
 *
 * @param payloadMass - Payload mass in kg
 * @param maxDeflection - Maximum allowable deflection in meters
 * @param surfaceGravity - Surface gravity in m/s²
 * @param orbitalVelocity - Orbital velocity at deck altitude in m/s
 * @returns Rotor mass per unit length in kg/m (worst case)
 */
export function minimumRotorMass(
  payloadMass: number,
  maxDeflection: number,
  surfaceGravity: number,
  orbitalVelocity: number
): number {
  // Worst case is lowest kappa (highest rotor mass requirement)
  const minKappa = 0.5;
  return rotorMassPerLength(
    payloadMass,
    maxDeflection,
    surfaceGravity,
    orbitalVelocity,
    minKappa
  );
}
