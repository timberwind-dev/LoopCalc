// Thermal calculations for launch loop rotor
// Based on Lofstrom equations (69), (70), and (71)

import { STEFAN_BOLTZMANN, IRON_DENSITY, IRON_HEAT_CAPACITY, IRON_EMISSIVITY } from './constants.ts';

/**
 * Calculate temperature rise per vehicle passage
 *
 * From equation (69):
 * ΔT = (a_p × M_p) / (2π × R × th × ρ_Fe × HC_Fe)
 *
 * Where:
 * - a_p = vehicle acceleration (m/s²)
 * - M_p = payload mass (kg)
 * - R = rotor radius (m)
 * - th = rotor wall thickness (m)
 * - ρ_Fe = iron density (kg/m³)
 * - HC_Fe = iron heat capacity (J/kg/K)
 *
 * The energy dissipated equals the drag force times distance.
 * F = m_r × a_p is the drag force per unit length.
 * The heat goes into the rotor section under the vehicle.
 *
 * @param payloadMass - Payload mass in kg
 * @param acceleration - Vehicle acceleration in m/s²
 * @param rotorRadius - Rotor tube radius in meters
 * @param wallThickness - Rotor tube wall thickness in meters
 * @param density - Rotor material density in kg/m³ (default: iron)
 * @param heatCapacity - Rotor material heat capacity in J/kg/K (default: iron)
 * @returns Temperature rise in Kelvin
 */
export function temperatureRisePerLaunch(
  payloadMass: number,
  acceleration: number,
  rotorRadius: number,
  wallThickness: number,
  density: number = IRON_DENSITY,
  heatCapacity: number = IRON_HEAT_CAPACITY
): number {
  const circumference = 2 * Math.PI * rotorRadius;
  const crossSectionArea = circumference * wallThickness; // thin wall approximation

  // Heat energy = Force × relative_distance / mass
  // ΔT = (a_p × M_p) / (2πR × th × ρ × HC)
  return (acceleration * payloadMass) / (crossSectionArea * density * heatCapacity);
}

/**
 * Calculate cooling rate at a given temperature
 *
 * From equation (71):
 * dT/dt = -(ε × σ × T⁴) / (ρ_Fe × HC_Fe × th)
 *
 * Actually from the paper, accounting for background temp:
 * dT/dt = -(ε × σ × (T_r⁴ - T_s⁴)) / (ρ × HC × th)
 *
 * Where:
 * - ε = emissivity
 * - σ = Stefan-Boltzmann constant
 * - T_r = rotor temperature (K)
 * - T_s = background temperature (K)
 * - ρ = density
 * - HC = heat capacity
 * - th = wall thickness
 *
 * The factor of 2 for radiating from both sides of the tube is implicit
 * in the rotor geometry (heat radiates from outer surface).
 *
 * @param rotorTemp - Current rotor temperature in K
 * @param backgroundTemp - Background/sink temperature in K
 * @param wallThickness - Rotor wall thickness in meters
 * @param emissivity - Surface emissivity (default: 0.8 for oxidized iron)
 * @param density - Material density in kg/m³
 * @param heatCapacity - Heat capacity in J/kg/K
 * @returns Cooling rate in K/s (negative = cooling)
 */
export function coolingRate(
  rotorTemp: number,
  backgroundTemp: number,
  wallThickness: number,
  emissivity: number = IRON_EMISSIVITY,
  density: number = IRON_DENSITY,
  heatCapacity: number = IRON_HEAT_CAPACITY
): number {
  const radiatedPower =
    emissivity * STEFAN_BOLTZMANN * (Math.pow(rotorTemp, 4) - Math.pow(backgroundTemp, 4));
  return -radiatedPower / (density * heatCapacity * wallThickness);
}

/**
 * Calculate time to cool by a given temperature delta
 *
 * This integrates the cooling equation numerically since it's nonlinear.
 * Uses simple Euler integration.
 *
 * @param startTemp - Starting temperature in K
 * @param tempDrop - Temperature drop desired in K
 * @param backgroundTemp - Background temperature in K
 * @param wallThickness - Wall thickness in meters
 * @param emissivity - Surface emissivity
 * @param density - Material density in kg/m³
 * @param heatCapacity - Heat capacity in J/kg/K
 * @returns Time to cool in seconds
 */
