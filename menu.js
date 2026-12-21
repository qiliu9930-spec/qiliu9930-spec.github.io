// Menu overlays preserve the running shift in memory.
let screenMode='cover', page=0, origin='cover', opened=false
const tutorial=[
 ['午市開檔','下課鐘一響，同學和教授都來排隊了。','你有 120 秒經營港大燒味檔。','點餐牌跟單，點客人優先送配齊的餐。拖盤可指定交哪一盤。','點庫存條補貨，點貓護肉，紅色追款鍵要在四秒內點。'],
 ['第一單：叉燒飯','先試試左邊客人的 $35 叉燒飯。','從飯煲拖到餐盤。劃過叉燒直接拖到盤上，或點肉片。','按住「淋汁」到填滿，直接拖給左邊客人或點他交餐。','錯餐收半價，只有飯收 $3，無肉蛋但有茶收 $10。'],
 ['加蛋，唔該！','點任一盤或拖飯到盤上，兩盤可分別跟單。','點鍋打蛋，等提示點鍋翻面，再等提示取蛋。','熟蛋、肉和配料可拖到任一盤。清盤後 4 秒內可按原鍵復原。','雙口可同時放杯，點招牌換味，斟滿後拖到任一盤。'],
 ['今日目標：A+','點金幣收款。連單每次加 $2，上限 $10，錯單中斷。','正確單數減去離開的客人數，達 12 就能拿 A+。','第 2 天留意加料，第 5 天起接校友單，商店可看相簿。','暫停可提前收檔。結算和購物會存檔，刷新重開當天。']
]
function cover(){
 const t=clock
 c.drawImage(bg,0,118,2160,558,0,0,1440,550)
 for(let i of [-1,1]){
  at(720+i*438,343+Math.sin(t*2+i)*4,1.55,()=>person(i===1?1:0,t),i*.09)
  line([720+i*311,0,720+i*311,132],ink,10)
 }
 c.drawImage(bg,0,665,2160,680,0,513,1440,387)
 box(0,503,1440,30,2,jade,ink,5)
 at(720,175+3*Math.sin(t*1.4),1,()=>{
  box(-421,-84,842,199,36,ink,ink)
  box(-421,-94,842,199,36,red,ink,7)
  box(-409,-82,818,175,28,jade,cream,4)
  for(let i of [-1,1])for(let j of [-1,1])oval(i*390,j*56+5,6,6,gold)
  txt('港大飯堂傳奇',0,-2,103,ink,800,'center',738)
  txt('港大飯堂傳奇',0,-10,103,cream,800,'center',738)
  txt(language===2?'C A M P U S    L U N C H    R U S H':'H K U    C A N T E E N    L E G E N D',0,63,24,gold)
 })
 oval(727,660,324,47,'#72372055')
 at(678,565,2.06,()=>dish({r:true,m:true,e:true,t:true}))
 for(let i=0;i<3;i++){let a=(t*.56+i/3)%1;c.globalAlpha=.85*Math.sin(a*Math.PI);at(578+i*65,462-a*96,1.2,()=>shape('M0 0 Q-22 -15 0 -37 T0 -75',null,white,7));c.globalAlpha=1}
 for(let i of [-1,1])for(let j of [0,1])at(720+i*(328+j*46),492+j*65,.8+.22*Math.sin(t*4+j),()=>shape('M0 -28 Q4 -3 24 0 Q4 4 0 28 Q-4 4 -24 0 Q-4 -4 0 -28',cream,ink,3))
 box(0,707,1440,193,0,jade,ink,6)
 txt('第 '+day+' 天  ·  '+locations[campus][0]+'   /   餘額 $'+cash+'   /   學費進度 $'+lifetime+' / '+goalHK,720,747,21,cream,800,'center',870)
 button(1276,105,238,'語言 / EN',cream,jade)
 button(191,642,252,'分店及收入榜',cream,ink)
 button(1249,642,216,opened?'提前收檔':'開檔故事',opened?red:cream,opened?white:ink)
 button(191,561,252,'讀取存檔  ·  '+slot,cream,jade)
 button(1249,561,216,'＋ 新存檔',gold,ink)
 at(532,816,1.36,()=>button(0,0,270,opened?'繼續營業':'開始營業  ▶',gold,ink))
 at(920,816,1.36,()=>button(0,0,245,'遊戲介紹',cream,jade))
 button(154,744,190,'每週集星冊',gold,ink);button(1325,744,138,music?'音樂：開':'音樂：關')
 button(1325,816,138,sound?'音效：開':'音效：關',jade)
 if(!opened)button(154,816,190,'設備商店');else txt('本局已暫停',154,815,22,cream)
}
function guide(){
 const a=tutorial[page]
 box(0,0,1440,900,0,'#102828bb')
 box(195,62,1050,779,39,cream,ink,7)
 txt('港 大 飯 堂    /    新 手 指 南     0'+(page+1)+'   —   04',720,119,22,red)
 txt(a[0],720,189,48,jade)
 box(269,244,902,223,26,'#f7d492','#b77b45',3)
 const wave=Math.sin(clock*3)*5
 at(720,357+wave,1,()=>{
 if(page===0){for(let i=-1;i<2;i++)at(i*194,-8,.69,()=>person(i+1,clock))}
 if(page===1){at(-272,0,.7,cooker);at(0,0,.72,()=>roast(3));at(287,0,.86,()=>dish({r:true,m:true}));for(let x of [-140,135])txt('→',x,0,38,jade)}
 if(page===2){at(-271,0,.85,()=>pan(2));at(-21,0,1,()=>dish({r:true,m:true,e:true}));at(267,0,.74,drinks)}
 if(page===3){at(-240,0,.75,()=>roast(4));oval(0,0,86,86,gold,ink,6);oval(0,0,72,72,null,red,5);txt('A+',0,0,67,red);at(240,0,.77,cooker)}
 })
 for(let i=1;i<5;i++)txt(a[i],720,499+(i-1)*53,i===1?28:25,i===1?jade:ink,800,'center',972)
 button(400,762,203,page?'上一頁':'返回',cream,ink)
 for(let i=0;i<4;i++)oval(671+i*33,762,9,9,i===page?red:'#ddbd86')
 button(1030,762,228,page===3?(origin==='cover'?(opened?'繼續營業':'開始營業'):'返回遊戲'):'下一頁  →',gold,ink)
 button(1169,118,66,'×',jade)
}
function showGuide(){origin=screenMode;page=0;screenMode='guide';drag=null}
function enterGame(){if(!introSeen){introSeen=true;save()}screenMode='';opened=true;if(mode==='pause')pause();tone(700);events.emit('voice','歡迎光臨！')}
function nextPage(){if(page<3)page++;else enterGame()}
function menuTap(x,y){
 if(screenMode==='cover'&&Math.abs(x-1276)<120&&Math.abs(y-105)<29){showDialog('language');return}
 if(screenMode==='career'){careerTap(x,y);return}
 if(screenMode==='story'||screenMode==='ending'){
  if(Math.abs(x-720)<198&&Math.abs(y-738)<38){
   if(screenMode==='ending')screenMode=''
   else finishStory()
  }
  return
 }
 if(screenMode==='cover'&&Math.abs(y-561)<31){
  if(Math.abs(x-191)<130)showDialog('list')
  if(Math.abs(x-1249)<112)showDialog('new')
  return
 }
 if(screenMode==='cover'&&Math.abs(y-642)<33){
  if(Math.abs(x-191)<132){careerFrom='cover';screenMode='career'}
  if(Math.abs(x-1249)<112&&!opened){screenMode='story';campusTheme()}
  if(Math.abs(x-1249)<112&&opened)showDialog('close')
  return
 }
 if(screenMode==='book'){if((day-(mode==='shop'&&!shopHome?1:0))>7&&Math.abs(x-368)<110&&Math.abs(y-786)<31)previousWeek=!previousWeek;if(Math.abs(x-1014)<140&&Math.abs(y-786)<35)exitBook();return}
 if(screenMode==='cover'&&Math.abs(y-744)<30){
  if(Math.abs(x-154)<100)openBook()
  if(Math.abs(x-1325)<75)toggleMusic()
  return
 }
 if(screenMode==='cover'){
  if(Math.abs(y-816)<42){
   if(!opened&&Math.abs(x-154)<99){screenMode='';mode='shop';shopHome=true;shopNote='';return}
   if(Math.abs(x-532)<185)startStory()
   else if(Math.abs(x-920)<168)showGuide()
   else if(Math.abs(x-1325)<72){toggleSound()}
  }
 }else if(Math.abs(x-1169)<38&&Math.abs(y-118)<32)screenMode=origin
 else if(Math.abs(y-762)<32){
  if(Math.abs(x-400)<105){if(page)page--;else screenMode=origin}
  if(Math.abs(x-1030)<118)nextPage()
 }
}
