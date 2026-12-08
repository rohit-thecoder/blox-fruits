export type AdviceLine={kind:'paragraph'|'bullet'|'heading';text:string};
export function adviceLines(raw:string):AdviceLine[]{
 return raw.replace(/\r\n?/g,'\n').split('\n').flatMap(line=>{
  const trimmed=line.trim();
  if(!trimmed||/^[-*_]{3,}$/.test(trimmed)||/^`{3}/.test(trimmed))return [];
  const heading=/^#{1,6}\s+/.test(trimmed),bullet=/^(?:[-*+•]\s+|\d+[.)]\s+)/.test(trimmed);
  const text=trimmed.replace(/^#{1,6}\s+/,'').replace(/^(?:[-*+•]\s+|\d+[.)]\s+)/,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/(\*\*|__)(.*?)\1/g,'$2').replace(/[*`]+/g,'').replace(/_([^_\n]+)_/g,'$1').trim();
  if(!text)return [];
  const kind:AdviceLine['kind']=heading?'heading':bullet?'bullet':'paragraph';
  return [{kind,text}];
 });
}
