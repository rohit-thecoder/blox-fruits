
import {readFileSync,writeFileSync} from 'node:fs';
const config=JSON.parse(readFileSync('app.json','utf8'));
const file='google-services.json';
const google=JSON.parse(readFileSync(file,'utf8'));
const pkg=config.expo.android.package;
if(!google.client?.some(c=>c.client_info?.android_client_info?.package_name===pkg))throw Error('Firebase Android package must match '+pkg);
config.expo.android.googleServicesFile='./'+file;
writeFileSync('app.json',JSON.stringify(config,null,2)+'\n');
console.log('Firebase client configuration attached. Never commit the FCM service account private key.');
