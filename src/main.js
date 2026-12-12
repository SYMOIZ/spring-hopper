import './style.css';
import { start } from './kit.js';
import { createGame } from './game.js';

start({ slug: 'spring-hopper', sky: '#ffd9a0' }, createGame);
