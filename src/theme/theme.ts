import {useStore} from '../store/AppStore';
export const dark={bg:'#0A0E18',card:'#131A29',panel:'#1A2435',border:'#293449',accent:'#FFB75A',win:'#67E6AE',loss:'#FB8395',info:'#84B8FF',text:'#F5F7FF',muted:'#95A4BD',onAccent:'#15110A'};
export const light={bg:'#F2F5FA',card:'#FFFFFF',panel:'#E6EDF6',border:'#C9D5E5',accent:'#B45B08',win:'#08734F',loss:'#B32248',info:'#215EA7',text:'#131E30',muted:'#53667E',onAccent:'#FFFFFF'};
export const useTheme=()=>useStore().local.light?light:dark;
export const rarityColors={Common:'#95A4BD',Uncommon:'#67E6AE',Rare:'#84B8FF',Legendary:'#C5A2FF',Mythical:'#FB8395',Gamepass:'#FFB75A'};
