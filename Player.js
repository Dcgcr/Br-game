import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class PlayerManager {
    constructor(scene, camera, world) {
        this.scene = scene;
        this.camera = camera;
        this.world = world;

        this.hp = 100;
        this.ammo = 30;
        this.isMounted = false;
        this.currentVehicle = null;

        this.moveState = { forward: false, backward: false, left: false, right: false };
        this.velocity = new THREE.Vector3();
        
        // Physics Body
        this.body = new CANNON.Body({
            mass: 5,
            shape: new CANNON.Sphere(1),
            fixedRotation: true
        });
        this.body.position.set(0, 5, 0);
        this.world.addBody(this.body);

        // Visual Placeholder for Weapon
        this.weapon = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.1, 0.5),
            new THREE.MeshStandardMaterial({ color: 0x333333 })
        );
        this.camera.add(this.weapon);
        this.weapon.position.set(0.3, -0.2, -0.5);
        this.scene.add(this.camera);
    }

    handleInput(code, isPressed) {
        if (code === 'KeyW') this.moveState.forward = isPressed;
        if (code === 'KeyS') this.moveState.backward = isPressed;
        if (code === 'KeyA') this.moveState.left = isPressed;
        if (code === 'KeyD') this.moveState.right = isPressed;
        if (isPressed && code === 'Space' && Math.abs(this.body.velocity.y) < 0.5) {
            this.body.velocity.y = 6;
        }
    }

    shoot() {
        if (this.ammo <= 0 || this.isMounted) return;
        this.ammo--;
        document.getElementById('ammo-val').innerText = `${this.ammo} / 90`;

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
        
        const intersects = raycaster.intersectObjects(this.scene.children, true);
        if (intersects.length > 0) {
            const hit = intersects[0];
            this.createHitEffect(hit.point);
            
            // Logic for breaking windows or damaging players
            if (hit.object.userData.breakable) {
                hit.object.visible = false;
                if(hit.object.userData.physicsBody) {
                    this.world.removeBody(hit.object.userData.physicsBody);
                }
            }
        }
    }

    createHitEffect(pos) {
        const geo = new THREE.SphereGeometry(0.05);
        const mat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        const spark = new THREE.Mesh(geo, mat);
        spark.position.copy(pos);
        this.scene.add(spark);
        setTimeout(() => this.scene.remove(spark), 100);
    }

    update(delta) {
        if (this.isMounted && this.currentVehicle) {
            this.body.position.copy(this.currentVehicle.mesh.position);
            this.body.position.y += 1.5;
            this.camera.position.copy(this.body.position);
            
            // Vehicle handling
            if (this.moveState.forward) this.currentVehicle.drive(1);
            if (this.moveState.backward) this.currentVehicle.drive(-1);
            return;
        }

        const speed = 20;
        const direction = new THREE.Vector3();
        this.camera.getWorldDirection(direction);
        direction.y = 0;
        direction.normalize();

        const side = new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0), direction).normalize();

        let moveX = 0, moveZ = 0;
        if (this.moveState.forward) { moveX += direction.x; moveZ += direction.z; }
        if (this.moveState.backward) { moveX -= direction.x; moveZ -= direction.z; }
        if (this.moveState.left) { moveX += side.x; moveZ += side.z; }
        if (this.moveState.right) { moveX -= side.x; moveZ -= side.z; }

        this.body.velocity.x = moveX * speed;
        this.body.velocity.z = moveZ * speed;

        this.camera.position.copy(this.body.position);
        this.camera.position.y += 0.8;
    }
}
