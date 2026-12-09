import {performance} from 'node:perf_hooks';
const base='http://127.0.0.1:'+(Number(process.env.PORT)||8787)+'/api/v1/';
async function call(path,options={},timeout=6000){
 const start=performance.now();let r;
 try{r=await fetch(base+path,{...options,signal:AbortSignal.timeout(timeout)});}catch(e){throw Error(path+' transport failure: '+e.message);}
 const data=await r.json();
 console.log(path+' HTTP '+r.status+' ('+Math.round(performance.now()-start)+' ms)');
 if(!r.ok)throw Error((data.code??'HTTP '+r.status)+': '+(data.error??'Request failed'));
 return data;
}
try{
 const health=await call('health');console.log('Health:',health.status,'Gemini:',health.aiStatus);
 if(process.argv.includes('--health-only'))process.exit(0);
 if(health.aiStatus!=='configured')throw Error('Enable Gemini in backend/.env and restart bun run api.');
 const result=await call('ai/advice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'Is this trade balanced?',tradeSnapshot:{give:[{name:'Buddha',variant:'physical',value:10000000}],receive:[{name:'Portal',variant:'physical',value:11000000}],threshold:5}})},55000);
 if(typeof result.answer!=='string'||!result.answer.trim())throw Error('No usable answer');
 console.log('Gemini returned an answer:\n'+result.answer);
}catch(e){console.error(e.message);process.exitCode=1;}
