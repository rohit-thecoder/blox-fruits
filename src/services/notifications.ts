
import {Platform} from 'react-native';
import Constants from 'expo-constants';
export const DAILY_ID='fruit.daily.reminder.v1';
export const TEST_ID='fruit.test.reminder.v1';
export const notificationSupported=Platform.OS==='android'&&Constants.executionEnvironment!=='storeClient';
type SDK=typeof import('expo-notifications');
let instance:Promise<SDK>|null=null;
export async function notifications(){
 if(!notificationSupported)throw Error('Notifications require the Android development or release build.');
 if(!instance)instance=import('expo-notifications').then(async n=>{
  n.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:false,shouldSetBadge:false})});
  await n.setNotificationChannelAsync('general',{name:'General reminders',importance:n.AndroidImportance.DEFAULT});
  await n.setNotificationChannelAsync('stock',{name:'Watched fruit availability',importance:n.AndroidImportance.DEFAULT});
  return n;
 }).catch(e=>{instance=null;throw e;});
 return instance;
}
async function permission(n:SDK,ask:boolean){
 let status=await n.getPermissionsAsync();
 if(!status.granted&&ask&&status.canAskAgain)status=await n.requestPermissionsAsync();
 return status.granted;
}
export async function notificationStatus(){
 const n=await notifications(),p=await n.getPermissionsAsync(),scheduled=await n.getAllScheduledNotificationsAsync();
 return {granted:p.granted,canAskAgain:p.canAskAgain,daily:scheduled.some(x=>x.identifier===DAILY_ID)};
}
export async function dailyReminder(on:boolean){
 const n=await notifications();
 if(!on){await n.cancelScheduledNotificationAsync(DAILY_ID);return;}
 if(!await permission(n,true))throw Error('Notification permission not granted. Enable it in Android Settings.');
 // A stable identifier prevents duplicate reminders on repeated requests.
 await n.cancelScheduledNotificationAsync(DAILY_ID);
 await n.scheduleNotificationAsync({identifier:DAILY_ID,content:{title:'Fruit Calculator & Stock',body:'Check your watchlist and plan your next trade.',data:{route:'/watchlist'}},trigger:{type:n.SchedulableTriggerInputTypes.DAILY,hour:19,minute:0,channelId:'general'}});
}
export async function testNotification(){
 const n=await notifications();if(!await permission(n,true))throw Error('Notification permission not granted.');
 await n.cancelScheduledNotificationAsync(TEST_ID);
 await n.scheduleNotificationAsync({identifier:TEST_ID,content:{title:'Notifications are working',body:'Your Fruit Calculator reminders are ready.',data:{route:'/settings'}},trigger:{type:n.SchedulableTriggerInputTypes.TIME_INTERVAL,seconds:5,channelId:'general'}});
}
export async function notifyWatchedFruit(body:string){
 try{const n=await notifications();if(!await permission(n,false))return false;
 await n.scheduleNotificationAsync({content:{title:'Watched fruit available',body,data:{route:'/stock'}},trigger:{channelId:'stock'}});return true;}catch{return false;}
}
export async function registerPushToken(){
 const n=await notifications(),projectId=Constants.easConfig?.projectId??Constants.expoConfig?.extra?.eas?.projectId;
 if(typeof projectId!=='string'||!projectId)throw Error('Link this app to its own EAS project first.');
 if(!await permission(n,true))throw Error('Notification permission not granted.');
 return (await n.getExpoPushTokenAsync({projectId})).data;
}
