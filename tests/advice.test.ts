import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adviceLines} from '../src/domain/advice.ts';
test('Gemini answer displays without raw markdown markers',()=>{
 const lines=adviceLines('## Trade advice\n\n**Give:** Buddha (10M)\n* **Difference:** +1M\n\n**Verdict:** This is a **Win**.\n---');
 assert.deepEqual(lines,[{kind:'heading',text:'Trade advice'},{kind:'paragraph',text:'Give: Buddha (10M)'},{kind:'bullet',text:'Difference: +1M'},{kind:'paragraph',text:'Verdict: This is a Win.'}]);
});
test('Plain natural response is preserved and empty formatting ignored',()=>{
 assert.deepEqual(adviceLines('Consider accepting this estimated gain.\r\n\r\nCheck the actual market first.\n****'),[{kind:'paragraph',text:'Consider accepting this estimated gain.'},{kind:'paragraph',text:'Check the actual market first.'}]);
 assert.deepEqual(adviceLines('****\n   '),[]);
});
