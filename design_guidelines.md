# CFO Helper Design Guidelines

## Design Approach
**Reference-Based Approach**: Inspired by modern fintech and productivity tools like Notion, Linear, and financial dashboards. This is a utility-focused application where clarity and efficiency are paramount for financial decision-making.

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Light mode: 235 25% 15% (deep navy for trust/professionalism)
- Dark mode: 210 40% 95% (clean white text)

**Accent Colors:**
- Success/positive: 142 70% 45% (professional green for profits)
- Warning/neutral: 35 85% 55% (amber for caution)
- Danger/negative: 0 75% 55% (red for losses)

**Background:**
- Light mode: 210 25% 98% (subtle warm white)
- Dark mode: 235 15% 8% (deep charcoal)

### B. Typography
**Fonts:** Inter (primary), JetBrains Mono (numbers/data)
- Headers: 600-700 weight, 24-32px
- Body text: 400-500 weight, 14-16px
- Data/numbers: Mono 500 weight, 16-18px

### C. Layout System
**Spacing:** Tailwind units of 4, 6, 8, and 12
- Component padding: p-6
- Section spacing: mb-8
- Card margins: m-4
- Button spacing: px-6 py-3

### D. Component Library

**Navigation:**
- Clean header with logo, navigation tabs, usage counter
- Sticky sidebar for scenario controls (desktop)
- Bottom sheet for mobile scenario controls

**Core Components:**
- **Scenario Builder:** Card-based layout with labeled sliders and numeric inputs
- **Forecast Display:** Split view with charts on left, key metrics on right
- **Report Generator:** Modal with preview and export options
- **Usage Dashboard:** Simple metric cards showing billing info

**Data Visualization:**
- Line charts for runway projections
- Bar charts for expense breakdowns
- Gauge charts for burn rate indicators
- Compact metric cards with trend indicators

**Forms:**
- Slider components with value labels
- Numeric steppers for precise inputs
- Toggle switches for scenario options
- Professional button styling with clear CTAs

### E. Key Interactions

**Slider Controls:**
- Immediate feedback with value updates
- Smooth animations (300ms ease-out)
- Color-coded based on impact (green/amber/red)

**Chart Updates:**
- Real-time updates as sliders change
- Subtle loading states for calculations
- Hover tooltips for data points

**Report Export:**
- Loading spinner during generation
- Success confirmation with download link
- Professional PDF layout with company branding

## Layout Structure

**Main Dashboard:**
1. **Header:** Logo, nav tabs (Scenarios, Reports, Usage), user info
2. **Control Panel:** Scenario inputs in organized card groups
3. **Results Area:** Charts and key metrics in responsive grid
4. **Action Bar:** Export, save, compare scenario buttons

**Mobile Adaptations:**
- Collapsible input panels
- Stacked chart views
- Swipe navigation between sections
- Touch-friendly slider controls

## Professional Polish

**Micro-interactions:**
- Button hover states with subtle shadows
- Card hover elevations
- Smooth slider movements
- Loading states for all async operations

**Data Presentation:**
- Clear hierarchy with bold numbers
- Color-coded trends and indicators
- Professional chart styling
- Consistent spacing and alignment

This design prioritizes clarity, trust, and efficiency - essential for financial decision-making tools while maintaining modern web standards.