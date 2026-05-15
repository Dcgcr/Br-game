import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class WorldManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.interactables = [];
        this.generateTerrain();
        this.generateBuildings();
        this.spawnEntities();
    }

    generateTerrain() {
        const size = 1000;
        const geo = new THREE.PlaneGeometry(size, size);
        const mat = new THREE.MeshStandardMaterial({ color: 0x4a7a4a });
        const ground = new THREE.Mesh(geo, mat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        const groundBody = new CANNON.Body({ mass: 0 });
        groundBody.addShape(new CANNON.Plane());
        groundBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        this.world.addBody(groundBody);
    }

    generateBuildings() {
        this.createBuilding(20, 0, 20);
        this.createBuilding(-30, 0, 50);
    }

    createBuilding(x, y, z) {
        const group = new THREE.Group();
        group.position.set(x, y, z);
        
        const mat = new THREE.MeshStandardMaterial({ color: 0x999999 });
        
        // Walls
        const wallConfigs = [
            { pos: [0, 4, 5], size: [10, 8, 0.5] }, // Back
            { pos: [5, 4, 0], size: [0.5, 8, 10] }, // Right
            { pos: [-5, 4, 0], size: [0.5, 8, 10] }, // Left
            { pos: [3, 4, -5], size: [4, 8, 0.5] }, // Front Right
            { pos: [-3, 4, -5], size: [4, 8, 0.5] }, // Front Left
        ];

        wallConfigs.forEach(cfg => {
            const wall = new THREE.Mesh(new THREE.BoxGeometry(...cfg.size), mat);
            wall.position.set(...cfg.pos);
            group.add(wall);
            
            const body = new CANNON.Body({ mass: 0 });
            body.addShape(new CANNON.Box(new CANNON.Vec3(cfg.size[0]/2, cfg.size[1]/2, cfg.size[2]/2)));
            body.position.set(x + cfg.pos[0], y + cfg.pos[1], z + cfg.pos[2]);
            this.world.addBody(body);
        });

        // Breakable Window
        const winGeo = new THREE.BoxGeometry(2, 2, 0.1);
        const winMat = new THREE.MeshStandardMaterial({ color: 0x88ccff, transparent: true, opacity: 0.5 });
        const windowMesh = new THREE.Mesh(winGeo, winMat);
        windowMesh.position.set(0, 5, 5.2);
        windowMesh.userData.breakable = true;
        group.add(windowMesh);

        // Interactive Door
        const door = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 0.2), new THREE.MeshStandardMaterial({ color: 0x5d4037 }));
        door.position.set(0, 2, -5);
        door.userData.interactive = true;
        door.userData.type = 'door';
        group.add(door);

        this.scene.add(group);
        this.interactables.push(door);
    }

    spawnEntities() {
        this.vehicles = [
            new Vehicle(this.scene, this.world, { x: 10, z: -10, color: 0xff0000, type: 'car' }),
            new Vehicle(this.scene, this.world, { x: -10, z: -20, color: 0x333333, type: 'bike' }),
            new Vehicle(this.scene, this.world, { x: 0, z: -30, color: 0x8b4513, type: 'horse' })
        ];
    }
}

class Vehicle {
    constructor(scene, world, config) {
        this.type = config.type;
        const size = this.type === 'car' ? [4, 2, 6] : this.type === 'bike' ? [1, 1.5, 3] : [1.2, 2, 2.5];
        
        this.mesh = new THREE.Mesh(
            new THREE.BoxGeometry(...size),
            new THREE.MeshStandardMaterial({ color: config.color })
        );
        this.mesh.position.set(config.x, size[1]/2, config.z);
        this.mesh.userData.interactive = true;
        this.mesh.userData.type = 'vehicle';
        this.mesh.userData.parent = this;
        scene.add(this.mesh);

        this.body = new CANNON.Body({
            mass: 50,
            shape: new CANNON.Box(new CANNON.Vec3(size[0]/2, size[1]/2, size[2]/2))
        });
        this.body.position.copy(this.mesh.position);
        world.addBody(this.body);
    }

    drive(dir) {
        const speed = this.type === 'horse' ? 15 : 40;
        const force = new CANNON.Vec3(0, 0, dir * speed);
        this.body.applyLocalForce(force, new CANNON.Vec3(0, 0, 0));
        this.mesh.position.copy(this.body.position);
        this.mesh.quaternion.copy(this.body.quaternion);
    }
}
