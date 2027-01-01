/**
 * The author's head in 3D (FR-47).
 *
 * The only module that imports `three`. Load it with `import()`, never with a
 * static import, or the library lands in the page's initial JavaScript.
 */

import {
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  NeutralToneMapping,
  type Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import * as SCENE_CONSTANTS from './constants/scene';
import type { HeadPose, Point } from './timeline';

export interface Head {
  readonly resize: (side: number) => void;
  /** `gaze` is where the head looks, from -1 to 1 on each axis. */
  readonly draw: (pose: HeadPose, gaze: Point, time: number) => void;
  readonly dispose: () => void;
}

const SIDEWAYS = new Vector3(1, 0, 0);

async function loadModel(): Promise<Object3D> {
  const response = await fetch(SCENE_CONSTANTS.MODEL_URL);

  if (!response.ok || response.body === null) {
    throw new Error(`${SCENE_CONSTANTS.MODEL_URL} answered ${response.status}.`);
  }

  const unpacked = response.body.pipeThrough(
    new DecompressionStream(SCENE_CONSTANTS.MODEL_ENCODING),
  );
  const { scene } = await new GLTFLoader().parseAsync(
    await new Response(unpacked).arrayBuffer(),
    '',
  );

  return scene;
}

function lightFrom({
  colour,
  strength,
  from: [x, y, z],
}: typeof SCENE_CONSTANTS.KEY_LIGHT | typeof SCENE_CONSTANTS.RIM_LIGHT): DirectionalLight {
  const light = new DirectionalLight(colour, strength);

  light.position.set(x, y, z);

  return light;
}

/** What the head reflects. It lives on the graphics card only. */
function lightRoom(renderer: WebGLRenderer): WebGLRenderTarget {
  const generator = new PMREMGenerator(renderer);
  const room = generator.fromScene(new RoomEnvironment(), SCENE_CONSTANTS.ROOM_BLUR);

  generator.dispose();

  return room;
}

/** Rejects when the browser has no WebGL or the model does not load. */
export async function createHead(canvas: HTMLCanvasElement): Promise<Head> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const model = await loadModel().catch((cause: unknown) => {
    renderer.dispose();
    throw cause;
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(
    SCENE_CONSTANTS.FIELD_OF_VIEW,
    1,
    SCENE_CONSTANTS.NEAREST,
    SCENE_CONSTANTS.FARTHEST,
  );
  const head = new Group();
  let room = lightRoom(renderer);

  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = SCENE_CONSTANTS.EXPOSURE;
  camera.position.z = SCENE_CONSTANTS.CAMERA_DISTANCE;
  scene.environment = room.texture;
  scene.environmentIntensity = SCENE_CONSTANTS.ROOM_LIGHT;
  model.scale.setScalar(SCENE_CONSTANTS.MODEL_SCALE);
  model.position.y = SCENE_CONSTANTS.MODEL_DROP;
  head.add(model);
  scene.add(head, lightFrom(SCENE_CONSTANTS.KEY_LIGHT), lightFrom(SCENE_CONSTANTS.RIM_LIGHT));

  const lids: { node: Object3D; rest: Quaternion; isWinking: boolean }[] = [];
  const brows: { node: Object3D; isWinking: boolean }[] = [];

  model.traverse((node) => {
    if (node.name.startsWith(SCENE_CONSTANTS.LASHES) && node.parent !== null) {
      const lid = node.parent;

      lids.push({ node: lid, rest: lid.quaternion.clone(), isWinking: lid.position.x > 0 });
    }

    if (node.name.startsWith(SCENE_CONSTANTS.BROWS)) {
      brows.push({ node, isWinking: node.name.includes(SCENE_CONSTANTS.WINKING_BROW) });
    }
  });

  const turn = new Quaternion();
  let side = 0;

  /*
   * A phone may take the graphics card away from a page and give it back. The
   * renderer uploads the model again by itself, but not what it drew.
   */
  const relight = () => {
    room = lightRoom(renderer);
    scene.environment = room.texture;
    renderer.render(scene, camera);
  };

  canvas.addEventListener('webglcontextrestored', relight);

  return {
    resize(next) {
      if (next !== side) {
        side = next;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, SCENE_CONSTANTS.MAX_PIXEL_RATIO));
        renderer.setSize(side, side, false);
      }
    },
    draw({ spin, tumble, lean, blink, wink, nod, float }, gaze, time) {
      for (const { node, rest, isWinking } of lids) {
        const closed = Math.max(blink, isWinking ? wink : 0);

        node.quaternion
          .copy(turn.setFromAxisAngle(SIDEWAYS, closed * SCENE_CONSTANTS.LID_ANGLE))
          .multiply(rest);
      }

      for (const { node, isWinking } of brows) {
        node.position.y =
          wink * (isWinking ? SCENE_CONSTANTS.WINKING_BROW_DROP : SCENE_CONSTANTS.OTHER_BROW_RISE);
      }

      const attention = MathUtils.lerp(1, SCENE_CONSTANTS.NOD_GAZE, nod);

      head.position.y =
        Math.sin(time * SCENE_CONSTANTS.FLOAT_RATE) * SCENE_CONSTANTS.FLOAT_HEIGHT * float;
      head.rotation.set(
        tumble + gaze.y * SCENE_CONSTANTS.GAZE_PITCH * attention + nod * SCENE_CONSTANTS.NOD_PITCH,
        spin + gaze.x * SCENE_CONSTANTS.GAZE_YAW * attention,
        lean +
          nod * SCENE_CONSTANTS.NOD_TILT +
          Math.sin(time * SCENE_CONSTANTS.SWAY_RATE) * SCENE_CONSTANTS.SWAY_ANGLE * float,
      );
      renderer.render(scene, camera);
    },
    dispose() {
      canvas.removeEventListener('webglcontextrestored', relight);
      model.traverse((node) => {
        if (node instanceof Mesh) {
          node.geometry.dispose();

          for (const material of [node.material].flat()) {
            for (const value of Object.values(material)) {
              if (value instanceof Texture) {
                value.dispose();
              }
            }

            material.dispose();
          }
        }
      });
      room.dispose();
      renderer.dispose();
      // A page may hold only a few WebGL contexts, and garbage collection is late.
      renderer.forceContextLoss();
    },
  };
}
