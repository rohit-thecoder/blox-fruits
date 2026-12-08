import React from 'react';
import {router,type Href} from 'expo-router';
import {Card,Head,Page,Txt,MenuRow,Section,type IconName} from '../../src/components/ui';
const groups:{title:string;items:{label:string;sub:string;path:Href;icon:IconName;tone?:'accent'|'info'|'win'}[]}[]=[
 {title:'Portfolio',items:[{label:'Watchlist',sub:'Follow favorite items',path:'/watchlist',icon:'star-outline',tone:'accent'},{label:'Inventory value',sub:'Track collection and quantities',path:'/inventory',icon:'wallet-outline',tone:'win'},{label:'Saved trades',sub:'Review previous analyses',path:'/saved',icon:'bookmark-outline'},{label:'Fruit comparison',sub:'Compare two market estimates',path:'/compare',icon:'git-compare-outline'}]},
 {title:'Trading assistant',items:[{label:'AI Trade Advisor',sub:'Optional Gemini-powered explanations',path:'/advisor',icon:'sparkles-outline',tone:'accent'},{label:'Redeem codes',sub:'Copy provider-verified rewards',path:'/codes',icon:'gift-outline'}]},
 {title:'Preferences',items:[{label:'Settings',sub:'Theme, alerts, data backup and privacy',path:'/settings',icon:'settings-outline'}]},
];
export default function More(){return <Page><Head eyebrow="Workspace" title="More tools" sub="Manage your collection, preferences and trading tools."/>{groups.map(g=><React.Fragment key={g.title}><Section title={g.title}/><Card style={{gap:0,paddingVertical:3}}>{g.items.map(i=><MenuRow key={i.path.toString()} icon={i.icon} title={i.label} sub={i.sub} tone={i.tone} onPress={()=>router.push(i.path)}/>)}</Card></React.Fragment>)}<Txt tone="muted" size={12}>Independent fan project • No Roblox login required.</Txt></Page>;}
