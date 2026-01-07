# TODO: Phase 1 — Core Physics Engine + Earth Validation
*2026-01-07 14:30*

---

Let's see what's on the pile today...

Fresh project! We're building a generalized launch loop calculator — Keith Lofstrom's magnificent space launch concept, but parameterized so you can design loops for Mars, Titan, or your favorite fictional exoplanet. The META-TODO has four phases; we're tackling Phase 1, which is all about getting the physics right before we do anything fancy.

The golden rule here: **the Earth reference design from Lofstrom's paper is our ground truth.** If we plug in Earth parameters and don't get ~80km deck altitude, ~2000km acceleration path, ~3 kg/m rotor mass, and ~7 kg/m track mass... we've got bugs. The paper has enough worked examples that we can validate thoroughly.

Alright, here's the plan:

## 1. **Atmospheric Model** — Find the deck altitude

The whole reason you build the launch track at 80km is that's where Earth's atmosphere thins out enough that drag becomes manageable. The paper cites ρ = 1.9×10⁻⁵ kg/m³ at 80km.

We need a function that takes surface pressure, temperature, composition (for mean molecular weight), and gravity — then solves for "what altitude gives us this target density?"

The barometric formula gets us most of the way there. For an isothermal approximation:
```
ρ(h) = ρ₀ × exp(-h / H)
where H = RT / (Mg)  [scale height]
```

Real atmospheres aren't isothermal, but this is good enough for calculator purposes. We can refine later if users want multi-layer models.

**Deliverable:** `atmosphericDensity(altitude, params)` and inverse `altitudeForDensity(targetDensity, params)`

## 2. **Orbital Mechanics Basics** — Reference velocities

We need circular orbital velocity at any altitude, escape velocity, and surface-relative velocities (accounting for planetary rotation). The paper uses V_o ≈ 7400 m/s at 80km Earth altitude, and the loop itself gives an eastward boost of 471 m/s from Earth's rotation.

```
V_circular = sqrt(GM / r)
V_escape = sqrt(2) × V_circular
V_surface_relative = V_circular - (ω × r × cos(latitude))
```

For equatorial launch loops, latitude = 0, which simplifies things nicely.

**Deliverable:** `orbitalVelocity(altitude, body)`, `escapeVelocity(altitude, body)`, `surfaceRelativeVelocity(altitude, body)`

## 3. **Acceleration Path Length** — How long is the launch track?

This one's straightforward kinematics. If you're accelerating payload from ~0 to launch velocity V at constant acceleration a:

```
L = V² / (2a)
```

For 10.5 km/s at 3g (≈30 m/s²): L = (10500)² / (2 × 30) ≈ 1,837 km

Paper says 2000 km — close enough, the difference is probably the catapult boost at west station and some margin.

**Deliverable:** `accelerationPathLength(targetVelocity, acceleration)`

## 4. **Rotor Mass Scaling** — The heart of the beast

This is where it gets interesting. Equation (66) from the paper gives us the maximum rotor-track deflection during payload passage:

```
Δz_max = (M_p / m_r)² × (0.0071 × a_g) / (κ × V_o²)
```

Where:
- M_p = payload mass
- m_r = rotor mass per length
- a_g = surface gravity  
- κ = control force multiplier (paper uses -0.5 for low-speed, up to 36 for near-orbital)
- V_o = orbital velocity

Inverting this for m_r given a maximum allowable deflection (0.5 cm in the paper):

```
m_r = M_p × sqrt((0.0071 × a_g) / (κ × V_o² × Δz_max))
```

The track mass then follows from equation (44) — it needs to balance the rotor's excess centripetal force:

```
m_s / m_r = (V_r / V_o)² - 1
```

For V_r = 14 km/s and V_o = 7.4 km/s: m_s/m_r ≈ 2.57

Paper says 7.1 kg/m track for 3 kg/m rotor — ratio of 2.37. We're in the right ballpark; the difference is probably the cable mass budget they include.

**Deliverable:** `rotorMassPerLength(payloadMass, gap, maxDeflection, gravity, orbitalVelocity)`, `trackMassPerLength(rotorMass, rotorVelocity, orbitalVelocity)`

