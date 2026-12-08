import {amount,seed,type Item} from '../domain/catalog';
import type {Dealer,DealerSnapshot,Stock} from '../domain/stock';
const base=(process.env.EXPO_PUBLIC_API_BASE_URL??'').trim().replace(/\/+$/,'');
export const configured=Boolean(base&& (base.startsWith('https://')||(__DEV__&&base.startsWith('http://'))));
export async function request(path:string,options:RequestInit={}):Promise<unknown>{
 if(!configured)throw Error('No authorized backend configured');
 const ai=path==='ai/advice',timeoutMs=ai?60000:10000,controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),timeoutMs);
 try{
 let r:Response;
 try{r=await fetch(base+'/api/v1/'+path,{...options,signal:controller.signal});}
 catch{throw Error(controller.signal.aborted?'Request timed out after '+timeoutMs/1000+' seconds. Check the backend connection and retry.':'Cannot reach backend. Check its URL, same Wi-Fi network, Windows firewall and whether bun run api is running.');}
 const data:unknown=await r.json().catch(()=>null);
 if(controller.signal.aborted)throw Error('Request timed out after '+timeoutMs/1000+' seconds.');
 if(!r.ok)throw Error(ai&&record(data)&&typeof data.error==='string'?data.error.slice(0,300)+' (HTTP '+r.status+')':'Service unavailable (HTTP '+r.status+')');
 if(data===null)throw Error('Invalid backend response');
 return data;
 }finally{clearTimeout(timeout);}
}
export function record(x:unknown):x is Record<string,unknown>{return !!x&&typeof x==='object'&&!Array.isArray(x);}
const str=(x:unknown)=>typeof x==='string';
const date=(x:unknown)=>typeof x==='string'&&Number.isFinite(Date.parse(x));
function dealer(x:unknown,d:Dealer):DealerSnapshot|null{if(x===null)return null;if(!record(x)||x.dealer!==d||!['fresh','stale','unverified','unavailable'].includes(String(x.status))||!Array.isArray(x.fruitIds)||!x.fruitIds.every(id=>typeof id==='string')||new Set(x.fruitIds).size!==x.fruitIds.length||!str(x.source)||!date(x.fetchedAt)||!(x.sourceAt===null||date(x.sourceAt))||!(x.nextRestockAt===null||date(x.nextRestockAt))||!(x.rotationId===null||str(x.rotationId)))throw Error('Invalid dealer response');return x as unknown as DealerSnapshot;}
export async function getStock():Promise<Stock>{const x=await request('stock');if(!record(x)||!date(x.checkedAt))throw Error('Invalid stock');let normal=null,mirage=null;try{normal=dealer(x.normal,'normal');}catch{}try{mirage=dealer(x.mirage,'mirage');}catch{}return {normal,mirage,checkedAt:String(x.checkedAt)};}
export type Catalog={items:Item[];source:string;sourceAt:string|null;status:string};
export const sample:Catalog={items:seed,source:'Supplied offline legacy catalog',sourceAt:null,status:'sample'};
export async function getCatalog():Promise<Catalog>{const x=await request('catalog');if(!record(x)||!Array.isArray(x.items)||!x.items.length||!str(x.source)||!['fresh','stale','sample'].includes(String(x.status))||!(x.sourceAt===null||date(x.sourceAt)))throw Error('Invalid catalog');
const items:Item[]=x.items.map(i=>{if(!record(i)||!str(i.id)||!str(i.name)||!['fruit','gamepass'].includes(String(i.kind))||!['Common','Uncommon','Rare','Legendary','Mythical','Gamepass'].includes(String(i.rarity))||!Array.isArray(i.aliases)||!i.aliases.every(str)||!['physicalValue','permanentValue','beliPrice','robuxPrice','demand'].every(k=>i[k]===null||amount(i[k])))throw Error('Invalid item');return {...i,emoji:seed.find(s=>s.id===i.id)?.emoji??'◆',source:String(x.source),artworkUrl:undefined,shopSource:typeof i.shopSource==='string'?i.shopSource:(x.status==='sample'?seed.find(s=>s.id===i.id)?.shopSource:undefined),trend:typeof i.trend==='string'?i.trend:null} as unknown as Item;});if(new Set(items.map(i=>i.id)).size!==items.length)throw Error('Duplicate catalog IDs');return {items,source:String(x.source),sourceAt:x.sourceAt as string|null,status:String(x.status)};}
export type Code={code:string;reward:string;status:string;sourceUrl:string;checkedAt?:string};
export async function getCodes():Promise<Code[]>{const x=await request('codes');if(!record(x)||!Array.isArray(x.items)||!x.items.every(i=>record(i)&&str(i.code)&&str(i.reward)&&['active','expired','unknown'].includes(String(i.status))&&str(i.sourceUrl)))throw Error('Invalid codes');return (x.items as Code[]).map(i=>({...i,checkedAt:typeof x.checkedAt==='string'?x.checkedAt:undefined}));}
