// engine/assets30.js — 3.0 outside models in the channel look (T.assets.*). Loads glTF/GLB (Kenney, Quaternius, KayKit,
// Poly Pizza CC0 packs, see packs/asset_sources.json), then "toonifies" them: every material becomes a channel mat() in a
// colour taken from the model (or a palette), with the stage's toon ramp, rim and clearcoat, so a bought-in barrel or tank
// sits next to our sets without looking pasted in. Scaled by height in metres, feet on the floor, shadows on.
//
//   // top of the shot module:  await T.assets.load('tank', '/refs/assets/kenney-military/tank.glb');
//   init: const tank = st.add(T.assets.place('tank', { height: 2.4, at: [3, 0, -2], yaw: 0.4, palette: ['#5a6a3a', '#3a4028'] }));
//   T.assets.toonify(obj, { palette, sat }) works on any Object3D;  T.assets.list() → loaded names
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mat } from './kit3d.js';

const lib = new Map();
export async function load(name, url) { if (lib.has(name)) return lib.get(name); const g = await new GLTFLoader().loadAsync(url); lib.set(name, g); return g; }
export const list = () => [...lib.keys()];
export function toonify(obj, o = {}) {
  let i = 0; const pal = o.palette;
  obj.traverse(m => { if (!m.isMesh) return; const src = [].concat(m.material); const out = src.map(s => { const c = pal ? pal[i++ % pal.length] : '#' + (s.color ? s.color.clone().offsetHSL(0, (o.sat ?? 0) , 0).getHexString() : 'aaaaaa');
    return mat(c, { rough: Math.max(0.35, s.roughness ?? 0.7), metal: Math.min(0.8, s.metalness ?? 0), rim: 0.45, map: o.keepTex ? s.map : null, transparent: s.transparent, opacity: s.opacity }); });
    m.material = Array.isArray(m.material) ? out : out[0]; m.castShadow = true; m.receiveShadow = true; });
  return obj;
}
export function place(name, o = {}) {
  const g = lib.get(name); if (!g) throw new Error(`T.assets: '${name}' not loaded (await T.assets.load first)`);
  const obj = SkeletonUtils.clone(g.scene); if (o.toon !== false) toonify(obj, o);
  const bb = new THREE.Box3().setFromObject(obj), size = bb.getSize(new THREE.Vector3()); const s = o.height ? o.height / Math.max(1e-3, size.y) : o.scale || 1;
  obj.scale.setScalar(s); const holder = new THREE.Group(); holder.add(obj); obj.position.set(-(bb.min.x + size.x / 2) * s, -bb.min.y * s, -(bb.min.z + size.z / 2) * s);
  holder.position.set(...(o.at || [0, 0, 0])); holder.rotation.y = o.yaw || 0; holder.userData.asset = name; if (g.animations?.length) holder.userData.clips = g.animations; return holder;
}
// play a glTF animation as a pure function of t (clip by name or index)
export function pose(holder, t, clip = 0) { const clips = holder.userData.clips; if (!clips) return holder; const c = typeof clip === 'number' ? clips[clip] : clips.find(x => x.name === clip);
  holder.userData.mixer ??= new THREE.AnimationMixer(holder); const a = holder.userData.mixer.clipAction(c); a.play(); holder.userData.mixer.setTime(t % c.duration); return holder; }
