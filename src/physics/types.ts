// Type definitions for the launch loop calculator

export interface CelestialBody {
  name: string;
  mass: number; // kg
  radius: number; // m (equatorial)
  rotationPeriod: number; // seconds (sidereal)
  surfaceGravity: number; // m/s² (derived: GM/R²)
  mu: number; // gravitational parameter GM (m³/s²) - derived
}

export interface AtmosphericParams {
  surfacePressure: number; // Pa
  surfaceTemperature: number; // K
  meanMolecularWeight: number; // kg/mol
  surfaceDensity: number; // kg/m³ (derived from ideal gas law)
  scaleHeight: number; // m (derived: RT/Mg)
}

export interface LoopGeometry {
  deckAltitude: number; // m - altitude of launch track
  accelerationPathLength: number; // m - length of acceleration track
  inclineAngle: number; // radians
  inclineLength: number; // m - along-slope length of inclines
  inclineHorizontalExtent: number; // m
  deflectorRadius: number; // m - radius of 180° turn deflectors
  totalRotorLength: number; // m - total rotor path (loop circumference)
}

export interface RotorParams {
  velocity: number; // m/s - rotor velocity (typically 12-14 km/s)
  massPerLength: number; // kg/m
  radius: number; // m - rotor tube radius
  thickness: number; // m - rotor tube wall thickness
}

export interface TrackParams {
  massPerLength: number; // kg/m
}

export interface PayloadParams {
  mass: number; // kg
  launchVelocity: number; // m/s - target velocity at release
  acceleration: number; // m/s² - launch acceleration (typically 3g = 30 m/s²)
}

export interface ThermalParams {
  maxRotorTemp: number; // K - max allowable rotor temperature
  ambientTemp: number; // K - radiative sink temperature (space ~3K, but effectively ~200-300K from structure)
}

export interface PowerParams {
  deflectorMagnetPower: number; // W - standby power for deflector magnets
  trackMagnetPower: number; // W - standby power for track magnets
  dragCompensationPower: number; // W - power to overcome atmospheric drag
}

export interface LoopSystemParams {
  body: CelestialBody;
  atmosphere: AtmosphericParams;
  geometry: LoopGeometry;
  rotor: RotorParams;
  track: TrackParams;
  payload: PayloadParams;
  thermal: ThermalParams;
  power: PowerParams;
}

export interface DerivedResults {
  // Orbital mechanics
  orbitalVelocityAtDeck: number; // m/s
  escapeVelocityAtDeck: number; // m/s
  surfaceRelativeVelocity: number; // m/s
  rotationalBoost: number; // m/s - eastward velocity from planet rotation

  // Geometry
  atmosphericDensityAtDeck: number; // kg/m³

  // Mass scaling
  rotorMassPerLength: number; // kg/m
  trackMassPerLength: number; // kg/m
  trackToRotorRatio: number; // dimensionless

  // Thermal
  tempRisePerLaunch: number; // K
  coolingTime: number; // s - time to radiate away heat
  maxLaunchRate: number; // vehicles/hour

  // Power
  standbyPower: number; // W
  peakLaunchPower: number; // W
  rotorKineticEnergyDelta: number; // J - energy removed from rotor per launch

  // System totals
  totalRotorMass: number; // kg
  totalTrackMass: number; // kg
  totalSystemMass: number; // kg
}

export interface ValidationResult {
  name: string;
  actual: number;
  expected?: number;
  tolerance?: number;
  min?: number;
  max?: number;
  unit: string;
  passed: boolean;
}
