import * as THREE from 'three';
import { ARCamera, ARUtils } from 'ar-js';

interface ModuleControllerConfig {
  camera: ARCamera;
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  modules: Array<{ id: string, type: string }>;
}

class ModuleController {
  private config: ModuleControllerConfig;
  private modules: { [id: string]: any };

  constructor(config: ModuleControllerConfig) {
    this.config = config;
    this.modules = {};
  }

  public async init() {
    await this.config.camera.init();
    this.config.scene.add(this.config.camera);
    this.config.renderer.domElement.addEventListener('click', this.handleModuleClick.bind(this));
  }

  private handleModuleClick(event: MouseEvent) {
    const intersection = ARUtils.getIntersection(event.clientX, event.clientY, this.config.scene, this.config.camera);
    if (intersection && intersection.object) {
      const moduleId = intersection.object.name;
      if (moduleId in this.modules) {
        this.modules[moduleId].onClick(event);
      }
    }
  }

  public addModule(moduleId: string, moduleType: string) {
    switch (moduleType) {
      case 'video':
        this.modules[moduleId] = new VideoModule(moduleId, this.config.scene, this.config.renderer);
        break;
      case 'image':
        this.modules[moduleId] = new ImageModule(moduleId, this.config.scene, this.config.renderer);
        break;
      default:
        throw new Error(`Unknown module type: ${moduleType}`);
    }
  }
}

class VideoModule {
  private video: HTMLVideoElement;
  private texture: THREE.VideoTexture;

  constructor(moduleId: string, scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
    this.video = document.createElement('video');
    this.video.src = `videos/${moduleId}.mp4`;
    this.video.autoplay = true;
    this.video.loop = true;

    this.texture = new THREE.VideoTexture(this.video);
    const material = new THREE.MeshBasicMaterial({ map: this.texture });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.name = moduleId;
    scene.add(mesh);
  }

  public onClick(event: MouseEvent) {
    console.log(`Video module ${this.video.src} clicked`);
  }
}

class ImageModule {
  private image: HTMLImageElement;
  private texture: THREE.Texture;

  constructor(moduleId: string, scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
    this.image = new Image();
    this.image.src = `images/${moduleId}.jpg`;
    this.image.onload = () => {
      this.texture = new THREE.Texture(this.image);
      const material = new THREE.MeshBasicMaterial({ map: this.texture });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
      mesh.name = moduleId;
      scene.add(mesh);
    };
  }

  public onClick(event: MouseEvent) {
    console.log(`Image module ${this.image.src} clicked`);
  }
}

const config: ModuleControllerConfig = {
  camera: new ARCamera(),
  scene: new THREE.Scene(),
  renderer: new THREE.WebGLRenderer({
    canvas: document.getElementById('canvas'),
    antialias: true,
  }),
  modules: [
    { id: 'module1', type: 'video' },
    { id: 'module2', type: 'image' },
  ],
};

const controller = new ModuleController(config);
controller.init();

controller.addModule('module1', 'video');
controller.addModule('module2', 'image');