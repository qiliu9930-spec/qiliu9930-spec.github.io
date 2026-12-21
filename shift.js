// Gameplay events shared by the kitchen, animation and sound systems.
const events=new Emitter()
const supplies=[
 {name:'叉燒',action:'上肉',x:160,max:7,delay:2.4},
 {name:'白飯',action:'煮飯',x:421,max:8,delay:4},
 {name:'雞蛋',action:'補蛋',x:1003,max:5,delay:1.8},
 {name:'冰塊',action:'補冰',x:1289,max:5,delay:2}
]
const garnish=['','蔥花','辣椒']
let flights=[],catTime=0,nextCat,escapeTimers,atRisk,escaped,arrivals,shiftTime=0,lastSizzle=0
function shiftTitle(){
 if(day%7===0)return '畢業典禮 · 限時急單加 $12'
 return ['','點庫存補貨 · 留意校園貓','蔥花加料 · 趕堂急單','辣椒加料 · 留意逃單','解鎖自動補貨車','開放日 · 每單多收 $5'][day] ||
 (day%2&&day%7!==6?'開放日 · 每單多收 $5':'考試週 · 凍飲加 $8')
}
function beginShift(){
 setupRemodel();resetRush()
 specials=[0,0];milk=false
 stats={combo:0,tea:0,fast:0,extra:0,menuTotal:0,discount:0,streak:0,tips:0,errors:{}}
 for(const s of supplies){s.qty=s.max;s.timer=0}
 flights=[];catTime=escaped=arrivals=shiftTime=lastSizzle=0;nextCat=20;escapeTimers=[0,0,0];atRisk=[0,0,0]
}
function refill(i,quiet=false){
 const s=supplies[i]
 if(s.timer>0||s.qty===s.max)return
 s.timer=s.delay
 if(!quiet)msg(s.action+'中，可以先做其他菜')
 events.emit('fx','refill')
}
function take(i,n=1){
 const s=supplies[i]
 if(!s.qty){refill(i);msg(s.name+'補貨中 · '+s.timer.toFixed(1)+' 秒',210);return 0}
 const count=Math.min(s.qty,n)
 s.qty-=count
 if(s.qty<=2&&owned[8])refill(i,true)
 return count
}
function riceAuto(){
 return owned[2]&&supplies[1].qty>0&&!!take(1)
}
function orderAt(i,kind){
 const serial=arrivals++
 const photo=day>=5&&serial===3&&chapter<album.length
 let who=photo?5:seq++%5
 while(serial>=3&&orders.some((o,j)=>i!==j&&o.who===who))who=seq++%5
 const spec=regulars[who]
 let k=kind??Math.floor(Math.random()*4)
 if(day>=5&&day%7!==0&&(day%7===6||day%2===0)&&serial%2===0)k=2+serial/2%2
 if(serial>=3&&Math.random()<.45)k=spec.likes
 k=dishRoll(serial,k)
 if(mission?.id===2&&serial>=3&&k<2)k=2
 if(photo)k=7+chapter
 else if(chapter&&serial>=6&&serial%5===1)k=7+(Math.floor(serial/5)-1)%chapter
 const urgent=day>=2&&(serial%5===1||day%7===0&&serial%4===0||day%7===2&&serial%4===0&&serial>0)
 const runner=!photo&&day>=3&&!owned[5]&&serial%6===2
 const extra=day>=3&&serial%3===0?2:day>=2&&serial%3===1?1:0
 const max=(Math.max(22,52-day*3)+k*3)*(1+.12*levels[2])
 const patience=(serial<3?1:spec.rate)*(urgent?Math.max(18,max*.64):max)*(campus===2?.85:1)
 const bonus=day%7===0?0:day<5?0:day%2&&day%7!==6?5:[2,3,4,8,9].includes(k)?8:0
 const drink=[2,3,4,8,9].includes(k)
 const branchBonus=campus===2?9:campus===1&&drink?6:0
 return {born:serial<3?-1:shiftTime,r:true,photo,main:[5,7,9].includes(k)?1:[6,8].includes(k)?2:0,m:[0,1,2,4].includes(k),e:[1,3,7].includes(k),t:drink,milk:k===4||k===8,k,max:patience,time:patience,who,
  extra,urgent,runner,price:prices[k]+branchBonus+bonus+(extra?4:0)+(urgent?(day%7===0?12:8):0)}
}
function eventTick(dt){
 shiftTime+=dt;rushTick(dt);specialTick(dt)
 supplies.forEach((s,i)=>{
  if(s.timer>0&&(s.timer=Math.max(0,s.timer-dt))===0){
   s.qty=s.max;events.emit('fx','ready')
   if(i===1&&owned[2]){
    for(const p of [plate,other.plate])if(!p.r)p.r=riceAuto()
   }
  }
 })
 if(shiftTime>=nextCat&&stock>0&&!catTime){
  catTime=5;nextCat=shiftTime+38
  events.emit('voice','小心隻貓呀！');msg('校園貓來了！點貓保住叉燒')
 }else if(catTime>0&&(catTime=Math.max(0,catTime-dt))===0&&stock){
  stock--;if(slices.length)slices.pop();msg('貓仔偷走了一份叉燒',170)
 }
 escapeTimers.forEach((t,i)=>{
  if(t>0&&(escapeTimers[i]=Math.max(0,t-dt))===0){
   escaped+=atRisk[i];bills[i]-=atRisk[i];msg('客人走數，損失 $'+atRisk[i],170);atRisk[i]=0;combo=0
  }
 })
 for(const o of orders){
  if(o.wait===undefined&&o.time<o.max*.3&&!o.warned){o.warned=true;events.emit('voice',regulars[o.who].late)}
 }
 if(panTime>=0&&status()!==3&&shiftTime-lastSizzle>.34){lastSizzle=shiftTime;events.emit('fx','sizzle')}
 flights=flights.filter(f=>shiftTime-f.start<f.duration&&(f.plate===plate||f.plate===other.plate))
}
function shiftTap(x,y){
 if(catTime&&x<267&&x>54&&y>500&&y<702){
  catTime=0;msg('守住叉燒了！');events.emit('fx','ready');return true
 }
 if(y>=449&&y<495){
  const i=supplies.findIndex(s=>Math.abs(x-s.x)<112)
  if(i>=0){
   const s=supplies[i]
   if(s.qty===s.max||s.timer>0)msg(s.timer?'正在'+s.action:s.name+'充足')
   else refill(i)
  }
  return true
 }
 return false
}
function toppings(n){
 for(let j=0;j<9;j++)at(-48+(j*31)%92,-27+(j*13)%42,1,()=>box(-6,-3,13,7,2,n===1?'#57c545':'#ff3921',n===1?'#206e36':'#a62113',2),j*1.25)
}
function drawCat(){
 at(160,601+Math.sin(clock*5)*4,1,()=>{
  shape('M-60 -6 L-67 -67 L-26 -43 Q0 -50 26 -43 L67 -67 L60 -6 Q81 55 0 57 Q-81 55 -60 -6','#f3a93e',ink,5)
  for(const a of [-1,1]){
   oval(a*27,0,7,10,ink);oval(a*26,-4,2,3,white)
   oval(a*42,41,19,14,cream,ink)
   line([a*38,15,a*77,10],ink,3)
  }
  shape('M-14 17 Q-10 28 0 17 Q10 28 14 17',null,ink,3)
  oval(0,11,7,4,ink)
  badge(0,70,'趕走 '+Math.ceil(catTime)+'s')
 })
}
events.on('food',k=>{
 const from={main:[plate.main===1?359:477,525],m:[160,717],e:[1003,612],r:[421,601],t:[tapX[drag?.drink??0],669]}[k]
 // Dropped ingredients settle locally instead of flying from the station twice.
 if(drag?.moved){
  const x=trayX[activeTray-1]+(k==='t'?60:0)
  flights.push({k,plate,start:shiftTime,from:[x,646],duration:.12,drop:true})
 }else flights.push({k,plate,start:shiftTime,from,duration:.25})
 events.emit('fx',k==='t'?'ice':'plate')
})
function shiftArt(){
 supplies.forEach((s,i)=>{
  const x=s.x,z=s.timer>0
  const label=z?s.action+' '+s.timer.toFixed(1)+'s':s.name+' '+s.qty+'/'+s.max+'  ＋'
  box(x-103,451,206,38,12,z?gold:s.qty<=2?red:jade,ink,3)
  txt(label,x,469,20,z?ink:cream)
  if(z)box(x-91,482,182*(1-s.timer/s.delay),4,2,red)
 })
 if(day>=2)for(let i=1;i<=Math.min(day-1,2);i++){
  let x=i===1?578:821
  box(x-33,516,66,50,13,plate.extra===i?gold:cream,ink,3)
  txt(garnish[i],x,541,20,i===1?jade:red)
 }
 if(lid||supplies[1].timer||owned[2])for(let i=0;i<3;i++){
  let t=(clock*.84+i/3)%1
  c.save();c.globalAlpha=.8*(1-t)
  at(389+i*30,589-t*65,.7,()=>shape('M0 0 Q-18 -12 0 -28 T0 -53',null,white,7))
  c.restore()
 }
 if(panTime>=0&&status()!==3)for(let j=0;j<9;j++){
  let a=clock*2+j*2.4
  oval(1003+78*Math.cos(a),623+43*Math.sin(a),3+2*Math.sin(a*3),3,'#ffec97')
 }
 if(drag?.sauce&&sauce<1)line([710,570,trayX[activeTray-1]-36+72*sauce,650],'#823518',7)
 for(const f of flights){
  const tray=f.plate===plate?activeTray:3-activeTray
  const t=(shiftTime-f.start)/f.duration,u=t
  const [a,b]=f.from
  const x=trayX[tray-1]+(f.k==='t'?60:0),y=f.k==='t'?636:655
  at(a+(x-a)*u,b+(y-b)*u-4*(f.drop?6:f.k==='t'?51:92)*t*(1-t),f.drop ? .53:.78-.25*t,({main:()=>specialMeat(f.plate.main),m:meat,e:egg,r:rice,t:f.plate.milk?milkCup:tea})[f.k],(1-u)*(f.drop ? .07:.45))
 }
 if(catTime)drawCat()
}
function orderBadge(o,x){
 const info=[o.photo?'校友留影':'',garnish[o.extra],o.urgent?(day%7===0?'畢業 +$12':'趕堂 +$8'):'',o.runner?'防走數':'',o.warned?regulars[o.who].late:''].filter(Boolean).join(' · ')
 if(info){box(x-117,108,234,36,14,o.warned||o.runner?red:jade,ink,2);txt(info,x,126,info.length>13?13:17,cream,800,'center',226)}
}