export function coolingTime(
  startTemp: number,
  tempDrop: number,
  backgroundTemp: number,
  wallThickness: number,
  emissivity: number = IRON_EMISSIVITY,
  density: number = IRON_DENSITY,
  heatCapacity: number = IRON_HEAT_CAPACITY
): number {
  const targetTemp = startTemp - tempDrop;
  if (targetTemp <= backgroundTemp) {
    return Infinity; // Can never cool below background
  }

  let temp = startTemp;
  let time = 0;
  const dt = 0.1; // 100ms time step

  while (temp > targetTemp) {
    const rate = coolingRate(temp, backgroundTemp, wallThickness, emissivity, density, heatCapacity);
    temp += rate * dt; // rate is negative, so this decreases temp
    time += dt;

    // Safety check
    if (time > 10000) {
      return Infinity;
    }
  }

  return time;
}

/**
 * Calculate maximum launch rate based on thermal limits
 *
 * The rotor must cool down between launches. At higher temperatures,
 * cooling is faster (T⁴ radiation). The Lofstrom paper limits rotor
 * temp to 900K (below Curie point ~1000K for iron).
 *
 * @param payloadMass - Payload mass in kg
 * @param acceleration - Vehicle acceleration in m/s²
 * @param rotorRadius - Rotor radius in m
 * @param wallThickness - Rotor wall thickness in m
 * @param maxTemp - Maximum allowable rotor temperature in K (default: 900K)
 * @param ambientTemp - Background temperature in K (default: 250K for mesopause)
 * @param emissivity - Surface emissivity
 * @param density - Material density
 * @param heatCapacity - Heat capacity
 * @returns Maximum launch rate in vehicles per hour
 */
export function maxLaunchRate(
  payloadMass: number,
  acceleration: number,
  rotorRadius: number,
  wallThickness: number,
  maxTemp: number = 900,
  ambientTemp: number = 250,
  emissivity: number = IRON_EMISSIVITY,
  density: number = IRON_DENSITY,
  heatCapacity: number = IRON_HEAT_CAPACITY
): number {
  // Temperature rise per launch
  const deltaT = temperatureRisePerLaunch(
    payloadMass,
    acceleration,
    rotorRadius,
    wallThickness,
    density,
    heatCapacity
  );

  // Time to cool back down from max temp
  const coolTime = coolingTime(
    maxTemp,
    deltaT,
    ambientTemp,
    wallThickness,
    emissivity,
    density,
    heatCapacity
  );

  if (coolTime <= 0 || !isFinite(coolTime)) {
    return 0;
  }

  // Launches per hour
  return 3600 / coolTime;
}

/**
 * Calculate steady-state rotor temperature for a given launch rate
 *
 * At steady state, heat input equals heat output.
 * This uses numerical iteration to find the equilibrium temperature.
 *
 * @param launchRate - Launches per hour
 * @param payloadMass - Payload mass in kg
 * @param acceleration - Vehicle acceleration in m/s²
 * @param rotorRadius - Rotor radius in m
 * @param wallThickness - Rotor wall thickness in m
 * @param ambientTemp - Background temperature in K
 * @param emissivity - Surface emissivity
 * @param density - Material density
 * @param heatCapacity - Heat capacity
 * @returns Steady-state temperature in K
 */
export function steadyStateTemperature(
  launchRate: number,
  payloadMass: number,
  acceleration: number,
  rotorRadius: number,
  wallThickness: number,
  ambientTemp: number = 250,
  emissivity: number = IRON_EMISSIVITY,
  density: number = IRON_DENSITY,
  heatCapacity: number = IRON_HEAT_CAPACITY
): number {
  if (launchRate <= 0) {
    return ambientTemp;
  }

  // Heat input rate: deltaT per launch × launches per second × (ρ × HC × th)
  const deltaT = temperatureRisePerLaunch(
    payloadMass,
    acceleration,
    rotorRadius,
    wallThickness,
    density,
    heatCapacity
  );

  const heatInputRate = deltaT * (launchRate / 3600) * density * heatCapacity * wallThickness;

  // At steady state: heat input = radiative output
  // heatInputRate = ε × σ × (T⁴ - T_s⁴)
  // Solve for T

  // T⁴ = heatInputRate / (ε × σ) + T_s⁴
  const t4 = heatInputRate / (emissivity * STEFAN_BOLTZMANN) + Math.pow(ambientTemp, 4);

  return Math.pow(t4, 0.25);
}
