import {readdirSync,readFileSync,statSync,writeFileSync,existsSync} from 'node:fs';
import {join,resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {buildDossier,readGameTree} from '../vendor/makefun-game.ts';
const hash=b=>createHash('sha256').update(b).digest('hex');
function files(dir,base=''){return readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1).flatMap(e=>e.isDirectory()?files(join(dir,e.name),base+e.name+'/'):[base+e.name]);}
const caps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
const tree=readGameTree('game',caps);assert.ok(tree.count<=993);assert.ok(tree.totalBytes<=48*1024*1024);assert.ok(statSync('game/index.html').size<=1024*1024);
const artifactChecks=!process.argv.includes('--source-only');
const manifest=dir=>Object.fromEntries(files(dir).map(f=>[f,hash(readFileSync(join(dir,f)))]));
let first={};
if(artifactChecks){
 assert.ok(readFileSync('out/dossier.json').equals(Buffer.from(buildDossier('out',caps))),'Dossier differs');
 assert.ok(statSync('out/dossier.json').size<=1.5*1024*1024);
 first=manifest('out');
 assert.deepEqual(first,manifest('/tmp/ember-out-repeat'));
 assert.ok(!Object.keys(first).some(f=>f.includes('node_modules')||f.includes('package.json')||f.startsWith('out/')));
}
const all=files('game');const own=all.filter(f=>f.startsWith('src/')||f==='index.html');
for(const f of all.filter(f=>/\.js$/.test(f))){const s=readFileSync('game/'+f,'utf8');assert.ok(!/\beval\s*\(|new\s+Function\s*\(|serviceWorker|document\.cookie/.test(s),'Unsafe construct: '+f);}
for(const f of own){let s=readFileSync('game/'+f,'utf8');if(f==='src/main.js'){assert.equal((s.match(/Math\.random/g)||[]).length,1);assert.ok(s.includes('(Math.random()*2**32)|0'));s=s.replace('(Math.random()*2**32)|0','0');}assert.ok(!/Math\.random|Date\.now|new Date\b|https?:\/\/|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(s),'Nonlocal or nondeterministic source: '+f);}
let refs=[];const html=readFileSync('game/index.html','utf8');for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g))if(!m[1].startsWith('data:'))refs.push(['game/index.html',m[1]]);
for(const m of readFileSync('game/src/style.css','utf8').matchAll(/url\(['"]?([^)'"\s]+)/g))refs.push(['game/src/style.css',m[1]]);
for(const [from,ref]of refs){assert.ok(!/^(?:\w+:|\/)/.test(ref));let p=resolve(from,'..',ref);assert.ok(p.startsWith(resolve('game')+'/'));assert.ok(statSync(p).isFile());}
assert.match(html,/<script src="vendor\/phaser.min.js"><\/script>/);assert.match(html,/src\/style.css/);
function dimensions(b){assert.equal(b[0],255);assert.equal(b[1],216);let i=2;while(i<b.length){if(b[i]!==255){i++;continue;}let marker=b[i+1];i+=2;if(marker===217||marker===218)break;const n=b.readUInt16BE(i);if([192,193,194].includes(marker))return {width:b.readUInt16BE(i+5),height:b.readUInt16BE(i+3)};i+=n;}throw Error('JPEG size missing');}
const images=files('screenshots').map(f=>{let b=readFileSync('screenshots/'+f),d=dimensions(b);assert.ok(b.length<=262144);assert.ok(Math.max(d.width,d.height)<=1280&&Math.min(d.width,d.height)>=480);return {file:f,bytes:b.length,...d,sha256:hash(b)};});assert.equal(images.length,4);
for(const f of ['world.js','player.js','enemies.js','crafting.js','hud.js','daynight.js','audio.js','save.js'])assert.ok(existsSync('game/src/'+f));
const result={gameFiles:tree.files.length,gameEntries:tree.count,gameBytes:tree.totalBytes,indexBytes:statSync('game/index.html').size,dossierBytes:artifactChecks?statSync('out/dossier.json').size:null,dossierSha256:first['dossier.json'],outputFiles:Object.keys(first).length,identicalOutputs:artifactChecks?true:null,references:refs.length,images};
if(artifactChecks)writeFileSync('validation/output-manifest.json',JSON.stringify(first,null,2)+'\n');writeFileSync('validation/static-results.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