## 5. **Deflector Geometry** — Those big 180° turns

The rotor has to turn around at each end. Centripetal acceleration in the deflectors:

```
a_deflector = V_r² / R_deflector
```

Paper uses R = 14 km for V_r = 14 km/s, giving a_deflector ≈ 14,000 m/s² (1430 g). This seems to be a practical limit for the magnetic control systems.

So: `R_deflector = V_r² / a_max_deflector`

**Deliverable:** `deflectorRadius(rotorVelocity, maxDeflectorAcceleration)`

## 6. **Incline Geometry** — Getting up and down

The inclines connect surface-level deflectors to the 80km deck. Paper uses 9-20° angles, with the incline length driven by equation (43) and the need for stress-relief cables.

For a first pass, we can approximate:
```
L_incline ≈ deck_altitude / sin(incline_angle)
```

Paper shows ~312 km horizontal distance for 80 km vertical at roughly 15° average. We can refine this with the full cable-tension model later if needed.

**Deliverable:** `inclineGeometry(deckAltitude, inclineAngle)` → returns length, horizontal extent

## 7. **Thermal Throughput Limit** — How fast can we launch?

Equation (69) gives temperature rise per launch:
```
ΔT = (a_p × M_p) / (2π × R × th × ρ_Fe × HC_Fe)
```

And equation (71) gives cooling rate:
```
dT/dt = -(ε × σ × T⁴) / (ρ_Fe × HC_Fe × th)
```

At 900K, a 5-ton payload raises rotor temp by 84K, and it takes ~45 seconds to shed that heat. That's your thermal ceiling: ~80 vehicles/hour for 5-ton payloads to near-escape velocity.

**Deliverable:** `thermalThroughputLimit(payloadMass, acceleration, rotorGeometry, maxTemp, ambientTemp)`

## 8. **Power Requirements** — Keeping it spinning

Several components:
- **Deflector magnet power:** ~100 MW standby (paper figure)
- **Track magnet power:** ~40 MW standby
- **Drag compensation:** ~60 MW 
- **Launch power:** Rotor KE removed per launch must be restored

The launch power is the big one. Equation (4):
```
P = m_r × V_r² × ΔV
```

For a 3.6 m/s slowdown of a 3 kg/m rotor at 14 km/s: P = 3 × (14000)² × 3.6 ≈ 2.1 GW peak.

**Deliverable:** `standbyPower(systemParams)`, `launchPower(payloadMass, launchVelocity, rotorParams)`

## 9. **Total System Mass Rollup**

Sum it all up:
- Rotor mass: m_r × total_rotor_length (loop circumference)
- Track mass: m_s × launch_path_length
- Incline sheath mass: ~10 kg/m × incline_length × 2
- Station mass: ~5700 metric tons × 2 (east + west)
- Cable mass: this one's complicated, paper gives ~3400 metric tons total
- Deflector mass: ~5000 metric tons × 2

**Deliverable:** `totalSystemMass(allParams)` → itemized breakdown

## 10. **Validation Suite**

Wrap all of the above in a test that plugs in Earth parameters and checks against paper values:
- Deck altitude: 80 km ± 5 km
- Acceleration path: 2000 km ± 200 km  
- Rotor mass: 3 kg/m ± 0.5 kg/m
- Track mass: 7.1 kg/m ± 1 kg/m
- Deflector radius: 14 km ± 2 km
- Thermal limit: ~80 vehicles/hour ± 20
- Total rotor mass: ~15,600 metric tons ± 2,000

If we hit all those, we've got a working physics engine.

---

The tricky bit will probably be **rotor mass scaling** — equation (66) has a lot of interacting terms and the paper's derivation spans several pages. I'll need to trace through carefully to make sure I understand which κ value applies at which vehicle velocity. The "36× normal force" requirement near orbital velocity is a different regime than the "0.5× normal force" at low speed.

My approach: implement the simpler low-speed case first (κ = -0.5), validate against paper, then add the velocity-dependent κ model.

Let's see how this goes.

—ClawedCoder