// A seven-day stamp book. Records are committed only at closing time.
const challenges=[
 ['初次開檔','正確交餐',4],['趕堂有辦法','急單送對',2],['加料高手','加料送對',3],
 ['忙中不亂','最高連單',5],['開放日','正確交餐',9],['考試週','凍飲送對',5],['畢業典禮','正確交餐',12]
]
let records=[],bookFrom='',stats={}
function weekday(d=day){return (d-1)%7}
function dailyGoal(){
 const i=weekday(),[title,label,count]=challenges[i]
 const progress=[served-wrong,stats.fast,stats.extra,stats.combo,served-wrong,stats.tea,served-wrong][i]
 return {title,label,count,progress}
}
function marks(){
 let goal=dailyGoal()
 return [served>wrong,goal.progress>=goal.count,served-wrong>=4&&!wrong&&!lost&&!escaped]
}
function closeBook(){
 records.push({day,marks:marks(),earned:sales,grade:grade(),best:stats.combo})
 records=records.slice(-14)
}
function stars(x,y,values){
 values.forEach((on,i)=>{
  const pts=[]
  for(let j=0;j<11;j++){
   const a=j*Math.PI/5,r=j%2?7:15
   pts.push(x+(i-1)*39+Math.sin(a)*r,y-Math.cos(a)*r)
  }
  line(pts,on?'#ac5319':'#aa9672',2,on?gold:'#e0d2b2')
 })
}
let previousWeek=false
function openBook(){
 previousWeek=false
 bookFrom=screenMode;screenMode='book';drag=null;quiet();dirty=true
}
function exitBook(){
 screenMode=bookFrom;dirty=true
 if(!screenMode&&mode==='play'&&document.hidden)pause()
 else primeSound()
}
function recordBook(){
 const index=mode==='shop'&&!shopHome?day-1:day
 const current=index-weekday(index)
 const first=current-(previousWeek?7:0)
 const list=records.filter(r=>r.day>=first&&r.day<first+7)
 const total=list.reduce((n,r)=>n+r.marks.filter(Boolean).length,0)
 c.drawImage(bg,0,0,1440,900);box(0,0,1440,900,0,'#102626b5')
 box(177,45,1086,810,39,cream,ink,7)
 txt('港大飯堂   /   第 '+(1+(first-1)/7)+' 週',464,112,36,jade)
 txt('本週集星   '+total+' / 21',1025,112,30,red)
 txt('三顆星分別代表：送對一單、達成每日目標、零失誤',720,172,23,ink)
 txt('零失誤需至少四單正確，沒有錯單、流失或走數。',720,208,20,red)
 ;['日數','挑戰','目標','評級','收入','星章'].forEach((s,i)=>txt(s,[293,446,657,855,994,1139][i],257,21,jade))
 challenges.forEach(([title,label,count],i)=>{
  const d=first+i,r=list.find(v=>v.day===d),y=308+i*62
  const live=d===day&&!r
  box(220,y-25,1000,53,13,live?'#ffdd89':r?'#d8ead4':white)
  txt('DAY '+d,293,y,21,jade)
  txt(title,446,y,23,ink,800,'center',180)
  txt(label+' '+(live&&mode!=='shop'?dailyGoal().progress+'/':'')+count,657,y,21,ink,800,'center',202)
  txt(r?r.grade.split(' ')[0]:live?'今日':'—',855,y,23,red)
  txt(r?'$'+r.earned:'—',994,y,22,jade)
  stars(1139,y,r?r.marks:live&&mode!=='shop'?marks():[false,false,false])
 })
 if(current>1)button(368,786,213,previousWeek?'本週 ›':'‹ 上週',jade)
 txt(previousWeek?'上週營業紀錄':'收檔時自動保存',665,783,22,jade)
 button(1014,786,267,'返回',gold,ink)
}
