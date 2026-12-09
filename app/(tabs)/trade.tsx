import {useAds} from '../../src/ads/AdsProvider';
import React,{useState} from 'react';
import {View,Share,Alert,Pressable,useWindowDimensions} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {router} from 'expo-router';
import {Button,Card,Head,Page,Txt,styles,Pill,Glyph,FruitIcon,IconTile,Section} from '../../src/components/ui';
import {Picker} from '../../src/components/Picker';
import {format} from '../../src/domain/catalog';
import {add,evaluate,describe,type Trade} from '../../src/domain/trade';
import {useStore} from '../../src/store/AppStore';
import {useTheme} from '../../src/theme/theme';

export default function TradeScreen(){
 const {finishTrade}=useAds();
 const c=useTheme(),{catalog,local,update}=useStore(),[side,setSide]=useState<keyof Trade|null>(null),{width}=useWindowDimensions();
 const snap=evaluate(local.trade,catalog.items,local.overrides,local.threshold),r=snap.result;
 const tone=r.verdict==='Win'?'win':r.verdict==='Loss'?'loss':r.verdict==='Fair'?'accent':'muted';
 const verdictBackground=tone==='muted'?c.panel:c[`${tone}Soft`];
 const complete=r.percent!==null,cols=width>=350;
 const max=Math.max(r.give??0,r.receive??0,1);
 return <Page>
 <Head eyebrow="Market calculator" title="Trade analysis" sub="Build two offers and compare their estimated value." action={<Button compact label="Reset" icon="refresh-outline" onPress={()=>update(l=>({...l,trade:{give:[],receive:[]}}))}/>}/>
 <Pill label={catalog.status==='sample'?'Legacy sample estimates':catalog.status==='fresh'?'Provider estimates':'Cached estimates'} tone="muted" icon="information-circle-outline"/>
 <View style={{flexDirection:cols?'row':'column',gap:10,alignItems:'stretch'}}>
 {(['give','receive'] as const).map(s=><View key={s} style={styles.grow}><Card style={{padding:12,gap:9}}>
 <View style={styles.row}><Glyph name={s==='give'?'arrow-up-outline':'arrow-down-outline'} tone={s==='give'?'loss':'win'} size={20}/><View style={styles.grow}><Txt size={16} bold>{s==='give'?'You give':'You receive'}</Txt><Txt size={11} tone="muted">{local.trade[s].length} / 4 items</Txt></View></View>
 {Array.from({length:4},(_,i)=>{const e=snap[s][i],item=e&&catalog.items.find(x=>x.id===e.id);return e?<View key={i} style={{borderRadius:12,padding:8,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,minHeight:76,gap:5}}>
 <View style={{flexDirection:'row',alignItems:'center',gap:6}}>{item?<FruitIcon item={item} size={30}/>:<Glyph name="help-circle-outline"/>}<View style={styles.grow}><Txt size={12} bold numberOfLines={1}>{e.name}</Txt><Txt size={10} tone="muted" numberOfLines={1}>{e.variant}</Txt></View></View>
 <View style={styles.row}><View style={styles.grow}><Txt size={15} bold tabular numberOfLines={1}>{format(e.value)}</Txt></View><Pressable accessibilityRole="button" accessibilityLabel={'Remove '+e.name+' from '+s} hitSlop={7} onPress={()=>update(l=>({...l,trade:{...l.trade,[s]:l.trade[s].filter((_,j)=>i!==j)}}))} style={{height:28,width:28,alignItems:'center',justifyContent:'center'}}><Glyph name="close-circle-outline" tone="muted" size={20}/></Pressable></View>
 {e.source==='Personal estimate'&&<Txt size={10} tone="accent">Personal estimate</Txt>}</View>:<Pressable key={i} accessibilityRole="button" accessibilityLabel={'Add item to '+s+' slot '+(i+1)} onPress={()=>setSide(s)} style={({pressed})=>({minHeight:76,borderWidth:1,borderStyle:'dashed',borderColor:c.border,borderRadius:12,backgroundColor:pressed?c.panel:c.card,alignItems:'center',justifyContent:'center',gap:3})}><Glyph name="add-circle-outline" tone="info" size={23}/><Txt tone="muted" size={11} bold>Add item</Txt></Pressable>;})}
 <View style={{borderTopWidth:1,borderColor:c.border,paddingTop:9,gap:3}}><Txt tone="muted" size={10} bold>TOTAL ESTIMATE</Txt><Txt tone="text" size={25} bold tabular>{format(r[s])}</Txt></View>
 </Card></View>)}
 </View>
 <View style={styles.wrap}><Button label="Swap offers" icon="swap-horizontal-outline" onPress={()=>update(l=>({...l,trade:{give:l.trade.receive,receive:l.trade.give}}))}/><Button label="Copy" icon="copy-outline" onPress={()=>void Clipboard.setStringAsync(describe(snap)).then(()=>Alert.alert('Copied')).catch(()=>Alert.alert('Copy failed'))}/><Button label="Share" icon="share-social-outline" onPress={()=>void Share.share({message:describe(snap)}).catch(()=>Alert.alert('Share failed'))}/></View>
 <Card><Section title="Trade outcome" sub={'Fair range ±'+local.threshold+'%'}/><View style={{backgroundColor:verdictBackground,borderRadius:15,padding:14,gap:7}}>
 <View style={styles.row}><Glyph name={r.verdict==='Win'?'trending-up':r.verdict==='Loss'?'trending-down':r.verdict==='Fair'?'remove':'information-circle-outline'} tone={tone} size={28}/><View style={styles.grow}><Txt size={25} bold tone={tone}>{complete?r.verdict.toUpperCase():'Not enough data'}</Txt><Txt size={12} tone="muted">{complete?'Estimated market comparison':'Select fully priced items on both sides.'}</Txt></View>{complete&&<Txt size={23} tone={tone} bold tabular>{(r.percent!>0?'+':'')+r.percent!.toFixed(2)+'%'}</Txt>}</View>
 <Txt tone={tone} size={14} bold>{complete?'Value difference: '+format(r.delta):'No verdict calculated yet'}</Txt></View>
 {(['give','receive'] as const).map(s=><View key={s} style={{gap:6}}><View style={styles.row}><View style={styles.grow}><Txt size={12} tone="muted">{s==='give'?'Give value':'Receive value'}</Txt></View><Txt bold size={13} tabular>{format(r[s])}</Txt></View><View style={{height:8,backgroundColor:c.panel,borderRadius:5,overflow:'hidden'}}><View style={{height:8,borderRadius:5,backgroundColor:s==='give'?c.info:c.win,width:`${(r[s]??0)/max*100}%`}}/></View></View>)}
 <Txt size={12} tone="muted">Market estimates are not guaranteed trade prices.</Txt></Card>
 <Card><View style={styles.row}><IconTile name="shield-checkmark-outline"/><View style={styles.grow}><Txt bold>In-game eligibility</Txt><Txt size={12} tone="muted">Separate Beli price check</Txt></View></View><Pill label={r.gap===null?'Unknown':r.gap<=40?'Within reported limit':'Over reported limit'} tone={r.gap===null?'muted':r.gap<=40?'win':'loss'}/><Txt>{r.rule}{r.gap!==null?' ('+r.gap.toFixed(2)+'%)':''}</Txt><Txt size={12} tone="muted">Stored permanent fruits and gamepasses must be eligible gifts. Verify restrictions in Roblox.</Txt></Card>
 <Card style={{backgroundColor:c.infoSoft}}><View style={styles.row}><IconTile name="sparkles-outline" tone="info"/><View style={styles.grow}><Txt bold>AI Trade Advisor</Txt><Txt size={12} tone="muted">Optional Gemini-powered explanation of this offer.</Txt></View></View><Button label="Ask Gemini about this trade" icon="sparkles-outline" disabled={!complete} onPress={()=>router.push('/advisor')}/><Txt size={11} tone="muted">Uses your current calculated offer, not live stock or AI-generated prices.</Txt></Card>
 <Button label="Save trade" icon="bookmark-outline" primary disabled={!complete} onPress={()=>{update(l=>({...l,saved:[{...snap,id:Date.now().toString()+Math.random().toString(36).slice(2),createdAt:new Date().toISOString()},...l.saved].slice(0,100)}));Alert.alert('Trade saved');}}/>
 {complete&&<Button label="Finish & start new trade" icon="arrow-forward-outline" onPress={()=>{finishTrade();update(l=>({...l,trade:{give:[],receive:[]}}));}}/>}
 {side&&<Picker onClose={()=>setSide(null)} onPick={e=>{update(l=>({...l,trade:add(l.trade,side,e)}));setSide(null);}}/>}
 </Page>;
}
