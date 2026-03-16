import { ColorMixer } from './colorMixer.js';

export class FluidSystem {
  constructor() {
    this.particles = [];
    this.gravity = 980; // pixels per second squared
    this.damping = 0.99;
    this.colorMixer = new ColorMixer();
    this.maxParticles = 5000;
  }
  
  addParticle(x, y, color, size) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift(); // Remove oldest particle
    }
    
    this.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 20,
      vy: Math.random() * 10,
      color,
      size,
      density: 0,
      pressure: 0,
      mass: 1
    });
  }
  
  update(deltaTime, physics) {
    const dt = Math.min(deltaTime, 0.016); // Cap at 60fps
    
    // Update positions
    for (const particle of this.particles) {
      // Apply gravity
      particle.vy += this.gravity * dt;
      
      // Apply damping
      particle.vx *= this.damping;
      particle.vy *= this.damping;
      
      // Update position
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      
      // Collision with container
      const collision = physics.checkCollision(particle.x, particle.y, particle.size);
      if (collision) {
        const { nx, ny } = collision;
        
        // Reflect velocity
        const dot = particle.vx * nx + particle.vy * ny;
        particle.vx -= 2 * dot * nx;
        particle.vy -= 2 * dot * ny;
        
        // Apply friction
        particle.vx *= 0.5;
        particle.vy *= 0.5;
        
        // Move particle out of collision
        particle.x += nx * (particle.size + 0.5);
        particle.y += ny * (particle.size + 0.5);
      }
      
      // Bounds checking (world boundaries)
      if (particle.x - particle.size < 0) {
        particle.x = particle.size;
        particle.vx = Math.abs(particle.vx) * 0.3;
      }
      if (particle.x + particle.size > physics.width) {
        particle.x = physics.width - particle.size;
        particle.vx = -Math.abs(particle.vx) * 0.3;
      }
      
      if (particle.y + particle.size > physics.height) {
        particle.y = physics.height - particle.size;
        particle.vy = -Math.abs(particle.vy) * 0.3;
        particle.vx *= 0.7;
      }
    }
    
    // Simple particle-particle collision for stacking
    this.handleParticleCollisions(dt);
    
    // Color mixing (simplified)
    this.mixColors();
    
    // Remove particles far below screen
    this.particles = this.particles.filter(p => p.y < physics.height + 100);
  }
  
  handleParticleCollisions(dt) {
    const checkRadius = 15;
    
    for (let i = 0; i < this.particles.length; i++) {
      const p1 = this.particles[i];
      
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const distSq = dx * dx + dy * dy;
        const minDist = p1.size + p2.size;
        
        if (distSq < minDist * minDist && distSq > 0) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          
          // Separate particles
          const overlap = minDist - dist;
          const separationX = nx * overlap * 0.5;
          const separationY = ny * overlap * 0.5;
          
          p1.x -= separationX;
          p1.y -= separationY;
          p2.x += separationX;
          p2.y += separationY;
          
          // Simple elastic collision with damping
          const relVx = p2.vx - p1.vx;
          const relVy = p2.vy - p1.vy;
          const dotProduct = relVx * nx + relVy * ny;
          
          if (dotProduct < 0) {
            const impulse = dotProduct * 0.5;
            p1.vx += impulse * nx;
            p1.vy += impulse * ny;
            p2.vx -= impulse * nx;
            p2.vy -= impulse * ny;
          }
        }
      }
    }
  }
  
  mixColors() {
    const mixRadius = 12;
    const mixRadiusSq = mixRadius * mixRadius;
    
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];
      const nearbyColors = [];
      
      for (let j = 0; j < this.particles.length; j++) {
        if (i === j) continue;
        
        const other = this.particles[j];
        const dx = other.x - particle.x;
        const dy = other.y - particle.y;
        const distSq = dx * dx + dy * dy;
        
        if (distSq < mixRadiusSq) {
          nearbyColors.push(other.color);
          if (nearbyColors.length >= 3) break; // Limit mixing calculations
        }
      }
      
      if (nearbyColors.length > 0) {
        nearbyColors.push(particle.color);
        particle.color = this.colorMixer.mix(nearbyColors);
      }
    }
  }
  
  clear() {
    this.particles = [];
  }
}