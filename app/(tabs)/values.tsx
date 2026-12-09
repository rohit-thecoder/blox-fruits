import {AdBanner} from '../../src/ads/AdBanner';
import React,{useState} from 'react';
import {View,FlatList,RefreshControl,ScrollView,ActivityIndicator,Pressable} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router} from 'expo-router';
import {useTheme} from '../../src/theme/theme';
import {useStore} from '../../src/store/AppStore';
import {matches} from '../../src/domain/catalog';
import {price} from '../../src/domain/trade';
import {Chip,Field,FruitRow,Head,Txt,styles,Card,Pill,Glyph} from '../../src/components/ui';
export default function Values(){
 const c=useTheme(),{catalog,local,update,refreshCatalog,ready}=useStore(),[q,setQ]=useState(''),[filter,setFilter]=useState('All'),[sort,setSort]=useState('High'),[perm,setPerm]=useState(false),[busy,setBusy]=useState(false);
 const val=(x:typeof catalog.items[number])=>price({id:x.id,variant:x.kind==='gamepass'?'gamepass':perm?'permanent':'physical'},catalog.items,local.overrides).value;
 const rows=catalog.items.filter(x=>matches(x,q)&&(filter==='All'||x.rarity===filter)&&(!perm||x.kind==='fruit')).sort((a,b)=>{if(sort==='Name')return a.name.localeCompare(b.name);const av=sort==='Demand'?a.demand:val(a),bv=sort==='Demand'?b.demand:val(b);if(av===null)return bv===null?0:1;if(bv===null)return -1;return sort==='Low'?av-bv:bv-av;});
 return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:c.bg}}>{!ready?<ActivityIndicator style={{flex:1}} color={c.info}/>:<FlatList data={rows} keyExtractor={x=>x.id} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={busy} onRefresh={()=>{setBusy(true);void refreshCatalog().finally(()=>setBusy(false));}}/>} ListHeaderComponent={<View style={{gap:13}}><Head eyebrow="Market directory" title="Fruit values" sub="Search, compare and track your favorite items."/><Pill label={catalog.status==='sample'?'Legacy sample estimates':catalog.status+' market estimates'} tone="muted" icon="information-circle-outline"/><Field icon="search-outline" value={q} onChangeText={setQ} placeholder="Search fruits or aliases"/>
 <Card style={{gap:9,padding:12}}><Txt bold size={12}>VALUE TYPE</Txt><View style={styles.wrap}><Chip label="Physical / pass" selected={!perm} onPress={()=>setPerm(false)}/><Chip label="Permanent" selected={perm} onPress={()=>{setPerm(true);if(filter==='Gamepass')setFilter('All');}}/></View>
 <Txt bold size={12}>RARITY</Txt><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7}}>{['All','Common','Uncommon','Rare','Legendary','Mythical',...(!perm?['Gamepass']:[])].map(s=><Chip key={s} label={s} selected={s===filter} onPress={()=>setFilter(s)}/>)}</ScrollView>
 <Txt bold size={12}>SORT BY</Txt><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7}}>{[['High','Value ↓'],['Low','Value ↑'],['Name','A–Z'],['Demand','Demand']].map(([s,label])=><Chip key={s} label={label} selected={s===sort} onPress={()=>setSort(s)}/>)}</ScrollView></Card>
 <View style={styles.row}><View style={styles.grow}><Txt size={13} bold>{rows.length} results</Txt></View><Txt size={11} tone="muted">Pull to refresh</Txt></View></View>}
 ListEmptyComponent={<Card><Txt tone="muted">No matching items. Try another search or filter.</Txt></Card>}
 renderItem={({item})=><View style={{paddingHorizontal:12,backgroundColor:c.card,borderRadius:15,borderWidth:1,borderColor:c.border,marginTop:-7}}><FruitRow item={item} value={val(item)} onPress={()=>router.push({pathname:'/fruit/[id]',params:{id:item.id}})} action={<Pressable accessibilityRole="button" accessibilityLabel={local.favorites.includes(item.id)?'Remove favorite':'Add favorite'} onPress={()=>update(l=>({...l,favorites:l.favorites.includes(item.id)?l.favorites.filter(x=>x!==item.id):[...l.favorites,item.id]}))} style={{height:44,width:40,alignItems:'center',justifyContent:'center'}}><Glyph name={local.favorites.includes(item.id)?'star':'star-outline'} tone={local.favorites.includes(item.id)?'accent':'muted'} size={22}/></Pressable>}/></View>} />}{ready?<AdBanner route="/values"/>:null}</SafeAreaView>;
}
