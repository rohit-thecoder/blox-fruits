import React,{useRef,useState} from 'react';
import {View,ScrollView,Keyboard,ActivityIndicator,type LayoutChangeEvent} from 'react-native';
import {router} from 'expo-router';
import {useStore} from '../src/store/AppStore';
import {evaluate} from '../src/domain/trade';
import {format} from '../src/domain/catalog';
import {request,record,configured,backendUrl,checkAiBackend} from '../src/services/api';
import {useTheme} from '../src/theme/theme';
import {Button,Card,Field,Head,Page,Txt,Pill,IconTile,Section,Chip,styles} from '../src/components/ui';
import {AdviceText} from '../src/components/AdviceText';
import {adviceLines} from '../src/domain/advice';
const prompts=['Is this trade balanced?','Explain the win or loss.','What risks should I check?','How can I improve this offer?'];
export default function Advisor(){
 const c=useTheme(),{catalog,local}=useStore(),[q,setQ]=useState(prompts[0]),[answer,setAnswer]=useState(''),[failure,setFailure]=useState(''),[busy,setBusy]=useState(false),[checking,setChecking]=useState(false),[health,setHealth]=useState('');
 const scrollRef=useRef<React.ComponentRef<typeof ScrollView>>(null);
 const pendingScroll=useRef(false),[responseId,setResponseId]=useState(0);
 const revealResult=(event:LayoutChangeEvent)=>{
  if(!pendingScroll.current)return;
  const y=event.nativeEvent.layout.y;
  pendingScroll.current=false;
  requestAnimationFrame(()=>scrollRef.current?.scrollTo({y:Math.max(0,y-12),animated:true}));
 };
 const checkBackend=async()=>{setChecking(true);setHealth('');try{const data=await request('health');if(!record(data)||data.status!=='ok')throw Error('Invalid backend health response');setHealth(data.aiStatus==='configured'?'Backend reachable. Gemini settings are present (key validity is checked when analyzing).':data.aiStatus==='not configured'?'Backend reachable, but Gemini is not configured. Check backend/.env and restart the API.':'Backend reachable, but running an older API. Pull main and restart it.');}catch(e){setHealth(e instanceof Error?e.message:'Backend check failed');}finally{setChecking(false);}};
 const s=evaluate(local.trade,catalog.items,local.overrides,local.threshold),r=s.result,complete=r.percent!==null;
 const ask=async()=>{if(busy)return;Keyboard.dismiss();pendingScroll.current=false;setBusy(true);setAnswer('');setFailure('');try{await checkAiBackend();const data=await request('ai/advice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q.trim(),tradeSnapshot:s})});if(!record(data)||typeof data.answer!=='string'||!adviceLines(data.answer).length)throw Error('Invalid response');pendingScroll.current=true;setResponseId(id=>id+1);setAnswer(data.answer);}catch(e){pendingScroll.current=true;setResponseId(id=>id+1);setFailure('AI unavailable. '+(e instanceof Error?e.message:'')+'. The offline calculator still works.');}finally{setBusy(false);}};
 return <Page scrollRef={scrollRef}><Head eyebrow="Trading intelligence" title="AI Trade Advisor" sub="Get an optional explanation of the current calculated offer."/>
 <Card style={{backgroundColor:c.infoSoft}}><View style={styles.row}><IconTile name="sparkles-outline" size={48}/><View style={styles.grow}><Txt size={18} bold>Powered by Gemini</Txt><Txt tone="muted" size={12}>Server-side integration · no mobile API key</Txt></View></View><Pill label={configured?'Backend URL configured':'Backend not configured'} tone="muted"/>{__DEV__&&<Txt size={12} tone="muted">API: {backendUrl||'Not configured'}</Txt>}<Txt size={13}>Gemini explains value differences, possible trade risks and considerations. It does not set market prices, verify stock or guarantee in-game eligibility.</Txt><Button compact label={checking?'Checking…':'Check backend connection'} icon="pulse-outline" disabled={!configured||checking} onPress={()=>void checkBackend()}/>{health?<Txt size={12}>{health}</Txt>:null}</Card>
 <Card><Section title="Current trade" action={<Button compact label="Edit" icon="create-outline" onPress={()=>router.push('/trade')}/>}/><View style={styles.row}><View style={styles.grow}><Txt size={12} tone="muted">You give</Txt><Txt bold size={22} tabular>{format(r.give)}</Txt><Txt size={11} tone="muted">{s.give.map(x=>x.name).join(', ')||'No items'}</Txt></View><View style={styles.grow}><Txt size={12} tone="muted">You receive</Txt><Txt bold size={22} tabular>{format(r.receive)}</Txt><Txt size={11} tone="muted">{s.receive.map(x=>x.name).join(', ')||'No items'}</Txt></View></View><Pill label={complete?r.verdict+' • '+r.percent!.toFixed(2)+'%':'Incomplete offer'} tone={r.verdict==='Win'?'win':r.verdict==='Loss'?'loss':r.verdict==='Fair'?'accent':'muted'}/><Txt size={12} tone="muted">{catalog.status==='sample'?'Legacy sample estimates • not verified market data':catalog.source}</Txt><Txt size={13}>{r.rule}</Txt></Card>
 <Card><Section title="Ask a question" sub="Choose a prompt or write your own."/><View style={styles.wrap}>{prompts.map(p=><Chip key={p} label={p} selected={q===p} onPress={()=>setQ(p)}/>)}</View><Field multiline maxLength={500} value={q} editable={!busy} onChangeText={setQ} placeholder="Ask about your current trade" style={{minHeight:100,textAlignVertical:'top'}}/><Txt size={11} tone="muted">{q.length}/500 • Your question and current offer are sent to the configured backend only when you request advice.</Txt><Button label={busy?'Analyzing… (up to 60s)':answer?'Generate fresh answer':'Analyze with Gemini'} icon="sparkles-outline" primary disabled={busy||!q.trim()||!complete||!configured} onPress={()=>void ask()}/>{!complete&&<Txt tone="muted" size={12}>Complete a trade in the calculator first.</Txt>}{!configured&&<Txt tone="muted" size={12}>Configure the backend URL and enable Gemini on the server to use this feature.</Txt>}</Card>
 {busy?<Card><View style={styles.row}><ActivityIndicator color={c.info}/><View style={styles.grow}><Txt bold>Analyzing your offer</Txt><Txt tone="muted" size={12}>Checking backend connectivity, then requesting a fresh explanation.</Txt></View></View></Card>:null}
 {failure||answer?<View key={responseId} onLayout={revealResult} collapsable={false}><Card>
 {failure?<><Txt tone="loss" bold>Request unavailable</Txt><Txt>{failure}</Txt></>:<><View style={styles.row}><IconTile name="sparkles-outline"/><View style={styles.grow}><Txt size={19} bold>Gemini explanation</Txt><Txt size={12} tone="muted">Personalized trade analysis</Txt></View><Pill label="Ready" tone="win"/></View><AdviceText answer={answer}/><View style={{height:1,backgroundColor:c.border}}/><Txt tone="muted" size={12}>AI-generated advice may be inaccurate. Verify in game.</Txt><Button label="Generate fresh answer" icon="refresh-outline" onPress={()=>void ask()} disabled={busy||!q.trim()||!complete||!configured}/></>}
 </Card></View>:null}</Page>;
}
