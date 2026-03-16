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
    const avgR = Math.round(totalR / count);
    const avgG = Math.round(totalG / count);
    const avgB = Math.round(totalB / count);
    
    return this.rgbToHex(avgR, avgG, avgB);
  }
}