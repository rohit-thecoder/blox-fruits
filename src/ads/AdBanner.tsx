import React,{useEffect,useState} from 'react';
import {View,Text,Keyboard,AppState,useWindowDimensions} from 'react-native';
import {usePathname} from 'expo-router';
import {useTheme} from '../theme/theme';
import {useAds} from './AdsProvider';
import {BANNER_ID,liveAds} from './config';
export function AdBanner({route,hidden=false}:{route:string;hidden?:boolean}){
 const {sdk,allowed}=useAds(),c=useTheme(),path=usePathname(),{width}=useWindowDimensions();
 const [bannerStatus,setBannerStatus]=useState('Loading banner…');
 const [keyboard,setKeyboard]=useState(false),[foreground,setForeground]=useState(AppState.currentState==='active');
 useEffect(()=>{const a=Keyboard.addListener('keyboardDidShow',()=>setKeyboard(true)),b=Keyboard.addListener('keyboardDidHide',()=>setKeyboard(false)),s=AppState.addEventListener('change',state=>setForeground(state==='active'));return()=>{a.remove();b.remove();s.remove();};},[]);
 if(!sdk||!allowed||hidden||keyboard||!foreground||path!==route||width<320)return null;
 return <View style={{backgroundColor:c.bg,alignItems:'center',paddingTop:12,paddingBottom:20,borderTopWidth:1,borderTopColor:c.border,gap:6}}>
 <Text style={{fontSize:10,color:c.muted}}>Advertisement</Text>
 {React.createElement(sdk.BannerAd,{unitId:liveAds?BANNER_ID:sdk.TestIds.BANNER,size:sdk.BannerAdSize.ANCHORED_ADAPTIVE_BANNER,requestOptions:{requestNonPersonalizedAdsOnly:true},onAdLoaded:()=>{setBannerStatus('Banner loaded');if(__DEV__||!liveAds)console.log('[FruitAds] banner loaded',route);},onAdFailedToLoad:(e)=>{setBannerStatus(e.code+': '+e.message);if(__DEV__||!liveAds)console.log('[FruitAds] banner error',route,e.code,e.message);}})}
 {__DEV__&&<Text selectable style={{fontSize:10,color:c.muted,textAlign:'center',paddingHorizontal:12}}>{bannerStatus}</Text>}
 </View>;
}
