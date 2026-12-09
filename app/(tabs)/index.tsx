import {AdBanner} from '../../src/ads/AdBanner';
import React from 'react';
import {View,Pressable,Image as NativeImage} from 'react-native';
import {router,type Href} from 'expo-router';
import {LinearGradient} from 'expo-linear-gradient';
import {Button,Card,Head,Page,Txt,FruitRow,styles,Section,IconTile,Glyph,Pill,type IconName} from '../../src/components/ui';
import {DealerCard} from '../../src/components/DealerCard';
import {useTheme} from '../../src/theme/theme';
import {useStore} from '../../src/store/AppStore';
import {price} from '../../src/domain/trade';
import {format} from '../../src/domain/catalog';
const tools:{title:string;sub:string;icon:IconName;path:Href;tone:'info'|'accent'|'win'}[]=[
 {title:'Market values',sub:'Browse the catalog',icon:'stats-chart-outline',path:'/values',tone:'info'},
 {title:'Inventory',sub:'Track your collection',icon:'wallet-outline',path:'/inventory',tone:'win'},
 {title:'Watchlist',sub:'Follow favorite fruits',icon:'star-outline',path:'/watchlist',tone:'accent'},
 {title:'AI Advisor',sub:'Explain a trade',icon:'sparkles-outline',path:'/advisor',tone:'info'},
];
export default function Home(){
 const c=useTheme(),{local,catalog,update}=useStore();
 const rows=catalog.items.filter(x=>local.favorites.includes(x.id)).slice(0,4);
 let known=0,unknown=false;for(const [id,q] of Object.entries(local.inventory)){if(!q)continue;const value=price({id,variant:'physical'},catalog.items,local.overrides).value;if(value===null||!Number.isSafeInteger(known+value*q))unknown=true;else known+=value*q;}
 return <Page footer={<AdBanner route="/"/>}>
 <View style={styles.row}><NativeImage source={require('../../assets/app-icon.png')} style={{width:40,height:40,borderRadius:12}}/><View style={styles.grow}><Txt size={12} tone="info" bold>FRUIT CALCULATOR</Txt><Txt size={19} bold>& Stock</Txt></View><Button compact label={local.light?'Dark':'Light'} icon={local.light?'moon-outline':'sunny-outline'} onPress={()=>update(l=>({...l,light:!l.light}))}/></View>
 <Head eyebrow="Market workspace" title="Trade smarter." sub="Your independent Blox Fruits companion."/>
 <LinearGradient colors={[c.navy,c.heroEnd]} start={{x:0,y:0}} end={{x:1,y:1}} style={{borderRadius:23,padding:19,gap:15}}>
 <View style={styles.row}><View style={styles.grow}><Txt tone="heroMuted" size={11} bold>PORTFOLIO ESTIMATE</Txt><Txt tone="heroText" size={35} bold tabular>{format(known)}</Txt><Txt tone="heroMuted" size={12}>{unknown?'Partial known value':'Your tracked inventory value'}</Txt></View><View style={{backgroundColor:'#FFFFFF20',padding:12,borderRadius:16}}><Glyph name="wallet-outline" tone="heroText" size={28}/></View></View>
 <View style={{height:1,backgroundColor:'#FFFFFF30'}}/>
 <View style={styles.row}><View style={styles.grow}><Txt tone="heroText" bold size={19}>{catalog.items.length}</Txt><Txt tone="heroMuted" size={11}>Catalog items</Txt></View><View style={styles.grow}><Txt tone="heroText" bold size={19}>{local.favorites.length}</Txt><Txt tone="heroMuted" size={11}>Watched</Txt></View><View style={styles.grow}><Txt tone="heroText" bold size={19}>{local.saved.length}</Txt><Txt tone="heroMuted" size={11}>Saved trades</Txt></View></View>
 <Button label="New trade analysis" icon="swap-horizontal" primary onPress={()=>router.push('/trade')}/>
 </LinearGradient>
 <Pill label={catalog.status==='sample'?'Legacy sample values • offline ready':catalog.status==='fresh'?'Provider market estimates':'Cached market estimates'} tone={catalog.status==='fresh'?'info':'muted'} icon="information-circle-outline"/>
 <Section title="Dealer rotations" sub="Independent timers" action={<Button compact label="View stock" icon="chevron-forward" onPress={()=>router.push('/stock')}/>}/>
 <View style={{flexDirection:'row',gap:9}}><View style={styles.grow}><DealerCard dealer="normal" compact/></View><View style={styles.grow}><DealerCard dealer="mirage" compact/></View></View>
 <Section title="Trading tools" sub="Everything in one place"/>
 <View style={styles.wrap}>{tools.map(t=><Pressable key={t.title} accessibilityRole="button" onPress={()=>router.push(t.path)} style={({pressed})=>({width:'48.6%',flexGrow:1,backgroundColor:c.card,borderWidth:1,borderColor:c.border,borderRadius:16,padding:12,gap:8,opacity:pressed?.7:1})}><View style={styles.row}><IconTile name={t.icon} tone={t.tone}/><View style={styles.grow}/><Glyph name="chevron-forward" tone="muted" size={16}/></View><Txt bold>{t.title}</Txt><Txt tone="muted" size={12}>{t.sub}</Txt></Pressable>)}</View>
 <Card><Section title="Your watchlist" action={<Button compact label="See all" onPress={()=>router.push('/watchlist')}/>}/>{rows.map(item=><FruitRow key={item.id} item={item} value={price({id:item.id,variant:item.kind==='gamepass'?'gamepass':'physical'},catalog.items,local.overrides).value} onPress={()=>router.push({pathname:'/fruit/[id]',params:{id:item.id}})}/>)}{!rows.length&&<><Txt tone="muted">Follow fruits from the value database to track them here.</Txt><Button label="Explore market" icon="search-outline" onPress={()=>router.push('/values')}/></>}</Card>
 <Txt tone="muted" size={11}>Fan-made companion. Not affiliated with Roblox or Gamer Robot. Values are estimates.</Txt>
 </Page>;
}
