import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { SoundManager } from './SoundManager';
import { createConcreteTexture, createGrassTexture, createWoodTexture, createDetailTexture, createSkyGradientTexture, createCloudTexture } from './textures';

export class GameEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.isRunning = false;
        this.requestId = null;

        // Systems
        this.soundManager = new SoundManager();
        this.projectiles = [];
        this.raycaster = new THREE.Raycaster();

        // Game State
        this.gameState = {
            isPlaying: false,
            score: 0,
            shotsLeft: 5,
            currentRound: 1,
            recoil: {
                pitchOffset: 0,
                yawOffset: 0,
                kick: 0
            }
        };

        // Assets
        this.weaponGroup = null;
        // Shared Assets
        this.projGeo = new THREE.SphereGeometry(0.05);
        this.projMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });

        // Zoom State
        this.isZoomed = false;
        this.lastZoomTime = 0;
        this.targetMesh = null;

        // Turn-based control
        this.canShoot = false;
    }

    init(matchId, socket) {
        console.log("Game Engine Initializing...", matchId);
        this.matchId = matchId;
        this.socket = socket;

        // Socket Events
        if (this.socket) {
            this.socket.on('opponent_shoot', (data) => {
                console.log("Opponent Shot!", data);
                // Create audio/visual effect for opponent shot
                this.soundManager.playShoot(); // Reuse for now, maybe different pitch?
            });
        }

        // Scene Setup
        this.scene = new THREE.Scene();
        // Sky will be set in createEnvironment
        this.scene.fog = new THREE.Fog(0x4a6fa5, 50, 200);

        // Camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 1.6, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            powerPreference: "high-performance" // Hint for browser
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

        // Lights - warm sunset lighting
        const ambientLight = new THREE.AmbientLight(0xffeedd, 0.4);
        this.scene.add(ambientLight);

        // Hemisphere light for better ground illumination
        const hemiLight = new THREE.HemisphereLight(0xf4a261, 0x3d6b1e, 0.6);
        this.scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffd4a3, 1.5);
        dirLight.position.set(50, 30, 50);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.bias = -0.0001;
        this.scene.add(dirLight);

        // Environment
        this.createEnvironment();
        this.loadWeaponModel();
        this.createTarget();

        // Inputs
        this.onMouseMoveWrapper = this.onMouseMove.bind(this);
        this.onWindowResizeWrapper = this.onWindowResize.bind(this);
        this.onMouseDownWrapper = this.onMouseDown.bind(this);
        this.onKeyDownWrapper = this.onKeyDown.bind(this);

        window.addEventListener('resize', this.onWindowResizeWrapper);
        window.addEventListener('mousedown', this.onMouseDownWrapper);
        document.addEventListener('keydown', this.onKeyDownWrapper);
        document.addEventListener('mousemove', this.onMouseMoveWrapper);
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // Start Loop
        this.isRunning = true;
        this.lastTime = performance.now();
        this.animate();
    }

    createEnvironment() {
        // Skybox with gradient
        const skyTexture = createSkyGradientTexture();
        const skyGeo = new THREE.SphereGeometry(400, 32, 32);
        const skyMat = new THREE.MeshBasicMaterial({
            map: skyTexture,
            side: THREE.BackSide
        });
        const sky = new THREE.Mesh(skyGeo, skyMat);
        this.scene.add(sky);

        // Ground with vibrant grass
        const groundTexture = createGrassTexture();
        groundTexture.wrapS = THREE.RepeatWrapping;
        groundTexture.wrapT = THREE.RepeatWrapping;
        groundTexture.repeat.set(50, 50);

        const groundGeo = new THREE.PlaneGeometry(300, 300);
        const groundMat = new THREE.MeshStandardMaterial({
            map: groundTexture,
            roughness: 0.8
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Distant hills for depth
        this.createDistantHills();

        // Clouds
        this.createClouds();
    }

    createDistantHills() {
        const hillMaterial = new THREE.MeshStandardMaterial({
            color: 0x2d4a1c,
            roughness: 1,
            flatShading: true
        });

        // Create multiple hills at different distances
        const hillConfigs = [
            { x: -80, z: -150, scaleX: 60, scaleY: 15, scaleZ: 30 },
            { x: 0, z: -180, scaleX: 80, scaleY: 20, scaleZ: 40 },
            { x: 100, z: -160, scaleX: 70, scaleY: 18, scaleZ: 35 },
            { x: -120, z: -140, scaleX: 50, scaleY: 12, scaleZ: 25 },
            { x: 150, z: -170, scaleX: 55, scaleY: 14, scaleZ: 28 },
        ];

        hillConfigs.forEach(config => {
            const hillGeo = new THREE.SphereGeometry(1, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2);
            const hill = new THREE.Mesh(hillGeo, hillMaterial);
            hill.position.set(config.x, 0, config.z);
            hill.scale.set(config.scaleX, config.scaleY, config.scaleZ);
            this.scene.add(hill);
        });
    }

    createClouds() {
        const cloudTexture = createCloudTexture();
        const cloudMaterial = new THREE.SpriteMaterial({
            map: cloudTexture,
            transparent: true,
            opacity: 0.7
        });

        // Add several clouds at different positions
        const cloudPositions = [
            { x: -50, y: 60, z: -100, scale: 40 },
            { x: 30, y: 70, z: -120, scale: 50 },
            { x: 80, y: 55, z: -90, scale: 35 },
            { x: -80, y: 65, z: -130, scale: 45 },
            { x: 0, y: 75, z: -150, scale: 55 },
        ];

        cloudPositions.forEach(pos => {
            const cloud = new THREE.Sprite(cloudMaterial.clone());
            cloud.position.set(pos.x, pos.y, pos.z);
            cloud.scale.set(pos.scale, pos.scale * 0.6, 1);
            this.scene.add(cloud);
        });
    }

    loadWeaponModel() {
        const loader = new GLTFLoader();
        loader.load('/models/scene.gltf', (gltf) => {
            this.weaponGroup = gltf.scene;
            this.weaponGroup.scale.set(0.05, 0.05, 0.05);
            this.weaponGroup.position.set(0.3, -0.25, -0.5);

            // Apply textures
            const detailTex = createDetailTexture();
            this.weaponGroup.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    if (child.material) {
                        child.material.map = child.material.map;
                        child.material.roughnessMap = detailTex;
                    }
                }
            });

            this.camera.add(this.weaponGroup);
            this.scene.add(this.camera); // Add camera to scene so weapon moves with it
        }, undefined, (error) => console.error('Error loading weapon:', error));
    }

    createTarget(distance = 20) {
        if (this.targetMesh) this.scene.remove(this.targetMesh);

        this.targetMesh = new THREE.Group();
        // Simple target construction for prototype port
        const boardGeo = new THREE.BoxGeometry(3, 3, 0.1);
        const boardMat = new THREE.MeshStandardMaterial({ color: 0xe0d8c8 });
        const board = new THREE.Mesh(boardGeo, boardMat);
        board.position.set(0, 2.2, 0);
        this.targetMesh.add(board);

        // Rings
        const rings = [
            { r: 1.25, c: 0x000000, s: 5 }, { r: 1.0, c: 0xFFFFFF, s: 6 },
            { r: 0.75, c: 0x000000, s: 7 }, { r: 0.5, c: 0xFFFFFF, s: 8 },
            { r: 0.3, c: 0x000000, s: 9 }, { r: 0.15, c: 0xFF0000, s: 10 }
        ];

        rings.forEach((ring, i) => {
            const geo = new THREE.CylinderGeometry(ring.r, ring.r, 0.02, 32);
            const mat = new THREE.MeshBasicMaterial({ color: ring.c });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.rotation.x = Math.PI / 2;
            mesh.position.set(0, 2.2, 0.05 + (i * 0.01));
            mesh.userData = { isTargetRing: true, score: ring.s };
            this.targetMesh.add(mesh);
        });

        this.targetMesh.position.set(0, 0, -distance);
        this.scene.add(this.targetMesh);
    }

    // Reset score for new round
    resetScore() {
        this.gameState.score = 0;
        if (window.updateGameScore) {
            window.updateGameScore(0);
        }
    }

    // Enable/disable shooting for turn-based play
    setCanShoot(canShoot) {
        this.canShoot = canShoot;
    }

    shoot() {
        if (!this.weaponGroup) return;
        if (!this.canShoot) return; // Turn-based: can't shoot when not your turn

        this.soundManager.playShoot();

        // INSTANT RAYCAST HIT DETECTION - fires from crosshair center
        this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
        const hits = this.raycaster.intersectObjects(this.targetMesh.children, true);

        if (hits.length > 0) {
            const hitObject = hits[0].object;
            if (hitObject.userData && hitObject.userData.isTargetRing) {
                const points = hitObject.userData.score || 5;
                this.gameState.score += points;

                // Update React HUD
                if (window.updateGameScore) {
                    window.updateGameScore(this.gameState.score);
                }

                // Emit hit event to server (server tracks score for round determination)
                if (this.socket && this.matchId) {
                    this.socket.emit('player_hit', { matchId: this.matchId, score: this.gameState.score });
                }
            }
        }

        // Emit Shot Event
        if (this.socket && this.matchId) {
            const direction = new THREE.Vector3(0, 0, -1);
            direction.applyQuaternion(this.camera.quaternion);
            this.socket.emit('player_shoot', {
                matchId: this.matchId,
                position: this.camera.position,
                direction: direction
            });
        }

        // Recoil
        const pitchKick = 0.06;
        const yawKick = (Math.random() - 0.5) * 0.03;
        this.camera.rotation.x -= pitchKick;
        this.camera.rotation.y += yawKick;
        this.gameState.recoil.pitchOffset += pitchKick;
        this.gameState.recoil.yawOffset += yawKick;
        this.gameState.recoil.kick = 0.25;

        // Auto-unzoom after shot (scope bounces back)
        if (this.isZoomed) {
            this.isZoomed = false;
        }

        // Visual Projectile (no longer used for hit detection, just visual effect)
        const proj = new THREE.Mesh(this.projGeo, this.projMat);
        proj.position.copy(this.camera.position);

        const dir = new THREE.Vector3(0, 0, -1);
        dir.applyQuaternion(this.camera.quaternion);

        const velocity = dir.multiplyScalar(150);
        proj.userData = { velocity: velocity, lifetime: 0 };
        this.scene.add(proj);
        this.projectiles.push(proj);
    }

    updatePhysics(rawDelta) {
        // Cap physics step to prevent explosion on lag spikes
        const delta = Math.min(rawDelta, 0.05);

        // Zoom Interpolation
        const targetFOV = this.isZoomed ? 30 : 75;
        if (Math.abs(this.camera.fov - targetFOV) > 0.1) {
            this.camera.fov += (targetFOV - this.camera.fov) * delta * 10;
            this.camera.updateProjectionMatrix();
        }

        // Recoil Recovery
        const recoil = this.gameState.recoil;
        const recoverySpeed = 4.0;
        const lerpFactor = 1 - Math.exp(-recoverySpeed * delta);

        if (Math.abs(recoil.pitchOffset) > 0.001 || Math.abs(recoil.yawOffset) > 0.001) {
            const prevPitch = recoil.pitchOffset;
            const prevYaw = recoil.yawOffset;
            recoil.pitchOffset *= (1 - lerpFactor);
            recoil.yawOffset *= (1 - lerpFactor);
            this.camera.rotation.x += (prevPitch - recoil.pitchOffset);
            this.camera.rotation.y -= (prevYaw - recoil.yawOffset);
        }

        // Weapon Kick
        recoil.kick *= (1 - lerpFactor * 2);
        if (this.weaponGroup) {
            this.weaponGroup.position.z = -0.5 + recoil.kick;
            this.weaponGroup.rotation.x = recoil.kick * 2.5;
        }

        // Projectiles (visual only - hit detection is now handled instantly in shoot())
        const gravity = new THREE.Vector3(0, -9.8, 0);
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.userData.velocity.add(gravity.clone().multiplyScalar(delta));
            p.position.add(p.userData.velocity.clone().multiplyScalar(delta));

            // Remove projectile after lifetime expires
            p.userData.lifetime += delta;
            if (p.userData.lifetime > 2) {
                this.scene.remove(p);
                this.projectiles.splice(i, 1);
            }
        }
    }

    onMouseDown(e) {
        if (document.pointerLockElement !== this.canvas) {
            this.canvas.requestPointerLock();
        } else {
            // Right click = zoom, Left click = shoot
            if (e.button === 2) {
                // Right click - toggle zoom
                this.isZoomed = !this.isZoomed;
            } else if (e.button === 0) {
                // Left click - shoot
                this.shoot();
            }
        }
    }

    onKeyDown(e) {
        // Controls handled by PointerLockControls?
        // Implementing basic mouse look manually for now since PointerLockControls relies on DOM
    }

    onMouseMove(e) {
        if (document.pointerLockElement === this.canvas) {
            const sensitivity = 0.002;
            this.camera.rotation.y -= e.movementX * sensitivity;
            this.camera.rotation.x -= e.movementY * sensitivity;
            this.camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.camera.rotation.x));
        }
    }

    onWindowResize() {
        if (!this.camera || !this.renderer) return;
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        if (!this.isRunning) return;

        this.requestId = requestAnimationFrame(this.animate.bind(this));

        const now = performance.now();
        const delta = (now - this.lastTime) / 1000;
        this.lastTime = now;

        this.updatePhysics(delta);
        this.renderer.render(this.scene, this.camera);
    }



    dispose() {
        this.isRunning = false;
        if (this.requestId) cancelAnimationFrame(this.requestId);

        window.removeEventListener('resize', this.onWindowResizeWrapper);
        window.removeEventListener('mousedown', this.onMouseDownWrapper);
        document.removeEventListener('keydown', this.onKeyDownWrapper);
        document.removeEventListener('mousemove', this.onMouseMoveWrapper);

        this.renderer.dispose();
    }
}
