// Ground truth validation for launch loop physics calculations
// Tests against values from the Lofstrom paper

import { calculate } from './calculator.ts';
import { EARTH_REFERENCE } from './presets/defaults.ts';
import type { ValidationResult } from './physics/types.ts';

/**
 * Validation test definition
 */
interface ValidationTest {
  name: string;
  getValue: () => number;
  expected?: number;
  tolerance?: number;
  min?: number;
  max?: number;
  unit: string;
}

/**
 * Run a single validation test
 */
function runTest(test: ValidationTest): ValidationResult {
  const actual = test.getValue();
  let passed: boolean;

  if (test.expected !== undefined && test.tolerance !== undefined) {
    // Absolute tolerance test
    passed = Math.abs(actual - test.expected) <= test.tolerance;
  } else if (test.min !== undefined && test.max !== undefined) {
    // Range test
    passed = actual >= test.min && actual <= test.max;
  } else if (test.min !== undefined) {
    // Minimum threshold
    passed = actual >= test.min;
  } else if (test.max !== undefined) {
    // Maximum threshold
    passed = actual <= test.max;
  } else {
    passed = false; // Invalid test definition
  }

  return {
    name: test.name,
    actual,
    expected: test.expected,
    tolerance: test.tolerance,
    min: test.min,
    max: test.max,
    unit: test.unit,
    passed,
  };
}

/**
 * Define all validation tests against Lofstrom paper values
 */
function getValidationTests(): ValidationTest[] {
  // Calculate results for Earth reference design
  const results = calculate(EARTH_REFERENCE);

  return [
    // === GEOMETRY ===
    {
      name: 'Deck altitude',
      getValue: () => results.deckAltitude / 1000, // Convert to km
      expected: 80,
      tolerance: 5, // ±5 km
      unit: 'km',
    },
    {
      name: 'Acceleration path length',
      getValue: () => results.accelerationPath / 1000, // Convert to km
      expected: 1838, // Calculated: 10500² / (2 × 30) = 1,837,500 m
      tolerance: 200, // Paper says ~2000 km, our calc is more precise
      unit: 'km',
    },
    {
      name: 'Deflector radius',
      getValue: () => results.deflectorRadius / 1000, // Convert to km
      expected: 14,
      tolerance: 2,
      unit: 'km',
    },

    // === ORBITAL MECHANICS ===
    {
      name: 'Orbital velocity at 80 km',
      getValue: () => results.orbitalVelocityAtDeck,
      expected: 7846, // sqrt(GM/r) for Earth at 80 km
      tolerance: 100,
      unit: 'm/s',
    },
    {
      name: 'Rotational boost (equatorial)',
      getValue: () => results.rotationalBoost,
      expected: 465, // Earth equatorial rotation ~465 m/s
      tolerance: 10,
      unit: 'm/s',
    },

    // === MASS SCALING ===
    {
      name: 'Rotor mass per length',
      getValue: () => results.rotorMassPerLength,
      expected: 3.0, // Paper: 3 kg/m
      tolerance: 0.5,
      unit: 'kg/m',
    },
    {
      name: 'Track mass per length',
      getValue: () => results.trackMassPerLength,
      min: 5.0, // Paper: 7.1 kg/m, but depends on exact velocities
      max: 9.0,
      unit: 'kg/m',
    },
    {
      name: 'Track-to-rotor mass ratio',
      getValue: () => results.trackToRotorRatio,
      min: 2.0, // Paper: ratio ~2.37-2.57
      max: 3.5,
      unit: 'ratio',
    },

    // === THERMAL ===
    {
      name: 'Temperature rise per launch',
      getValue: () => results.tempRisePerLaunch,
      expected: 84, // Paper: 84K for 5-ton vehicle
      tolerance: 20, // Some variation expected from formula differences
      unit: 'K',
    },
    {
      name: 'Max launch rate (thermal limit)',
      getValue: () => results.maxLaunchRatePerHour,
      min: 60, // Paper: ~80 vehicles/hour
      max: 100,
      unit: 'veh/hr',
    },

    // === POWER ===
    {
      name: 'Rotor velocity drop',
      getValue: () => results.rotorVelocityDrop,
      min: 3.0, // Paper: 3.6 m/s at start
      max: 5.0,
      unit: 'm/s',
    },
    {
      name: 'Peak launch power',
      getValue: () => results.peakPower / 1e9, // Convert to GW
      min: 1.5, // Paper: 2.1 GW
      max: 3.0,
      unit: 'GW',
    },

    // === MASS TOTALS ===
    {
      name: 'Total rotor mass',
      getValue: () => results.massBreakdown.rotor / 1e6, // Convert to kt
      min: 10, // Paper: ~15,600 metric tons
      max: 25,
      unit: 'kt',
    },
  ];
}

/**
 * Run all validation tests
 * @returns Array of validation results and overall pass/fail
 */
export function validateGroundTruth(): {
  results: ValidationResult[];
  allPassed: boolean;
} {
  const tests = getValidationTests();
  const results = tests.map(runTest);
  const allPassed = results.every((r) => r.passed);

  return { results, allPassed };
}

/**
 * Format validation results for console output
 */
export function formatValidationResults(
  results: ValidationResult[],
  allPassed: boolean
): string {
  const lines: string[] = [
    '🔬 Ground Truth Validation',
    '══════════════════════════════════════════════════════',
  ];

  for (const result of results) {
    const icon = result.passed ? '✅' : '❌';
    const actualStr =
      typeof result.actual === 'number' ? result.actual.toFixed(2) : String(result.actual);

    let expectation: string;
    if (result.expected !== undefined && result.tolerance !== undefined) {
      expectation = `${result.expected} ±${result.tolerance}`;
    } else if (result.min !== undefined && result.max !== undefined) {
      expectation = `${result.min}–${result.max}`;
    } else if (result.min !== undefined) {
      expectation = `≥${result.min}`;
    } else if (result.max !== undefined) {
      expectation = `≤${result.max}`;
    } else {
      expectation = '?';
    }

    lines.push(
      `${icon} ${result.name}: ${actualStr} ${result.unit} (expected: ${expectation})`
    );
  }

  lines.push('══════════════════════════════════════════════════════');

  if (allPassed) {
    lines.push('✅ All ground truth tests passed');
  } else {
    lines.push('⚠️  GROUND TRUTH VALIDATION FAILED — do not commit');
  }

  return lines.join('\n');
}

/**
 * Run validation and log to console
 */
export function runValidation(): boolean {
  const { results, allPassed } = validateGroundTruth();
  console.log(formatValidationResults(results, allPassed));
  return allPassed;
}
