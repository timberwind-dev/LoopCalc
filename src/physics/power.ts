// Power calculations for launch loop
// Based on Lofstrom paper section 22

/**
 * Calculate kinetic energy removed from rotor per launch
 *
 * From equation (4): P = m_r × V_r² × ΔV
 *
 * The rotor slows down as it accelerates the payload.
 * Total KE removed is the integral of this over the launch.
 *
 * More specifically, the rotor slowdown is:
 * ΔV = (a_p × M_p) / (m_r × V_r)
 *
 * And the energy removed is approximately:
 * E = m_r × V_r × ΔV × L_path
 *   = (a_p × M_p × L_path)
 *   = M_p × V_final² / 2 × (1 + V_final/V_r)
 *
 * Actually it's more complex - the paper says 735 GJ for a 5-ton
 * vehicle to 10.5 km/s, which is about 2× the vehicle KE.
 *
 * @param payloadMass - Payload mass in kg
 * @param launchVelocity - Final vehicle velocity in m/s
 * @param rotorVelocity - Rotor velocity in m/s
 * @returns Energy removed from rotor in Joules
 */
export function rotorEnergyPerLaunch(
  payloadMass: number,
  launchVelocity: number,
  rotorVelocity: number
): number {
  // Vehicle kinetic energy
  const vehicleKE = 0.5 * payloadMass * launchVelocity * launchVelocity;

  // The rotor gives energy to the vehicle. Due to the mechanics of
  // momentum transfer, the rotor loses MORE energy than the vehicle gains.
  // The ratio depends on the relative velocities.
  //
  // For a vehicle accelerated from 0 to V_p by a rotor at V_r:
  // The rotor slowdown varies from 0 (at start) to V_p/V_r × normal (at end)
  // Total energy removed is approximately:
  // E ≈ vehicleKE × (1 + launchVelocity / rotorVelocity)

  const energyMultiplier = 1 + launchVelocity / rotorVelocity;
  return vehicleKE * energyMultiplier;
}

/**
 * Calculate rotor velocity drop per launch
 *
 * From equation (3): F = m_r × V_r × ΔV
 *
 * The rotor slows as it accelerates the vehicle.
 * At the end of the launch (vehicle at max speed), slowdown is maximum.
 *
 * ΔV_max = (a_p × M_p) / (m_r × V_r)
 *
 * Paper says 3.6 m/s slowdown at start, 14.3 m/s at end for 5-ton vehicle.
 *
 * @param payloadMass - Payload mass in kg
 * @param acceleration - Vehicle acceleration in m/s²
 * @param rotorMassPerLength - Rotor mass per unit length in kg/m
 * @param rotorVelocity - Rotor velocity in m/s
 * @returns Rotor velocity drop in m/s
 */
export function rotorVelocityDrop(
  payloadMass: number,
  acceleration: number,
  rotorMassPerLength: number,
  rotorVelocity: number
): number {
  // Instantaneous force balance: F = m_r × V_r × dV_r
  // F = M_p × a_p
  // So: dV_r = (M_p × a_p) / (m_r × V_r)
  return (payloadMass * acceleration) / (rotorMassPerLength * rotorVelocity);
}

/**
 * Calculate peak power during launch
 *
 * From equation (4): P = m_r × V_r² × ΔV
 *
 * This is the instantaneous power flow when rotor is decelerating.
 * Power is maximum when velocity drop is maximum (near end of launch).
 *
 * @param rotorMassPerLength - Rotor mass per unit length in kg/m
 * @param rotorVelocity - Rotor velocity in m/s
 * @param velocityDrop - Rotor velocity drop rate in m/s
 * @returns Power in Watts
 */
export function peakLaunchPower(
  rotorMassPerLength: number,
  rotorVelocity: number,
  velocityDrop: number
): number {
  return rotorMassPerLength * rotorVelocity * rotorVelocity * velocityDrop;
}

