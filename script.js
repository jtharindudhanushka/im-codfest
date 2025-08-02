/**
 * This script handles:
 * 1. The 3D parallax effect on the character image in response to mouse movement.
 * 2. Drawing and animating an interactive grid on an HTML canvas.
 */
document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENT SETUP ---
    const container = document.getElementById('container');
    const character = document.getElementById('character');
    const canvas = document.getElementById('grid-canvas');

    // Check for all required elements
    if (!container || !character || !canvas) {
        console.error("Initialization failed: One or more required elements are missing.");
        return;
    }

    // --- CANVAS GRID SETUP ---
    const ctx = canvas.getContext('2d');
    let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const gridSize = 40;
    const warpFactor = 80; // How much the grid distorts

    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // --- EVENT LISTENERS ---

    const handleMouseMove = (e) => {
        // Update mouse coordinates for the canvas grid
        mouse.x = e.clientX;
        mouse.y = e.clientY;

        // Character parallax logic
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;
        
        character.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0px)`;
    };

    const handleMouseLeave = () => {
        // Reset mouse for canvas grid
        mouse.x = window.innerWidth / 2;
        mouse.y = window.innerHeight / 2;

        // Reset character transform
        character.style.transition = 'transform 0.5s ease-in-out';
        character.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
        
        setTimeout(() => {
            character.style.transition = 'transform 0.1s ease-out';
        }, 500);
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);

    // --- ANIMATION LOOP ---

    const drawGrid = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--grid-color').trim();
        ctx.lineWidth = 1;

        for (let x = 0; x < canvas.width; x += gridSize) {
            for (let y = 0; y < canvas.height; y += gridSize) {
                const dx = x - mouse.x;
                const dy = y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                const offsetX = (dx / dist) * Math.max(0, warpFactor - dist);
                const offsetY = (dy / dist) * Math.max(0, warpFactor - dist);

                const warpedX = x + offsetX;
                const warpedY = y + offsetY;

                if (x > 0) {
                    const prevDx = (x - gridSize) - mouse.x;
                    const prevDy = y - mouse.y;
                    const prevDist = Math.sqrt(prevDx * prevDx + prevDy * prevDy);
                    const prevOffsetX = (prevDx / prevDist) * Math.max(0, warpFactor - prevDist);
                    const prevOffsetY = (prevDy / prevDist) * Math.max(0, warpFactor - prevDist);
                    ctx.beginPath();
                    ctx.moveTo(warpedX, warpedY);
                    ctx.lineTo((x - gridSize) + prevOffsetX, y + prevOffsetY);
                    ctx.stroke();
                }
                
                if (y > 0) {
                    const prevDx = x - mouse.x;
                    const prevDy = (y - gridSize) - mouse.y;
                    const prevDist = Math.sqrt(prevDx * prevDx + prevDy * prevDy);
                    const prevOffsetX = (prevDx / prevDist) * Math.max(0, warpFactor - prevDist);
                    const prevOffsetY = (prevDy / prevDist) * Math.max(0, warpFactor - prevDist);
                    ctx.beginPath();
                    ctx.moveTo(warpedX, warpedY);
                    ctx.lineTo(x + prevOffsetX, (y - gridSize) + prevOffsetY);
                    ctx.stroke();
                }
            }
        }
    };

    const animate = () => {
        drawGrid();
        requestAnimationFrame(animate);
    };

    animate();
});
