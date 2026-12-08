import {useStore} from '../store/AppStore';

export const light={
 bg:'#F3F7FC',card:'#FFFFFF',panel:'#EAF2FC',border:'#DCE6F2',
 accent:'#C45413',accentSoft:'#FFF0E5',win:'#087A4E',winSoft:'#E4F6EE',
 loss:'#C52E48',lossSoft:'#FDEDF0',info:'#245FBB',infoSoft:'#E5EFFF',
 text:'#142B49',muted:'#526680',onAccent:'#FFFFFF',navy:'#123966',
 heroEnd:'#245CA0',heroText:'#FFFFFF',heroMuted:'#DCEBFF',shadow:'#173A65',
};
export const dark={
 bg:'#0C1525',card:'#152238',panel:'#1C2D45',border:'#2C415C',
 accent:'#FFAD68',accentSoft:'#412B22',win:'#68E0AD',winSoft:'#143D35',
 loss:'#FF92A5',lossSoft:'#452634',info:'#91BEFF',infoSoft:'#203B60',
 text:'#F5F8FF',muted:'#A5B9D2',onAccent:'#241307',navy:'#173B70',
 heroEnd:'#244F88',heroText:'#FFFFFF',heroMuted:'#DCEBFF',shadow:'#000000',
};
export const useTheme=()=>useStore().local.light?light:dark;
const rarityLight={Common:'#526680',Uncommon:'#087A4E',Rare:'#245FBB',Legendary:'#7444AE',Mythical:'#B52C50',Gamepass:'#A64B12'};
const rarityDark={Common:'#A5B9D2',Uncommon:'#68E0AD',Rare:'#91BEFF',Legendary:'#D0B4FF',Mythical:'#FF92A5',Gamepass:'#FFAD68'};
export const useRarityColors=()=>useStore().local.light?rarityLight:rarityDark;
