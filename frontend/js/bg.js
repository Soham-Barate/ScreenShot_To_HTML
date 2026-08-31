/**
 * ScreenShot → HTML  ·  Neon Geometry Background
 *
 * A beautiful, procedural, resource-friendly WebGL-like Canvas animation
 * that simulates a looping neon geometry video.
 */

(() => {
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d', { alpha: false }); // Optimize for no alpha channel on root
document.body.prepend(canvas);

canvas.style.position = 'fixed';
canvas.style.top = '0';
canvas.style.left = '0';
canvas.style.width = '100vw';
canvas.style.height = '100vh';
canvas.style.zIndex = '-1';
canvas.style.pointerEvents = 'none';

let width, height;
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const shapes = [];
// Neon colors matching the dark glassmorphic theme
const colors = ['#8b5cf6', '#3b82f6', '#ec4899', '#06b6d4', '#a855f7'];

class NeonShape {
    constructor() {
        this.reset(true);
    }
    
    reset(randomizePosition = false) {
        // Increased shape size (roughly double)
        this.size = Math.random() * 150 + 60;
        this.x = randomizePosition ? Math.random() * width : (Math.random() > 0.5 ? -this.size : width + this.size);
        this.y = randomizePosition ? Math.random() * height : Math.random() * height;
        
        // Very slow drifting velocity
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
        
        this.rotation = Math.random() * Math.PI * 2;
        this.vRotation = (Math.random() - 0.5) * 0.015;
        
        // Hexagons, triangles, squares, pentagons
        this.sides = Math.floor(Math.random() * 4) + 3; 
        
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.opacity = Math.random() * 0.5 + 0.1; // Base opacity
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.vRotation;
        
        // Wrap around smoothly
        const buffer = this.size + 50;
        if (this.x < -buffer) this.x = width + buffer;
        if (this.x > width + buffer) this.x = -buffer;
        if (this.y < -buffer) this.y = height + buffer;
        if (this.y > height + buffer) this.y = -buffer;
    }
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.beginPath();
        for (let i = 0; i < this.sides; i++) {
            const angle = (i * 2 * Math.PI) / this.sides;
            const px = Math.cos(angle) * this.size;
            const py = Math.sin(angle) * this.size;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        
        // Base line
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1;
        ctx.globalAlpha = this.opacity;
        ctx.stroke();
        
        // Neon glow
        ctx.lineWidth = 3;
        ctx.globalAlpha = this.opacity * 0.7;
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        ctx.stroke();
        
        ctx.restore();
    }
}

// Create shapes
for (let i = 0; i < 25; i++) {
    shapes.push(new NeonShape());
}

// Ensure the first frame renders purely solid black so there's no ghosting before trail starts
ctx.fillStyle = '#09090b';
ctx.fillRect(0, 0, width, height);

function animate() {
    // Dark background with slight trail effect for smoothness
    ctx.fillStyle = 'rgba(9, 9, 11, 0.3)';
    ctx.fillRect(0, 0, width, height);
    
    shapes.forEach(shape => {
        shape.update();
        shape.draw();
    });
    
    requestAnimationFrame(animate);
}

// Start animation
animate();
})();
