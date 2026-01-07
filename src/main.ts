// Main entry point for LoopCalc
// Initializes UI, connects inputs to calculator, runs validation

import { calculate, type CalculationResults } from './calculator.ts';
import { getPreset, getDefaultPreset, type Preset, type UserInputs } from './presets/index.ts';
import { validateGroundTruth, formatValidationResults } from './validation.ts';

// === DOM Element References ===
const elements = {
  // Preset selector
  presetSelect: document.getElementById('preset-select') as HTMLSelectElement,

  // Input elements
  payloadMass: document.getElementById('payload-mass') as HTMLInputElement,
  launchVelocity: document.getElementById('launch-velocity') as HTMLInputElement,
  acceleration: document.getElementById('acceleration') as HTMLInputElement,
  rotorVelocity: document.getElementById('rotor-velocity') as HTMLInputElement,
  rotorRadius: document.getElementById('rotor-radius') as HTMLInputElement,
  rotorThickness: document.getElementById('rotor-thickness') as HTMLInputElement,
  targetDensity: document.getElementById('target-density') as HTMLInputElement,
  inclineAngle: document.getElementById('incline-angle') as HTMLInputElement,
  deflectorAccel: document.getElementById('deflector-accel') as HTMLInputElement,
  maxTemp: document.getElementById('max-temp') as HTMLInputElement,
  ambientTemp: document.getElementById('ambient-temp') as HTMLInputElement,
  maxDeflection: document.getElementById('max-deflection') as HTMLInputElement,
  kappa: document.getElementById('kappa') as HTMLInputElement,

  // Result elements
  deckAltitude: document.getElementById('result-deck-altitude') as HTMLSpanElement,
  accelPath: document.getElementById('result-accel-path') as HTMLSpanElement,
  deflectorRadius: document.getElementById('result-deflector-radius') as HTMLSpanElement,
  inclineLength: document.getElementById('result-incline-length') as HTMLSpanElement,
  rotorPath: document.getElementById('result-rotor-path') as HTMLSpanElement,
  orbitalVel: document.getElementById('result-orbital-vel') as HTMLSpanElement,
  escapeVel: document.getElementById('result-escape-vel') as HTMLSpanElement,
  rotBoost: document.getElementById('result-rot-boost') as HTMLSpanElement,
  rotorMass: document.getElementById('result-rotor-mass') as HTMLSpanElement,
  trackMass: document.getElementById('result-track-mass') as HTMLSpanElement,
  massRatio: document.getElementById('result-mass-ratio') as HTMLSpanElement,
  tempRise: document.getElementById('result-temp-rise') as HTMLSpanElement,
  coolingTime: document.getElementById('result-cooling-time') as HTMLSpanElement,
  maxRate: document.getElementById('result-max-rate') as HTMLSpanElement,
  velocityDrop: document.getElementById('result-velocity-drop') as HTMLSpanElement,
  peakPower: document.getElementById('result-peak-power') as HTMLSpanElement,
  standbyPower: document.getElementById('result-standby-power') as HTMLSpanElement,
  totalRotor: document.getElementById('result-total-rotor') as HTMLSpanElement,
  totalTrack: document.getElementById('result-total-track') as HTMLSpanElement,
  stations: document.getElementById('result-stations') as HTMLSpanElement,
  systemTotal: document.getElementById('result-system-total') as HTMLSpanElement,

  // Validation status
  validationStatus: document.getElementById('validation-status') as HTMLDivElement,
};

// === State ===
let currentPreset: Preset = getDefaultPreset();

// === Utility Functions ===
function formatNumber(value: number, decimals: number = 2): string {
  if (!isFinite(value)) return '—';
  if (Math.abs(value) < 0.001 && value !== 0) {
    return value.toExponential(decimals);
  }
  return value.toFixed(decimals);
}

// === Input/Output Binding ===
function readInputs(): UserInputs {
  return {
    bodyName: currentPreset.inputs.bodyName,
    payloadMass: parseFloat(elements.payloadMass.value) || 0,
    launchVelocity: parseFloat(elements.launchVelocity.value) || 0,
    acceleration: parseFloat(elements.acceleration.value) || 0,
    rotorVelocity: parseFloat(elements.rotorVelocity.value) || 0,
    rotorRadius: parseFloat(elements.rotorRadius.value) || 0,
    rotorWallThickness: parseFloat(elements.rotorThickness.value) || 0,
    targetAtmosphericDensity: parseFloat(elements.targetDensity.value) || 0,
    inclineAngle: parseFloat(elements.inclineAngle.value) || 0,
    maxDeflectorAcceleration: parseFloat(elements.deflectorAccel.value) || 0,
    maxRotorTemp: parseFloat(elements.maxTemp.value) || 0,
    ambientTemp: parseFloat(elements.ambientTemp.value) || 0,
    maxDeflection: parseFloat(elements.maxDeflection.value) || 0,
    kappa: parseFloat(elements.kappa.value) || 0.5,
  };
}

