export type Rarity='Common'|'Uncommon'|'Rare'|'Legendary'|'Mythical'|'Gamepass';
export type Item={id:string;name:string;rarity:Rarity;kind:'fruit'|'gamepass';aliases:string[];physicalValue:number|null;permanentValue:number|null;beliPrice:number|null;robuxPrice:number|null;demand:number|null;trend:string|null;emoji:string;source:string;artworkUrl?:string};
const raw=`rocket|Rocket|Common|5000|11000000|🚀
spin|Spin|Common|8000|16000000|🌀
blade|Blade|Common|50000|21000000|🗡️
spring|Spring|Common|60000|53000000|➰
bomb|Bomb|Common|85000|76000000|💣
smoke|Smoke|Common|110000|96000000|☁️
spike|Spike|Common|180000|130000000|🌵
flame|Flame|Uncommon|250000|360000000|🔥
ice|Ice|Uncommon|550000|510000000|🧊
sand|Sand|Uncommon|450000|590000000|🏜️
dark|Dark|Uncommon|450000|650000000|🌑
eagle|Eagle|Uncommon|850000|670000000|🦅
diamond|Diamond|Uncommon|1000000|680000000|💎
light|Light|Rare|850000|760000000|✨
rubber|Rubber|Rare|750000|820000000|🟣
ghost|Ghost|Rare|850000|890000000|👻
magma|Magma|Rare|1250000|930000000|🌋
quake|Quake|Legendary|1100000|1200000000|🌊
buddha|Buddha|Legendary|10000000|1450000000|🟡
love|Love|Legendary|1600000|1500000000|💗
creation|Creation|Legendary|2200000|1550000000|🧱
spider|Spider|Legendary|1600000|1600000000|🕸️
sound|Sound|Legendary|2700000|1750000000|🎵
phoenix|Phoenix|Legendary|2900000|1900000000|🦅
portal|Portal|Legendary|11000000|1900000000|🌀
lightning|Lightning|Legendary|21000000|2000000000|⚡
pain|Pain|Legendary|11000000|2100000000|🔮
blizzard|Blizzard|Legendary|5300000|2200000000|❄️
gravity|Gravity|Mythical|11000000|2300000000|🪐
mammoth|Mammoth|Mythical|11000000|2300000000|🐘
t-rex|T-Rex|Mythical|21000000|2300000000|🦖
dough|Dough|Mythical|33000000|2400000000|🍩
shadow|Shadow|Mythical|7000000|2400000000|🌘
venom|Venom|Mythical|110000000||🐍
spirit|Spirit|Mythical|11000000|2600000000|👁️
tiger|Tiger|Mythical|86000000|3300000000|🐅
gas|Gas|Mythical|64000000|2500000000|💨
yeti|Yeti|Mythical|76000000|3300000000|🧊
control|Control|Mythical|97000000|5300000000|🔮
kitsune|Kitsune|Mythical|510000000|5200000000|🦊
magnet|Magnet|Mythical|350000000|4200000000|🧲
east-dragon|East Dragon|Mythical|2600000000|6100000000|🐉
west-dragon|West Dragon|Mythical|3100000000|6000000000|🐲
2x-mastery|2x Mastery|Gamepass|300000000||🎟️
2x-money|2x Money|Gamepass|300000000||💰
+1-fruit-storage|+1 Fruit Storage|Gamepass|270000000||📦
dark-blade|Dark Blade|Gamepass|780000000||⚔️
fruit-notifier|Fruit Notifier|Gamepass|2640000000||🔔
fast-boats|Fast Boats|Gamepass|180000000||⛵
2x-boss-drops|2x Boss Drops|Gamepass|180000000||🎁`;
const aliases:Record<string,string[]>={blade:['Chop'],eagle:['Falcon'],creation:['Barrier'],lightning:['Rumble'],tiger:['Leopard'],'east-dragon':['Dragon East','Eastern Dragon'],'west-dragon':['Dragon West','Western Dragon']};
export const seed:Item[]=raw.split('\n').map(row=>{const [id,name,rarity,v,p,emoji]=row.split('|');return {id,name,rarity:rarity as Rarity,kind:rarity==='Gamepass'?'gamepass':'fruit',aliases:aliases[id]??[],physicalValue:Number(v),permanentValue:p?Number(p):null,beliPrice:null,robuxPrice:null,demand:null,trend:null,emoji,source:'Legacy prototype sample; not verified market data'}});
export function matches(item:Item,q:string){return [item.name,...item.aliases].some(x=>x.toLowerCase().includes(q.trim().toLowerCase()));}
export function amount(n:unknown):n is number{return typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;}
export function format(n:number|null|undefined){if(n==null)return 'N/A';const a=Math.abs(n);for(const [div,suffix] of [[1e9,'B'],[1e6,'M'],[1e3,'K']] as const){if(a>=div)return (n/div).toLocaleString('en-US',{maximumFractionDigits:2})+suffix;}return n.toLocaleString('en-US');}
