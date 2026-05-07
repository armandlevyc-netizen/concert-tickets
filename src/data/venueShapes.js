// Each venue shape defines:
//   shape      — identifier used for stage shape
//   getRowStyle(r, totalRows, isUpper) — CSS transform per row
//   rowGap     — Tailwind gap between rows
//   sectionGap — Tailwind gap between sections

export const venueShapes = {

  // ── Philippine Arena — Oval/Elliptical ─────────────────────────────────────
  // Rows arc outward. Upper stand: rows fan away from stage (wider at top).
  // Lower stand: rows fan toward stage (wider at bottom).
  'Philippine Arena, Bulacan': {
    shape: 'oval',
    getRowStyle: (r, total, isUpper) => {
      const t = r / (total - 1)
      // Upper: row 0 (closest to stage) is flat, last row curves most outward
      // Lower: row 0 (closest to stage) curves most, last row is flat
      const angle = isUpper ? t * 12 : (1 - t) * 12
      const scaleX = 1 + t * 0.12
      return {
        transform: `perspective(700px) rotateX(${isUpper ? angle : -angle}deg) scaleX(${scaleX})`,
        transformOrigin: 'center bottom',
      }
    },
    rowGap: 'gap-2',
    sectionGap: 'gap-8',
  },

  // ── SM MOA Arena — Rectangle ───────────────────────────────────────────────
  // Straight rows, very slight tilt for depth. Clean grid.
  'SM Mall of Asia Arena, Pasay': {
    shape: 'rectangle',
    getRowStyle: (r, total, isUpper) => {
      const t = r / (total - 1)
      const angle = t * 4
      return {
        transform: `perspective(900px) rotateX(${isUpper ? angle : -angle}deg)`,
        transformOrigin: 'center',
      }
    },
    rowGap: 'gap-1.5',
    sectionGap: 'gap-7',
  },

  // ── Araneta Coliseum — Circle ──────────────────────────────────────────────
  // Concentric rings. Each row is progressively wider and more curved,
  // giving a "looking down into a bowl" effect.
  'Araneta Coliseum, Quezon City': {
    shape: 'circle',
    getRowStyle: (r, total, isUpper) => {
      const t = r / (total - 1)
      const angle = isUpper ? t * 18 : (1 - t) * 18
      const scaleX = 1 + t * 0.18
      return {
        transform: `perspective(500px) rotateX(${isUpper ? angle : -angle}deg) scaleX(${scaleX})`,
        transformOrigin: 'center',
      }
    },
    rowGap: 'gap-2',
    sectionGap: 'gap-6',
  },

  // ── Rizal Memorial Stadium — Horseshoe ─────────────────────────────────────
  // U-shape open at one end. Rows curve gently, outer rows slightly wider.
  // Less extreme than oval — more like a gentle arc.
  'Rizal Memorial Stadium, Manila': {
    shape: 'horseshoe',
    getRowStyle: (r, total, isUpper) => {
      const t = r / (total - 1)
      const angle = isUpper ? t * 8 : (1 - t) * 8
      const scaleX = 1 + t * 0.07
      return {
        transform: `perspective(800px) rotateX(${isUpper ? angle : -angle}deg) scaleX(${scaleX})`,
        transformOrigin: 'center',
      }
    },
    rowGap: 'gap-1.5',
    sectionGap: 'gap-6',
  },

  // ── New Frontier Theater — Fan ─────────────────────────────────────────────
  // Theater fan shape. Rows closer to stage are narrower, rows at back are wider.
  // Also slight upward tilt to simulate raked seating.
  'New Frontier Theater, Quezon City': {
    shape: 'fan',
    getRowStyle: (r, total, isUpper) => {
      const t = r / (total - 1)
      // Fan narrows toward stage: upper stand row 0 = closest to stage = narrowest
      const scaleX = isUpper
        ? 0.75 + t * 0.35        // 0.75 → 1.10 (narrow at stage, wide at back)
        : 1.10 - t * 0.35        // 1.10 → 0.75 (wide at stage side, narrow at back)
      const angle = t * 6
      return {
        transform: `perspective(600px) rotateX(${isUpper ? angle : -angle}deg) scaleX(${scaleX})`,
        transformOrigin: 'center',
      }
    },
    rowGap: 'gap-2',
    sectionGap: 'gap-5',
  },
}

export function getVenueShape(venueName) {
  return venueShapes[venueName] || venueShapes['SM Mall of Asia Arena, Pasay']
}
