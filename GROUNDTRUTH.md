# GROUNDTRUTH.md

Ground truth validation for physics calculations. This file defines what "correct" looks like.

---

> **Project Setup:** At project start, replace the example benchmarks below with values specific to your calculator/simulator. Keep the structure; swap the physics.

---

## Purpose

Calculators and simulators drift. A refactor here, an optimization there, and suddenly your physics are returning nonsense. This file provides:

1. **Benchmark values** with sources — known-correct results we can test against
2. **Validation tolerances** — how close is close enough
3. **Runtime validation** — automatic checks on boot
4. **Manual spot-checks** — sanity tests for AAR verification

CLAUDE.md references this file during system health verification. If ground truth fails, don't commit.

---

## Benchmark Values

*Each benchmark should have: test case, expected result, tolerance, source citation.*

> **Template:** Copy a category section, rename it, populate with your domain's values.

### [Category Name] — EXAMPLE: Orbital Mechanics

> *Replace with your project's primary physics domain*

| Test Case | Expected | Tolerance | Source |
|-----------|----------|-----------|--------|
| Earth synchronous orbit altitude | 35,786 km | ±10 km | Orbital mechanics (μ/ω²)^(1/3) - R |
| Earth escape velocity (surface) | 11.186 km/s | ±0.01 km/s | √(2μ/R) |
| Earth orbital velocity (LEO 400km) | 7.67 km/s | ±0.05 km/s | √(μ/r) |

### [Category Name] — EXAMPLE: Tether Physics

> *Replace with your project's secondary physics domain*

| Test Case | Expected | Tolerance | Source |
|-----------|----------|-----------|--------|
| Taper ratio, no safety factor | 1.5 – 2.0 | range | Edwards NIAC Phase II, p.43 |
| Taper ratio, 2× safety factor | 2.5 – 5.0 | range | Derived: τ² relationship |
| Characteristic length L_c (no safety) | 7,843 km | ±100 km | σ/(ρ·g₀) |

### [Category Name] — EXAMPLE: Derived Dynamics

> *Replace with project-specific derived quantities*

| Test Case | Expected | Tolerance | Source |
|-----------|----------|-----------|--------|
| Tip velocity @ 100,000 km (Earth) | 7.76 km/s | ±0.1 km/s | ω·r |
| v∞ @ 100,000 km (Earth) | ~4.9 km/s | ±0.2 km/s | √(v² - v_esc²) |
| Mars transfer v∞ requirement | > 2.9 km/s | minimum | Hohmann transfer |

### Edge Cases (Graceful Failure)

> *Every project should define how impossible/extreme inputs behave*

| Test Case | Expected Behavior | Notes |
|-----------|-------------------|-------|
| [Impossible configuration] | Display "not feasible", no NaN | *Example: Earth + Steel tether → taper > 10^100* |
| [Zero/empty input] | Return base values, no division errors | |
| [Negative inputs] | Clamp or error state, never proceed | |
| [Extreme but valid] | Calculate correctly, maybe warn user | |

---

## Validation Tolerances

Different value types need different tolerance approaches:

| Type | Tolerance Strategy | Example |
|------|-------------------|---------|
| Large distances | Absolute (±10 km, ±100 km) | Orbital altitudes |
| Velocities | Relative (±1%) or absolute (±0.1 km/s) | Orbital/tip velocity |
| Ratios | Range bounds | Taper ratio 1.5–2.0 |
| Dimensionless | Relative (±1%) | Efficiency factors |
| Times | Relative (±5%) | Transit durations |
| Temperatures | Absolute (±1 K) or relative (±1%) | Atmospheric models |
| Pressures | Relative (±1–5%) | Atmospheric models |
| Small quantities | Relative (±1–5%) | Densities, concentrations |

**On precision:** These calculators target "educational accuracy"—close enough to build intuition, not close enough to fly a mission. A 1% error in most values is fine. A 50% error means the physics are broken.

---

## Runtime Validation

The application should run `validateGroundTruth()` on `DOMContentLoaded`.

### Template Implementation

