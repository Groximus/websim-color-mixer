export class UI {
  constructor(game) {
    this.game = game;
    this.setupControls();
  }
  
  setupControls() {
    // Color picker
    const colorPicker = document.getElementById('colorPicker');
    colorPicker.addEventListener('input', (e) => {
      this.game.selectedColor = e.target.value;
    });
    
    // Color presets
    const presets = document.querySelectorAll('.preset');
    presets.forEach(preset => {
      preset.addEventListener('click', () => {
        const color = preset.dataset.color;
        this.game.selectedColor = color;
        colorPicker.value = color;
      });
    });
    
    // Flow rate
    const flowRate = document.getElementById('flowRate');
    const flowValue = document.getElementById('flowValue');
    flowRate.addEventListener('input', (e) => {
      this.game.flowRate = parseInt(e.target.value);
      flowValue.textContent = e.target.value;
    });
    
    // Particle size
    const particleSize = document.getElementById('particleSize');
    const sizeValue = document.getElementById('sizeValue');
    particleSize.addEventListener('input', (e) => {
      this.game.particleSize = parseInt(e.target.value);
      sizeValue.textContent = e.target.value;
    });
    
    // Clear button
    const clearBtn = document.getElementById('clearBtn');
    clearBtn.addEventListener('click', () => {
      this.game.clear();
    });
  }
}