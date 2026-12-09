import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('../scripts/check-release.mjs',import.meta.url));
test('release preflight accepts local notifications without Firebase, but explicit remote push requires it',()=>{
 const cwd=mkdtempSync(join(tmpdir(),'fruit-release-'));
 try{
  const id='12345678-1234-1234-1234-123456789abc';
  const config={expo:{android:{package:'com.infineticstudios.fruitcalculator'},extra:{eas:{projectId:id}},updates:{url:'https://u.expo.dev/'+id},runtimeVersion:{policy:'fingerprint'}}};
  const write=(name:string,data:unknown)=>writeFileSync(join(cwd,name),JSON.stringify(data));
  write('app.json',config);write('eas.json',{build:Object.fromEntries(['development','preview','production'].map(channel=>[channel,{channel}]))});
  write('package.json',{dependencies:Object.fromEntries(['expo-updates','expo-notifications','react-native-google-mobile-ads'].map(name=>[name,'test']))});
  const run=(...args:string[])=>spawnSync(process.execPath,[script,...args],{cwd,encoding:'utf8'});
  const result=run();assert.equal(result.status,0);assert.match(result.stderr,/Firebase not configured/);
  assert.equal(run('--require-push').status,1);
  write('app.json',{expo:{...config.expo,android:{...config.expo.android,googleServicesFile:'./missing.json'}}});assert.equal(run().status,1);
  write('app.json',{expo:{...config.expo,updates:{url:'https://u.expo.dev/wrong'}}});assert.equal(run().status,1);
 }finally{rmSync(cwd,{recursive:true,force:true});}
});
