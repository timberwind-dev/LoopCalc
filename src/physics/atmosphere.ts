// Atmospheric model for launch loop calculations
// Uses isothermal barometric formula: ρ(h) = ρ₀ × exp(-h/H)
// where H = RT/(Mg) is the scale height

import { R_GAS } from './constants.ts';
import type { AtmosphericParams } from './types.ts';

/**
 * Calculate scale height for an atmosphere
 * H = RT / (Mg)
 *
 * @param temperature - Temperature in K
 * @param meanMolecularWeight - Mean molecular weight in kg/mol
 * @param surfaceGravity - Surface gravity in m/s²
 * @returns Scale height in meters
 */
export function scaleHeight(
  temperature: number,
  meanMolecularWeight: number,
  surfaceGravity: number
): number {
  return (R_GAS * temperature) / (meanMolecularWeight * surfaceGravity);
}

/**
 * Calculate atmospheric density at a given altitude using isothermal approximation
 * ρ(h) = ρ₀ × exp(-h/H)
 *
 * @param altitude - Altitude above surface in meters
 * @param surfaceDensity - Density at surface in kg/m³
 * @param H - Scale height in meters
 * @returns Density in kg/m³
 */
export function atmosphericDensity(
  altitude: number,
  surfaceDensity: number,
  H: number
): number {
  if (altitude < 0) {
    throw new Error('Altitude cannot be negative');
  }
  return surfaceDensity * Math.exp(-altitude / H);
}

/**
 * Calculate altitude for a target atmospheric density (inverse of atmosphericDensity)
 * h = -H × ln(ρ/ρ₀)
 *
 * @param targetDensity - Target density in kg/m³
 * @param surfaceDensity - Density at surface in kg/m³
 * @param H - Scale height in meters
 * @returns Altitude in meters
 */
export function altitudeForDensity(
  targetDensity: number,
  surfaceDensity: number,
  H: number
): number {
  if (targetDensity <= 0 || surfaceDensity <= 0) {
    throw new Error('Density must be positive');
  }
  if (targetDensity > surfaceDensity) {
    throw new Error('Target density cannot exceed surface density');
  }
  return -H * Math.log(targetDensity / surfaceDensity);
}

/**
 * Calculate surface density from pressure and temperature using ideal gas law
 * ρ = PM / (RT)
 *
 * @param pressure - Pressure in Pa
 * @param temperature - Temperature in K
 * @param meanMolecularWeight - Mean molecular weight in kg/mol
 * @returns Density in kg/m³
 */
export function surfaceDensityFromPressure(
  pressure: number,
  temperature: number,
  meanMolecularWeight: number
): number {
  return (pressure * meanMolecularWeight) / (R_GAS * temperature);
}

/**
 * Create complete atmospheric parameters from basic inputs
 */
export function createAtmosphericParams(
  surfacePressure: number,
  surfaceTemperature: number,
  meanMolecularWeight: number,
  surfaceGravity: number
): AtmosphericParams {
  const density = surfaceDensityFromPressure(
    surfacePressure,
    surfaceTemperature,
    meanMolecularWeight
  );
  const H = scaleHeight(surfaceTemperature, meanMolecularWeight, surfaceGravity);

  return {
    surfacePressure,
    surfaceTemperature,
    meanMolecularWeight,
    surfaceDensity: density,
    scaleHeight: H,
  };
}

/**
 * Find deck altitude where atmospheric density reaches target
 * Lofstrom paper uses ρ = 1.9×10⁻⁵ kg/m³ at 80km for Earth
 */
export function findDeckAltitude(
  targetDensity: number,
  atmosphere: AtmosphericParams
): number {
  return altitudeForDensity(
    targetDensity,
    atmosphere.surfaceDensity,
    atmosphere.scaleHeight
  );
}