```javascript
function validateGroundTruth() {
  const tests = [
    // === ABSOLUTE TOLERANCE TEST ===
    // Use when you have a specific expected value
    {
      name: "Test name here",
      fn: () => yourCalculationFunction(params),
      expected: 35786,      // Known-correct value
      tolerance: 10,        // ± acceptable error
      unit: "km"
    },
    
    // === RANGE TEST ===
    // Use when correct answer falls within a range
    {
      name: "Test name here",
      fn: () => yourCalculationFunction(params),
      min: 1.5,             // Lower bound (inclusive)
      max: 2.0,             // Upper bound (inclusive)
      unit: "ratio"
    },
    
    // === MINIMUM THRESHOLD TEST ===
    // Use when value must exceed a threshold
    {
      name: "Test name here",
      fn: () => yourCalculationFunction(params),
      min: 2.9,             // Must be at least this
      unit: "km/s"
    },
    
    // === MAXIMUM THRESHOLD TEST ===
    // Use when value must stay below a threshold
    {
      name: "Test name here",
      fn: () => yourCalculationFunction(params),
      max: 100,             // Must be at most this
      unit: "kg"
    },
    
    // === BOOLEAN/EXISTENCE TEST ===
    // Use for pass/fail conditions
    {
      name: "Test name here",
      fn: () => yourCalculationFunction(params),
      expected: true,       // or false, or specific value
      tolerance: 0,         // Exact match
      unit: "bool"
    }
  ];

  let allPassed = true;
  
  console.log("🔬 Ground Truth Validation");
  console.log("==========================");
  
  tests.forEach(test => {
    const result = test.fn();
    let passed;
    let expectation;
    
    if (test.expected !== undefined && test.tolerance !== undefined) {
      // Absolute tolerance test
      passed = Math.abs(result - test.expected) <= test.tolerance;
      expectation = `${test.expected} ±${test.tolerance}`;
    } else if (test.min !== undefined && test.max !== undefined) {
      // Range test
      passed = result >= test.min && result <= test.max;
      expectation = `${test.min}–${test.max}`;
    } else if (test.min !== undefined) {
      // Minimum threshold
      passed = result >= test.min;
      expectation = `≥ ${test.min}`;
    } else if (test.max !== undefined) {
      // Maximum threshold
      passed = result <= test.max;
      expectation = `≤ ${test.max}`;
    }
    
    const icon = passed ? "✅" : "❌";
    const resultStr = typeof result === 'number' ? result.toFixed(4) : result;
    console.log(`${icon} ${test.name}: ${resultStr} ${test.unit} (expected: ${expectation})`);
    
    if (!passed) {
      allPassed = false;
    }
  });
  
  console.log("==========================");
  if (!allPassed) {
    console.error("⚠️ GROUND TRUTH VALIDATION FAILED — do not commit");
  } else {
    console.log("✅ All ground truth tests passed");
  }
  
  return allPassed;
}

// Run on load
document.addEventListener('DOMContentLoaded', validateGroundTruth);
```

### Example: Populated Test Array (Space Elevator Project)

> *This example shows how the beanstalk project populated its tests. Replace with your project's tests.*

```javascript
const tests = [
  {
    name: "Earth sync orbit altitude",
    fn: () => calculateSyncOrbit("Earth"),
    expected: 35786,
    tolerance: 10,
    unit: "km"
  },
  {
    name: "Earth + Edwards CNT taper (no safety)",
    fn: () => calculateTaper("Earth", "EdwardsCNT", 1.0),
    min: 1.5,
    max: 2.0,
    unit: "ratio"
  },
  {
    name: "Earth + Edwards CNT taper (2× safety)",
    fn: () => calculateTaper("Earth", "EdwardsCNT", 2.0),
    min: 2.5,
    max: 5.0,
    unit: "ratio"
  },
  {
    name: "Tip velocity @ 100,000 km",
    fn: () => calculateTipVelocity("Earth", 100000),
    expected: 7.76,
    tolerance: 0.1,
    unit: "km/s"
  },
  {
    name: "v∞ sufficient for Mars transfer",
    fn: () => calculateVInfinity("Earth", 100000),
    min: 2.9,
    unit: "km/s"
  }
];
```

---

## Manual Spot-Checks (AAR Verification)

For AAR system health verification, manually confirm at least one value from each category:

1. **Pick a benchmark** from the tables above
2. **Calculate expected value by hand** (or verify against source)
3. **Compare to UI display**
4. **Record in AAR** using the value comparison table format

Example AAR entry:
| Value | Expected | Actual | Status |
|-------|----------|--------|--------|
| [Benchmark 1] | [from table] | [from UI] | ✓/✗ |
| [Benchmark 2] | [from table] | [from UI] | ✓/✗ |

---

## Adding New Benchmarks

When adding new physics calculations:

1. **Find authoritative source** — peer-reviewed paper, textbook, NASA technical report, established calculator
2. **Add benchmark row** to appropriate category table with:
   - Clear test case name
   - Expected value with appropriate precision
   - Tolerance (see tolerance strategy table)
   - Source citation
3. **Add runtime test** to the `tests` array in `validateGroundTruth()`
4. **Verify test passes** before committing
5. **Note in AAR** that ground truth was extended

### Source Quality Hierarchy

| Priority | Source Type | Example |
|----------|-------------|---------|
| 1 | Primary literature / technical reports | Edwards NIAC report, NASA TM documents |
| 2 | Textbooks | Vallado's Astrodynamics, Wertz's SMAD |
| 3 | Established calculators | JPL Horizons, NASA trajectory tools |
| 4 | Derived from first principles | Your own hand calculation (show work) |
| 5 | Wikipedia / general reference | Only for well-established constants |

---

## Sources

> *Populate with your project's authoritative references*

- [Primary technical reference]
- [Textbook or handbook]
- [Online data source / API]
- [Constants reference — e.g., JPL Solar System Dynamics]

**Example sources (space elevator project):**
- Edwards, B.C. "The Space Elevator: NIAC Phase II Final Report" (2003)
- [JPL Solar System Dynamics](https://ssd.jpl.nasa.gov/astro_par.html) — gravitational parameters
- Vallado, D. "Fundamentals of Astrodynamics and Applications"

---

*"If you can't test it, you can't trust it." —ClawedCoder*
