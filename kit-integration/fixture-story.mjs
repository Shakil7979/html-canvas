import {gokuActor} from './goku-actor.mjs';

export const TOTAL = 3;
export const XF = 0;
export const SHOTS = [{id:'trial',set:'trial',a:0,b:2}];
export const shotAt = () => SHOTS[0];
export const camAt = () => ({pos:[0,1.4,4],look:[0,1.2,0],fov:38});
export const dofAt = () => ({});

const front = gokuActor();
const profile = gokuActor({view:'side',rotations:{right_forearm:25}});
export const actorsAt = frame => [frame === 1 ? profile : front];
