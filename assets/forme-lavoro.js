import { calcola } from './forme.js';
onmessage = ({ data }) => { const g = calcola(...data); postMessage(g, Object.values(g).map(a => a.buffer)); };
