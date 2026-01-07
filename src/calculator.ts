// Main calculator engine - orchestrates all physics calculations
// Takes user inputs and produces complete derived results

import {
  findDeckAltitude,
  orbitalVelocity,
  escapeVelocity,
  surfaceRelativeVelocity,
  rotationalBoost,
  accelerationPathLength,
  deflectorRadius,
  inclineGeometry,
  totalRotorPathLength,
  degreesToRadians,
  rotorMassPerLength,
  trackMassPerLength,
  trackToRotorRatio,
  temperatureRisePerLaunch,
  coolingTime,
  maxLaunchRate,
  rotorEnergyPerLaunch,
  rotorVelocityDrop,
  peakLaunchPower,
  standbyPower,
  calculateMassBreakdown,
} from './physics/index.ts';

import type {
  CelestialBody,
  AtmosphericParams,
  LoopGeometry,
  RotorParams,
  TrackParams,
} from './physics/types.ts';

import type { UserInputs, Preset } from './presets/defaults.ts';

/**
 * Complete calculation results
 */
export interface CalculationResults {
  // Input echo
  inputs: UserInputs;
  body: CelestialBody;
  atmosphere: AtmosphericParams | null;

  // Geometry
  deckAltitude: number; // m
  accelerationPath: number; // m
  deflectorRadius: number; // m
  inclineLength: number; // m
  inclineHorizontalExtent: number; // m
  totalRotorPath: number; // m

  // Orbital mechanics
  orbitalVelocityAtDeck: number; // m/s
  escapeVelocityAtDeck: number; // m/s
  surfaceRelativeVelocity: number; // m/s
  rotationalBoost: number; // m/s

  // Mass scaling
  rotorMassPerLength: number; // kg/m
  trackMassPerLength: number; // kg/m
  trackToRotorRatio: number;

  // Thermal
  tempRisePerLaunch: number; // K
  coolingTimeSeconds: number; // s
  maxLaunchRatePerHour: number;

  // Power
  rotorEnergyPerLaunch: number; // J
  rotorVelocityDrop: number; // m/s
  peakPower: number; // W
  standbyPower: number; // W

  // Mass totals
  massBreakdown: {
    rotor: number;
    track: number;
    inclineSheath: number;
    stations: number;
    cables: number;
    deflectors: number;
    total: number;
  };

  // Atmospheric
  atmosphericDensityAtDeck: number; // kg/m³
}

/**
 * Calculate all derived values from user inputs
 */
