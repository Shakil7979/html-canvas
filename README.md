# Goku character rig

Open `index.html` in a current Chrome, Edge, Firefox or Safari browser. The project uses HTML5 Canvas and runs locally with no dependencies or server. The front, left, back and right directions use static standing poses. Choose a direction with the buttons or drag horizontally over the character with a mouse or finger. Dragging advances through four 90-degree views. Each view keeps its own pose while you switch between views.

Select a part in **Rig hierarchy** and drag **Rotation** to test its joint. **Pivots** shows bind points after transformation, and **Skeleton** draws parent-child links. The visibility checkbox affects just the selected drawing layer. **Reset pose** restores the active view's transforms and visibility. For the clearest results, use small to moderate rotations. Extreme angles can expose seams or cross other layers because the artwork uses rigid cutout pieces with fixed drawing order.

## Exports

- `exports/front.png`, `exports/left.png`, `exports/back.png` and `exports/right.png` are 1500 × 2400 transparent rest-pose images.
- The four direction folders in `exports/layers/` contain one transparent PNG per painted rig node, aligned to the same 1500 × 2400 artboard. Structural nodes have no PNG.
- The four direction-specific `*.rig.json` files describe the bind pose and reference layers relative to their own location. `exports/metadata.json` identifies the character, views, dimensions and units.
- **Pose PNG** exports the active view with the current rotation and visibility settings. Rig overlays stay out of the PNG. **Rig JSON** exports the active view's current transforms. Save it alongside the matching `layers` directory when importing it into another tool.
- **Export pack** downloads the rest-pose images, layers and JSON files together.

The four views share stable part IDs. View labels follow the direction the character faces on screen. Part IDs refer to the character's anatomy. The side adapter and export alias remains available for existing integrations and matches left. The complete artwork is authored in `js/art.js` using vector path commands rendered through Canvas `Path2D`.

## Rig format

The design artboard is 500 × 800 units and starts at its top-left. Rotation is clockwise in degrees. Positions and pivots use bind artboard coordinates. A part's local matrix maps its bind artwork into its parent's bind artboard coordinates. A parent world matrix multiplied by that local matrix produces the part's world matrix. Apply exported matrices as `[a,b,c,d,e,f]` in Canvas order. For the supplied PNG layers, draw each image into a 500 × 800 design rectangle under its world matrix and scale the output to the target resolution. Draw parts in ascending `layer` order and retain file order for ties. `visible` applies to the part's own artwork. `attachment` records its bind joint on the shared artboard.

`js/rig.js` owns the transform and renderer. `js/main.js` handles the preview controls. To regenerate assets and run the browser checks, pass an installed Chrome or Edge executable to the export script.

```powershell
node scripts/export.mjs 'C:/Program Files/Google/Chrome/Application/chrome.exe'
tar -a -c -f exports/goku-exports.zip -C exports front.png left.png back.png right.png side.png front.rig.json left.rig.json back.rig.json right.rig.json side.rig.json metadata.json layers
```

## Client animation skill

The trial brief and all three artwork references in `Instructions.docx` were reviewed. The linked Google Drive skill file could not be retrieved. The brief's fallback applies here. The supplied local Ricks Clips Style Kit was subsequently reviewed. Its Canvas callback integration is documented below. The OpenCode session itself was not tested.


## Ricks Clips Style Kit integration

The supplied Ricks Clips Style Kit uses a Canvas drawing callback for each actor. The Goku adapter in `kit-integration/goku-actor.mjs` provides that callback for both the Three.js preview and the Blender card exporter. It retains the anime artwork requested in the trial brief. Each actor is static by default and accepts an explicit view, joint rotations and hidden layers.

In a kit project, copy `kit-integration/goku-actor.mjs` to the directory that contains its `story.js` and copy this project's `js/art.js` and `js/rig.js` into a `js` folder one directory above it. For a project with `web/story.js`, that means `web/goku-actor.mjs` and `js/{art,rig}.js` relative to the project root. Preserve that directory layout wherever the kit serves or stages the story. Import the adapter from `story.js` and include its result in the existing `actorsAt` array:

```js
import {gokuActor} from './goku-actor.mjs';

const front = gokuActor({x: 0, y: 0, z: 0});
const back = gokuActor({view: 'back', x: 1, y: 0, z: 0});
const posed = gokuActor({view: 'left', rotations: {right_forearm: 25}});
```

Use the IDs from the rig JSON for `rotations` and `hidden`. The adapter generates the kit's actor cache key from the actor ID, view, rotations and layer visibility. The included `kit-integration/fixture-story.mjs` illustrates the callback contract for the kit's card exporter. The transparent PNGs and hierarchy JSON remain available as standalone assets.



