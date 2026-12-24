/**
 * G1517: NAUTILUS ALEMBIC
 * Level Geometry, Static Platforms & Boundaries
 */

export function getLevelData(levelNumber) {
  const bounds = { left: 40, right: 1240, top: 40, bottom: 684 };

  if (levelNumber === 2) {
    return {
      number: 2,
      name: 'The Abyssal Still',
      bounds,
      spawn: { x: 120, y: 560 },
      targetElixirs: 4,
      hasDepthGradients: true,
      platforms: [
        { x: 40, y: 630, w: 1200, h: 54, type: 'deck' },
        { x: 90, y: 525, w: 260, h: 22, type: 'catwalk' },
        { x: 930, y: 525, w: 260, h: 22, type: 'catwalk' },
        { x: 380, y: 425, w: 520, h: 22, type: 'catwalk' },
        { x: 110, y: 325, w: 240, h: 22, type: 'catwalk' },
        { x: 930, y: 325, w: 240, h: 22, type: 'catwalk' },
        { x: 490, y: 230, w: 300, h: 22, type: 'catwalk' }
      ]
    };
  }

  // Level 1: Single-screen introductory layout (all vertical steps <= 105px)
  return {
    number: 1,
    name: 'The Shallow Condenser',
    bounds,
    spawn: { x: 120, y: 560 },
    targetElixirs: 3,
    hasDepthGradients: false,
    platforms: [
      { x: 40, y: 630, w: 1200, h: 54, type: 'deck' },
      { x: 100, y: 530, w: 280, h: 22, type: 'catwalk' },
      { x: 900, y: 530, w: 280, h: 22, type: 'catwalk' },
      { x: 440, y: 440, w: 400, h: 22, type: 'catwalk' },
      { x: 140, y: 345, w: 250, h: 20, type: 'catwalk' },
      { x: 890, y: 345, w: 250, h: 20, type: 'catwalk' }
    ]
  };
}
