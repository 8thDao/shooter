import * as THREE from 'three';

export function createSkyGradientTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Create vertical gradient - warm sunset/golden hour sky
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#1a1a2e');    // Deep navy at top
    gradient.addColorStop(0.3, '#16213e');  // Dark blue
    gradient.addColorStop(0.5, '#4a6fa5');  // Steel blue
    gradient.addColorStop(0.7, '#e8a87c');  // Warm peach
    gradient.addColorStop(0.85, '#f4a261'); // Golden orange
    gradient.addColorStop(1, '#e76f51');    // Sunset orange

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    return new THREE.CanvasTexture(canvas);
}

export function createConcreteTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#777777' : '#999999';
        ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    return new THREE.CanvasTexture(canvas);
}

export function createGrassTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Base gradient - more vibrant green
    const baseGradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 400);
    baseGradient.addColorStop(0, '#4a7c23');   // Bright grass green
    baseGradient.addColorStop(1, '#3d6b1e');   // Slightly darker edge
    ctx.fillStyle = baseGradient;
    ctx.fillRect(0, 0, 512, 512);

    // Add varied grass blades and patches
    const colors = ['#5a8f2a', '#4d7d24', '#68a332', '#3d6b1e', '#72b035', '#528c28'];

    for (let i = 0; i < 15000; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];

        // Mix of small dots and short lines for grass-like texture
        if (Math.random() > 0.7) {
            ctx.fillRect(x, y, 1, 3 + Math.random() * 3);
        } else {
            ctx.fillRect(x, y, 2, 2);
        }
    }

    // Add some subtle yellow/brown patches for natural variation
    for (let i = 0; i < 500; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#8b7355' : '#9caf88';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }

    return new THREE.CanvasTexture(canvas);
}

export function createWoodTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 100; i++) {
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(0, Math.random() * 256, 256, 1);
    }
    return new THREE.CanvasTexture(canvas);
}

export function createDetailTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#606060';
    ctx.lineWidth = 1;
    for (let i = 0; i < 300; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const len = Math.random() * 20 + 5;
        const angle = Math.random() * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
        ctx.stroke();
    }
    return new THREE.CanvasTexture(canvas);
}

export function createCloudTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Transparent background
    ctx.clearRect(0, 0, 256, 256);

    // Draw soft cloud puffs
    const drawPuff = (x, y, radius, opacity) => {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
        gradient.addColorStop(0.5, `rgba(255, 255, 255, ${opacity * 0.5})`);
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    };

    // Create cloud shape with multiple puffs
    drawPuff(128, 128, 80, 0.6);
    drawPuff(90, 120, 50, 0.5);
    drawPuff(170, 130, 55, 0.5);
    drawPuff(110, 100, 40, 0.4);
    drawPuff(150, 110, 45, 0.4);

    return new THREE.CanvasTexture(canvas);
}