function writeInputs(inputs: UserInputs): void {
  elements.payloadMass.value = String(inputs.payloadMass);
  elements.launchVelocity.value = String(inputs.launchVelocity);
  elements.acceleration.value = String(inputs.acceleration);
  elements.rotorVelocity.value = String(inputs.rotorVelocity);
  elements.rotorRadius.value = String(inputs.rotorRadius);
  elements.rotorThickness.value = String(inputs.rotorWallThickness);
  elements.targetDensity.value = String(inputs.targetAtmosphericDensity);
  elements.inclineAngle.value = String(inputs.inclineAngle);
  elements.deflectorAccel.value = String(inputs.maxDeflectorAcceleration);
  elements.maxTemp.value = String(inputs.maxRotorTemp);
  elements.ambientTemp.value = String(inputs.ambientTemp);
  elements.maxDeflection.value = String(inputs.maxDeflection);
  elements.kappa.value = String(inputs.kappa);
}

function writeResults(results: CalculationResults): void {
  // Geometry (convert to km)
  elements.deckAltitude.textContent = formatNumber(results.deckAltitude / 1000, 1);
  elements.accelPath.textContent = formatNumber(results.accelerationPath / 1000, 0);
  elements.deflectorRadius.textContent = formatNumber(results.deflectorRadius / 1000, 1);
  elements.inclineLength.textContent = formatNumber(results.inclineLength / 1000, 0);
  elements.rotorPath.textContent = formatNumber(results.totalRotorPath / 1000, 0);

  // Orbital mechanics
  elements.orbitalVel.textContent = formatNumber(results.orbitalVelocityAtDeck, 0);
  elements.escapeVel.textContent = formatNumber(results.escapeVelocityAtDeck, 0);
  elements.rotBoost.textContent = formatNumber(results.rotationalBoost, 0);

  // Mass scaling
  elements.rotorMass.textContent = formatNumber(results.rotorMassPerLength, 2);
  elements.trackMass.textContent = formatNumber(results.trackMassPerLength, 2);
  elements.massRatio.textContent = formatNumber(results.trackToRotorRatio, 2);

  // Thermal
  elements.tempRise.textContent = formatNumber(results.tempRisePerLaunch, 0);
  elements.coolingTime.textContent = formatNumber(results.coolingTimeSeconds, 0);
  elements.maxRate.textContent = formatNumber(results.maxLaunchRatePerHour, 0);

  // Power
  elements.velocityDrop.textContent = formatNumber(results.rotorVelocityDrop, 1);
  elements.peakPower.textContent = formatNumber(results.peakPower / 1e9, 2);
  elements.standbyPower.textContent = formatNumber(results.standbyPower / 1e6, 0);

  // Mass totals (convert to kilotons)
  elements.totalRotor.textContent = formatNumber(results.massBreakdown.rotor / 1e6, 1);
  elements.totalTrack.textContent = formatNumber(results.massBreakdown.track / 1e6, 1);
  elements.stations.textContent = formatNumber(results.massBreakdown.stations / 1e6, 1);
  elements.systemTotal.textContent = formatNumber(results.massBreakdown.total / 1e6, 1);
}

// === Calculation Trigger ===
function recalculate(): void {
  const inputs = readInputs();

  // Update current preset with new inputs
  const preset: Preset = {
    ...currentPreset,
    inputs,
  };

  try {
    const results = calculate(preset);
    writeResults(results);
  } catch (error) {
    console.error('Calculation error:', error);
  }
}

// === Preset Loading ===
function loadPreset(presetId: string): void {
  const preset = getPreset(presetId);
  if (!preset) {
    console.warn(`Unknown preset: ${presetId}`);
    return;
  }

  currentPreset = preset;
  writeInputs(preset.inputs);
  recalculate();
}

// === Validation ===
function runValidation(): void {
  const { results, allPassed } = validateGroundTruth();

  // Log detailed results to console
  console.log(formatValidationResults(results, allPassed));

  // Update status indicator
  if (allPassed) {
    elements.validationStatus.textContent = '✅ Validation: All tests passed';
    elements.validationStatus.className = 'validation-status passed';
  } else {
    const failCount = results.filter((r) => !r.passed).length;
    elements.validationStatus.textContent = `⚠️ Validation: ${failCount} test(s) failed`;
    elements.validationStatus.className = 'validation-status failed';
  }
}

// === Event Listeners ===
function setupEventListeners(): void {
  // Preset selector
  elements.presetSelect.addEventListener('change', (e) => {
    const target = e.target as HTMLSelectElement;
    loadPreset(target.value);
  });

  // All inputs trigger recalculation
  const inputElements = [
    elements.payloadMass,
    elements.launchVelocity,
    elements.acceleration,
    elements.rotorVelocity,
    elements.rotorRadius,
    elements.rotorThickness,
    elements.targetDensity,
    elements.inclineAngle,
    elements.deflectorAccel,
    elements.maxTemp,
    elements.ambientTemp,
    elements.maxDeflection,
    elements.kappa,
  ];

  for (const input of inputElements) {
    input.addEventListener('input', recalculate);
    input.addEventListener('change', recalculate);
  }
}

// === Initialization ===
function init(): void {
  console.log('🚀 LoopCalc initializing...');

  // Setup event listeners
  setupEventListeners();

  // Load default preset
  loadPreset('earth-reference');

  // Run validation
  runValidation();

  console.log('✅ LoopCalc ready');
}

// Run on DOM ready
document.addEventListener('DOMContentLoaded', init);