export function calculate(preset: Preset): CalculationResults {
  const { body, atmosphere, inputs } = preset;

  // === GEOMETRY ===

  // Deck altitude (where atmosphere thins enough)
  let deckAltitude: number;
  let atmosphericDensityAtDeck: number;

  if (atmosphere && inputs.targetAtmosphericDensity > 0) {
    deckAltitude = findDeckAltitude(inputs.targetAtmosphericDensity, atmosphere);
    atmosphericDensityAtDeck = inputs.targetAtmosphericDensity;
  } else {
    // Airless body - deck is at surface
    deckAltitude = 0;
    atmosphericDensityAtDeck = 0;
  }

  // Acceleration path length
  const accelPath = accelerationPathLength(inputs.launchVelocity, inputs.acceleration);

  // Deflector radius
  const deflRadius = deflectorRadius(inputs.rotorVelocity, inputs.maxDeflectorAcceleration);

  // Incline geometry
  let inclineLen: number;
  let inclineHoriz: number;

  if (deckAltitude > 0 && inputs.inclineAngle > 0) {
    const incline = inclineGeometry(deckAltitude, degreesToRadians(inputs.inclineAngle));
    inclineLen = incline.length;
    inclineHoriz = incline.horizontalExtent;
  } else {
    inclineLen = 0;
    inclineHoriz = 0;
  }

  // Total rotor path
  const rotorPath = totalRotorPathLength(inclineLen, deflRadius, accelPath);

  // === ORBITAL MECHANICS ===
  const vOrbital = orbitalVelocity(deckAltitude, body);
  const vEscape = escapeVelocity(deckAltitude, body);
  const vSurfaceRel = surfaceRelativeVelocity(deckAltitude, body);
  const vRotBoost = rotationalBoost(body);

  // === MASS SCALING ===
  const rotorMass = rotorMassPerLength(
    inputs.payloadMass,
    inputs.maxDeflection,
    body.surfaceGravity,
    vOrbital,
    inputs.kappa
  );

  const trackMass = trackMassPerLength(rotorMass, inputs.rotorVelocity, vOrbital);
  const massRatio = trackToRotorRatio(inputs.rotorVelocity, vOrbital);

  // === THERMAL ===
  const tempRise = temperatureRisePerLaunch(
    inputs.payloadMass,
    inputs.acceleration,
    inputs.rotorRadius,
    inputs.rotorWallThickness
  );

  const coolTime = coolingTime(
    inputs.maxRotorTemp,
    tempRise,
    inputs.ambientTemp,
    inputs.rotorWallThickness
  );

  const maxRate = maxLaunchRate(
    inputs.payloadMass,
    inputs.acceleration,
    inputs.rotorRadius,
    inputs.rotorWallThickness,
    inputs.maxRotorTemp,
    inputs.ambientTemp
  );

  // === POWER ===
  const energyPerLaunch = rotorEnergyPerLaunch(
    inputs.payloadMass,
    inputs.launchVelocity,
    inputs.rotorVelocity
  );

  const velocityDrop = rotorVelocityDrop(
    inputs.payloadMass,
    inputs.acceleration,
    rotorMass,
    inputs.rotorVelocity
  );

  const peakPwr = peakLaunchPower(rotorMass, inputs.rotorVelocity, velocityDrop);
  const standbyPwr = standbyPower(accelPath, deflRadius);

  // === MASS BREAKDOWN ===
  const geometry: LoopGeometry = {
    deckAltitude,
    accelerationPathLength: accelPath,
    inclineAngle: degreesToRadians(inputs.inclineAngle),
    inclineLength: inclineLen,
    inclineHorizontalExtent: inclineHoriz,
    deflectorRadius: deflRadius,
    totalRotorLength: rotorPath,
  };

  const rotorParams: RotorParams = {
    velocity: inputs.rotorVelocity,
    massPerLength: rotorMass,
    radius: inputs.rotorRadius,
    thickness: inputs.rotorWallThickness,
  };

  const trackParams: TrackParams = {
    massPerLength: trackMass,
  };

  const massBreakdown = calculateMassBreakdown(geometry, rotorParams, trackParams);

  return {
    inputs,
    body,
    atmosphere,

    // Geometry
    deckAltitude,
    accelerationPath: accelPath,
    deflectorRadius: deflRadius,
    inclineLength: inclineLen,
    inclineHorizontalExtent: inclineHoriz,
    totalRotorPath: rotorPath,

    // Orbital
    orbitalVelocityAtDeck: vOrbital,
    escapeVelocityAtDeck: vEscape,
    surfaceRelativeVelocity: vSurfaceRel,
    rotationalBoost: vRotBoost,

    // Mass scaling
    rotorMassPerLength: rotorMass,
    trackMassPerLength: trackMass,
    trackToRotorRatio: massRatio,

    // Thermal
    tempRisePerLaunch: tempRise,
    coolingTimeSeconds: coolTime,
    maxLaunchRatePerHour: maxRate,

    // Power
    rotorEnergyPerLaunch: energyPerLaunch,
    rotorVelocityDrop: velocityDrop,
    peakPower: peakPwr,
    standbyPower: standbyPwr,

    // Mass
    massBreakdown,

    // Atmospheric
    atmosphericDensityAtDeck,
  };
}
