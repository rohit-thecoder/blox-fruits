import React from 'react';
import {View} from 'react-native';
import {router} from 'expo-router';
import {useStore} from '../store/AppStore';
import {useTheme} from '../theme/theme';
import {fresh,nextBoundary,countdown,type Dealer} from '../domain/stock';
import {Button,Card,Txt,FruitRow,styles,IconTile,Pill} from './ui';
export function DealerCard({dealer,compact=false}:{dealer:Dealer;compact?:boolean}){
 const c=useTheme(),{stock,now,catalog,local,update}=useStore();
 const s=stock[dealer],verified=fresh(s,now),target=verified&&s?.nextRestockAt?Date.parse(s.nextRestockAt):nextBoundary(dealer,now);
 const name=dealer==='normal'?'Normal':'Mirage',period=(dealer==='normal'?4:2)*3600000,progress=Math.max(0,Math.min(1,1-(target-now)/period));
 return <Card style={compact?{padding:12,gap:9}:undefined}>
 <View style={styles.row}><IconTile name={dealer==='normal'?'storefront-outline':'planet-outline'} tone={dealer==='normal'?'info':'accent'} size={compact?30:42}/><View style={styles.grow}><Txt bold size={compact?14:17}>{name}{compact?'':' dealer'}</Txt><Txt tone="muted" size={11}>{dealer==='normal'?'4h':'2h'} cycle</Txt></View></View>
 <Pill label={verified?'Verified':s?.sourceAt?'Stale / unverified':'Unavailable'} tone={verified?'win':'muted'}/>
 <Txt size={compact?24:36} bold tone="info" tabular>{countdown(target,now)}</Txt>
 <View style={{height:5,borderRadius:4,backgroundColor:c.panel,overflow:'hidden'}}><View style={{height:5,width:`${progress*100}%`,backgroundColor:dealer==='normal'?c.info:c.accent,borderRadius:4}}/></View>
 <Txt tone="muted" size={compact?10:12}>{verified?'Provider reset':'Estimated UTC schedule'}{compact?'':' • '+new Date(target).toLocaleTimeString()}</Txt>
 {!compact&&<><View style={{borderTopWidth:1,borderColor:c.border,paddingTop:10,gap:5}}><Txt size={12} tone="muted">Source: {s?.source??'Not configured'}</Txt><Txt size={12} tone="muted">Observed: {s?.sourceAt?new Date(s.sourceAt).toLocaleString():'Unknown'} · Fetched: {s?.fetchedAt?new Date(s.fetchedAt).toLocaleString():'Never'}</Txt></View>{s&&s.fruitIds.length>0?s.fruitIds.map(id=>{const x=catalog.items.find(i=>i.id===id);return x?<FruitRow key={id} item={x} value={x.beliPrice} onPress={()=>router.push({pathname:'/fruit/[id]',params:{id}})} action={<Button compact label={local.favorites.includes(id)?'★':'☆'} accessibilityLabel={local.favorites.includes(id)?'Remove favorite':'Add favorite'} onPress={()=>update(l=>({...l,favorites:l.favorites.includes(id)?l.favorites.filter(v=>v!==id):[...l.favorites,id]}))}/>}/>:<Txt key={id}>{id} • Unmapped item</Txt>;}):<Txt tone="muted">{verified?'Provider reports empty stock.':'Current availability unknown. Connect an authorized stock provider.'}</Txt>}</>}
 </Card>;
}
