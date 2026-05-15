import * as THREE from 'three';

export class InteractionManager {
    constructor(game) {
        this.game = game;
        this.raycaster = new THREE.Raycaster();
        this.prompt = document.getElementById('interaction-prompt');
        this.target = null;

        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyF' && this.target) {
                this.interact();
            }
        });
    }

    update() {
        this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.game.camera);
        const intersects = this.raycaster.intersectObjects(this.game.scene.children, true);
        
        let found = false;
        for (let hit of intersects) {
            if (hit.distance < 5 && hit.object.userData.interactive) {
                this.target = hit.object;
                this.prompt.style.display = 'block';
                this.prompt.innerText = `PRESS [F] TO ${this.target.userData.type.toUpperCase()}`;
                found = true;
                break;
            }
        }

        if (!found) {
            this.target = null;
            this.prompt.style.display = 'none';
        }
    }

    interact() {
        const data = this.target.userData;
        
        if (data.type === 'door') {
            this.target.rotation.y = this.target.rotation.y === 0 ? Math.PI / 2 : 0;
        }

        if (data.type === 'vehicle') {
            if (!this.game.playerManager.isMounted) {
                this.game.playerManager.isMounted = true;
                this.game.playerManager.currentVehicle = data.parent;
                this.prompt.innerText = "PRESS [F] TO EXIT";
            } else {
                this.game.playerManager.isMounted = false;
                this.game.playerManager.currentVehicle = null;
                this.game.playerManager.body.position.x += 3;
            }
        }
    }
}
