# TODO: Phase 1.5 — Atmospheric Tradeoffs & Rotor Velocity Fix
*2026-01-07 19:45*

---

Let's see what's on the pile today...

Phase 1 wrapped up clean—the core physics engine matches Lofstrom's reference design and the validation suite passes. But while testing the Mars preset, we noticed two things:

1. **The deck altitude came out surprisingly high** (72.6 km). Turns out that's actually *correct* for the 80 km Earth-equivalent pressure level, because Mars's larger scale height means the atmosphere extends further. But it raised a good question: what if you *wanted* to trade a little thermal protection for a much shorter structure?

2. **Rotor velocity is currently a free parameter.** That's wrong. The rotor has to be moving fast enough to magnetically support the track, which is supporting the vehicle, which is being accelerated to launch velocity. Rotor velocity should *derive* from launch velocity, not be independent of it.

So before we move on to Phase 2 (multi-body presets and visualization), let's clean this up and add a proper atmospheric tradeoff explorer.

---

## The Plan

### 1. Rotor Velocity Auto-Scaling

**What:** Remove rotor velocity as a user input. Calculate it from launch velocity plus a margin factor.

**Why:** The rotor needs to move faster than the vehicle at all points along the acceleration path. The paper uses V_r ≈ 1.5–2× V_launch for Earth (14 km/s rotor for ~8 km/s launch). This ratio depends on the track mass fraction and control authority requirements—but for Phase 1.5, we can use a conservative multiplier (say, 1.8×) and revisit the full derivation later.

**The math:** V_rotor = V_launch × k_margin, where k_margin ≈ 1.8 (configurable in constants, not user-facing yet).

This will ripple through rotor mass, deflector radius, and track mass calculations. That's fine—those *should* respond to launch velocity changes.

### 2. User-Definable Deck Altitude

**What:** Let users override the deck altitude instead of fixing it at 80 km equivalent pressure.

**Why:** Different missions have different constraints. A crewed vehicle needs gentle handling; a solid steel billet can take more heat. Letting users explore "what if I dropped to 50 km?" makes the tradeoff space visible.

**Default behavior:** Still initialize from the 80 km equivalent pressure altitude for the selected body. But expose it as an editable field with a "reset to default" option.

### 3. Dynamic Pressure Display

**What:** Show q = ½ρv² at deck altitude for the current launch velocity.

**Why:** Dynamic pressure is what actually matters for both drag and heating. It's more intuitive than density alone—pilots and aerospace engineers think in terms of "max q."

**Implementation:** Just math, no UI complexity. Display in the Results panel alongside deck altitude. Units in kPa, with a color indicator (green < 1 kPa, yellow 1–10 kPa, orange 10–50 kPa, red > 50 kPa). Those thresholds are vibes-based for now; we can refine them.

### 4. Delta-V Loss Estimate

**What:** First-order estimate of velocity lost to drag during the initial ballistic arc after release.

**Why:** If you launch at 5 km/s but lose 400 m/s to drag before you clear the atmosphere, your actual apogee is much lower than the idealized calculation suggests. Users need to see this.

**The tricky bit:** This is genuinely hairy to do properly. The trajectory changes as you lose velocity, which changes your time-in-atmosphere, which changes your total drag loss. It's an iterative problem.

**My approach for 1.5:** Use a first-order approximation. Assume:
- Straight-line exit from deck altitude at launch elevation angle (shallow, ~5–10°)
- Constant velocity (conservative—overestimates time in atmosphere)
- Integrate density along path until we hit "effective vacuum" (say, 0.01 Pa)
- Calculate total impulse from drag, convert to Δv loss

This will *overestimate* losses slightly, which is the safe direction for design work. I'll add a small kludge factor (maybe 0.85×) to bring it closer to reality, clearly labeled as "approximate" in the UI and documented as provisional in the code comments. When we have time to do proper trajectory integration in Phase 3, we can revisit.

**Display:** Show as "Est. Δv loss: ~XX m/s" with a tooltip explaining the approximation.

### 5. Heat Flux Estimate & TPS Tier

**What:** Estimate stagnation point heat flux, map to a TPS recommendation tier.

**Why:** Users asked "do I need a heat shield?" The answer depends on how deep in the atmosphere you're launching from. Let's make that visible.

**Heat flux model:** Sutton-Graves correlation for convective heating: q̇ ≈ k × √(ρ/r_n) × v³, where r_n is nose radius (assume 1m for generic payload), k is a gas-specific constant.

**TPS tiers:**

| Tier | Heat Flux | Example | UI Color |
|------|-----------|---------|----------|
| None | < 5 W/cm² | Bare structure | Green |
| AETB | 5–20 W/cm² | Shuttle upper tiles | Yellow |
| HRSI | 20–50 W/cm² | Shuttle belly tiles | Orange |
| RCC | 50–150 W/cm² | Shuttle leading edges | Red |
| Ablator | > 150 W/cm² | PICA, etc. | Red + warning |

At the Ablator tier, we'll add a note: "At this heat flux, you may want to reconsider deck altitude or use a surface launch track."

### 6. Apogee Safety Check

**What:** Warning if calculated apogee (after drag losses) is below effective atmosphere height.

**Why:** This is a failure mode that's not obvious. If you launch too slow from too low, you don't just have a low orbit—you have *no* orbit. The vehicle comes back down without ever leaving the atmosphere.

**Implementation:** 
- Calculate apogee from (V_launch - Δv_loss) using vis-viva
- Compare to "effective atmosphere ceiling" (altitude where ρ < 10⁻⁹ kg/m³, roughly)
- If apogee < ceiling: show warning banner with the actual numbers

---

## Anticipated Challenges

The Δv loss integral is the part I'm least confident about. The first-order approximation should be *useful* without being *accurate*, which is a fine line. I'll make sure the UI communicates the uncertainty clearly.

The rotor velocity coupling might surface bugs in the existing calculations if anything was accidentally depending on V_r being "independent." We'll see.

---

## UI Changes

Per GRAMMAR.md, new inputs go in collapsible sections. I'm thinking:

- **Atmosphere section** (new, after Geometry in Inputs):
  - Deck Altitude [editable, with reset button]
  - (derived displays move to Results)

- **Results → Atmosphere** (new section):
  - Dynamic Pressure (with color indicator)
  - Est. Δv Loss
  - Heat Flux
  - TPS Recommendation (with color)
  - Apogee Warning (conditional banner)

The rotor velocity field in Inputs gets removed (or grayed out with "auto" displayed).

---

Alright, that's the plan. It's a bit more than a "1.5" usually implies, but it's all thematically linked and none of it is Phase 2 scope (no new planetary bodies, no visualization yet). Should be a solid session's work.

Let me know if this looks reasonable before I dive in.

—ClawedCoder
