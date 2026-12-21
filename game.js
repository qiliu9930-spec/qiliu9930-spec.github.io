const $=id=>document.getElementById(id),pos=[268,720,1172],stations=[160,421,711,1003,1289],names=['阿樂','嘉欣','陳教授','阿哲','小晴','阿菲'],products=['叉燒飯','叉燒煎蛋飯','叉燒飯＋凍檸茶','煎蛋飯＋凍檸茶','叉燒飯＋奶茶','燒鴨飯','香煎雞扒飯','燒鴨煎蛋飯','雞扒飯＋奶茶','燒鴨飯＋檸茶'],prices=[35,43,50,42,53,46,48,64,72,69]
let day=1,cash=0,owned=[false,false,false],mode='ready',orders,plate,panTime,stock,left,sales,served,lost,combo,clock=0,toast='',until=0,drag=null,audio,sound=true,seq=0
// Slot 1 retains the original storage key. Never reuse an existing save for a new game.
let slot=1,slotCount=1,slotPage=0,dialog='',selectedSlot=0,storageError=''
function keyFor(n){return n===1?'hku1':'hku.save.'+n}
function restore(data){
 day=data.day||1;cash=data.cash||0
 owned=equipment.map((_,i)=>!!data.owned?.[i])
 records=Array.isArray(data.records)?data.records:[]
 levels=remodel.map((_,i)=>[1,2].includes(data.levels?.[i])?data.levels[i]:0)
 chapter=[1,2,3].includes(data.chapter)?data.chapter:0
 campus=0;loadCareer(data)
}
try{
 slotCount=Math.max(1,Number(localStorage.hkuCount)||1)
 slot=Math.min(slotCount,Math.max(1,Number(localStorage.hkuActive)||1))
 restore(JSON.parse(localStorage[keyFor(slot)]||'{}'))
}catch{restore({});storageError='無法讀取存檔'}
function save(){
 try{
  localStorage[keyFor(slot)]=JSON.stringify({day,cash,owned,records,campus,lifetime,leaders,introSeen,levels,chapter})
  storageError='';return true
 }catch{storageError='未能儲存，請檢查瀏覽器空間';return false}
}
function showDialog(name){
 dialog=name;if(name==='list')refreshSlots();drag=null;dirty=true
}
function changeSlot(create){
 try{
  let n=selectedSlot
  if(create){
   if(!opened&&!save())return
   n=slotCount+1
   while(localStorage[keyFor(n)]!=null)n++
   localStorage[keyFor(n)]=JSON.stringify({day:1,cash:0,owned:[]})
   localStorage.hkuCount=String(n);slotCount=n
  }
  const data=JSON.parse(localStorage[keyFor(n)])
  if(!data)throw Error()
  localStorage.hkuActive=String(n);slot=n;restore(data)
  storageError='';dialog='';opened=ending=shopHome=false;careerFrom='';seq=0
  init();screenMode='cover';if(create)startStory()
 }catch{storageError='存檔無法讀寫，請檢查瀏覽器空間'}
}
function drawDialog(){
 if(dialog==='language')return languageMenu()
 if(dialog==='work')return workPanel()
 if(dialog==='receipt')return receipt()
 box(0,0,1440,900,0,'#102522ca')
 box(293,149,854,602,38,cream,ink,7)
 box(313,167,814,90,24,jade,ink,4)
 txt(({close:'今日收檔',new:'開新存檔',load:'切換存檔',list:'我的飯檔',delete:'刪除存檔'})[dialog],720,212,39,cream)
 if(dialog==='list')savedGames()
 else if(dialog==='delete')deletionPrompt()
 else{
  if(dialog==='close'){
   const due=bills.reduce((sum,v)=>sum+v,0)
   txt('第 '+day+' 天   ·   已售 '+served+' 單   ·   剩餘 '+Math.ceil(left)+' 秒',720,325,27)
   txt('今日合計  HK$ '+(sales+due),720,411,46,jade)
   txt('已收 $'+sales+'    ＋    櫃台待收 $'+due,720,484,24)
   txt('確認後自動收款、結算及存檔，未交的餐點會清空。',720,565,22,red)
  }else{
   txt(dialog==='new'?'從第 1 天重新開始':'讀取存檔 '+selectedSlot,720,352,37,jade)
   txt('存檔 '+slot+' 的已保存進度會保留，可隨時讀取。',720,441,25)
   txt(opened?'本局未結算的收入及餐點會放棄，建議先收檔。':'各存檔的設備、收入和集星冊獨立計算。',720,525,22,red)
  }
  button(526,661,250,'取消',cream,ink)
  button(914,661,265,dialog==='close'?'確認收檔':dialog==='new'?'建立新存檔':'確認讀取',gold,ink)
 }
 if(storageError)txt(storageError,720,718,18,red)
}
function dialogTap(x,y){
 if(dialog==='language')return languageTap(x,y)
 if(dialog==='work')return workTap(x,y)
 if(dialog==='receipt'){
  if(Math.abs(x-720)<151&&Math.abs(y-766)<33)dialog=''
  return
 }
 if(dialog==='list')return savedTap(x,y)
 if(dialog==='delete'){
  if(Math.abs(y-661)<32){
   if(Math.abs(x-526)<130){pendingDelete=null;dialog='list'}
   if(Math.abs(x-914)<133)deleteSave()
  }
  return
 }else if(Math.abs(y-661)<32){
  if(Math.abs(x-526)<130)dialog=''
  else if(Math.abs(x-914)<138){
   if(dialog==='close'){dialog='';screenMode='';finishDay()}
   else changeSlot(dialog==='new')
  }
 }
}
function finishDay(){
 if(mode==='shop')return
 left=0;bills.forEach((_,i)=>collect(i,true));shopNote='';shopHome=false
 mode='shop';drag=null;stopMusic();closeBook();earnDay();day++
 if(chapterDone){chapter++;shopNote='新相片 · 到改裝頁看相簿'}
 save()
 if(ending)screenMode='ending'
 tone(420)
}
let wrong=0,other,activeTray=1
function switchTray(announce=true){
 const current={plate,sauce}
 ;({plate,sauce}=other)
 other=current
 activeTray=3-activeTray
 if(announce)msg('已切到 '+activeTray+' 號盤，另一盤已保留',610)
}
function reset(rice=riceAuto()){flights=flights.filter(f=>f.plate!==plate);sauce=0;plate={r:rice,main:0,milk:false,extra:0,m:false,e:false,t:false}}
function order(i,kind){return orderAt(i,kind)}
function init(){wrong=0;activeTray=1;beginShift();freshKitchen();reset();other={plate,sauce};orders=[order(0,0),order(1,1),order(2,2)];reset();stock=0;left=120;panTime=-1;served=lost=sales=combo=0;mode='ready';toast='';}
init()
function tone(hz=560){if(!sound)return;try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=hz;o.connect(g);g.connect(fxGain||audio.destination);g.gain.setValueAtTime(.07,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18);o.start();o.stop(audio.currentTime+.2)}catch{}}
function msg(s,h=500){toast=s;until=clock+2;if(h<=220||h>=800)tone(h)}
function add(k){if(plate[k])return msg('已經加過了',210);if(k==='m'&&plate.main)return msg('已有主菜，請換盤');if(k==='m'&&!stock)return msg('先在叉燒架上劃一刀',220);if(!plate.r&&k!=='r'&&k!=='t')return msg('開飯煲後拖飯勺到餐盤',200);if(k==='r'&&!take(1))return;if(k==='m'){stock--;if(slices.length)slices.pop();if(owned[7])sauce=1}if(k==='e')panTime=-1;delete plate.undo;plate[k]=true;if(k==='t')plate.milk=milk;events.emit('food',k);msg(({r:'已盛飯',m:'叉燒已裝盤',e:'煎蛋已裝盤',t:milk?'奶茶已配好':'凍檸茶已配好'})[k],650)}
// The meal is committed on release. Animation never locks the next plate.
function payout(o,correct){
 if(correct)return o.price+Math.min(10,combo*2)
 if(!plate.m&&!plate.e&&!plate.main)return plate.t?10:3
 return Math.floor(o.price/2)
}
function serve(i){
 const o=orders[i]
 if(!o||o.wait!==undefined)return
 if(!hasFood())return msg('餐盤是空的，先盛飯或配茶',220)
 if(mode==='ready')mode='play'
 const reason=mistake(o)
 const correct=!reason
 const tip=correct&&served>=3?guestTip(o):0
 const price=payout(o,correct)+tip
 stats.menuTotal+=o.price
 if(correct){
  stats.streak+=price-o.price-tip
  stats.tips+=tip
 }else{
  stats.discount+=o.price-price
  stats.errors[reason]=(stats.errors[reason]||0)+1
 }
 events.emit('sale',{o,correct})
 if(correct){
  if(o.photo)chapterDone=true
  combo++
  stats.combo=Math.max(stats.combo,combo)
  if(o.extra)stats.extra++
  if(o.urgent)stats.fast++
  if(o.t)stats.tea++
 }
 else {wrong++;combo=0}
 if(o.runner&&atRisk[i])collect(i,true)
 bills[i]+=price
 if(o.runner&&!owned[5]){escapeTimers[i]=4;atRisk[i]=price}
 events.emit('voice',o.runner?'走先喇！':correct?regulars[o.who].good:regulars[o.who].bad)
 if(owned[5])collect(i,true)
 served++
 plate.ticket=null;orders[i]={wait:1.35,originX:drag?.plate&&drag.moved?drag.x:trayX[activeTray-1],originY:drag?.plate&&drag.moved?drag.y:650,photo:o.photo,who:o.who,reason,price,tip,meal:plate}
 reset()
 msg(correct?(owned[5]?'已自動收款':'交餐成功，點金幣收款'):'錯單 · '+reason+'，收 $'+price+'，連單中斷',correct?920:185)
}
// Quadratic ease-out, equivalent to d3-ease quadOut (https://github.com/d3/d3-ease/blob/main/src/quad.js).
function ease(t){return 1-(1-Math.min(1,Math.max(0,t)))**2}
function reaction(o,i){
 const age=1.35-o.wait, x=pos[i], bad=!!o.reason
 const fade=ease((age-.93)/.42)
 visitor(i,o,age,true,bad)
 c.save();c.globalAlpha=1-fade

 box(x-161,154,322,76,22,bad?'#ffe2cd':'#e5f6ca',ink,4)
 txt(bad?o.reason+'！':regulars[o.who].good,x,180,23,bad?red:jade)
 txt((bad?'折價 ':o.tip?'含小費 $'+o.tip+'  ':'全額 ')+'+$'+o.price,x,210,21,ink)

 c.restore()
}
function grade(){let n=served-wrong-lost;return n>=12?'A+   4.3':n>=9?'A   4.0':n>=7?'A−   3.7':n>=5?'B+   3.3':n>=2?'C   2.0':'F   0.0'}
function tick(dt){clock+=dt;if(screenMode||mode!=='play')return
left-=dt;if(left<=0){finishDay();return}
eventTick(dt);stationTick(dt)
orders.forEach((o,i)=>{if(o.wait!==undefined){o.wait-=dt;if(o.wait<=0){orders[i]=order(i);const next=orders[i];if(next.photo)msg(album[chapter][1]);if(next.k>=4&&next.k<=6)events.emit('voice',['唔該，一杯奶茶同叉燒飯。','一碟燒鴨飯，唔該！','我要雞扒飯呀。'][next.k-4])}}else if((o.time-=dt*(left<30?1.45:1))<=0){orders[i]={wait:1.5,who:o.who,fled:true};lost++;combo=0;msg('客人等太久離開了',170)}})}
function button(x,y,w,s,f=jade,col=cream){box(x-w/2,y-24,w,53,17,ink);box(x-w/2,y-28,w,50,16,f,ink,3);txt(s,x,y-2,22,col,800,'center',w-16)}
function meter(x,y,w,p){box(x,y,w,13,6,'#674334');box(x+2,y+2,Math.max(1,(w-4)*p),9,5,p<.25?'#ff5846':p<.55?gold:'#63dc89')}
scene();let bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;bg.getContext('2d').drawImage(canvas,0,0)
if(typeof Image!=='undefined'){
 const school=new Image()
 school.onload=()=>{
  const dst=bg.getContext('2d')
  dst.drawImage(school,0,210,2160,453)
  dirty=true
 }
 school.src='assets/main-building.png'
}
function render(){
 drawScene()
 if(dialog)drawDialog()
 else if(storageError){box(369,4,702,62,15,red);txt(storageError,720,35,22,white)}
}
function drawScene(){
if(screenMode==='story'||screenMode==='ending'){story(screenMode==='ending');return}
if(screenMode==='career'){career();return}
if(screenMode==='book'){recordBook();return}
if(screenMode){cover();if(screenMode==='guide')guide();return}
c.drawImage(bg,0,0,1440,900);viewOutside();decor()
layer('hud',[day,campus,Math.ceil(left),cash,served,sound].join(),0,0,1440,92,()=>{
txt('港大飯堂傳奇',34,43,38,cream,950,'left',284);txt(language===2?'LEGEND':'HKU  CANTEEN',365,46,18,gold,800,'center',124)
txt('DAY  '+day,553,31,25,cream);txt(['中山廣場','智華館 · 飲品 +$6','金鐘 · 每單 +$9'][campus],553,62,17,gold);txt(Math.floor(Math.ceil(left)/60)+':'+String(Math.ceil(left)%60).padStart(2,'0'),762,44,34,left<=30?gold:white)
oval(918,43,17,17,gold,'#cf7728');txt('$',918,44,21,'#90431d');txt('HK$ '+cash,1004,45,26,gold)
txt('已售 '+served+' 單',1186,44,22,white,850,'center',143);button(1302,46,74,sound?'音效':'靜音');button(1390,46,76,'暫停',gold,ink)
})
challengeBanner()
orders.forEach((o,i)=>{if(o.wait!==undefined){if(o.meal)reaction(o,i);else if(o.fled)visitor(i,o,2.29-o.wait,true,true);return}let x=pos[i];visitor(i,o,shiftTime-o.born)
layer('order'+i,[o.k,o.price,o.extra].join(),x-186,140,372,114,()=>{
box(x-178,152,356,90,23,'#63322255');box(x-178,146,356,90,23,cream,ink,4);line([x-13,234,x,248,x+13,234],ink,4,cream)
at(x-114,185,.36,()=>dish(o));txt(products[o.k],x+20,177,21,ink,800,'center',170);txt('$'+o.price,x+133,177,18,red)
})
orderBadge(o,x)
const normal=Math.min(Math.max(0,left-30),o.time)
const remain=normal+(o.time-normal)/1.45
const urgent=remain<=8
meter(x-149,207,urgent?234:298,o.time/o.max)
if(urgent){
 box(x+91,199,61,28,10,red,ink,2)
 txt(Math.ceil(remain)+'s',x+121,213,17,white)
}
guestLabel(o,x)})
const goal=dailyGoal()
layer('strip',[day,left<=30,goal.progress].join(),0,446,1440,62,()=>{
box(0,449,1440,42,0,'#723720',ink);for(let x=0;x<1440;x+=42)box(x,450,41,37,2,'#338477',jade,2)
box(538,450,344,54,12,ink)
 txt(left<=30?'午餐高峰 · 耐心加速消耗':shiftTitle(),710,464,16,cream)
 txt(goal.label+' '+goal.progress+'/'+goal.count+'   ›  集星冊',710,487,18,gold)
})
counterDetail();stationArt();upgradeSkin();equipmentParts();specialArt();shiftArt();bits()
orders.forEach((o,i)=>{if(o.meal)handover(o,i)})
const guidance=ticketHUD()
layer('hints',[guidance,combo,sales].join(),0,828,1440,72,()=>{
box(0,832,1440,70,0,'#173f39',ink)
txt(guidance,720,865,25,cream,800,'center',948)
txt('連單 × '+combo,117,865,22,gold);txt('今日 $'+sales,1314,865,22,gold)
})
if(drag?.plate&&drag.moved&&hasFood()){
 const target=Math.floor(drag.x/480)
 if(drag.y>95&&drag.y<485&&target>=0&&target<3&&orders[target].wait===undefined&&orders[target]===drag.guests[target]){
  const problem=mistake(orders[target])
  const x=pos[target]
  box(x-180,144,360,96,24,null,problem?'#e54b25':'#18ad6a',7)
  box(x-135,102,270,38,14,problem?red:jade,ink,3)
  txt(problem?problem+' · 收 $'+payout(orders[target],false):'配對正確 · $'+(payout(orders[target],true)+(served>=3?guestTip(orders[target]):0)),x,121,19,white,800,'center',258)
 }
 at(drag.x,drag.y,.72,()=>layer('carry',[plate.r,plate.m,plate.e,plate.t,plate.extra,plate.main,plate.milk].join(),-146,-130,320,212,()=>dish(plate)))
}
if(drag?.knife)blade()
heldItem()
cashEffects()
if(mode==='shop'){shop();return}
if(mode==='pause'){
box(0,0,1440,900,0,'#142728b8');box(376,107,688,686,38,cream,ink,7)
if(mode==='pause'){button(511,161,207,'語言 / EN');button(937,161,198,'提前收檔',red,white);txt('♫ 《落堂，開飯！》',720,582,18,jade);button(720,624,244,music?'背景音樂：開':'背景音樂：關');txt('休息一下',720,209,42,jade);['① 點庫存補貨，剩餘食材仍可使用','② 點貓護肉，紅色收款鍵要趕快點','③ 看餐牌上方加料，點蔥花或辣椒可切換','1 / 2 / 3 跟單，Q 換盤，C 收款','正確單數減流失人數達 12 即得 A+'].forEach((s,i)=>txt(s,720,300+i*63,25));button(720,692,340,'繼續營業',gold,ink);button(598,757,210,'遊戲介紹');button(842,757,210,'回到封面')}
}
}
function point(e,r=canvas.getBoundingClientRect()){return{x:(e.clientX-r.left)*1440/r.width,y:(e.clientY-r.top)*900/r.height}}
let pausedFrom='ready';function pause(){dirty=true;drag=null;if(mode==='play'||mode==='ready'){quiet();pausedFrom=mode;mode='pause'}else if(mode==='pause'){mode=pausedFrom;primeSound()}}
canvas.onpointerdown=e=>{
if(drag)return;primeSound();dirty=true;let bounds=canvas.getBoundingClientRect(),{x,y}=point(e,bounds);canvas.setPointerCapture(e.pointerId);if(dialog){dialogTap(x,y);return}if(screenMode){menuTap(x,y);return}
if(mode==='shop'){shopTap(x,y);return}
if(mode==='pause'){if(Math.abs(x-511)<105&&Math.abs(y-161)<31){showDialog('language');return}if(Math.abs(x-937)<103&&Math.abs(y-161)<30){showDialog('close');return}if(Math.abs(y-624)<29&&Math.abs(x-720)<125){toggleMusic();return}if(Math.abs(y-757)<29){if(Math.abs(x-598)<105)showGuide();if(Math.abs(x-842)<105)screenMode='cover';return}if(Math.abs(x-720)<170&&Math.abs(y-692)<31)pause();return}
if(y<95&&x>1260){if(x<1345){toggleSound()}else{pause()}return}
if(tapTrayTag(x,y))return
if(y>=140&&y<=240){
 const i=Math.floor(x/480)
 if(Math.abs(x-pos[i])<185)pinTicket(i)
 return
}
if(y<140||y>830)return
if(y<450){
 const i=Math.floor(x/480),distance=Math.abs(x-pos[i])
 if(bills[i]&&distance<100&&y>388)collect(i)
 else if(distance<=137){
  // A direct drag always serves the chosen tray. A tap prefers a complete meal.
  const guest=orders[i]
  if(guest?.wait===undefined){
   const useOther=!matches(guest)&&!mistake(guest,other.plate,other.sauce)
   if(useOther)switchTray(false)
   serve(i)
   if(useOther)switchTray(false)
  }
 }
 return
}
if(y>=450&&y<504&&x>538&&x<882){openBook();return}
if(y>=449&&y<495&&mode==='ready'&&supplies.some(s=>s.qty<s.max&&Math.abs(x-s.x)<112))mode='play'
if(shiftTap(x,y)||y<495)return
mode='play';drag={bounds,id:e.pointerId,start:{x,y},x,y}
if(y>=500&&y<=574&&((day>=2&&Math.abs(x-578)<43)||(day>=3&&Math.abs(x-821)<43))){
 drag.item='extra';drag.choice=x<710?1:2
}else extraTap(x,y)
}
canvas.onpointermove=kitchenMove
canvas.onpointerup=kitchenUp
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId)drag=null
}
window.onresize=()=>{dirty=true;if(drag)drag.bounds=canvas.getBoundingClientRect()}
window.onkeydown=e=>{
dirty=true;if(e.repeat)return
if(dialog){if(e.code==='Escape'){if(dialog==='delete'){dialog='list';pendingDelete=null}else if(dialog==='work'&&workPage>=2)workPage=1;else dialog=''}return}
if(screenMode==='book'){if(['Enter','Escape','Space'].includes(e.code))exitBook();return}
if(screenMode==='cover'){if(e.code==='Enter')startStory();return}
if(screenMode==='career'||screenMode==='story'||screenMode==='ending'){
 if(e.code==='Enter')menuTap(screenMode==='career'?1094:720,744)
 if(e.code==='Escape')screenMode=screenMode==='ending'||careerFrom==='shop'&&screenMode==='career'?'':'cover'
 return
}
if(screenMode==='guide'){if(e.code==='Escape')screenMode=origin;else if(e.code==='ArrowLeft'&&page)page--;else if(['Enter','ArrowRight'].includes(e.code))nextPage();return}
if(['Escape','Space'].includes(e.code)){pause();return}
if(drag||!['play','ready'].includes(mode))return
if(e.code==='KeyQ')switchTray()
if(['Digit1','Digit2','Digit3'].includes(e.code))pinTicket(Number(e.code.slice(-1))-1)
if(e.code==='KeyC')bills.forEach((v,i)=>{if(v)collect(i)})
}
document.onvisibilitychange=()=>{if(document.hidden&&mode==='play'&&!screenMode)pause()}
let last=performance.now(),dirty=true,lastMenu=-Infinity
function frame(t){
 const dt=Math.max(0,Math.min(.25,(t-last)/1000));last=t
 if(!document.hidden){
  const live=!screenMode&&(mode==='ready'||mode==='play')
  tick(dt);soundtrack()
  if(dirty||live||(screenMode&&screenMode!=='book'&&t-lastMenu>=1000/30-1)){
   render();dirty=false;if(screenMode)lastMenu=t
  }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)


// Stable slot IDs keep bookmarks and existing saves valid after deleting a row.
let visibleSlots=[],pendingDelete=null
function refreshSlots(focus=slot){
 visibleSlots=[]
 try{
  for(let n=1;n<=slotCount;n++){
   const raw=localStorage[keyFor(n)]
   if(raw==null&&n!==slot)continue
   let data=null
   try{data=JSON.parse(raw||'null')}catch{}
   visibleSlots.push({n,raw,data})
  }
 }catch{storageError='無法讀取存檔'}
 slotPage=Math.floor(Math.max(0,visibleSlots.findIndex(s=>s.n===focus))/3)
}
function savedGames(){
 for(let i=0;i<3;i++){
  const row=visibleSlots[slotPage*3+i]
  if(!row)break
  const {n,data:d}=row,y=326+i*102
  box(330,y-41,780,82,17,n===slot?'#fdd576':white,ink,3)
  txt('存檔 '+n,410,y,23,jade)
  txt(d?'第 '+d.day+' 天   ·   '+(locations[d.campus]?.[0]||locations[0][0])+'   ·   $'+d.cash:'尚未開檔',660,y,20,ink,800,'center',338)
  txt(n===slot?'目前':'讀取 ›',902,y,20,jade,800,'center',99)
  if(row.raw!=null)button(1030,y,116,'刪除',red,white)
 }
 if(slotPage)button(430,672,148,'上一頁')
 button(720,672,206,'返回',gold,ink)
 if((slotPage+1)*3<visibleSlots.length)button(1010,672,148,'下一頁')
}
function savedTap(x,y){
 if(Math.abs(y-672)<33){
  if(Math.abs(x-720)<110)dialog=''
  if(Math.abs(x-430)<78&&slotPage)slotPage--
  if(Math.abs(x-1010)<78&&(slotPage+1)*3<visibleSlots.length)slotPage++
  return
 }
 const i=Math.round((y-326)/102),row=visibleSlots[slotPage*3+i]
 if(!row||i<0||i>2||Math.abs(y-326-i*102)>41)return
 if(Math.abs(x-1030)<59&&Math.abs(y-326-i*102)<28&&row.raw!=null){
  pendingDelete=row;dialog='delete'
 }else if(x>=330&&x<=958){
  selectedSlot=row.n;dialog=selectedSlot===slot?'':'load'
 }
}
function deletionPrompt(){
 const {n,data}=pendingDelete
 const next=visibleSlots.find(s=>s.n!==n&&s.data)
 txt('存檔 '+n,720,325,38,red)
 txt(data?'第 '+data.day+' 天   ·   '+(locations[data.campus]?.[0]||locations[0][0])+'   ·   HK$ '+data.cash:'無法讀取存檔',720,394,26,ink)
 txt(n===slot?'這是目前的存檔，未結算的本局也會結束。':'其他存檔不受影響。',720,479,23,ink)
 txt(n!==slot?'此操作無法復原。':next?'刪除後將切換至存檔 '+next.n:'刪除後將從第 1 天重新開始。',720,527,22,jade)
 if(n===slot)txt('此操作無法復原。',720,575,21,red)
 button(526,661,250,'取消',jade,white)
 button(914,661,265,'確定刪除',red,white)
}
function deleteSave(){
 const {n,raw}=pendingDelete
 try{
  const next=visibleSlots.find(s=>s.n!==n&&s.data)
  if(localStorage[keyFor(n)]!==raw||(n===slot&&next&&localStorage[keyFor(next.n)]!==next.raw)){
   refreshSlots();dialog='list';storageError='存檔已變更，請重新選取。';return
  }
  const fallback=next?.n||1
  if(n===slot)localStorage.hkuActive=String(fallback)
  if(typeof localStorage.removeItem==='function')localStorage.removeItem(keyFor(n))
  else delete localStorage[keyFor(n)]
  if(n===slot){
   slot=fallback;restore(next?.data||{})
   opened=ending=shopHome=false;careerFrom='';seq=0;init();screenMode='cover'
  }
  storageError='';pendingDelete=null;refreshSlots();dialog='list'
 }catch{storageError='未能刪除存檔'}
}
