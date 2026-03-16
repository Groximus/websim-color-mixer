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
    const wallThickness = 10;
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
        containerWidth,
        wallThickness,
        { isStatic: true, friction: 0.3, restitution: 0.1 }
      ),
      left: Matter.Bodies.rectangle(
        centerX - containerWidth / 2,
        bottomY - containerHeight / 2,
        wallThickness,
        containerHeight,
        { isStatic: true, friction: 0.3, restitution: 0.1 }
      ),
      right: Matter.Bodies.rectangle(
        centerX + containerWidth / 2,
        bottomY - containerHeight / 2,
        wallThickness,
        containerHeight,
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
      
      if (x + radius > bounds.min.x && 
          x - radius < bounds.max.x &&
          y + radius > bounds.min.y && 
          y - radius < bounds.max.y) {
        
        // Calculate collision response
        const centerX = (bounds.min.x + bounds.max.x) / 2;
        const centerY = (bounds.min.y + bounds.max.y) / 2;
        
        const dx = x - centerX;
        const dy = y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
          const nx = dx / distance;
          const ny = dy / distance;
          
          return { nx, ny, penetration: radius };
        }
      }
    }
    
    return null;
  }
}