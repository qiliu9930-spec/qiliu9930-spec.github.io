// Keep the original three purchase IDs stable for existing saves.
const equipment=[
 ['精鋼快刀',200,'一次切兩份，砧板可放五份','刀'],
 ['快煎鍋',500,'每面只要一秒，煎蛋時間減半','鍋'],
 ['自動盛飯機',1250,'每次換盤自動盛好白飯','飯'],
 ['自動斟茶機',1500,'雙口即取，免等斟茶','茶'],
 ['電動切肉機',1000,'每三秒補一刀，可搭配快刀','肉'],
 ['八達通收款機',850,'交餐後自動收款，不用點錢','錢'],
 ['智能翻蛋鍋',900,'自動翻面，煎熟後保溫防焦','蛋'],
 ['自動淋汁機',750,'裝上叉燒即淋汁，直接交餐','汁'],
 ['自動補貨車',1800,'剩兩份時自動補貨','貨']
]
let lid,flipped,sauce,bills,autoTime,flipAge,shopNote='',shopHome=false
function freshKitchen(){
 payments=[]
 lid=false;flipped=false;taps=[{level:0,milk:false},{level:0,milk:day>=2}];bills=[0,0,0];autoTime=0;flipAge=2
}
function faceTime(){return (owned[1]?1:2)*(1-.15*levels[1])}
function burnWindow(){return 8+2*levels[1]}
function status(){
 if(panTime<0)return 0
 if(panTime<faceTime())return 1
 if(!owned[6]&&panTime>=faceTime()+burnWindow())return 3
 return flipped?2:4
}
function flip(){flipped=true;panTime=0;flipAge=0;msg('翻面了，等蛋熟再取',710)}
function fry(){
 switch(status()){
 case 0:if(!take(2))return;events.emit('fx','chop');flipped=false;panTime=0;msg('已打蛋，等提示翻面');break
 case 1:msg('還沒熟，可以先備飯');break
 case 4:flip();break
 case 2:add('e');break
 case 3:panTime=-1;msg('已清鍋，點一下重新打蛋');break
 }
}
function cut(auto=false){
 if(stock>=5){if(!auto)msg('砧板已滿，點肉片裝盤',200);return}
 if(auto&&!supplies[0].qty)return
 const count=take(0,Math.min(5-stock,owned[0]?2:1))
 if(!count)return
 stock+=count
 events.emit('slice',{count,x:auto?160:Math.max(65,Math.min(252,drag?.x??160)),y:auto?580:Math.max(545,Math.min(665,drag?.y??595))})
 events.emit('fx','chop')
 if(!auto)msg('切好了！點砧板裝盤',310)
}
function sweep(d,p){
 // Count only the portion of a stroke inside the hanging meat rack.
 const x=d.x,y=d.y,dx=p.x-x,dy=p.y-y
 let lo=0,hi=1
 for(const [v,s,min,max] of [[x,dx,48,272],[y,dy,536,698]]){
  if(!s){if(v<min||v>max)return;continue}
  let a=(min-v)/s,b=(max-v)/s
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
 }
 if(hi>lo)d.travel+=(hi-lo)*Math.hypot(dx,dy)
 if(d.travel>=48){
  cut();d.done=true;d.travel=0
  d.stroke=[dx,dy];d.turn=p
 }
}
// Physical positions stay fixed even as the active order changes.
const trayX=[623,785],tapX=[1216,1350]
let taps
function selectTray(n){if(activeTray!==n)switchTray()}
function trayAt(x,y){
 const margin=drag?.moved?19:0
 if(x<535-margin||x>=868+margin||y<574-margin||y>754+margin)return 0
 return Math.abs(x-704)<12?activeTray:x<704?1:2
}
function dropIssue(n){
 const p=n===activeTray?plate:other.plate
 if(drag.scoop)return p.r?'已有飯':supplies[1].qty?'':'要補飯'
 if(drag.drink!=null)return p.t?'已有茶':owned[3]&&!supplies[3].qty?'要補冰':''
 if(!p.r)return '先盛飯'
 if(drag.item==='e')return status()!==2?'蛋焦了':p.e?'已有蛋':''
 if(drag.item==='extra')return ''
 return p.main||p.m?'已有肉':''
}
function dragPoint(){
 const {x,y}=drag,n=trayAt(x,y)
 if(!n||dropIssue(n))return [x,y]
 return [x*.38+trayX[n-1]*.62,y*.38+649*.62]
}
function startTap(i,y){
 const tap=taps[i]
 if(y<575){
  if(tap.level)return msg('先取走這杯，再切換口味')
  tap.milk=!tap.milk;return msg(tap.milk?'換成港式奶茶':'換成凍檸茶')
 }
 if(tap.level===1||owned[3]){drag.drink=i;return}
 if(tap.level)return msg('斟茶中，可以先做別的菜')
 if(!take(3))return
 tap.level=.001;events.emit('fx','water');msg('自動斟茶中，滿杯後點取或拖到餐盤')
}
function pourTo(i,n){
 if(!n)return
 selectTray(n)
 if(plate.t)return msg('這盤有飲品了，點盤上方的移茶鍵')
 const tap=taps[i]
 if(owned[3]&&!tap.level&&!take(3))return
 milk=tap.milk;tap.level=0;add('t')
}
function twinArt(){
 for(let i=0;i<2;i++){
  const x=trayX[i],on=activeTray===i+1,p=on?plate:other.plate,v=on?sauce:other.sauce
  const target=drag?.moved&&(drag.scoop||drag.knife&&drag.done||drag.item||drag.drink!=null)&&trayAt(drag.x,drag.y)===i+1
  const problem=target?dropIssue(i+1):''
  box(x-77,583,154,158,18,on?'#275952':'#783b2b',target?(problem?'#ff6548':'#69ffac'):on?gold:ink,target?6:4)
  const visible={...p}
  for(const f of flights)if(f.plate===p)visible[f.k]=false
  const foodKey=[visible.r,visible.m,visible.e,visible.t,visible.milk,visible.extra,visible.main].join()
  layer('meal'+i,foodKey,x-80,580,168,126,()=>at(x-3,658,.535,()=>dish(visible)))
  if(visible.m&&v)for(let j=0;j<3;j++){
   const y=641+j*9
   line([x-38,y,x-38+36*v,y+3,x-38+72*v,y+9],'#733210',4.5)
   line([x-37,y-1,x-37+30*v,y+1],'#ffc487',1.2)
   oval(x-38+72*v,y+9,2.6,3.5,'#733210')
  }
  txt((i+1)+' 號盤'+(p.ticket&&orders.includes(p.ticket)?' · '+names[p.ticket.who]:on?' · 使用中':''),x,715,16,on?gold:cream,800,'center',144)
  if(visible.r)steam(x,633,i)
  if(target){
   box(x-69,694,138,39,12,problem?red:jade,cream,2)
   txt(problem||'放入 '+(i+1)+' 號盤',x,714,18,white,800,'center',129)
  }
  if(p.t){box(x-38,589,76,26,9,cream,ink,2);txt('移茶 ×',x,602,15,red,800,'center',68)}
 }
 if(sauceNeeded()){button(703,541,156,'按住淋汁',red);meter(634,558,138,sauce)}
 if(!owned[7]&&!sauceNeeded())txt('拖到任一盤',703,542,19,ink)
 box(1151,506,264,241,20,owned[3]?'#33766d':'#a83826',ink,5)
 taps.forEach(({level,milk},i)=>{
  const x=tapX[i],colour=milk?'#d89154':'#f4971c',ready=level===1||owned[3]
  box(x-59,515,118,57,11,cream,ink,3)
  txt(milk?'港式奶茶':'凍檸茶',x,535,19,ink,800,'center',107)
  txt(level?ready?'已斟滿':'出杯中':'點此換味',x,558,14,jade)
  box(x-55,581,110,151,12,'#472523',ink,3)
  box(x-23,577,46,15,5,owned[3]?gold:'#c4d4ce',ink,2)
  box(x-11,591,22,16,3,'#9fafa7',ink,2)
  if(ready)layer('cup'+i,Number(milk),x-55,598,110,138,()=>at(x,676,.82,milk?milkCup:tea))
  else {
   box(x-30,636,60,82,9,'#deffef55',cream,3)
   if(level){
    box(x-27,715-75*level,54,75*level,6,colour)
    line([x,607,x,710-70*level],colour,7)
    for(let j=0;j<3;j++)box(x-23+16*j,692-level*48+j*3,13,13,3,'#ffffffbb',white,1)
   }
  }
  button(x,791,121,ready?'取茶':level?'斟茶中':'放杯',ready?gold:jade,ready?ink:white)
 })
 if(drag?.drink!=null&&drag.moved)at(...dragPoint(),.8,taps[drag.drink].milk?milkCup:tea)
}
function stationTick(dt){
 if(payments.length)payments=payments.filter(p=>shiftTime-p.time<.74)
 flipAge+=dt
 if(owned[4]&&stock<5&&(autoTime+=dt)>=3){autoTime%=3;cut(true)}
 for(const tap of taps)if(tap.level>0&&tap.level<1){
  tap.level=Math.min(1,tap.level+dt/1.1)
  if(tap.level===1)events.emit('fx','ready')
 }
 if(drag?.sauce&&sauce<1){
  sauce=Math.min(1,sauce+dt/.4)
  if(sauce===1)msg('淋汁完成，點客人或拖盤交餐')
 }
 if(panTime>=0){
  let old=status();panTime+=dt
  if(status()===4&&owned[6])flip()
  else if(status()!==old)msg(({2:'蛋熟了！取蛋或拖到盤上',3:'焦了！點鍋清理',4:'現在點鍋翻面'})[status()],status()===3?150:830)
 }
}
function sauceNeeded(){return plate.m&&sauce<1}
function hasFood(){return plate.r||plate.t||plate.m||plate.e}
function mistake(o,dishState=plate,gravy=sauce){
 if((o.main||0)!==(dishState.main||0))return o.main===1?'要燒鴨':o.main===2?'要雞扒':'主菜不對'
 if(o.t&&dishState.t&&!!o.milk!==!!dishState.milk)return o.milk?'要奶茶':'要檸茶'
 for(const [k,label] of [['r','飯'],['m','叉燒'],['e','煎蛋'],['t',o.milk?'奶茶':'凍檸茶']]){
  if(o[k]!==dishState[k])return (o[k]?'少了':'多了')+label
 }
 if(o.extra!==dishState.extra)return o.extra?'要加'+garnish[o.extra]:'不要加料'
 return (dishState.m&&gravy<1)?'未淋好汁':''
}
function matches(o){return o.wait===undefined&&!mistake(o)}
function collect(i,quiet=false){
 if(!bills[i])return
 if(left>0)payments.push({time:shiftTime,x:pos[i],value:bills[i]})
 escapeTimers[i]=0;atRisk[i]=0;events.emit('fx','coin');cash+=bills[i];sales+=bills[i];bills[i]=0
 if(!quiet)msg('收款成功！',990)
}
// Keep the snapshot on the replacement tray so switching trays cannot mix meals.
function canUndoClear(){
 const undo=plate.undo
 return !!undo&&shiftTime<undo.until&&plate.r===undo.r&&!plate.m&&!plate.main&&!plate.e&&!plate.t&&!plate.extra
}
function clearOrRestore(){
 if(canUndoClear()){
  const undo=plate.undo
  plate=undo.meal;sauce=undo.sauce
  msg('餐盤已復原')
  return
 }
 if(!hasFood())return
 delete plate.undo
 const meal=plate,gravy=sauce
 // An automatic dispenser keeps the rice base. Never charge another serving on undo.
 reset(!!owned[2]&&meal.r)
 plate.ticket=meal.ticket
 plate.undo={meal,sauce:gravy,until:shiftTime+4,r:plate.r}
 msg('已清盤，四秒內可復原')
}
function kitchenDown(x,y){
 if(x<295){
  if(y>=700){if(!stock)msg('在上方掛肉滑一刀，再拖到餐盤');else drag.item='m'}
  else {drag.knife=true;drag.travel=0;drag.trail=[drag.start]}
 }else if(x<535){

  if(!lid){drag.opening=true;lid=true;msg('飯煲已開，把飯勺拖到餐盤')}
  else drag.scoop=true
 }else if(x<868){
  if(y>=755){if(x<700)clearOrRestore();else switchTray()}
  else if(y<574&&sauceNeeded())drag.sauce=true
  else {
   selectTray(trayAt(x,y)||activeTray)
   if(plate.t&&y>=584&&y<=618&&Math.abs(x-trayX[activeTray-1])<42){
    plate.t=plate.milk=false;flights=flights.filter(f=>f.plate!==plate||f.k!=='t');msg('飲品已移除')
   }else {drag.plate=true;drag.guests=orders.slice()}
  }
 }else if(x<1145){
  if(status()===2)drag.item='e'
  else fry()
 }
 else startTap(x<1283?0:1,y)
}
function kitchenMove(e){
 if(drag?.id!==e.pointerId)return
 // Include intermediate samples when a browser batches several movements.
 const samples=drag.knife?e.getCoalescedEvents?.():null
 if(samples)for(const sample of samples)track(sample)
 track(e)
}
function track(e){
 const p=point(e,drag.bounds)
 if(p.x===drag.x&&p.y===drag.y)return
 if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>8)drag.moved=true
 if(drag.opening&&drag.moved)drag.scoop=true
 if(drag.knife){
  drag.trail.push(p);if(drag.trail.length>9)drag.trail.shift()
  if(drag.done){
   const dx=p.x-drag.turn.x,dy=p.y-drag.turn.y
   const [sx,sy]=drag.stroke
   const back=(dx*sx+dy*sy)/Math.hypot(sx,sy)
   if(back>=0)drag.turn=p
   if(back< -14){drag.done=false;drag.start=drag.turn;drag.repeat=true}
  }
  if(!drag.done)sweep(drag,p)
 }
 drag.x=p.x;drag.y=p.y
}
// A tap uses the selected tray. Only a valid drop can consume a prepared item.
function dropItem(d,n){
 if(!n)return
 selectTray(n)
 if(d.item==='e'){
  if(status()!==2)return msg('蛋已焦了，點鍋清理')
  add('e')
 }else if(d.item==='m')add('m')
 else if(d.item==='main')plateSpecial(d.choice)
 else if(d.item==='extra'){
  if(!plate.r)return msg('請先盛飯')
  delete plate.undo
  plate.extra=!d.moved&&plate.extra===d.choice?0:d.choice
  msg(plate.extra?'已加'+garnish[d.choice]:'已移除配料');events.emit('fx','ice')
 }
}
function heldItem(){
 if(!drag?.moved||!drag.item)return
 const {item,choice}=drag,[x,y]=dragPoint()
 oval(x,y+29,44,11,'#3e221844')
 at(x,y,.73,()=>{
  if(item==='e')egg()
  if(item==='m')meat()
  if(item==='main')specialMeat(choice+1)
  if(item==='extra'){oval(0,0,49,31,cream,ink,3);toppings(choice)}
 })
}
function kitchenUp(e){
 if(drag?.id!==e.pointerId)return
 kitchenMove(e)
 const {x,y}=drag
 const target=trayAt(x,y)
 if(target&&drag.moved&&(drag.item||drag.knife&&drag.done||drag.scoop||drag.drink!=null)){
  const issue=dropIssue(target)
  if(issue&&!issue.startsWith('要補')){drag=null;msg(issue+'，食材已保留');return}
 }
 if(drag.item)dropItem(drag,drag.moved?target:activeTray)
 if(drag.drink!=null)pourTo(drag.drink,drag.moved?target:activeTray)
 if(drag.knife&&drag.done&&stock&&target){selectTray(target);add('m')}
 if(drag.knife&&!drag.done&&!drag.repeat)msg('在掛肉上滑動一段距離，不能只點一下')
 if(drag.scoop){
  if(target){selectTray(target);add('r');lid=false}
  else msg('從飯煲拖到中間餐盤')
 }
 if(drag.plate&&y>95&&y<485&&x>=0&&x<1440){
  const i=Math.floor(x/480)
  if(drag.guests[i]!==orders[i]||orders[i].wait!==undefined)msg('客人已離開，餐點已保留')
  else serve(i)
 }
 drag=null
}
function hint(){
 if(escapeTimers.some(Boolean))return '有人想走數！快點紅色收款鍵'
 if(catTime)return '點一下貓仔，保住砧板上的肉'
 if(bills.some(Boolean))return '點金幣收款  ·  收檔時會自動收取餘款'
 if(orders.some(matches))return '配齊了！點客人交餐，或拖盤到客人身上'
 if(!plate.r)return lid?'從飯煲拖到餐盤盛飯':'直接從飯煲拖到餐盤盛飯'
 if(sauceNeeded())return '按住餐盤上方的淋汁鍵，直到填滿'

 return '點餐牌看步驟  ·  按 Q 換盤  ·  按 C 收款'
}
function badge(x,y,t){box(x-42,y-15,84,30,11,jade,ink,2);txt(t,x,y,16,gold,800,'center',78)}
function stationArt(){
 const undo=canUndoClear()
 const key=[activeTray,undo,Math.ceil(3*supplies[0].qty/supplies[0].max),stock,slices.length,flipped&&flipAge<.38,lid,plate.r,other.plate.r,status(),levels[1],...owned].join()
 layer('equipment',key,0,496,1440,330,()=>{
 at(160,631,1,()=>roast(stock-slices.length,Math.ceil(3*supplies[0].qty/supplies[0].max)))
 if(owned[0])badge(88,686,'快刀 ×2')
 at(421,647,1,cooker)
 if(!lid&&!owned[2]){oval(421,593,109,49,jade,ink,5);oval(421,587,96,39,'#8ecab0',ink);box(384,558,74,24,10,jade,ink)}
 if(owned[2])badge(421,696,'自動')
 at(1003,642,1,()=>pan(flipped&&flipAge<.38&&panTime>=0?5:status()===4?2:status()))
 if(owned[1]||levels[1])badge(950,727,levels[1]?'恆溫 '+levels[1]:'快煎')
 if(owned[6])badge(1053,727,'智能鍋')
 button(160,791,235,stock?'裝叉燒  × '+stock:'滑動切叉燒',red)
 button(421,791,185,owned[2]?'自動盛飯':plate.r&&!other.plate.r?'拖到另一盤':plate.r?'已盛飯':lid?'拖到餐盤':'開飯煲')
 button(637,791,115,undo?'復原':'清 '+activeTray+' 盤',undo?jade:cream,undo?white:ink);button(775,791,140,'換盤  Q',gold,ink)
 button(1003,791,218,['打蛋','煎製中…','取蛋','清焦蛋','翻面！'][status()],[2,4].includes(status())?'#299750':jade)
 })
 if(undo)meter(588,813,98,(plate.undo.until-shiftTime)/4)
 twinArt()
 if(owned[4]){box(27,509,266,29,9,jade,ink);box(31,513,Math.max(4,258*autoTime/3),21,6,gold);txt('電動切肉',160,523,16,white)}
 if(flipped&&flipAge<.38&&panTime>=0){
  const u=flipAge/.38
  at(1003+25*Math.sin(u*Math.PI),620-350*u*(1-u),1,()=>{
   c.scale(1,Math.max(.12,Math.abs(Math.cos(Math.PI*u))));egg()
  },u*Math.PI)
 }
 if(status()===1)meter(907,530,190,panTime/faceTime())
 if([2,4].includes(status())&&!owned[6])meter(907,530,190,(faceTime()+burnWindow()-panTime)/burnWindow())
 bills.forEach((v,i)=>{if(v)button(pos[i],422,194,escapeTimers[i]?'追款 $'+v+' · '+Math.ceil(escapeTimers[i])+'s':'收款 $'+v,escapeTimers[i]?red:gold,escapeTimers[i]?white:ink)})

 if(drag?.scoop&&drag.moved)at(...dragPoint(),.6,()=>{line([-35,-5,-145,-78],ink,22);rice()})
}
function shop(){
 box(0,0,1440,900,0,'#122f2deb')
 box(87,51,1266,798,38,cream,ink,6)
 button(218,118,180,'分店及榜單');txt('設備商店',421,119,29,jade);button(589,119,154,'改裝 · 相簿',gold,ink)
 const lastRecord=records[records.length-1]
 if(lastRecord)stars(735,117,lastRecord.marks)
 button(901,119,163,'集星冊',jade,cream)
 txt('HK$ '+cash,1120,119,37,red)
 if(shopHome)txt('第 '+day+' 天   ·   購入後永久生效',720,180,24)
 else{
  txt('第 '+(day-1)+' 天  ·  GPA '+grade()+'    /    售出 '+served+' 單    /    錯單 '+wrong+'    /    流失 '+lost+' 人    /    收入 $'+sales,606,180,23)
  button(1181,180,205,'營業小票',gold,ink)
 }
 equipment.forEach(([name,cost,desc,icon],i)=>{
  if(i===8)return
  const x=140+590*(i%2),y=221+126*Math.floor(i/2)
  const f=owned[i]?'#d8e9ca':white
  box(x,y,570,110,19,f,ink,3)
  oval(x+54,y+55,35,35,owned[i]?jade:red,ink,3)
  symbol(equipmentSymbols[i],x+54,y+55,40,cream)
  txt(name,x+106,y+35,25,jade,800,'left',285)
  txt(desc,x+106,y+76,18,ink,700,'left',288)
  button(x+478,y+57,146,owned[i]?'已購入':'$'+cost,owned[i]?jade:cash>=cost?gold:'#e3d6bc',owned[i]?cream:ink)
 })
 button(316,781,340,owned[8]?'自動補貨車 ✓':day<4?'補貨車 · 第 4 天開放':'自動補貨車  $1800',day<4||owned[8]?jade:gold,day<4||owned[8]?cream:ink)
 txt(shopNote||(!shopHome&&prizeTotal?'活動獎金 +$'+prizeTotal+'（已入帳）':shiftTitle()),695,781,18,red,800,'center',391)
 button(1080,781,355,shopHome?'返回封面':'第 '+day+' 天  ·  開檔',gold,ink)
}
function shopTap(x,y){
 if(Math.abs(x-589)<80&&Math.abs(y-119)<31){workPage=chapterDone&&!shopHome?1:0;workNote='';showDialog('work');return}
 if(!shopHome&&Math.abs(x-1181)<105&&Math.abs(y-180)<28){showDialog('receipt');return}
 if(Math.abs(x-218)<95&&Math.abs(y-118)<31){careerFrom='shop';screenMode='career';return}
 if(Math.abs(x-901)<88&&Math.abs(y-119)<32){openBook();return}
 if(Math.abs(x-1080)<180&&Math.abs(y-781)<32){
  if(shopHome){mode='ready';screenMode='cover';shopHome=false;init()}else init()
  return
 }
 equipment.forEach(([name,cost],i)=>{
  if(i===8){
   if(Math.abs(x-316)>171||Math.abs(y-781)>31)return
   if(day<4){shopNote='第 4 天開放，剩兩份自動補貨';return}
  }else if(Math.abs(x-618-590*(i%2))>76||Math.abs(y-278-126*Math.floor(i/2))>30)return
  if(owned[i]){shopNote='已擁有'+name;return}
  if(cash<cost){shopNote='還差 HK$ '+(cost-cash)+' 才能購入'+name;tone(160);return}
  cash-=cost;owned[i]=true;shopNote='已購入'+name;save();tone(830)
 })
}


