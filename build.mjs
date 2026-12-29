import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import {createHash} from 'node:crypto';
const film = Buffer.concat(readdirSync('media').filter(n=>/^segment-\d{2}$/.test(n)).sort().map(n=>readFileSync('media/'+n)));
if (createHash('sha256').update(film).digest('hex') !== '623e7dafa43cdf8e09d4eea9d48a3319675e80241af71511748f23e8b044745c') throw Error('Incomplete film');
mkdirSync('dist/assets',{recursive:true});
for (const file of ['index.html','app.js','styles.css','robots.txt','sitemap.xml','assets/english.vtt','assets/poster.jpg','assets/street.webp']) copyFileSync(file,'dist/'+file);
writeFileSync('dist/assets/world.mp4',film);
const mobile=Buffer.concat(readdirSync('compat').filter(n=>/^segment-\d{2}$/.test(n)).sort().map(n=>readFileSync('compat/'+n)));
if(createHash('sha256').update(mobile).digest('hex')!=='684f430954ea951662515c86c64d4c074609ab48f8da7eb81f54338ba796b328')throw Error('Incomplete mobile film');
writeFileSync('dist/assets/bangkok-mobile.mp4',mobile);
mkdirSync('dist/media',{recursive:true});
writeFileSync('dist/media/world-vision-1080.mp4',mobile);
const checksums=JSON.parse(readFileSync('streaming/checksums.json','utf8'));
mkdirSync('dist/stream-film',{recursive:true});
copyFileSync('streaming/master.m3u8','dist/stream-film/master.m3u8');
for(const quality of ['low','high']){
  mkdirSync('dist/stream-film/'+quality,{recursive:true});
  copyFileSync('streaming/'+quality+'.m3u8','dist/stream-film/'+quality+'/index.m3u8');
}
for (const [name,expected] of Object.entries(checksums)){
  const prefix=name.replace('/','-')+'.part-';
  const bytes=Buffer.concat(readdirSync('streaming').filter(n=>n.startsWith(prefix)).sort().map(n=>readFileSync('streaming/'+n)));
  if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Incomplete streaming segment '+name);
  writeFileSync('dist/stream-film/'+name,bytes);
}
