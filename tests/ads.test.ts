import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialGate,transition,COOLDOWN_MS,MAX_AD_AGE_MS} from '../src/ads/policy.ts';
test('first two natural transitions skip and third can show',()=>{let g=initialGate;for(let i=1;i<=3;i++){const r=transition(g,100000+i,true,true,90000);assert.equal(r.show,i===3);g=r.gate;}assert.equal(g.shownThisSession,1);});
test('cooldown and session cap suppress ads even on eligible transition',()=>{const g={completed:5,lastAttempt:100000,shownThisSession:1};assert.equal(transition(g,100000+COOLDOWN_MS-1,true,true,100000).show,false);assert.equal(transition(g,100000+COOLDOWN_MS,true,true,100000).show,true);assert.equal(transition({...g,shownThisSession:4},300000,true,true,100000).show,false);});
test('no fill, background and expired inventory skip instead of queuing',()=>{const g={...initialGate,completed:2};for(const [ready,active,loaded] of [[false,true,10],[true,false,10],[true,true,0],[true,true,1]] as const){const r=transition(g,MAX_AD_AGE_MS+100,ready,active,loaded);assert.equal(r.show,false);assert.equal(r.gate.completed,3);}assert.equal(transition({...g,completed:3},1000,true,true,10).show,false);});
