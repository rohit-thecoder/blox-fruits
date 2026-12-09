import React,{useEffect,useState,useMemo} from 'react';
import {View,Text,Keyboard,AppState,useWindowDimensions} from 'react-native';
import {usePathname} from 'expo-router';
import {useTheme} from '../theme/theme';
import {useAds} from './AdsProvider';
import {BANNER_ID,liveAds} from './config';
function BannerSlot({route}:{route:string}){
 const {sdk}=useAds(),c=useTheme();
 const [status,setStatus]=useState('Loading banner…'),[attempt,setAttempt]=useState(0),[failed,setFailed]=useState(false);
 const options=useMemo(()=>({requestNonPersonalizedAdsOnly:true}),[]);
 useEffect(()=>{if(!failed)return;const timer=setTimeout(()=>{setFailed(false);setStatus('Retrying banner…');setAttempt(a=>a+1);},Math.min(120000,30000*2**Math.min(attempt,2)));return()=>clearTimeout(timer);},[failed,attempt]);
 if(!sdk)return null;
 if(failed&&!__DEV__)return null;
 return <View style={{backgroundColor:c.bg,alignItems:'center',paddingTop:12,paddingBottom:20,borderTopWidth:1,borderTopColor:c.border,gap:6}}>
 <Text style={{fontSize:10,color:c.muted}}>Advertisement</Text>
 {!failed&&React.createElement(sdk.BannerAd,{key:attempt,unitId:liveAds?BANNER_ID:sdk.TestIds.BANNER,size:sdk.BannerAdSize.ANCHORED_ADAPTIVE_BANNER,requestOptions:options,onAdLoaded:()=>{setStatus('Banner loaded');if(__DEV__||!liveAds)console.log('[FruitAds] banner loaded',route);},onAdFailedToLoad:(e)=>{setStatus(e.code+': '+e.message);setFailed(true);if(__DEV__||!liveAds)console.log('[FruitAds] banner error',route,e.code,e.message);}})}
 {__DEV__&&<Text selectable style={{fontSize:10,color:c.muted,textAlign:'center',paddingHorizontal:12}}>{status}</Text>}
 </View>;
}
export function AdBanner({route,hidden=false}:{route:string;hidden?:boolean}){
 const {sdk,allowed}=useAds(),path=usePathname(),{width}=useWindowDimensions();
 const [keyboard,setKeyboard]=useState(false),[foreground,setForeground]=useState(AppState.currentState!=='background');
 useEffect(()=>{const a=Keyboard.addListener('keyboardDidShow',()=>setKeyboard(true)),b=Keyboard.addListener('keyboardDidHide',()=>setKeyboard(false)),s=AppState.addEventListener('change',state=>setForeground(state==='active'));return()=>{a.remove();b.remove();s.remove();};},[]);
 if(!sdk||!allowed||hidden||keyboard||!foreground||path!==route||width<320)return null;
 return <BannerSlot route={route}/>;
}
