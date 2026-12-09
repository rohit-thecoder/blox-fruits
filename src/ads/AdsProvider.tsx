import React,{createContext,useContext,useEffect,useRef,useState,useCallback,type ReactNode} from 'react';
import {AppState,Platform,Alert} from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {initialGate,transition,MAX_AD_AGE_MS} from './policy';
import {INTERSTITIAL_ID,liveAds} from './config';
type SDK=typeof import('react-native-google-mobile-ads');
type Ad=ReturnType<SDK['InterstitialAd']['createForAdRequest']>;
type AdsState={sdk:SDK|null;allowed:boolean;privacyRequired:boolean;privacyBusy:boolean;status:string;finishTrade:()=>void;privacy:()=>void};
const Context=createContext<AdsState>({sdk:null,allowed:false,privacyRequired:false,privacyBusy:false,status:'Ads unavailable',finishTrade:()=>{},privacy:()=>{}});
const storageKey='fruit.ads.lastAttempt.v1';
let initPromise:Promise<unknown>|null=null;
function initialize(sdk:SDK){
 if(!initPromise) initPromise=(async()=>{await sdk.default().setRequestConfiguration({maxAdContentRating:sdk.MaxAdContentRating.G});return sdk.default().initialize();})().catch(e=>{initPromise=null;throw e;});
 return initPromise;
}
export function AdsProvider({children}:{children:ReactNode}){
 const [sdk,setSdk]=useState<SDK|null>(null),[allowed,setAllowed]=useState(false),[privacyRequired,setPrivacyRequired]=useState(false),[privacyBusy,setPrivacyBusy]=useState(false),[status,setStatus]=useState('Ads inactive'),[generation,setGeneration]=useState(0);
 const gate=useRef({...initialGate}),ad=useRef<Ad|null>(null),loadedAt=useRef(0),showing=useRef(false),permit=useRef(false),privacyLock=useRef(false),hydrated=useRef(false),retryLoad=useRef<(()=>void)|null>(null),lastFinish=useRef(0);
 useEffect(()=>{
  if(Platform.OS!=='android'||Constants.executionEnvironment==='storeClient')return;
  let active=true;
  void (async()=>{
   let module:SDK|null=null;
   try{
    const last=Number(await AsyncStorage.getItem(storageKey));
    if(Number.isFinite(last)&&last>0&&last<=Date.now())gate.current.lastAttempt=last;
    hydrated.current=true;
    module=await import('react-native-google-mobile-ads');
    if(!active)return;
    // Never request ads until UMP confirms permission. Fail closed on consent errors.
    const info=await module.AdsConsent.gatherConsent();
    if(!active)return;
    setSdk(module);
    setPrivacyRequired(info.privacyOptionsRequirementStatus===module.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
    if(!info.canRequestAds){setStatus('Consent not ready; ads disabled');return;}
    await initialize(module);
    if(!active)return;
    permit.current=true;setAllowed(true);setStatus(liveAds?'Live ads enabled':'Test ads enabled');
   }catch{if(active){setSdk(module);permit.current=false;setAllowed(false);setStatus('Ads unavailable; app works normally');}}
  })();
  return()=>{active=false;permit.current=false;};
 },[]);
 useEffect(()=>{
  if(!sdk||!allowed)return;
  let active=true,loading=false,failures=0;let retry:ReturnType<typeof setTimeout>|undefined;
  const instance=sdk.InterstitialAd.createForAdRequest(liveAds?INTERSTITIAL_ID:sdk.TestIds.INTERSTITIAL,{requestNonPersonalizedAdsOnly:true});
  ad.current=instance;loadedAt.current=0;
  const load=()=>{if(!active||!permit.current||loading||showing.current||loadedAt.current||AppState.currentState!=='active')return;loading=true;try{instance.load();}catch{schedule();}};
  const schedule=()=>{loading=false;loadedAt.current=0;if(!active)return;clearTimeout(retry);failures++;retry=setTimeout(()=>{retry=undefined;load();},Math.min(120_000,30_000*2**Math.min(failures-1,2)));};
  retryLoad.current=()=>{if(!active)return;clearTimeout(retry);retry=setTimeout(()=>{retry=undefined;if(active)setGeneration(g=>g+1);},30_000);};
  const unsub=[
   instance.addAdEventListener(sdk.AdEventType.LOADED,()=>{if(!active)return;loading=false;failures=0;loadedAt.current=Date.now();}),
   instance.addAdEventListener(sdk.AdEventType.CLOSED,()=>{showing.current=false;loadedAt.current=0;loading=false;if(active)load();}),
   instance.addAdEventListener(sdk.AdEventType.ERROR,()=>{showing.current=false;schedule();}),
  ];
  const app=AppState.addEventListener('change',s=>{if(s==='active'&&!retry)load();});
  // Refresh aged inventory away from the transition; never display an ad later.
  const expiry=setInterval(()=>{if(loadedAt.current&&Date.now()-loadedAt.current>=MAX_AD_AGE_MS&&!showing.current){loadedAt.current=0;setGeneration(g=>g+1);}},60_000);
  load();
  return()=>{active=false;clearTimeout(retry);clearInterval(expiry);app.remove();unsub.forEach(fn=>fn());if(ad.current===instance){ad.current=null;loadedAt.current=0;retryLoad.current=null;}};
 },[sdk,allowed,generation]);
 const finishTrade=useCallback(()=>{
  if(!hydrated.current||!permit.current)return;
  const now=Date.now(),instance=ad.current;
  if(now-lastFinish.current<750)return;
  lastFinish.current=now;
  const result=transition(gate.current,now,Boolean(instance&&loadedAt.current&&!showing.current&&!privacyLock.current),AppState.currentState==='active',loadedAt.current);
  gate.current=result.gate;
  if(!result.show||!instance)return;
  showing.current=true;loadedAt.current=0;
  void AsyncStorage.setItem(storageKey,String(now)).catch(()=>{});
  // The action proceeds regardless of show success; no delayed fullscreen ad.
  try{void instance.show().catch(()=>{showing.current=false;if(ad.current===instance)retryLoad.current?.();});}catch{showing.current=false;if(ad.current===instance)retryLoad.current?.();}
 },[]);
 const privacy=useCallback(()=>{
  if(!sdk||showing.current||privacyLock.current)return;
  privacyLock.current=true;permit.current=false;setPrivacyBusy(true);setAllowed(false);
  void (async()=>{try{
   if(privacyRequired)await sdk.AdsConsent.showPrivacyOptionsForm();
   else await sdk.AdsConsent.gatherConsent();
   const info=await sdk.AdsConsent.getConsentInfo();
   setPrivacyRequired(info.privacyOptionsRequirementStatus===sdk.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
   if(info.canRequestAds){await initialize(sdk);permit.current=true;setAllowed(true);setStatus(liveAds?'Live ads enabled':'Test ads enabled');}
   else setStatus('Consent not ready; ads disabled');
  }catch{setStatus('Ads paused; privacy request unavailable');Alert.alert('Ad privacy','Unable to update privacy options. Ads are paused. Try again later.');}
  finally{privacyLock.current=false;setPrivacyBusy(false);}})();
 },[sdk,privacyRequired]);
 return <Context.Provider value={{sdk,allowed,privacyRequired,privacyBusy,status,finishTrade,privacy}}>{children}</Context.Provider>;
}
export const useAds=()=>useContext(Context);
