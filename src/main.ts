// The page starts here: a tank with placeholder fish until drawn ones exist.

import { Tank } from './tank';
import { placeholderFish } from './fish';
import { drawFab, openDrawing } from './draw';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');
const canvas = document.createElement('canvas');
app.append(canvas);

const tank = new Tank(canvas);
tank.addFish(placeholderFish('#ff8c42', '#e2571f'));
tank.addFish(placeholderFish('#5aa7e0', '#2b6ea6'));
tank.addFish(placeholderFish('#f2d14e', '#d9a92b'));

document.body.append(drawFab(() => openDrawing((sprite) => tank.addFish(sprite))));