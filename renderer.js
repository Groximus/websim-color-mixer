export class Renderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }
  
  renderContainer(container) {
    this.ctx.fillStyle = '#404040';
    this.ctx.strokeStyle = '#606060';
    this.ctx.lineWidth = 2;
    
    // Draw bottom
    this.renderBody(container.bottom);
    
    // Draw left wall
    this.renderBody(container.left);
    
    // Draw right wall
    this.renderBody(container.right);
  }
  
  renderBody(body) {
    const vertices = body.vertices;
    
    this.ctx.beginPath();
    this.ctx.moveTo(vertices[0].x, vertices[0].y);
    
    for (let i = 1; i < vertices.length; i++) {
      this.ctx.lineTo(vertices[i].x, vertices[i].y);
    }
    
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();
  }
  
  renderFluid(particles) {
    // Render with metaball effect for better fluid appearance
    this.ctx.globalCompositeOperation = 'lighter';
    
    for (const particle of particles) {
      const gradient = this.ctx.createRadialGradient(
        particle.x, particle.y, 0,
        particle.x, particle.y, particle.size * 2
      );
      
      gradient.addColorStop(0, particle.color);
      gradient.addColorStop(0.5, particle.color + '88');
      gradient.addColorStop(1, particle.color + '00');
      
      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size * 2, 0, Math.PI * 2);
      this.ctx.fill();
    }
    
    this.ctx.globalCompositeOperation = 'source-over';
    
    // Render solid particles on top
    for (const particle of particles) {
      this.ctx.fillStyle = particle.color;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
}