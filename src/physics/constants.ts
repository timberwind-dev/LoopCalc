// Physical constants used throughout the calculator

// Universal constants
export const G = 6.67430e-11; // Gravitational constant (m³/kg/s²)
export const R_GAS = 8.314462618; // Universal gas constant (J/mol/K)
export const STEFAN_BOLTZMANN = 5.670374419e-8; // Stefan-Boltzmann constant (W/m²/K⁴)

// Material properties (iron/steel rotor)
export const IRON_DENSITY = 7874; // kg/m³
export const IRON_HEAT_CAPACITY = 449; // J/kg/K
export const IRON_EMISSIVITY = 0.8; // Radiative emissivity (oxidized surface)

// Atmospheric composition - mean molecular weights (g/mol → kg/mol)
export const MOLECULAR_WEIGHTS = {
  earth: 0.0289644, // Earth air (78% N₂, 21% O₂, 1% Ar)
  mars: 0.04334, // Mars (95% CO₂, 2.7% N₂, 1.6% Ar)
  titan: 0.0275, // Titan (98% N₂, 2% CH₄)
  venus: 0.04344, // Venus (96.5% CO₂, 3.5% N₂)
} as const;
