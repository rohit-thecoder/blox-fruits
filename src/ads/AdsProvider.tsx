import React,{createContext,useContext,useEffect,useRef,useState,useCallback,type ReactNode} from 'react';
import {AppState,Platform,Alert} from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {initialGate,transition,MAX_AD_AGE_MS} from './policy';
import {INTERSTITIAL_ID,liveAds} from './config';
type SDK=typeof import('react-native-google-mobile-ads');
type Ad=ReturnType<SDK['InterstitialAd']['createForAdRequest']>;
function describe(error:unknown){const e=error as {code?:unknown;message?:unknown}|null;return [typeof e?.code==='string'?e.code:'',typeof e?.message==='string'?e.message.slice(0,350):'Unknown error'].filter(Boolean).join(': ');}
function log(stage:string,detail?:unknown){if(__DEV__||!liveAds)console.log('[FruitAds]',stage,detail??'');}
async function gather(sdk:SDK){try{return await sdk.AdsConsent.gatherConsent();}catch(e){log('consent gather failed',describe(e));const info=await sdk.AdsConsent.getConsentInfo();if(info.canRequestAds)return info;throw e;}}
type AdsState={sdk:SDK|null;allowed:boolean;privacyRequired:boolean;privacyBusy:boolean;status:string;interstitialStatus:string;testInterstitial:()=>void;retrySetup:()=>void;finishTrade:()=>void;privacy:()=>void};
const Context=createContext<AdsState>({sdk:null,allowed:false,privacyRequired:false,privacyBusy:false,status:'Ads unavailable',interstitialStatus:'Not initialized',testInterstitial:()=>{},retrySetup:()=>{},finishTrade:()=>{},privacy:()=>{}});
const storageKey='fruit.ads.lastAttempt.v1';
let initPromise:Promise<unknown>|null=null;
function initialize(sdk:SDK){
 if(!initPromise) initPromise=(async()=>{await sdk.default().setRequestConfiguration({maxAdContentRating:sdk.MaxAdContentRating.G});return sdk.default().initialize();})().catch(e=>{initPromise=null;throw e;});
 return initPromise;
}
export function AdsProvider({children}:{children:ReactNode}){
 const [sdk,setSdk]=useState<SDK|null>(null),[allowed,setAllowed]=useState(false),[privacyRequired,setPrivacyRequired]=useState(false),[privacyBusy,setPrivacyBusy]=useState(false),[status,setStatus]=useState(Platform.OS==='android'&&Constants.executionEnvironment!=='storeClient'?'Initializing native ad SDK and consent…':'Native Android build required (Expo Go does not support ads)'),[generation,setGeneration]=useState(0),[interstitialStatus,setInterstitialStatus]=useState('Not initialized'),[setupVersion,setSetupVersion]=useState(0);
 const gate=useRef({...initialGate}),ad=useRef<Ad|null>(null),loadedAt=useRef(0),showing=useRef(false),permit=useRef(false),privacyLock=useRef(false),hydrated=useRef(false),retryLoad=useRef<(()=>void)|null>(null),lastFinish=useRef(0);
 useEffect(()=>{
  if(Platform.OS!=='android'||Constants.executionEnvironment==='storeClient'){log('native ads skipped',Constants.executionEnvironment);return;}
  log('starting',{environment:Constants.executionEnvironment,mode:liveAds?'live':'test'});
  let active=true;
  void (async()=>{
   let module:SDK|null=null;
   try{
    const last=Number(await AsyncStorage.getItem(storageKey).catch(()=>null));
    if(Number.isFinite(last)&&last>0&&last<=Date.now())gate.current.lastAttempt=last;
    hydrated.current=true;
    module=await import('react-native-google-mobile-ads');
    if(!active)return;
    setSdk(module);privacyLock.current=true;setPrivacyBusy(true);log('native module loaded');
    // Never request ads until UMP confirms permission. Fail closed on consent errors.
    const info=await gather(module);log('consent resolved',{canRequestAds:info.canRequestAds,status:info.status,privacyOptions:info.privacyOptionsRequirementStatus});
    if(!active)return;
    setSdk(module);
    setPrivacyRequired(info.privacyOptionsRequirementStatus===module.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
    if(!info.canRequestAds){setStatus('Consent not ready: canRequestAds=false. Check AdMob privacy messages and retry.');return;}
    setStatus('Consent permitted; initializing Google Mobile Ads…');await initialize(module);log('SDK initialized');
    if(!active)return;
    permit.current=true;setAllowed(true);setStatus(liveAds?'Live ads enabled':'Test ads enabled');
   }catch(e){log('initialization failed',describe(e));if(active){setSdk(module);permit.current=false;setAllowed(false);setStatus((module?'Consent / SDK error: ':'Native SDK unavailable: ')+describe(e));}}finally{if(active){privacyLock.current=false;setPrivacyBusy(false);}}
  })();
  return()=>{active=false;permit.current=false;privacyLock.current=false;};
 },[setupVersion]);
 useEffect(()=>{
  if(!sdk||!allowed)return;
  let active=true,loading=false,failures=0;let retry:ReturnType<typeof setTimeout>|undefined,watchdog:ReturnType<typeof setTimeout>|undefined;
  const instance=sdk.InterstitialAd.createForAdRequest(liveAds?INTERSTITIAL_ID:sdk.TestIds.INTERSTITIAL,{requestNonPersonalizedAdsOnly:true});
  ad.current=instance;loadedAt.current=0;
  const load=()=>{if(!active||!permit.current||loading||showing.current||loadedAt.current||AppState.currentState!=='active')return;loading=true;setInterstitialStatus('Loading test/live interstitial…');log('interstitial request');watchdog=setTimeout(()=>{if(!active||!loading)return;loading=false;setInterstitialStatus('Ad load timed out; retrying');log('interstitial load timed out');setGeneration(g=>g+1);},45000);try{instance.load();}catch(e){setInterstitialStatus(describe(e));log('interstitial load exception',describe(e));schedule();}};
  const schedule=()=>{clearTimeout(watchdog);loading=false;loadedAt.current=0;if(!active)return;clearTimeout(retry);failures++;retry=setTimeout(()=>{retry=undefined;load();},Math.min(120_000,30_000*2**Math.min(failures-1,2)));};
  retryLoad.current=()=>{if(!active)return;clearTimeout(retry);retry=setTimeout(()=>{retry=undefined;if(active)setGeneration(g=>g+1);},30_000);};
  const unsub=[
   instance.addAdEventListener(sdk.AdEventType.LOADED,()=>{if(!active)return;clearTimeout(watchdog);loading=false;failures=0;loadedAt.current=Date.now();setInterstitialStatus('Loaded and ready');log('interstitial loaded');}),
   instance.addAdEventListener(sdk.AdEventType.CLOSED,()=>{showing.current=false;loadedAt.current=0;loading=false;setInterstitialStatus('Closed');log('interstitial closed');if(active)load();}),
   instance.addAdEventListener(sdk.AdEventType.ERROR,e=>{showing.current=false;setInterstitialStatus(describe(e));log('interstitial error',describe(e));schedule();}),
  ];
  const app=AppState.addEventListener('change',s=>{if(s==='active'&&!retry)load();});
  // Refresh aged inventory away from the transition; never display an ad later.
  const expiry=setInterval(()=>{if(loadedAt.current&&Date.now()-loadedAt.current>=MAX_AD_AGE_MS&&!showing.current){loadedAt.current=0;setGeneration(g=>g+1);}},60_000);
  const start=setTimeout(load,0);
  return()=>{active=false;clearTimeout(start);clearTimeout(retry);clearTimeout(watchdog);clearInterval(expiry);app.remove();unsub.forEach(fn=>fn());if(ad.current===instance){ad.current=null;loadedAt.current=0;retryLoad.current=null;}};
 },[sdk,allowed,generation]);
 const finishTrade=useCallback(()=>{
  if(!hydrated.current||!permit.current)return;
  const now=Date.now(),instance=ad.current;
  if(now-lastFinish.current<750)return;
  lastFinish.current=now;
  const result=transition(gate.current,now,Boolean(instance&&loadedAt.current&&!showing.current&&!privacyLock.current),AppState.currentState==='active',loadedAt.current);
  gate.current=result.gate;
  if(!result.show||!instance){log('trade transition skipped',{completed:result.gate.completed,loaded:Boolean(loadedAt.current)});return;}
  showing.current=true;loadedAt.current=0;
  void AsyncStorage.setItem(storageKey,String(now)).catch(()=>{});
  // The action proceeds regardless of show success; no delayed fullscreen ad.
  try{void instance.show().catch(e=>{showing.current=false;setInterstitialStatus(describe(e));log('interstitial show error',describe(e));if(ad.current===instance)retryLoad.current?.();});}catch(e){showing.current=false;setInterstitialStatus(describe(e));log('interstitial show error',describe(e));if(ad.current===instance)retryLoad.current?.();}
 },[]);
 const testInterstitial=useCallback(()=>{
  if(!__DEV__||liveAds)return;
  const instance=ad.current;
  if(!permit.current||!instance||!loadedAt.current||Date.now()-loadedAt.current>=MAX_AD_AGE_MS||showing.current||privacyLock.current||AppState.currentState!=='active'){Alert.alert('Test interstitial not ready','Check the ad status and wait for a loaded test ad.');return;}
  showing.current=true;loadedAt.current=0;setInterstitialStatus('Showing test ad');log('manual test interstitial');
  try{void instance.show().catch(e=>{showing.current=false;setInterstitialStatus(describe(e));log('test show error',describe(e));if(ad.current===instance)retryLoad.current?.();});}catch(e){showing.current=false;setInterstitialStatus(describe(e));log('test show error',describe(e));if(ad.current===instance)retryLoad.current?.();}
 },[]);
 const retrySetup=useCallback(()=>{
  if(privacyLock.current||showing.current)return;
  permit.current=false;setAllowed(false);setStatus('Retrying native SDK and consent…');setSetupVersion(v=>v+1);
 },[]);
 const privacy=useCallback(()=>{
  if(!sdk||showing.current||privacyLock.current)return;
  privacyLock.current=true;permit.current=false;setPrivacyBusy(true);setAllowed(false);
  void (async()=>{try{
   if(privacyRequired)await sdk.AdsConsent.showPrivacyOptionsForm();
   else await gather(sdk);
   const info=await sdk.AdsConsent.getConsentInfo();
   setPrivacyRequired(info.privacyOptionsRequirementStatus===sdk.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
   if(info.canRequestAds){await initialize(sdk);permit.current=true;setAllowed(true);setStatus(liveAds?'Live ads enabled':'Test ads enabled');}
   else setStatus('Consent not ready; ads disabled');
  }catch(e){log('privacy retry failed',describe(e));setStatus('Ads paused: '+describe(e));Alert.alert('Ad privacy','Unable to update privacy options. Ads are paused. Try again later.');}
  finally{privacyLock.current=false;setPrivacyBusy(false);}})();
 },[sdk,privacyRequired]);
 return <Context.Provider value={{sdk,allowed,privacyRequired,privacyBusy,status,interstitialStatus:allowed?interstitialStatus:'Waiting for consent / SDK',testInterstitial,retrySetup,finishTrade,privacy}}>{children}</Context.Provider>;
}
export const useAds=()=>useContext(Context);
