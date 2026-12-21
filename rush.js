// All timers use shiftTime, including events, particles and kitchen effects.
const equipmentSymbols=['utensils','flame','cooking-pot','cup-soda','beef','scan-line','chef-hat','soup','truck']
function symbol(name,x,y,size,color=cream){
 at(x,y,size/24,()=>{
  c.translate(-12,-12)
  for(const [tag,a] of kitchenIcons[name]){
   if(tag==='path')shape(a.d,null,color,2)
   if(tag==='circle')oval(+a.cx,+a.cy,+a.r,+a.r,null,color,2)
   if(tag==='line')line([+a.x1,+a.y1,+a.x2,+a.y2],color,2)
  }
 })
}
const regulars=[
 {tag:'快手',rate:.9,likes:0,good:'趕得切上堂！',bad:'我要趕堂呀！',late:'就嚟遲到喇！'},
 {tag:'茶迷',rate:1.08,likes:2,good:'正呀，唔該！',bad:'唔係我嗰份呀！',late:'我杯茶呢？'},
 {tag:'嚴謹',rate:1.2,likes:1,good:'做得好，A 加！',bad:'下次要細心啲。',late:'同學，時間到。'},
 {tag:'球員',rate:.95,likes:3,good:'食完去練波！',bad:'呢份唔啱喎。',late:'就開波喇！'},
 {tag:'常客',rate:1.12,likes:0,good:'聽日再嚟！',bad:'記錯咗喎！',late:'我仲等緊呀。'},
 {tag:'校友攝影師',rate:1.25,likes:7,good:'影張相留念！',bad:'唔係當年嗰味。',late:'要集合喇！'}
]
function guestTip(o){
 if(o.who===0&&o.time>=o.max*.6)return 5
 if(o.who===1&&o.t)return 4
 if(o.who===2&&!wrong)return 5
 if(o.who===3&&(o.main||o.e))return 4
 if(o.who===4&&combo>=2)return 6
 return 0
}
const tasks=[
 ['下課鐘響','送對 3 單',3,45,'timer',o=>true],
 ['小組午餐','連續送對 2 單',2,35,'utensils',o=>true],
 ['茶餐廳之星','送對 1 份飲品套餐',1,30,'cup-soda',o=>o.t],
 ['趕課挑戰','耐心過半時送對 2 單',2,45,'zap',o=>o.time>=o.max*.5],
 ['校友回訪','服務 2 位不同客人',2,40,'chef-hat',o=>true]
]
let schedule=[],mission=null,prizeTotal=0,notice='',noticeUntil=0,particles=[],slices=[]
function resetRush(){
 mission=null;prizeTotal=noticeUntil=0;particles=[];slices=[]
 const pool=tasks.map((_,i)=>i)
 schedule=[18,65].map(start=>({start,id:pool.splice(Math.floor(Math.random()*pool.length),1)[0]}))
}
function rushTick(dt){
 if(mission&&shiftTime>=mission.end){mission=null;notice='活動結束 · 繼續接單';noticeUntil=shiftTime+2}
 if(schedule.length&&shiftTime>=schedule[0].start){
  const {start,id}=schedule.shift()
  if(shiftTime<start+32){
   mission={id,end:start+32,n:0,seen:new Set()}
   events.emit('fx','ready')
  }
 }
 // Semi-implicit, bounded steps keep bounces stable on slower devices.
 for(let h=Math.min(dt,.7);particles.length&&h>0;h-=1/90){
  const step=Math.min(h,1/90)
  for(const p of particles){
   p.life-=step;p.vy+=step*1200;p.x+=p.vx*step;p.y+=p.vy*step
   if(p.y>p.floor&&p.vy>0){p.y=p.floor;p.vy*=-.38;p.vx*=.6}
  }
 }
 if(particles.length)particles=particles.filter(p=>p.life>0)
 if(slices.length)slices=slices.filter(p=>shiftTime-p.t<.36)
}
events.on('sale',({o,correct})=>{
 if(!mission)return
 const [title,,goal,reward,,eligible]=tasks[mission.id]
 if(!correct){if(mission.id===1)mission.n=0;return}
 if(!eligible(o))return
 mission.seen.add(o.who)
 mission.n=mission.id===4?mission.seen.size:mission.n+1
 if(mission.n<goal)return
 cash+=reward;sales+=reward;prizeTotal+=reward
 notice=title+' 完成  +$'+reward;noticeUntil=shiftTime+3
 mission=null
 events.emit('fx','coin');burst(720,411,18,gold)
})
function burst(x,y,n,color){
 for(let j=0;j<n&&particles.length<65;j++){
  particles.push({x,y,vx:Math.random()*248-124,vy:-110-Math.random()*210,life:.38+Math.random()*.3,floor:y+18,color})
 }
}
events.on('slice',({count,x,y})=>{
 for(let j=0;j<count;j++)slices.push({x,y,t:shiftTime,dest:80+40*(stock-count+j)})
 burst(x,y,5,'#ffbf67')
})
events.on('food',k=>{if(k==='r')burst(trayX[activeTray-1],629,8,white)})
function bits(){
 for(const p of slices){
  const t=Math.min(1,(shiftTime-p.t)/.36)
  const lift=t<.78?1-(t/.78)**2:Math.sin(Math.PI*(t-.78)/.22)*.095
  at(p.dest+(p.x-p.dest)*(1-t)**2,724-(724-p.y)*lift,.78,meat,-.3+Math.PI*(1-t))
 }
 for(const p of particles){
  c.save();c.globalAlpha=Math.min(1,p.life*5);oval(p.x,p.y,3.6,2.5,p.color,'#894026',.8);c.restore()
 }
}
function challengeBanner(){
 const finished=shiftTime<noticeUntil
 if(!mission&&!finished)return
 const task=mission&&tasks[mission.id],x=720
 const label=finished?notice:task[0]+'  ·  '+task[1]+'  '+mission.n+'/'+task[2]+'    +$'+task[3]+'   '+Math.ceil(mission.end-shiftTime)+'s'
 box(444,4,427,80,13,finished?'#ffcd5b':'#803421',ink,2)
 symbol(finished?'trophy':task[4],467,26,23,gold)
 txt(label,668,27,label.length>30?15:17,finished?ink:cream,800,'center',365)
 txt('DAY '+day+'  ·  '+locations[campus][0].split(' · ')[0],552,62,18,finished?ink:cream,800,'center',365)
 txt(Math.floor(Math.ceil(left)/60)+':'+String(Math.ceil(left)%60).padStart(2,'0'),770,62,26,finished?ink:gold)
}
function guestLabel(o,x){
 const spec=regulars[o.who]
 const tip=served>=3?guestTip(o):0
 const label=names[o.who]+' · '+(tip?'小費 $'+tip:spec.tag)
 box(x-84,404,168,38,15,jade,ink,3)
 txt(label,x,424,18,tip?gold:white,800,'center',157)
}
function upgradeSkin(){
 layer('upgraded',owned.join(),0,496,1440,265+1,()=>{
  if(owned[4]){
   for(const x of [38,265]){
    box(x,535,18,166,5,'#b2d1ce',ink,3)
    for(let j=0;j<6;j++)box(x+5,546+j*27,8,13,2,'#517880')
   }
   box(43,694,236,12,4,'#a7b9c4',ink,2)
  }
  if(owned[2]){
   for(const x of [322,499])box(x,614,20,90,7,'#78b2ac',ink,3)
   box(343,633,155,19,8,'#d9ffea',ink,3)
   for(let i=0;i<4;i++)oval(370+i*32,642,4,4,jade)
  }
  if(owned[1]){
   box(909,699,185,15,5,'#472726',ink,3)
   for(let j=0;j<8;j++)box(918+j*21,702,14,8,3,'#ee8422')
  }
 })
}
