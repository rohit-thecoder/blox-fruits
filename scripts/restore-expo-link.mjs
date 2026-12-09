import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
export function restoreExpoLink(current,previous){
 const a=current?.expo,b=previous?.expo;
 if(!a?.android?.package||a.android.package!==b?.android?.package||a.slug!==b.slug)throw Error('Saved Expo configuration belongs to a different app. Nothing changed.');
 const id=b.extra?.eas?.projectId;
 if(!validId(id))throw Error('No valid Expo project ID in backup. Reconnect the existing project using eas init and eas update:configure.');
 const url='https://u.expo.dev/'+id;
 if(b.updates?.url&&b.updates.url!==url)throw Error('Saved update URL does not match saved project ID. Verify the existing Expo project.');
 if(a.extra?.eas?.projectId&&a.extra.eas.projectId!==id)throw Error('Current project already has a different Expo project ID. Refusing to replace it.');
 if(a.updates?.url&&a.updates.url!==url)throw Error('Current update URL belongs to another project. Refusing to replace it.');
 if(a.owner&&b.owner&&a.owner!==b.owner)throw Error('Expo owners differ. Verify project ownership first.');
 return {...current,expo:{...a,...(b.owner&&!a.owner?{owner:b.owner}:{}),extra:{...a.extra,eas:{...a.extra?.eas,projectId:id}},updates:{...a.updates,url},runtimeVersion:{policy:'fingerprint'}}};
}
function main(){
 const ref=process.argv[2]??'stash@{0}';
 if(!/^stash@\{\d+\}$/.test(ref))throw Error('Use an explicit stash reference, for example stash@{0}.');
 const conflicts=execFileSync('git',['diff','--name-only','--diff-filter=U'],{encoding:'utf8'}).trim();
 if(conflicts)throw Error('Resolve the local merge conflicts first: '+conflicts.replace(/\r?\n/g,', '));
 const before=JSON.parse(readFileSync('app.json','utf8'));
 const previous=JSON.parse(execFileSync('git',['show',ref+':app.json'],{encoding:'utf8'}));
 const after=restoreExpoLink(before,previous);
 if(JSON.stringify(before)!==JSON.stringify(after))writeFileSync('app.json',JSON.stringify(after,null,2)+'\n');
 console.log('Restored Expo linkage: '+after.expo.extra.eas.projectId);
 console.log('Preserved current native plugins, Android package, dependencies and update settings. Backup stash remains untouched.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{main();}catch(e){console.error('Expo linkage not changed: '+e.message);process.exitCode=1;}
}
