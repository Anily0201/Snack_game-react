export interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
    size: number;
    type: 'explosion' | 'smoke' | 'dust'; // New types
  }
  
  export class ParticleSystem {
    particles: Particle[] = [];
  
    createExplosion(x: number, y: number, color: string, count: number = 20) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2 + 1;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.0,
          color,
          size: Math.random() * 3 + 2,
          type: 'explosion'
        });
      }
    }

    createSmoke(x: number, y: number) {
        // Slow moving, large, transparent
        this.particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.8) * 0.5,
            life: 1.0,
            color: 'rgba(100, 100, 120, 0.1)',
            size: Math.random() * 20 + 20,
            type: 'smoke'
        });
    }

    createDust(w: number, h: number, count: number = 5) {
        for(let i=0; i<count; i++) {
             this.particles.push({
                 x: Math.random() * w,
                 y: Math.random() * h,
                 vx: (Math.random() - 0.5) * 0.2,
                 vy: (Math.random() - 0.5) * 0.2,
                 life: Math.random() * 0.5 + 0.5, // Random life helps twinkling
                 color: 'rgba(255, 255, 200, 0.3)',
                 size: Math.random() * 2,
                 type: 'dust'
             })
        }
    }
  
    update(w: number, h: number) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.type === 'explosion') {
            p.life -= 0.02;
            p.size *= 0.95;
        } else if (p.type === 'smoke') {
            p.life -= 0.005; // Long lasting
            p.size += 0.1; // Expand
        } else if (p.type === 'dust') {
            p.life -= 0.005; 
            // Wrap around screen for dust
            if(p.x < 0) p.x = w;
            if(p.x > w) p.x = 0;
            if(p.y < 0) p.y = h;
            if(p.y > h) p.y = 0;
            // Twinkle effect logic could go here (oscillating opacity)
        }
        
        if (p.life <= 0) {
            if (p.type === 'dust') {
                // Respawn dust
                p.life = 1.0;
                p.x = Math.random() * w;
                p.y = Math.random() * h;
            } else {
                this.particles.splice(i, 1);
            }
        }
      }
    }
  
    draw(ctx: CanvasRenderingContext2D) {
      ctx.save();
      for (const p of this.particles) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Extra glow for explosion
        if(p.type === 'explosion') {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
      }
      ctx.restore();
    }
  }
