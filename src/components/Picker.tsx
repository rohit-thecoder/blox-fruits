import React,{useState} from 'react';
import {Modal,View,FlatList} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTheme} from '../theme/theme';
import {useStore} from '../store/AppStore';
import {matches} from '../domain/catalog';
import {price,type Entry} from '../domain/trade';
import {Button,Field,FruitRow,Txt,styles,Head,Chip,Pill} from './ui';
export function Picker({onClose,onPick,physicalOnly=false}:{onClose:()=>void;onPick:(e:Entry)=>void;physicalOnly?:boolean}){
 const c=useTheme(),{catalog,local}=useStore(),[q,setQ]=useState(''),[variant,setVariant]=useState<Entry['variant']>('physical');
 const items=catalog.items.filter(x=>matches(x,q)&&(variant==='gamepass'?x.kind==='gamepass':x.kind==='fruit')&&(variant!=='permanent'||x.permanentValue!==null));
 return <Modal visible animationType="slide" onRequestClose={onClose}><SafeAreaView style={{flex:1,backgroundColor:c.bg,padding:16,gap:14}}><Head eyebrow="Market selection" title="Choose an item" action={<Button compact label="Close" icon="close" onPress={onClose}/>}/><Field icon="search-outline" value={q} onChangeText={setQ} placeholder="Search fruits or aliases" accessibilityLabel="Search items"/>{!physicalOnly&&<View style={styles.wrap}>{(['physical','permanent','gamepass'] as const).map(v=><Chip key={v} label={v==='physical'?'Physical':v==='permanent'?'Permanent':'Gamepass'} selected={variant===v} onPress={()=>setVariant(v)}/>)}</View>}<Pill label={items.length+' items • Market estimates'} tone="muted"/><FlatList data={items} keyExtractor={x=>x.id} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} ListEmptyComponent={<Txt tone="muted">No matching items.</Txt>} renderItem={({item})=>{const e={id:item.id,variant};return <View style={{backgroundColor:c.card,borderRadius:14,borderWidth:1,borderColor:c.border,paddingHorizontal:10,marginBottom:8}}><FruitRow item={item} value={price(e,catalog.items,local.overrides).value} onPress={()=>onPick(e)} action={<Button compact label="Add" icon="add" onPress={()=>onPick(e)}/>}/></View>;}}/></SafeAreaView></Modal>;
}
