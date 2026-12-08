import React,{useState} from 'react';
import {Modal,View,FlatList} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTheme} from '../theme/theme';
import {useStore} from '../store/AppStore';
import {matches} from '../domain/catalog';
import {price,type Entry} from '../domain/trade';
import {Button,Field,FruitRow,Txt,styles} from './ui';
export function Picker({onClose,onPick,physicalOnly=false}:{onClose:()=>void;onPick:(e:Entry)=>void;physicalOnly?:boolean}){
 const c=useTheme(),{catalog,local}=useStore(),[q,setQ]=useState(''),[variant,setVariant]=useState<Entry['variant']>('physical');
 const items=catalog.items.filter(x=>matches(x,q)&&(variant==='gamepass'?x.kind==='gamepass':x.kind==='fruit')&&(variant!=='permanent'||x.permanentValue!==null));
 return <Modal visible animationType="slide" onRequestClose={onClose}><SafeAreaView style={{flex:1,backgroundColor:c.bg,padding:18,gap:12}}><View style={styles.row}><View style={styles.grow}><Txt size={24} bold>Choose an item</Txt></View><Button label="Close" onPress={onClose}/></View><Field value={q} onChangeText={setQ} placeholder="Search fruits or aliases" accessibilityLabel="Search items"/>{!physicalOnly&&<View style={styles.wrap}>{(['physical','permanent','gamepass'] as const).map(v=><Button key={v} label={v} primary={variant===v} onPress={()=>setVariant(v)}/>)}</View>}<Txt size={12} tone="muted">Offline estimates and personal overrides, not guaranteed trade prices.</Txt><FlatList data={items} keyExtractor={x=>x.id} keyboardShouldPersistTaps="handled" ListEmptyComponent={<Txt tone="muted">No matching items.</Txt>} renderItem={({item})=>{const e={id:item.id,variant};return <FruitRow item={item} value={price(e,catalog.items,local.overrides).value} onPress={()=>onPick(e)} action={<Button label="Add" onPress={()=>onPick(e)}/>}/>;}}/></SafeAreaView></Modal>;
}
