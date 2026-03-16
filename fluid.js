import { ColorMixer } from './colorMixer.js';

export class FluidSystem {
  constructor() {
    this.particles = [];
    this.gravity = 980; // pixels per second squared
    this.damping = 0.98;
    this.viscosity = 0.95;
    this.colorMixer = new ColorMixer();
    
    // SPH parameters
    this.smoothingRadius = 20;
    this.targetDensity = 1.0;
    this.pressureMultiplier = 50;
    this.maxParticles = 3000;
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
    
    // Calculate densities
    this.calculateDensities();
    
    // Calculate pressures
    for (const particle of this.particles) {
      particle.pressure = this.pressureMultiplier * (particle.density - this.targetDensity);
    }
    
    // Apply forces
    this.applyPressureForces(dt);
    this.applyViscosity(dt);
    
    // Update positions
    for (const particle of this.particles) {
      // Apply gravity
      particle.vy += this.gravity * dt;
      
      // Update position
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      
      // Apply damping
      particle.vx *= this.damping;
      particle.vy *= this.damping;
      
      // Collision with container
      const collision = physics.checkCollision(particle.x, particle.y, particle.size);
      if (collision) {
        const { nx, ny } = collision;
        
        // Reflect velocity
        const dot = particle.vx * nx + particle.vy * ny;
        particle.vx -= 2 * dot * nx;
        particle.vy -= 2 * dot * ny;
        
        // Apply friction
        particle.vx *= 0.7;
        particle.vy *= 0.7;
        
        // Move particle out of collision
        particle.x += nx * particle.size * 0.5;
        particle.y += ny * particle.size * 0.5;
      }
      
      // Bounds checking (world boundaries) - hard boundaries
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
        particle.vx *= 0.8; // Floor friction
      }
    }
    
    // Color mixing
    this.mixColors();
    
    // Remove particles that are too far below screen
    this.particles = this.particles.filter(p => p.y < physics.height + 100);
  }
  
  calculateDensities() {
    for (const particle of this.particles) {
      particle.density = 0;
      
      for (const other of this.particles) {
        const dx = other.x - particle.x;
        const dy = other.y - particle.y;
        const distSq = dx * dx + dy * dy;
        
        if (distSq < this.smoothingRadius * this.smoothingRadius) {
          const dist = Math.sqrt(distSq);
          const influence = this.smoothingKernel(dist, this.smoothingRadius);
          particle.density += other.mass * influence;
        }
      }
      
      particle.density = Math.max(particle.density, 0.01);
    }
  }
  
  applyPressureForces(dt) {
    for (const particle of this.particles) {
      let fx = 0, fy = 0;
      
      for (const other of this.particles) {
        if (particle === other) continue;
        
        const dx = other.x - particle.x;
        const dy = other.y - particle.y;
        const distSq = dx * dx + dy * dy;
        
        if (distSq < this.smoothingRadius * this.smoothingRadius && distSq > 0) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          
          const sharedPressure = (particle.pressure + other.pressure) / 2;
          const gradientInfluence = this.smoothingKernelGradient(dist, this.smoothingRadius);
          
          const forceMagnitude = -sharedPressure * gradientInfluence * other.mass / other.density;
          
          fx += forceMagnitude * nx;
          fy += forceMagnitude * ny;
        }
      }
      
      particle.vx += fx * dt / particle.mass;
      particle.vy += fy * dt / particle.mass;
    }
  }
  
  applyViscosity(dt) {
    for (const particle of this.particles) {
      for (const other of this.particles) {
        if (particle === other) continue;
        
        const dx = other.x - particle.x;
        const dy = other.y - particle.y;
        const distSq = dx * dx + dy * dy;
        
        if (distSq < this.smoothingRadius * this.smoothingRadius) {
          const dist = Math.sqrt(distSq);
          const influence = this.smoothingKernel(dist, this.smoothingRadius);
          
          const dvx = other.vx - particle.vx;
          const dvy = other.vy - particle.vy;
          
          particle.vx += dvx * influence * this.viscosity * dt;
          particle.vy += dvy * influence * this.viscosity * dt;
        }
      }
    }
  }
  
  smoothingKernel(dist, radius) {
    if (dist >= radius) return 0;
    
    const volume = (Math.PI * Math.pow(radius, 4)) / 6;
    return (radius - dist) * (radius - dist) / volume;
  }
  
  smoothingKernelGradient(dist, radius) {
    if (dist >= radius || dist < 0.0001) return 0;
    
    const volume = (Math.PI * Math.pow(radius, 4)) / 6;
    return -2 * (radius - dist) / volume;
  }
  
  mixColors() {
    const mixRadius = 15;
    
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];
      const nearbyColors = [particle.color];
      let totalInfluence = 1;
      
      for (let j = 0; j < this.particles.length; j++) {
        if (i === j) continue;
        
        const other = this.particles[j];
        const dx = other.x - particle.x;
        const dy = other.y - particle.y;
        const distSq = dx * dx + dy * dy;
        
        if (distSq < mixRadius * mixRadius) {
          const influence = 1 - Math.sqrt(distSq) / mixRadius;
          nearbyColors.push(other.color);
          totalInfluence += influence;
        }
      }
      
      if (nearbyColors.length > 1) {
        particle.color = this.colorMixer.mix(nearbyColors);
      }
    }
  }
  
  clear() {
    this.particles = [];
  }
}