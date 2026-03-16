export class ColorMixer {
  constructor() {}
  
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }
  
  rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  
  mix(colors) {
    if (colors.length === 0) return '#000000';
    if (colors.length === 1) return colors[0];

    // Build frequency map to detect less represented colors
    const freq = new Map();
    for (const c of colors) {
      freq.set(c, (freq.get(c) || 0) + 1);
    }

    // Find the least represented color (minority)
    let minorityColor = null;
    let minCount = Infinity;
    for (const [c, count] of freq.entries()) {
      if (count < minCount) {
        minCount = count;
        minorityColor = c;
      }
    }

    const minorityRgb = this.hexToRgb(minorityColor || colors[0]);

    let totalR = 0, totalG = 0, totalB = 0;

    for (const color of colors) {
      const rgb = this.hexToRgb(color);
      if (rgb) {
        totalR += rgb.r;
        totalG += rgb.g;
        totalB += rgb.b;
      }
    }

    const count = colors.length;
    const rawR = totalR / count;
    const rawG = totalG / count;
    const rawB = totalB / count;

    const biasedRound = (value, minorityComponent) => {
      const floor = Math.floor(value);
      const ceil = Math.ceil(value);
      const frac = value - floor;

      if (frac > 0.5) return ceil;
      if (frac < 0.5) return floor;

      // Tie (exactly .5) – bias rounding toward the minority color
      // If minority channel is higher than the average, round up, otherwise round down
      return (minorityComponent >= value) ? ceil : floor;
    };

    const avgR = biasedRound(rawR, minorityRgb.r);
    const avgG = biasedRound(rawG, minorityRgb.g);
    const avgB = biasedRound(rawB, minorityRgb.b);

    return this.rgbToHex(avgR, avgG, avgB);
  }
}