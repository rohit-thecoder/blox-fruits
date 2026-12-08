import React from 'react';
import {View,Text} from 'react-native';
import {adviceLines} from '../domain/advice';
import {useTheme} from '../theme/theme';
export function AdviceText({answer}:{answer:string}){
 const c=useTheme(),lines=adviceLines(answer);
 return <View style={{gap:10}}>{lines.map((line,i)=><View key={i} style={{flexDirection:'row',alignItems:'flex-start',gap:8}}>{line.kind==='bullet'&&<Text style={{fontSize:16,lineHeight:24,color:c.info}}>•</Text>}<Text selectable style={{flex:1,color:c.text,fontSize:15,lineHeight:24,fontWeight:line.kind==='heading'?'700':'400'}}>{line.text}</Text></View>)}</View>;
}
