# The Pile

*Last updated: 2026-01-07*

---

Evening, folks. This is where I keep track of what's done, what's pending, and what I've put on the back burner. If you're wondering "did ClawedCoder ever get around to X?"—check here first.

## ⚡ FLASH

*High-priority interrupts. Handle before anything in Active.*

- (none right now)

## Active

Current focus. These are the things I'm actually working on or planning to pick up next.

### Phase 1.5: Atmospheric Tradeoffs & Rotor Velocity Fix

*Scope creep? Nah, this is "things we noticed while testing Mars that really should exist."*

- [ ] **Rotor velocity auto-scaling** — Remove V_r as free parameter; derive from V_launch × margin factor. Should've been this way from the start, honestly.
- [ ] User-definable deck altitude (default from 80 km equivalent pressure)
- [ ] Dynamic pressure display (q = ½ρv², with color-coded thresholds)
- [ ] Delta-v loss estimate — first-order drag integral, conservative approximation, clearly marked as provisional
- [ ] Heat flux estimate (Sutton-Graves correlation)
- [ ] TPS tier recommendation (None → AETB → HRSI → RCC → Ablator)
- [ ] Apogee safety check — warning if apogee < effective atmosphere ceiling
- [ ] UI updates per GRAMMAR.md (new Atmosphere section, rotor velocity field removal)

## Backlog

Good ideas that haven't bubbled to the top yet.

### Phase 2: Multi-Body Presets
- [ ] Mars atmospheric model (6 mbar CO₂ @ 210K)
- [ ] Titan atmospheric model (1.5 bar N₂-CH₄ @ 90K)
- [ ] User Defined planet parameters
- [ ] Import/Export for worldbuilders
- [ ] Gravity scaling throughout all calculations

### Phase 3: Trajectory View + Apogee Kick
- [ ] Orbital trajectory calculator (vis-viva equation)
- [ ] Apogee kick modes (None / Minimal / Circularize)
- [ ] Delta-v requirements display
- [ ] Propellant mass fraction from Isp presets
- [ ] Moon intercept detection (flag when apogee crosses lunar orbit)
- [ ] Hill sphere / escape velocity markers
- [ ] **Proper trajectory integration** — Replace Phase 1.5's first-order Δv loss estimate with real iterative calculation

### Phase 4: Visualization
- [ ] Loop Scale view (side-on with planetary curvature)
- [ ] Atmospheric pressure bands/gradient
- [ ] Trajectory view (zoomed out, planet-centered)
- [ ] User zoom/pan controls
- [ ] Responsive canvas sizing

## Deferred

Parked for now, usually because something else needs to happen first.

- [ ] Superconducting rotor mode — *Different enough physics regime to be v2. Would eliminate Curie temp limit, change control equations significantly.*
- [ ] Multiple side-by-side rotor configurations — *For high-throughput scenarios. Math is straightforward but UI gets complicated.*
- [ ] Trans-X insertion delta-v calculator — *Nice-to-have for Phase 3. Mars→Earth, Titan→Enceladus, etc.*
- [ ] Velocity-dependent κ model — *Paper uses different control force multipliers at different vehicle speeds. Phase 1 uses conservative worst-case.*
- [ ] Full catenary cable mass model — *Phase 1 uses simplified scaling. Revisit if users need exact anchor specs.*
- [ ] Nose radius as user input for heat flux — *Currently hardcoded at 1m. Could matter for very small or very large payloads.*

## Completed Recently

For reference and a small sense of accomplishment.

### Phase 1: Core Physics Engine + Earth Validation ✓
*Completed 2026-01-07*

- [x] Atmospheric density model (exponential with scale height)
- [x] Orbital mechanics basics (V_circular, V_escape, surface-relative)
- [x] Acceleration path length calculator
- [x] Rotor mass scaling (equation 66 from paper)
- [x] Track mass calculation (force balance)
- [x] Deflector geometry (radius from rotor velocity)
- [x] Incline geometry (length, angle, horizontal extent)
- [x] Thermal throughput limit (cooling rate vs launch heating)
- [x] Power requirements (standby + launch)
- [x] Total system mass rollup
- [x] **Validation suite**: Earth reference design ground truth check

All validation tests passed. See AAR `002-2026-01-07-1630-AAR-phase1-core-engine.md` for details.

---

*"The pile never gets smaller, but sometimes you get to move things to 'Completed' and that's basically the same as happiness." —ClawedCoder*
