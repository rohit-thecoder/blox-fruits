
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const a=read('app.json').expo,e=read('eas.json'),p=read('package.json');
const failures=[];
const project=a.extra?.eas?.projectId;
if(typeof project!=='string'||!/^([0-9a-f]{8}-)([0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(project))failures.push('Run eas init and eas update:configure to attach the real EAS project.');
if(!project||a.updates?.url!=='https://u.expo.dev/'+project)failures.push('OTA update URL must match the linked EAS project.');
if(a.runtimeVersion?.policy!=='fingerprint')failures.push('Runtime policy must be fingerprint.');
for(const name of ['development','preview','production'])if(e.build[name]?.channel!==name)failures.push('Missing channel '+name);
for(const name of ['expo-updates','expo-notifications','react-native-google-mobile-ads'])if(!p.dependencies[name])failures.push('Missing native dependency '+name);
try{const g=read(a.android.googleServicesFile);if(!g.client?.some(c=>c.client_info?.android_client_info?.package_name===a.android.package))throw Error();}catch{failures.push('Download matching Firebase google-services.json and run bun run prepare:firebase.');}
if(failures.length){console.error(failures.map(x=>'FAIL: '+x).join('\n'));process.exitCode=1;}else console.log('Native release configuration checks passed. Verify FCM v1 credentials and EAS project ownership separately.');
