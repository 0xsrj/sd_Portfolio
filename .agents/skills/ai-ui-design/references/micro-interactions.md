# Micro-Interactions & Spring Physics

> **Sources:** `Emil Kowalski Skills`, `Make Interfaces Feel Better`, `Impeccable`

---

## 1. Spring Physics Calibration

Never use static CSS linear transitions for dynamic gestures. Use calibrated springs in Framer Motion or GSAP:

```typescript
// The Apple / Studio Standard Spring Config:
export const studioSpring = {
  damping: 26,     // Controls oscillation decay (prevents infinite ringing)
  stiffness: 170,  // Controls responsiveness & snappiness
  mass: 0.25,      // Lightweight feel for ultra-responsive feedback
};
```

---

## 2. The 5 Interactive States

Every button, card, and interactive element must account for all 5 states:

```tsx
<button
  className={cn(
    // 1. IDLE
    "relative rounded-full px-5 py-2 text-xs font-semibold transition-all",
    "bg-surface border border-border-subtle text-text-primary",
    
    // 2. HOVER
    "hover:border-orange-action/60 hover:text-orange-action hover:shadow-sm",
    
    // 3. ACTIVE / PRESSED (Tactile Squish)
    "active:scale-[0.97] active:transition-transform active:duration-100",
    
    // 4. FOCUS-VISIBLE (Keyboard Accessibility)
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action focus-visible:ring-offset-2",
    
    // 5. DISABLED
    "disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
  )}
>
  Click Me
</button>
```

---

## 3. Double-Layer Rolling Text Pattern (Mara Voss / Studio Standard)

When hovering a button, standard opacity fade can feel cheap. Rolling labels create an immediate sense of tactile luxury:

```tsx
<span className="relative inline-flex flex-col overflow-hidden h-[1.3em]">
  {/* Layer 1: Moves upward on hover */}
  <span className="transition-transform duration-300 ease-out group-hover:-translate-y-full">
    {label}
  </span>
  {/* Layer 2: Rolls in from underneath */}
  <span className="absolute inset-0 transition-transform duration-300 ease-out translate-y-full group-hover:translate-y-0 text-white font-bold" aria-hidden>
    {label}
  </span>
</span>
```

---

## 4. Optical Alignment & Layout Thrashing Prevention

* **Zero Layout Thrashing:** In mousemove and scroll handlers, never read `getBoundingClientRect()` repeatedly inside requestAnimationFrame without caching or dampening.
* **Magnetic Cursor Effect:** Limit the pull radius to `<150px` and the max displacement to `<8px` so the cursor does not feel sticky or sluggish.
