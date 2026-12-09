
import {useEffect} from 'react';
import {router} from 'expo-router';
import {notifications,notificationSupported} from '../services/notifications';
export function NotificationRouter(){
 useEffect(()=>{if(!notificationSupported)return;let active=true;let remove:(()=>void)|undefined;const seen=new Set<string>();
 void notifications().then(async n=>{
  if(!active)return;
  const handle=(response:Awaited<ReturnType<typeof n.getLastNotificationResponseAsync>>)=>{
   if(!active||!response)return;
   const id=response.notification.request.identifier;if(seen.has(id))return;seen.add(id);
   const route=response.notification.request.content.data?.route;
   if(route==='/stock'||route==='/watchlist'||route==='/settings')router.push(route);
   void n.clearLastNotificationResponseAsync().catch(()=>{});
  };
  const sub=n.addNotificationResponseReceivedListener(handle);remove=()=>sub.remove();
  handle(await n.getLastNotificationResponseAsync());
 }).catch(()=>{});return()=>{active=false;remove?.();};
 },[]);return null;
}
