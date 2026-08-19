// بيحسب شكل السماء والشمس حسب المعاد اللي اليوزر مختاره
// الفكرة: كل ما تختار معاد قريب من الفجر، السماء تبقى أدفى وأقرب للشروق

export function getSkyStyle(hour, minute) {
  const t = hour + minute / 60; // 0..24

  const stops = [
    { h: 0, sky: ['#1B1B3A', '#3A2E5C'], sun: '#5C5C8A', bottom: -10 },
    { h: 4, sky: ['#2E2E5C', '#5C4468'], sun: '#8A6C8A', bottom: -5 },
    { h: 5.5, sky: ['#4A3B63', '#C96E5A'], sun: '#E8845C', bottom: 8 },
    { h: 7, sky: ['#C96E5A', '#F5A94E'], sun: '#F5A94E', bottom: 30 },
    { h: 9, sky: ['#5FA8D3', '#FFE3B3'], sun: '#FFD27A', bottom: 55 },
    { h: 12, sky: ['#3D8FC7', '#BFE3F0'], sun: '#FFE07A', bottom: 68 },
    { h: 17, sky: ['#4A5FA8', '#F5A94E'], sun: '#F5A94E', bottom: 40 },
    { h: 19, sky: ['#2E2E5C', '#C96E5A'], sun: '#C96E5A', bottom: 12 },
    { h: 21, sky: ['#1B1B3A', '#3A2E5C'], sun: '#5C5C8A', bottom: -8 },
    { h: 24, sky: ['#1B1B3A', '#3A2E5C'], sun: '#5C5C8A', bottom: -10 },
  ];

  let a = stops[0];
  let b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i].h && t <= stops[i + 1].h) {
      a = stops[i];
      b = stops[i + 1];
      break;
    }
  }

  const span = b.h - a.h || 1;
  const f = Math.min(1, Math.max(0, (t - a.h) / span));
  const lerp = (x, y) => Math.round(x + (y - x) * f);
  const lerpHex = (c1, c2) => {
    const p1 = hexToRgb(c1), p2 = hexToRgb(c2);
    return `rgb(${lerp(p1.r, p2.r)}, ${lerp(p1.g, p2.g)}, ${lerp(p1.b, p2.b)})`;
  };

  const skyTop = lerpHex(a.sky[0], b.sky[0]);
  const skyBottom = lerpHex(a.sky[1], b.sky[1]);
  const sunColor = lerpHex(a.sun, b.sun);
  const bottom = a.bottom + (b.bottom - a.bottom) * f;

  return {
    background: `linear-gradient(to bottom, ${skyTop}, ${skyBottom})`,
    sunColor,
    sunBottom: `${bottom}%`,
  };
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
}
