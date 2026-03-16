import { PhysicsEngine } from './physics.js';
import { FluidSystem } from './fluid.js';
import { Renderer } from './renderer.js';
import { UI } from './ui.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.ctx = this.canvas.getContext('2d');
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    this.physics = new PhysicsEngine(this.width, this.height);
    this.fluid = new FluidSystem();
    this.renderer = new Renderer(this.ctx, this.width, this.height);
    this.ui = new UI(this);
    
    this.isPouring = false;
    this.pourPosition = { x: 0, y: 0 };
    this.selectedColor = '#ff0000';
    this.flowRate = 5;
    this.particleSize = 4;
    
    this.setupEventListeners();
    this.lastTime = performance.now();
    this.animate();
  }
  
  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight - 60;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    
    if (this.physics) {
      this.physics.resize(this.width, this.height);
    }
  }
  
  setupEventListeners() {
    this.canvas.addEventListener('mousedown', (e) => {
      this.isPouring = true;
      this.updatePourPosition(e);
    });
    
    this.canvas.addEventListener('mousemove', (e) => {
      this.updatePourPosition(e);
    });
    
    this.canvas.addEventListener('mouseup', () => {
      this.isPouring = false;
    });
    
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.isPouring = true;
      this.updatePourPosition(e.touches[0]);
    });
    
    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      this.updatePourPosition(e.touches[0]);
    });
    
    this.canvas.addEventListener('touchend', () => {
      this.isPouring = false;
    });
  }
  
  updatePourPosition(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pourPosition.x = e.clientX - rect.left;
    this.pourPosition.y = e.clientY - rect.top;
  }
  
  update(deltaTime) {
    // Pour water if mouse is down
    if (this.isPouring) {
      for (let i = 0; i < this.flowRate; i++) {
        this.fluid.addParticle(
          this.pourPosition.x + (Math.random() - 0.5) * 10,
          this.pourPosition.y,
          this.selectedColor,
          this.particleSize
        );
      }
    }
    
    // Update physics
    this.physics.update(deltaTime);
    
    // Update fluid particles
    this.fluid.update(deltaTime, this.physics);
  }
  
  render() {
    this.ctx.fillStyle = '#0a0a0a';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // Render container
    this.renderer.renderContainer(this.physics.container);
    
    // Render fluid
    this.renderer.renderFluid(this.fluid.particles);
    
    // Render pour indicator
    if (this.isPouring) {
      this.ctx.fillStyle = this.selectedColor;
      this.ctx.globalAlpha = 0.5;
      this.ctx.beginPath();
      this.ctx.arc(this.pourPosition.x, this.pourPosition.y, 8, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.globalAlpha = 1;
    }
  }
  
  animate() {
    const currentTime = performance.now();
    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;
    
    this.update(deltaTime);
    this.render();
    
    requestAnimationFrame(() => this.animate());
  }
  
  clear() {
    this.fluid.clear();
  }
}

// Start the game
new Game();