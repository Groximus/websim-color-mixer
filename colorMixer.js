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

    // Simple unbiased average for multi-color mixes
    let totalR = 0, totalG = 0, totalB = 0;
    let count = 0;

    for (const color of colors) {
      const rgb = this.hexToRgb(color);
      if (rgb) {
        totalR += rgb.r;
        totalG += rgb.g;
        totalB += rgb.b;
        count++;
      }
    }

    if (count === 0) return '#000000';

    const avgR = Math.round(totalR / count);
    const avgG = Math.round(totalG / count);
    const avgB = Math.round(totalB / count);

    return this.rgbToHex(avgR, avgG, avgB);
  }

  // Weighted mix where color2 can dominate; weight2 is in [0,1]
  mixWeighted(color1, color2, weight2 = 0.5) {
    const rgb1 = this.hexToRgb(color1);
    const rgb2 = this.hexToRgb(color2);
    if (!rgb1 && !rgb2) return '#000000';
    if (!rgb1) return color2;
    if (!rgb2) return color1;

    const w2 = Math.min(1, Math.max(0, weight2));
    const w1 = 1 - w2;

    const r = Math.round(rgb1.r * w1 + rgb2.r * w2);
    const g = Math.round(rgb1.g * w1 + rgb2.g * w2);
    const b = Math.round(rgb1.b * w1 + rgb2.b * w2);

    return this.rgbToHex(r, g, b);
  }
}