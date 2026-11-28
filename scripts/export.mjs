import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const browser = process.argv[2];
if (!browser) throw new Error('Pass the absolute path to Chrome or Edge.');
const profile = mkdtempSync(join(tmpdir(),'goku-chromium-'));
const root = fileURLToPath(new URL('../',import.meta.url));
try {
  const dom = execFileSync(browser,[
    '--headless','--disable-gpu','--no-first-run','--user-data-dir='+profile,
    '--dump-dom',new URL('./export.html',import.meta.url).href
  ],{encoding:'utf8',maxBuffer:40*1024*1024,timeout:90000,stdio:['ignore','pipe','ignore']});
  const match = dom.match(/<pre id="result">([^<]*)<\/pre>/);
  if (!match?.[1]) throw new Error('Browser did not return export data.');
  const result = JSON.parse(match[1]);
  if (result.error) throw new Error(result.error);
  for (const [name,data] of Object.entries(result)) {
    const path = join(root,'exports',name);
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path, typeof data==='string'?Buffer.from(data,'base64'):JSON.stringify(data,null,2)+'\n');
  }
  const metadata = {
    character:'Goku',costume:'Orange gi with blue undershirt, sash, wraps and boots',
    defaultPose:'Static standing',views:['front','left','back','right'],legacyView:'side is an alias for left',
    designSize:{width:500,height:800},pngSize:{width:1500,height:2400},
    alpha:'Transparent',rigFiles:['front.rig.json','left.rig.json','back.rig.json','right.rig.json'],
    images:['front.png','left.png','back.png','right.png'],layerFolder:'layers',
    coordinateUnits:'Design pixels',rotationUnits:'Clockwise degrees',
    animationSkillCompatibility:'Unverified'
  };
  writeFileSync(join(root,'exports','metadata.json'),JSON.stringify(metadata,null,2)+'\n');
  const pngs = Object.keys(result).filter(name => name.endsWith('.png'));
  for (const name of pngs) {
    const bytes = readFileSync(join(root,'exports',name));
    if (bytes.toString('hex',0,8)!=='89504e470d0a1a0a' || bytes.readUInt32BE(16)!==1500 ||
        bytes.readUInt32BE(20)!==2400 || bytes[25]!==6) throw new Error('Invalid RGBA PNG: '+name);
  }
  console.log('Verified preview controls, all views, joint transforms and '+pngs.length+' transparent PNG files.');
} finally {
  rmSync(profile,{recursive:true,force:true,maxRetries:5});
}

