import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { WorldManager } from './World.js';
import { PlayerManager } from './Player.js';
import { InteractionManager } from './Interactions.js';

class Game {
    constructor() {
        this.initScene();
        this.initPhysics();
        
        this.worldManager = new WorldManager(this.scene, this.world);
        this.playerManager = new PlayerManager(this.scene, this.camera, this.world);
        this.interactionManager = new InteractionManager(this);

        this.controls = new PointerLockControls(this.camera, document.body);
        this.setupEventListeners();
        
        this.clock = new THREE.Clock();
        this.animate();
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 0, 500);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        document.body.appendChild(this.renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const sun = new THREE.DirectionalLight(0xffffff, 1.0);
        sun.position.set(50, 100, 50);
        sun.castShadow = true;
        this.scene.add(sun);
    }

    initPhysics() {
        this.world = new CANNON.World();
        this.world.gravity.set(0, -9.82, 0);
        this.world.broadphase = new CANNON.NaiveBroadphase();
        this.world.solver.iterations = 10;
    }

    setupEventListeners() {
        const blocker = document.getElementById('blocker');
        blocker.addEventListener('click', () => this.controls.lock());
        this.controls.addEventListener('lock', () => blocker.style.display = 'none');
        this.controls.addEventListener('unlock', () => blocker.style.display = 'flex');

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        document.addEventListener('keydown', (e) => this.playerManager.handleInput(e.code, true));
        document.addEventListener('keyup', (e) => this.playerManager.handleInput(e.code, false));
        document.addEventListener('mousedown', () => this.playerManager.shoot());
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const delta = Math.min(this.clock.getDelta(), 0.1);
        
        this.world.step(1/60, delta);
        this.playerManager.update(delta);
        this.interactionManager.update();
        
        this.renderer.render(this.scene, this.camera);
    }
}

new Game();
