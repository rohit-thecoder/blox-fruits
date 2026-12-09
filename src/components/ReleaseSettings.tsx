
import React,{useState,useEffect} from 'react';
import {Alert,AppState,Linking,View} from 'react-native';
import Constants from 'expo-constants';
import * as Clipboard from 'expo-clipboard';
import {Card,Txt,Button,styles} from './ui';
import {notificationSupported,notificationStatus,dailyReminder,testNotification,registerPushToken} from '../services/notifications';
import {useStore} from '../store/AppStore';
export function NotificationSettings(){
 const {local,update}=useStore(),[daily,setDaily]=useState(false),[granted,setGranted]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{if(!notificationSupported)return;let mounted=true;const refresh=()=>{void notificationStatus().then(s=>{if(mounted){setDaily(s.daily);setGranted(s.granted);}}).catch(()=>{});};refresh();const sub=AppState.addEventListener('change',s=>{if(s==='active')refresh();});return()=>{mounted=false;sub.remove();};},[]);
 const run=async(action:()=>Promise<void>)=>{setBusy(true);setMessage('');try{await action();const status=await notificationStatus();setDaily(status.daily);setGranted(status.granted);}catch(e){setMessage(e instanceof Error?e.message:'Notification request failed.');}finally{setBusy(false);}};
 return <Card><Txt size={18} bold>Notifications</Txt><Txt tone="muted" size={12}>{notificationSupported?(granted?'Android permission granted':'Android permission not granted'):'Available in the Android native build, not Expo Go.'}</Txt>
 <Button label={daily?'Turn off daily reminder':'Enable daily reminder (7 PM)'} icon="notifications-outline" disabled={busy||!notificationSupported} onPress={()=>void run(async()=>{await dailyReminder(!daily);setMessage(daily?'Daily reminder cancelled.':'Daily reminder scheduled for 7 PM local time. Android may delay delivery.');})}/>
 <Button label={local.alerts?'Watched fruit alerts: On':'Watched fruit alerts: Off'} onPress={()=>update(l=>({...l,alerts:!l.alerts}))}/>
 <Txt tone="muted" size={12}>Watched fruit alerts use verified stock while the app is active. They fall back to an in-app alert if Android notifications are disabled. Daily reminders do not claim that any fruit is in stock.</Txt>
 <Button label="Send test notification" disabled={busy||!notificationSupported} onPress={()=>void run(async()=>{await testNotification();setMessage('Test scheduled in approximately 5 seconds.');})}/>
 {notificationSupported&&!granted&&<Button label="Open Android notification settings" onPress={()=>void Linking.openSettings()}/>}
 {__DEV__&&notificationSupported&&<Button label="Copy Expo push test token" disabled={busy} onPress={()=>void run(async()=>{const token=await registerPushToken();await Clipboard.setStringAsync(token);setMessage('Push token copied. Use the Expo push test tool; do not share the token publicly.');})}/>}
 {message?<Txt size={12}>{message}</Txt>:null}<Txt tone="muted" size={11}>Remote background stock delivery requires Firebase/FCM credentials, a verified provider and a deployed subscription service.</Txt></Card>;
}
export function UpdateSettings(){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const supported=!__DEV__&&Constants.executionEnvironment!=='storeClient';
 const check=async()=>{setBusy(true);setMessage('');try{const u=await import('expo-updates');if(!u.isEnabled){setMessage('OTA is not enabled in this build. Link EAS and use a configured release build.');return;}const result=await u.checkForUpdateAsync();if(!result.isAvailable){setMessage('No newer compatible update available.');return;}const downloaded=await u.fetchUpdateAsync();if(downloaded.isNew){setMessage('Update downloaded. Restart when ready.');Alert.alert('Update ready','Restart now to apply the update?',[{text:'Later',style:'cancel'},{text:'Restart',onPress:()=>void u.reloadAsync().catch(()=>setMessage('Restart failed; close and reopen the app.'))}]);}else setMessage('Update check completed. Reopen the app to apply any downloaded update.');}catch{setMessage('Unable to check updates. Your current version still works.');}finally{setBusy(false);}};
 return <Card><Txt size={18} bold>App updates</Txt><View style={styles.row}><Txt tone="muted" size={12}>Version {Constants.expoConfig?.version??'Unknown'}</Txt></View><Txt tone="muted" size={12}>Compatible updates download at launch and apply on the next launch. Your saved trades and settings remain on this device.</Txt><Button label={busy?'Checking…':'Check for app update'} icon="refresh-outline" disabled={!supported||busy} onPress={()=>void check()}/>{!supported&&<Txt tone="muted" size={12}>OTA delivery is tested in a preview/release APK, not Metro or Expo Go.</Txt>}{message?<Txt size={12}>{message}</Txt>:null}</Card>;
}
