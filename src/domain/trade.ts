import {amount,type Item} from './catalog.ts';
export type Entry={id:string;variant:'physical'|'permanent'|'gamepass'};
export type Trade={give:Entry[];receive:Entry[]};
export type Overrides=Record<string,number>;
export type PricedEntry=Entry & {name:string;value:number|null;beli:number|null;source:string};
export const key=(e:Entry)=>e.id+':'+e.variant;
export function price(e:Entry,items:Item[],overrides:Overrides):PricedEntry{
 const item=items.find(i=>i.id===e.id);const valid=item&&(e.variant==='gamepass'?item.kind==='gamepass':item.kind==='fruit');
 const override=overrides[key(e)];return {...e,name:item?.name??e.id,value:!valid?null:amount(override)?override:e.variant==='permanent'?item.permanentValue:item.physicalValue,beli:valid&&e.variant==='physical'?item.beliPrice:null,source:amount(override)?'Personal estimate':item?.source??'Unknown'};
}
export function total(values:(number|null)[]):number|null{let n=0;for(const v of values){if(!amount(v)||!amount(n+v))return null;n+=v;}return n;}
export function analyze(give:PricedEntry[],receive:PricedEntry[],threshold=5){
 const g=total(give.map(x=>x.value)),r=total(receive.map(x=>x.value));
 const valid=give.length>0&&receive.length>0&&give.length<=4&&receive.length<=4&&g!==null&&g>0&&r!==null;
 const delta=g!==null&&r!==null?r-g:null,percent=valid&&delta!==null?100*delta/g:null;
 const verdict=percent===null?'Incomplete':percent>threshold?'Win':percent< -threshold?'Loss':'Fair';
 const bg=total(give.map(x=>x.beli)),br=total(receive.map(x=>x.beli));
 const gap=give.length&&receive.length&&bg!==null&&br!==null&&Math.max(bg,br)>0?100*Math.abs(bg-br)/Math.max(bg,br):null;
 return {give:g,receive:r,delta,percent,verdict,gap,rule:gap===null?'Unknown: missing Beli prices or stored products':gap<=40?'Within reported 40% physical-price limit':'Exceeds reported 40% physical-price limit'};
}
export function add(t:Trade,side:keyof Trade,e:Entry):Trade{return t[side].length>=4?t:{...t,[side]:[...t[side],e]};}
export function evaluate(t:Trade,items:Item[],overrides:Overrides,threshold:number){const give=t.give.map(e=>price(e,items,overrides)),receive=t.receive.map(e=>price(e,items,overrides));return {give,receive,result:analyze(give,receive,threshold),threshold};}
export type Snapshot=ReturnType<typeof evaluate>&{id:string;createdAt:string};
export function describe(s:ReturnType<typeof evaluate>){const rows=(a:PricedEntry[])=>a.map(e=>e.name+' ('+e.variant+'): '+(e.value?.toLocaleString('en-US')??'unknown')+' ['+e.source+']').join('\n');return 'Fruit Calculator & Stock\nGive:\n'+rows(s.give)+'\nReceive:\n'+rows(s.receive)+'\n'+s.result.verdict+' | '+(s.result.percent?.toFixed(2)??'N/A')+'%\n'+s.result.rule+'\nEstimated comparison only.';}