// A ticket belongs to a specific guest and tray. Replacing the guest never reuses the pin.
function pinTicket(i){
 const guest=orders[i]
 if(guest.wait!==undefined)return
 if(other.plate.ticket===guest){switchTray();until=0;return}
 plate.ticket=plate.ticket===guest?null:guest
 until=0
 tone(580)
}
function ticketStep(){
 const o=plate.ticket,i=orders.indexOf(o)
 if(i<0||!o||o.wait!==undefined)return
 const need=(text,x,y,w,h)=>({i,text,x,y,w,h})
 const refillHint=k=>need(supplies[k].timer?'正在'+supplies[k].action+'，先換盤備餐':'點庫存條補充'+supplies[k].name,supplies[k].x,470,206,38)
 if(!mistake(o))return need('配齊了！點'+names[o.who]+'或把餐盤拖給客人',pos[i],328,186,155)
 if((plate.m&&!o.m)||(plate.e&&!o.e)||(plate.main&&plate.main!==o.main)||(plate.t&&!o.t))
  return need('這盤多了食物，可先換盤，或直接折價交餐',775,791,145,50)
 if(o.e&&!plate.e&&[2,4,3].includes(status())&&(plate.r||status()!==2))
  return need(({2:'取出煎蛋',3:'點鍋清掉焦蛋',4:'現在翻面'})[status()],1003,791,220,52)
 if(!plate.r)return supplies[1].qty?need('按住飯煲，拖到中間餐盤',421,660,202,150):refillHint(1)
 if(o.main&&!plate.main){
  const value=specials[o.main-1]
  return need((value<0?'點一下裝盤：':value>0?'烹調中，可先換盤：':'點一下製作：')+(o.main===1?'燒鴨':'雞扒'),o.main===1?359:477,532,111,56)
 }
 if(o.m&&!plate.m){
  if(stock)return need('拖叉燒到餐盤',160,722,270,51)
  if(!supplies[0].qty)return refillHint(0)
  return need('劃過叉燒，直接拖到餐盤上放手',160,620,238,160)
 }
 if(sauceNeeded())return need('按住淋汁，直到進度條填滿',707,540,192,53)
 if(o.extra!==plate.extra&&day>=2)return need(o.extra?'加'+garnish[o.extra]:'再點一下移除配料',(o.extra||plate.extra)===1?578:821,541,66,50)
 if(o.e&&!plate.e){
  if(status()===0&&!supplies[2].qty)return refillHint(2)
  return need(status()===0?'點鍋打蛋':'煎蛋中，可先換盤',1003,791,220,52)
 }
 if(o.t&&(!plate.t||plate.milk!==o.milk)){
  if(plate.t)return need('移除錯飲',trayX[activeTray-1],602,76,26)
  const i=taps.findIndex(t=>t.milk===!!o.milk&&t.level===1)
  const j=i>=0?i:taps.findIndex(t=>t.milk===!!o.milk)
  if(j<0)return need('點招牌換口味，滿杯請先取走',tapX[taps[0].level?1:0],542,118,58)
  if(!taps[j].level&&!supplies[3].qty)return refillHint(3)
  return need((owned[3]||i>=0?'取茶':taps[j].level?'斟茶中':'點放杯')+' · '+(o.milk?'奶茶':'檸茶'),tapX[j],791,120,50)
 }
}
function trayTag(o,n){
 if(!o||o.wait!==undefined)return ''
 const current=activeTray===n,p=current?plate:other.plate
 if(!mistake(o,p,current?sauce:other.sauce))return '可交'
 return p.ticket===o?'跟單':''
}
function trayTagX(i,n){return pos[i]+(n===1?-105:105)}
function tapTrayTag(x,y){
 if(Math.abs(y-243)>19)return false
 const i=Math.floor(x/480),n=x<pos[i]?1:2
 if(Math.abs(x-trayTagX(i,n))>61||!trayTag(orders[i],n))return false
 selectTray(n);until=0;return true
}
function ticketHUD(){
 const step=ticketStep()
 if(step){
  const {i,x,y,w,h}=step
  box(pos[i]-180,144,360,95,23,null,'#ffc032',4)
  if(!drag?.moved){
   const r=5+2*Math.sin(clock*5)
   box(x-w/2-r,y-h/2-r,w+r*2,h+r*2,19,null,'#67361a',7)
   box(x-w/2-r,y-h/2-r,w+r*2,h+r*2,19,null,gold,4)
  }
 }
 for(let i=0;i<orders.length;i++)for(let n=1;n<=2;n++){
  const label=trayTag(orders[i],n)
  if(!label)continue
  const tag=trayTagX(i,n),ready=label==='可交',current=activeTray===n
  box(tag-56,228,112,30,10,ready?'#147249':current?gold:'#395a78',ink,2)
  txt(n+' 盤 · '+label,tag,243,16,ready||!current?white:ink,800,'center',104)
 }
 const risk=escapeTimers.some(Boolean)||catTime
 if(risk)return hint()
 if(step&&step.i>=0&&orders[step.i].warned&&until-clock<1.45)return '快啲！'+names[orders[step.i].who]+'  ·  '+step.text
 if(step&&until-clock<1.45)return names[orders[step.i].who]+'  ·  '+step.text
 if(until>clock)return toast
 if(mode==='ready')return '點餐牌看下一步   /   點客人交餐   /   按 Q 換盤'
 return hint()
}
function blade(){
 if(drag.done&&drag.x>315&&stock){
  
  at(...dragPoint(),1,meat,-.38)
  return
 }
 const d=drag.trail||[]
 for(let i=1;i<d.length;i++)line([d[i-1].x,d[i-1].y,d[i].x,d[i].y],'#fff1b6',i*.9)
 at(drag.x,drag.y,.84,()=>{
  box(-4,-45,83,44,5,grad(-45,43,'#91abab','#fffffa'),ink,3)
  line([1,-6,75,-6],white,4);oval(6,-34,4,4,ink)
  box(76,-38,51,18,6,'#7a3e22',ink,3);oval(91,-29,3,3,gold)
 },-.45)
}

