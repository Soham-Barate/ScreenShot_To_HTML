/**
 * ScreenShot → HTML  ·  Custom Neon Cursor & Trail
 */

(() => {
    const cursorCanvas = document.createElement('canvas');
    const ctx = cursorCanvas.getContext('2d');
    document.body.appendChild(cursorCanvas);

    cursorCanvas.style.position = 'fixed';
    cursorCanvas.style.top = '0';
    cursorCanvas.style.left = '0';
    cursorCanvas.style.width = '100vw';
    cursorCanvas.style.height = '100vh';
    cursorCanvas.style.zIndex = '9999';
    cursorCanvas.style.pointerEvents = 'none';

    let cw, ch;
    function resizeCursor() {
        cw = cursorCanvas.width = window.innerWidth;
        ch = cursorCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCursor);
    resizeCursor();

    // Start in the center of the screen so it's instantly visible
    const mouse = { x: cw / 2, y: ch / 2 }; 
    const trail = [];
    const maxTrailLength = 25; 
    let isHovering = false; 

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        
        const target = e.target;
        isHovering = !!(target && target.closest('a, button, input, select, .upload-zone, .copy-btn, .output-tab'));
    });

    const neonViolet = '#8b5cf6';

    function animateCursor() {
        ctx.clearRect(0, 0, cw, ch);
        
        // Push current mouse position every frame
        trail.push({ x: mouse.x, y: mouse.y });
        if (trail.length > maxTrailLength) {
            trail.shift();
        }
        
        if (trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(trail[0].x, trail[0].y);
            
            for (let i = 1; i < trail.length - 1; i++) {
                const xc = (trail[i].x + trail[i + 1].x) / 2;
                const yc = (trail[i].y + trail[i + 1].y) / 2;
                ctx.quadraticCurveTo(trail[i].x, trail[i].y, xc, yc);
            }
            ctx.lineTo(mouse.x, mouse.y);
            
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            // Solid stroke
            ctx.lineWidth = isHovering ? 4 : 2;
            ctx.strokeStyle = neonViolet;
            ctx.globalAlpha = 0.8;
            ctx.stroke();
            
            // Outer neon glow
            ctx.lineWidth = isHovering ? 8 : 4;
            ctx.shadowBlur = 15;
            ctx.shadowColor = neonViolet;
            ctx.globalAlpha = 0.4;
            ctx.stroke();
            
            // Reset state
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1.0;
        }

        // Draw Custom Cursor Shape
        const cursorSize = isHovering ? 10 : 5;
        const rotation = performance.now() * 0.003; 
        
        ctx.save();
        ctx.translate(mouse.x, mouse.y);
        ctx.rotate(rotation);
        
        ctx.beginPath();
        ctx.moveTo(0, -cursorSize);
        ctx.lineTo(cursorSize, 0);
        ctx.lineTo(0, cursorSize);
        ctx.lineTo(-cursorSize, 0);
        ctx.closePath();
        
        ctx.strokeStyle = '#fafafa';
        ctx.lineWidth = 1.5;
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = neonViolet;
        
        if (isHovering) {
            ctx.fillStyle = 'rgba(139, 92, 246, 0.4)';
            ctx.fill();
        }
        
        ctx.stroke();
        ctx.restore();
        
        requestAnimationFrame(animateCursor);
    }
    
    animateCursor();
})();
