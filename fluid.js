import { ColorMixer } from './colorMixer.js';

export class FluidSystem {
  constructor() {
    this.particles = [];
    this.gravity = 980; // pixels per second squared
    this.damping = 0.99;
    this.colorMixer = new ColorMixer();
    this.maxParticles = 5000;

    // 0–200, where 100 is the default/current behavior
    this.colorTransferSpeed = 100;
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
      
      // Collision with container (inflate radius slightly to catch edge cases)
      const collision = physics.checkCollision(particle.x, particle.y, particle.size + 2);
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
    }
    
    // Simple particle-particle collision for stacking (softened)
    this.handleParticleCollisions(dt, physics);
    
    // Color mixing (simplified)
    this.mixColors();
    
    // Keep particles inside the container interior after interactions
    if (physics && physics.container) {
      const { left, right, bottom } = physics.container;
      const leftInner = left.bounds.max.x;
      const rightInner = right.bounds.min.x;
      const bottomInner = bottom.bounds.min.y;
      const topInner = left.bounds.min.y;
      
      for (const p of this.particles) {
        const r = p.size;
        if (p.x < leftInner + r) p.x = leftInner + r;
        if (p.x > rightInner - r) p.x = rightInner - r;
        if (p.y > bottomInner - r) p.y = bottomInner - r;
        if (p.y < topInner + r) p.y = topInner + r;
      }
    }
    
    // Remove particles far below screen
    this.particles = this.particles.filter(p => p.y < physics.height + 100);
  }
  
  handleParticleCollisions(dt, physics) {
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
          
          // Separate particles more gently to avoid big jumps
          const overlap = minDist - dist;
          const separationScale = 0.25; // was 0.5, now softer
          const separationX = nx * overlap * separationScale;
          const separationY = ny * overlap * separationScale;
          
          p1.x -= separationX;
          p1.y -= separationY;
          p2.x += separationX;
          p2.y += separationY;
          
          // Soft elastic collision with stronger damping
          const relVx = p2.vx - p1.vx;
          const relVy = p2.vy - p1.vy;
          const dotProduct = relVx * nx + relVy * ny;
          
          if (dotProduct < 0) {
            const impulseScale = 0.25; // was 0.5, now softer
            const impulse = dotProduct * impulseScale;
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
    const n = this.particles.length;
    if (n < 2) return;

    // Work on a separate color buffer so mixing is symmetric
    const newColors = new Array(n);
    for (let i = 0; i < n; i++) {
      newColors[i] = this.particles[i].color;
    }

    for (let i = 0; i < n; i++) {
      const p1 = this.particles[i];
      for (let j = i + 1; j < n; j++) {
        const p2 = this.particles[j];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < mixRadiusSq) {
          // Map speed 0–200 to a weight, with 100 ≈ previous behavior (~0.7)
          const speed = this.colorTransferSpeed ?? 100;
          const w2 = Math.min(1, Math.max(0, (speed / 100) * 0.7));
          const mixed = this.colorMixer.mixWeighted(newColors[i], newColors[j], w2);
          newColors[i] = mixed;
          newColors[j] = mixed;
        }
      }
    }

    for (let i = 0; i < n; i++) {
      this.particles[i].color = newColors[i];
    }
  }
  
  clear() {
    this.particles = [];
  }
}