import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import {createHash} from 'node:crypto';
const film = Buffer.concat(readdirSync('media').filter(n=>/^segment-\d{2}$/.test(n)).sort().map(n=>readFileSync('media/'+n)));
if (createHash('sha256').update(film).digest('hex') !== '623e7dafa43cdf8e09d4eea9d48a3319675e80241af71511748f23e8b044745c') throw Error('Incomplete film');
mkdirSync('dist/assets',{recursive:true});
for (const file of ['index.html','app.js','styles.css','assets/english.vtt','assets/poster.jpg','assets/street.webp']) copyFileSync(file,'dist/'+file);
writeFileSync('dist/assets/world.mp4',film);