/**
 * Calculate standby power requirements
 *
 * From the paper:
 * - Deflector magnet power: ~100 MW
 * - Track magnet power: ~40 MW
 * - Drag compensation: ~60 MW
 *
 * These scale with system size. For a reference Earth loop:
 * - Total standby: ~200 MW
 *
 * @param trackLength - Launch track length in meters
 * @param deflectorRadius - Deflector radius in meters
 * @param referenceTrackLength - Reference track length (2000 km default)
 * @param referenceDeflectorRadius - Reference deflector radius (14 km default)
 * @returns Standby power in Watts
 */
export function standbyPower(
  trackLength: number,
  deflectorRadius: number,
  referenceTrackLength: number = 2000e3,
  referenceDeflectorRadius: number = 14e3
): number {
  // Reference values from Lofstrom paper
  const REFERENCE_DEFLECTOR_POWER = 100e6; // 100 MW
  const REFERENCE_TRACK_POWER = 40e6; // 40 MW
  const REFERENCE_DRAG_POWER = 60e6; // 60 MW

  // Scale deflector power with deflector circumference
  const deflectorScale = deflectorRadius / referenceDeflectorRadius;
  const deflectorPower = REFERENCE_DEFLECTOR_POWER * deflectorScale;

  // Scale track power with track length
  const trackScale = trackLength / referenceTrackLength;
  const trackPower = REFERENCE_TRACK_POWER * trackScale;

  // Drag power scales with track length (roughly)
  const dragPower = REFERENCE_DRAG_POWER * trackScale;

  return deflectorPower + trackPower + dragPower;
}

/**
 * Calculate required generator capacity for continuous operation
 *
 * To launch at a given rate, we need enough power to:
 * 1. Maintain standby systems
 * 2. Restore rotor energy between launches
 *
 * @param launchRate - Launches per hour
 * @param energyPerLaunch - Energy removed from rotor per launch in Joules
 * @param standbyPowerWatts - Standby power requirement in Watts
 * @returns Required generator capacity in Watts
 */
export function requiredGeneratorCapacity(
  launchRate: number,
  energyPerLaunch: number,
  standbyPowerWatts: number
): number {
  // Average power to restore rotor energy
  const launchesPerSecond = launchRate / 3600;
  const launchPower = energyPerLaunch * launchesPerSecond;

  return standbyPowerWatts + launchPower;
}

/**
 * Calculate launch throughput for a given power budget
 *
 * Inverse of requiredGeneratorCapacity - how many launches per hour
 * can we support with a given power plant?
 *
 * @param availablePower - Available generator power in Watts
 * @param standbyPowerWatts - Standby power requirement in Watts
 * @param energyPerLaunch - Energy removed from rotor per launch in Joules
 * @returns Maximum launch rate in vehicles per hour
 */
export function powerLimitedLaunchRate(
  availablePower: number,
  standbyPowerWatts: number,
  energyPerLaunch: number
): number {
  const powerForLaunches = availablePower - standbyPowerWatts;
  if (powerForLaunches <= 0) {
    return 0;
  }

  // launchesPerSecond = powerForLaunches / energyPerLaunch
  const launchesPerSecond = powerForLaunches / energyPerLaunch;
  return launchesPerSecond * 3600; // Convert to per hour
}

/**
 * Calculate cost per kg to orbit based on power costs
 *
 * @param energyPerLaunch - Energy per launch in Joules
 * @param payloadMass - Payload mass in kg
 * @param powerCostPerKwh - Electricity cost in $/kWh
 * @returns Cost per kg in dollars
 */
export function powerCostPerKg(
  energyPerLaunch: number,
  payloadMass: number,
  powerCostPerKwh: number
): number {
  const energyKwh = energyPerLaunch / 3.6e6; // Convert J to kWh
  const totalCost = energyKwh * powerCostPerKwh;
  return totalCost / payloadMass;
}
