import './js/art.js';
import './js/rig.js';

const views = Object.fromEntries(Object.keys(window.characterArt)
  .map(view => [view,new window.CharacterRig(view)]));

// Ricks Clips supplies a Pen for WebGL and {g} for the Blender exporter.
export function gokuActor({
  id = 'goku', view = 'front', rotations = {}, hidden = [], x = 0, y = 0, z = 0, s = 1
} = {}) {
  if (!Object.hasOwn(views,view)) throw new RangeError('Unknown Goku view: '+view);
  const rig = views[view];
  const hiddenIds = new Set(hidden);
  const pose = rig.parts.map(({id}) => [id, rotations[id] ?? 0, !hiddenIds.has(id)]);
  for (const [id, angle] of Object.entries(rotations)) {
    if (!rig.byId.has(id) || !Number.isFinite(angle)) throw new RangeError('Invalid rotation for '+id);
  }
  for (const id of hiddenIds) {
    if (!rig.byId.has(id)) throw new RangeError('Unknown Goku part: '+id);
  }
  return {
    key: JSON.stringify([id,view,pose]), x,y,z,s,
    draw({g}) {
      for (const [id,rotation,visible] of pose) {
        const part = rig.byId.get(id);
        part.rotation = rotation;
        part.visible = visible;
      }
      g.save();
      // Kit artboard is 600×1000. Align bind soles to the card's ground line.
      g.translate(50,193);
      rig.paint(g);
      g.restore();
    }
  };
}


