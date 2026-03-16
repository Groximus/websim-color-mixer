import Matter from 'matter-js';

export class PhysicsEngine {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    
    // Create engine
    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: 1 }
    });
    
    this.world = this.engine.world;
    
    this.createContainer();
  }
  
  createContainer() {
    const containerWidth = Math.min(400, this.width * 0.6);
    const containerHeight = this.height * 0.7;
    // Make walls thicker so particles are less likely to slip through edges
    const wallThickness = 40;
    const centerX = this.width / 2;
    const bottomY = this.height - 50;
    
    // Remove old container if exists
    if (this.container) {
      Matter.Composite.remove(this.world, this.container.bottom);
      Matter.Composite.remove(this.world, this.container.left);
      Matter.Composite.remove(this.world, this.container.right);
    }
    
    // Create container walls
    this.container = {
      bottom: Matter.Bodies.rectangle(
        centerX,
        bottomY,
        // Extend bottom so it overlaps under the side walls to close any gaps
        containerWidth + wallThickness * 2,
        wallThickness,
        { isStatic: true, friction: 0.3, restitution: 0.1 }
      ),
      left: Matter.Bodies.rectangle(
        centerX - containerWidth / 2,
        bottomY - containerHeight / 2,
        wallThickness,
        // Slightly extend side walls so they overlap the bottom
        containerHeight + wallThickness,
        { isStatic: true, friction: 0.3, restitution: 0.1 }
      ),
      right: Matter.Bodies.rectangle(
        centerX + containerWidth / 2,
        bottomY - containerHeight / 2,
        wallThickness,
        // Slightly extend side walls so they overlap the bottom
        containerHeight + wallThickness,
        { isStatic: true, friction: 0.3, restitution: 0.1 }
      ),
      width: containerWidth,
      height: containerHeight,
      x: centerX,
      y: bottomY - containerHeight / 2
    };
    
    Matter.Composite.add(this.world, [
      this.container.bottom,
      this.container.left,
      this.container.right
    ]);
  }
  
  update(deltaTime) {
    Matter.Engine.update(this.engine, deltaTime * 1000);
  }
  
  resize(width, height) {
    this.width = width;
    this.height = height;
    this.createContainer();
  }
  
  checkCollision(x, y, radius) {
    // Check collision with container walls
    const bodies = [this.container.bottom, this.container.left, this.container.right];
    
    for (const body of bodies) {
      const bounds = body.bounds;
      const centerX = (bounds.min.x + bounds.max.x) / 2;
      const centerY = (bounds.min.y + bounds.max.y) / 2;
      const halfWidth = (bounds.max.x - bounds.min.x) / 2;
      const halfHeight = (bounds.max.y - bounds.min.y) / 2;
      
      // Find closest point on rectangle to particle
      const closestX = Math.max(bounds.min.x, Math.min(x, bounds.max.x));
      const closestY = Math.max(bounds.min.y, Math.min(y, bounds.max.y));
      
      // Calculate distance from particle to closest point
      const dx = x - closestX;
      const dy = y - closestY;
      const distSq = dx * dx + dy * dy;
      
      // Check if particle overlaps with rectangle
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        
        // Determine collision normal based on which edge is closest
        let nx, ny;
        
        if (dist < 0.0001) {
          // Particle center is inside rectangle, push out from nearest edge
          const leftDist = Math.abs(x - bounds.min.x);
          const rightDist = Math.abs(x - bounds.max.x);
          const topDist = Math.abs(y - bounds.min.y);
          const bottomDist = Math.abs(y - bounds.max.y);
          
          const minDist = Math.min(leftDist, rightDist, topDist, bottomDist);
          
          if (minDist === leftDist) { nx = -1; ny = 0; }
          else if (minDist === rightDist) { nx = 1; ny = 0; }
          else if (minDist === topDist) { nx = 0; ny = -1; }
          else { nx = 0; ny = 1; }
        } else {
          // Normal points from closest point to particle center
          nx = dx / dist;
          ny = dy / dist;
        }
        
        return { nx, ny, penetration: radius - dist };
      }
    }
    
    return null;
  }
}