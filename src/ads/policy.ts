export const COOLDOWN_MS=120_000;
export const MAX_AD_AGE_MS=50*60_000;
export const EVERY=3;
export type Gate={completed:number;lastAttempt:number;shownThisSession:number};
export const initialGate:Gate={completed:0,lastAttempt:0,shownThisSession:0};
export function transition(gate:Gate,now:number,ready:boolean,foreground:boolean,loadedAt:number){
 const next={...gate,completed:gate.completed+1};
 const show=next.completed%EVERY===0&&ready&&foreground&&loadedAt>0&&now>=loadedAt&&now-loadedAt<MAX_AD_AGE_MS&&now>=gate.lastAttempt&&(!gate.lastAttempt||now-gate.lastAttempt>=COOLDOWN_MS)&&gate.shownThisSession<4;
 return {show,gate:show?{...next,lastAttempt:now,shownThisSession:next.shownThisSession+1}:next};
}