let payments=[]
function cashEffects(){
 if(!payments.length)return
 for(const p of payments){
  const age=shiftTime-p.time
  for(let j=0;j<3;j++){
   const t=(age-.07*j)/.46
   if(t<0||t>=1)continue
   const u=1-(1-t)**2
   const x=p.x+(918-p.x)*u+28*Math.sin(t*Math.PI)
   const y=417-374*u-80*Math.sin(t*Math.PI)
   at(x,y,1-.28*t,()=>{
    oval(0,0,15,15,gold,'#93521b',3);oval(0,0,11,11,null,cream,1)
    txt('$',0,1,18,'#85420f')
   })
  }
  if(age<.73){
   c.save();c.globalAlpha=Math.min(1,(.73-age)*4)
   const y=390-68*age
   box(p.x-55,y-19,110,38,17,jade,ink,2)
   txt('+$'+p.value,p.x,y,22,gold)
   c.restore()
  }
 }
}

// Keep gross and collected amounts separate. An unpaid bill may include a tip.
function receipt(){
 const r=stats
 box(0,0,1440,900,0,'#092628bd')
 box(325,67,790,768,32,cream,ink,6)
 box(343,85,754,100,21,jade,ink,3)
 txt('港大飯堂    /    第 '+(day-1)+' 天營業小票',720,135,34,cream)
 txt('交餐 '+served+' 單     正確 '+(served-wrong)+' 單     流失 '+lost+' 人     最高連單 ×'+r.combo,720,224,22,ink)
 const rows=[['餐點原價合計',r.menuTotal],['錯單折讓  ·  '+wrong+' 單',-r.discount],
  ['連單獎勵',r.streak],['顧客小費',r.tips],['限時活動',prizeTotal],['走數損失',-escaped]]
 rows.forEach(([name,v],i)=>{
  const y=280+i*48
  txt(name,408,y,23,ink,700,'left')
  txt((v<0?'−':v>0&&i?'+':'')+'$'+Math.abs(v),970,y,24,v<0?red:jade)
 })
 for(let i=0;i<34;i++)box(390+i*19,553,11,3,1,'#b3976b')
 txt('淨收款',409,606,32,jade,800,'left')
 txt('HK$ '+sales,917,606,37,jade)
 const issue=Object.entries(r.errors).sort((a,b)=>b[1]-a[1])[0]
 const note=escaped?'優先收紅色款項，或添置八達通收款機。':
  issue?'常見錯單「'+issue[0]+'」× '+issue[1]+'，看準餐牌上的「可交」再送餐。':
  lost?'下一輪先做紅色耐心條的訂單，兩個茶口可以同時出杯。':
  served?'全單正確！下次試試刷新最高連單紀錄。':'從飯煲拖飯到餐盤，點第一張餐牌跟單。'
 txt(note,720,683,21,ink,800,'center',734)
 button(720,766,293,'返回設備商店',gold,ink)
}
