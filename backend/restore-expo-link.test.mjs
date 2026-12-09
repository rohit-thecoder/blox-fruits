import {test} from 'node:test';
import assert from 'node:assert/strict';
import {restoreExpoLink} from '../scripts/restore-expo-link.mjs';
const id='12345678-1234-1234-1234-123456789abc';
const current={expo:{slug:'fruit-calculator-stock',android:{package:'com.infineticstudios.fruitcalculator',versionCode:1},plugins:['expo-router',['react-native-google-mobile-ads',{androidAppId:'test'}],'expo-notifications'],updates:{enabled:true,checkAutomatically:'ON_LOAD',fallbackToCacheTimeout:0},runtimeVersion:{policy:'fingerprint'},extra:{feature:true}}};
const saved={expo:{slug:current.expo.slug,android:{package:current.expo.android.package,versionCode:99},owner:'example-owner',plugins:['old-plugin'],extra:{eas:{projectId:id}},updates:{url:'https://u.expo.dev/'+id},runtimeVersion:{policy:'appVersion'}}};
test('restore only EAS linkage, preserving latest native configuration',()=>{
 const result=restoreExpoLink(current,saved);
 assert.deepEqual(result.expo.plugins,current.expo.plugins);
 assert.deepEqual(result.expo.android,current.expo.android);
 assert.deepEqual(result.expo.runtimeVersion,{policy:'fingerprint'});
 assert.deepEqual(result.expo.updates,{...current.expo.updates,url:'https://u.expo.dev/'+id});
 assert.equal(result.expo.extra.feature,true);assert.equal(result.expo.extra.eas.projectId,id);
 assert.equal(result.expo.owner,'example-owner');
 assert.equal(current.expo.extra.eas,undefined);
 assert.deepEqual(restoreExpoLink(result,saved),result);
});
test('restore rejects mismatched app, project, owner or update URL',()=>{
 for(const previous of [
  {expo:{...saved.expo,android:{package:'other'}}},
  {expo:{...saved.expo,extra:{eas:{projectId:'invalid'}}}},
  {expo:{...saved.expo,updates:{url:'https://u.expo.dev/other'}}},
 ])assert.throws(()=>restoreExpoLink(current,previous));
 assert.throws(()=>restoreExpoLink({expo:{...current.expo,extra:{eas:{projectId:'other'}}}},saved));
 assert.throws(()=>restoreExpoLink({expo:{...current.expo,owner:'different'}},saved));
 assert.throws(()=>restoreExpoLink({expo:{...current.expo,updates:{url:'https://u.expo.dev/other'}}},saved));
});
