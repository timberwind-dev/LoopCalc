# GRAMMAR.md

Design system and component grammar for calculator/simulator interfaces.

## Design Tokens

### Spacing
| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | 4px | Tight internal padding |
| `--space-sm` | 8px | Between related elements |
| `--space-md` | 16px | Standard gaps |
| `--space-lg` | 24px | Section separation |
| `--space-xl` | 32px | Major divisions |

### Typography
| Token | Value | Usage |
|-------|-------|-------|
| `--font-mono` | 'IBM Plex Mono', monospace | Numerical values, code |
| `--font-sans` | 'Inter', system-ui, sans-serif | Labels, prose |
| `--size-label` | 0.875rem | Input labels, captions |
| `--size-value` | 1rem | Displayed values |
| `--size-heading` | 1.25rem | Section headings |

### Colors (Orange & Grey)
| Token | Value | Usage |
|-------|-------|-------|
| `--bg-base` | #1c1c1e | Primary background |
| `--bg-raised` | #2c2c2e | Cards, panels |
| `--bg-input` | #3a3a3c | Input fields |
| `--bg-hover` | #48484a | Hover backgrounds |
| `--border-subtle` | #48484a | Subtle borders |
| `--border-focus` | #ff9f0a | Focus ring color |
| `--text-primary` | #f5f5f7 | Main text |
| `--text-muted` | #98989d | Secondary text, units |
| `--accent` | #ff9f0a | Interactive elements |
| `--accent-hover` | #ffb340 | Hover states |
| `--accent-muted` | rgba(255,159,10,0.15) | Subtle accent backgrounds |
| `--error` | #ff453a | Error states |
| `--success` | #30d158 | Success states |

## Component Patterns

### Numeric Input with Unit
```html
<div class="input-group">
  <label for="{id}">{Label}</label>
  <div class="input-with-unit">
    <input type="number" id="{id}" step="{step}" />
    <span class="unit">{unit}</span>
  </div>
</div>
```
- Label above input
- Unit displayed inline-end of input field
- Use monospace font for value
- Step attribute should match precision requirements
- **Hide native spinners** with:
```css
input[type="number"] {
  -moz-appearance: textfield;
}
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
```

**Critical CSS: Hide default spinners**
```css
.input-with-unit input {
  -moz-appearance: textfield; /* Firefox */
}
.input-with-unit input::-webkit-outer-spin-button,
.input-with-unit input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
```

### Derived Value Display
```html
<div class="derived-value">
  <span class="derived-label">{Label}</span>
  <span class="derived-result">{value}</span>
  <span class="derived-unit">{unit}</span>
</div>
```
- Read-only; styled distinctly from inputs
- Use muted background to distinguish from editable fields
- Update reactively when dependencies change

### Dropdown / Select
```html
<div class="select-group">
  <label for="{id}">{Label}</label>
  <div class="select-wrapper">
    <select id="{id}">
      <option value="{value}">{Option text}</option>
    </select>
  </div>
</div>
```

**Critical CSS: Single custom arrow, remove browser defaults**
```css
.select-wrapper {
  position: relative;
}
.select-wrapper select {
  width: 100%;
  padding-right: 2.5rem; /* space for custom arrow */
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}
.select-wrapper select::-ms-expand {
  display: none; /* IE */
}
.select-wrapper::after {
  content: '';
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 6px solid var(--text-muted);
  pointer-events: none;
}
```

### Preset Selector
```html
<div class="preset-selector">
  <label>Preset</label>
  <select id="preset-select">
    <option value="default">Default</option>
    <!-- Additional presets -->
  </select>
  <button class="btn-secondary" id="preset-save">Save Current</button>
</div>
```
- Always include "Default" option
- Save button allows capturing current state as new preset
- Changing preset reinitializes all values and recalculates derived

### Dropdown Select (Custom Styled)
**Important:** Native `<select>` elements render inconsistently across browsers. Wrap in `.select-wrapper` to ensure a single custom arrow.
```html
<div class="select-wrapper">
  <select id="{id}">
    <option>{Option 1}</option>
    <option>{Option 2}</option>
  </select>
</div>
```
```css
.select-wrapper {
  position: relative;
}
.select-wrapper select {
  width: 100%;
  padding: var(--space-sm) var(--space-xl) var(--space-sm) var(--space-md);
  /* Hide native arrow */
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}
/* Single custom arrow */
.select-wrapper::after {
  content: '';
  position: absolute;
  right: var(--space-md);
  top: 50%;
  transform: translateY(-50%);
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 6px solid var(--text-muted);
  pointer-events: none;
}
```

### Collapsible Section
```html
<details class="section" open>
  <summary>{Section Title}</summary>
  <div class="section-content">
    <!-- Content -->
  </div>
</details>
```
- Use native `<details>` for accessibility
- Default to open for primary sections
- Indent content with `--space-md` padding

### Button Hierarchy
| Class | Usage |
|-------|-------|
| `.btn-primary` | Main actions (Calculate, Apply) |
| `.btn-secondary` | Supporting actions (Save, Export) |
| `.btn-ghost` | Tertiary actions (Reset, Clear) |

## Interaction States

### Inputs
- **Focus**: 2px accent border, subtle glow
- **Invalid**: Red border, error message below
- **Disabled**: 50% opacity, no pointer events

### Buttons
- **Hover**: Lighten background 10%
- **Active**: Darken background 5%
- **Disabled**: 50% opacity, cursor: not-allowed

## Layout Principles

- Group related inputs in logical clusters
- Place derived values near their source inputs
- Responsive: stack on narrow viewports, grid on wide
- Minimum touch target: 44px × 44px
