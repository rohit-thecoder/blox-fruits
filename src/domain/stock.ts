export type Dealer='normal'|'mirage';
export type DealerSnapshot={dealer:Dealer;status:'fresh'|'stale'|'unverified'|'unavailable';fruitIds:string[];source:string;sourceAt:string|null;fetchedAt:string;nextRestockAt:string|null;rotationId:string|null;reason?:string};
export type Stock={normal:DealerSnapshot|null;mirage:DealerSnapshot|null;checkedAt:string};
export const emptyStock:Stock={normal:null,mirage:null,checkedAt:''};
export function nextBoundary(dealer:Dealer,now:number){const period=(dealer==='normal'?4:2)*3600000;return (Math.floor(now/period)+1)*period;}
export function fresh(s:DealerSnapshot|null,now:number){if(!s||s.status!=='fresh'||!s.sourceAt||!s.nextRestockAt||!s.rotationId)return false;const a=Date.parse(s.sourceAt),b=Date.parse(s.nextRestockAt);return Number.isFinite(a)&&a<=now&&b>now&&a>=b-(s.dealer==='normal'?4:2)*3600000;}
export function countdown(target:number,now:number){const s=Math.max(0,Math.ceil((target-now)/1000));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');}
export function mergeStock(old:Stock,incoming:Stock,now:number):Stock{const dealer=(d:Dealer):DealerSnapshot|null=>{const n=incoming[d],o=old[d];if(n&&fresh(n,now))return n;if(o&&o.fruitIds.length>=0&&o.sourceAt&&(!n||n.status==='unavailable'))return {...o,status:'stale'};return n&&n.status==='fresh'?{...n,status:'stale'}:n;};return {normal:dealer('normal'),mirage:dealer('mirage'),checkedAt:incoming.checkedAt};}
