// Campaign and branches. Money spent in the equipment store never erases earnings.
const goalHK=12000
const locations=[
 ['本部 · 中山廣場',1,'經典午市，客人耐心正常。'],
 ['智華館 · 自修室',3,'自修夜場，飲品套餐多收 $6。'],
 ['金鐘 · 晚課檔',6,'下班高峰，耐心少 15%，每單多收 $9。']
]
let campus=0,lifetime=0,leaders=[],introSeen=false,careerFrom='',ending=false
let specials=[0,0],milk=false
function loadCareer(data){
 const history=records.reduce((n,r)=>n+r.earned,0)
 lifetime=data.lifetime??Math.max(history,data.cash||0)
 leaders=data.leaders??[...records].sort((a,b)=>b.earned-a.earned).slice(0,5)
 introSeen=!!data.introSeen||day>1
 if(locations[data.campus]?.[1]<=day)campus=data.campus
}
function earnDay(){
 const before=lifetime
 lifetime+=sales
 ending=before<goalHK&&lifetime>=goalHK
 leaders=[...leaders,{...records[records.length-1],campus}].sort((a,b)=>b.earned-a.earned||b.best-a.best).slice(0,5)
 if(ending){campusTheme(true);events.emit('voice','恭喜晒，學費賺到喇！')}
}
function startStory(){
 if(!introSeen){screenMode='story';campusTheme();return}
 enterGame()
}
function finishStory(){
 introSeen=true;save();enterGame()
}
function story(done){
 c.drawImage(bg,0,0,1440,900);box(0,0,1440,900,0,'#12332bc9')
 box(164,75,1112,750,40,cream,ink,7)
 txt(done?'畢業特刊    /    HKU CANTEEN':'開學第一天    /    HKU CANTEEN',720,142,22,red)
 txt(done?'學費賺到了！':'我的第一間燒味檔',720,212,53,jade)
 box(217,269,1006,260,20,'#f3ce8b',ink,3)
 c.save();c.beginPath();c.roundRect(219,271,1002,256,18);c.clip()
 c.drawImage(bg,0,220,2160,449,219,271,1002,256)
 for(const a of [-1,1])at(720+a*289,435+4*Math.sin(clock*3+a),1.32,()=>person(a===1?1:0,clock,'happy'))
 box(217,492,1006,45,0,'#b66332',ink)
 at(698,452,1.19,()=>dish({r:true,m:true,t:true,e:true}))
 c.restore()
 txt(done?'你從一碟叉燒飯開始，靠自己的手藝做到了。':'交完宿舍費，口袋只剩一張飯票。幸好，師傅願意把午市交給你。',720,585,25)
 txt(done?'累計營業額 HK$ '+lifetime+'，可以繼續經營、挑戰紀錄。':'挑戰累計營業額 HK$ 12,000。買設備不會扣減進度。',720,639,25,red)
 button(720,738,382,done?'查看今日成績':'開檔！',gold,ink)
 txt('遊戲設定 · 非實際學費',1015,740,16,jade)
}
function career(){
 c.drawImage(bg,0,0,1440,900);box(0,0,1440,900,0,'#092e28df')
 box(95,56,1250,791,40,cream,ink,6)
 txt('我的燒味檔',320,126,42,jade);txt('學費目標    HK$ '+lifetime+' / '+goalHK,925,118,26,red)
 meter(648,153,550,Math.min(1,lifetime/goalHK))
 txt('分店選擇',404,239,29,jade)
 txt('本機營業額榜  ·  TOP 5',1008,239,29,jade)
 locations.forEach(([name,d,detail],i)=>{
  const y=287+i*128,locked=day<d
  box(152,y,524,111,20,locked?'#ecdfbe':campus===i?'#c9e6bf':white,ink,3)
  txt(name,178,y+34,24,jade,800,'left',312)
  txt(locked?'第 '+d+' 天解鎖':campus===i?'營業中':opened&&careerFrom!=='shop'?'下次開檔':'點此選擇',578,y+34,20,red,800,'center',158)
  txt(detail,178,y+77,20,ink,700,'left',480)
 })
 if(!leaders.length)txt('收檔後，第一筆成績會記在這裡。',1005,451,23)
 leaders.forEach((r,i)=>{
  const y=317+i*71
  box(724,y-29,556,60,14,i===0?'#ffdb86':white)
  txt('#'+(i+1),768,y,21,red);txt('第 '+r.day+' 天',868,y,21)
  txt(r.campus==null?'舊紀錄':locations[r.campus][0].split(' ')[0],984,y,21)
  txt(r.grade.split(' ')[0],1078,y,22,jade)
  txt('$'+r.earned,1191,y,24)
 })
 txt('第 2 天奶茶  ·  第 3 天燒鴨  ·  第 4 天雞扒',433,716,21,jade)
 txt('點茶機招牌切換飲品。點飯煲上方的新菜備餐，再點裝盤。',505,764,20)
 button(1094,748,270,'返回',gold,ink)
}
function careerTap(x,y){
 if(Math.abs(x-1094)<142&&Math.abs(y-748)<34){screenMode=careerFrom==='shop'?'':'cover';return}
 if(opened&&careerFrom!=='shop')return
 locations.forEach(([,d],i)=>{
  if(day<d||x<152||x>676||Math.abs(y-342-i*128)>55||i===campus)return
  campus=i;save();if(careerFrom!=='shop')init();events.emit('fx','ready')
 })
}
function dishRoll(serial,k){
 if(serial<3&&campus===0)return k
 if(campus===1&&serial%2===0)return 4
 if(campus===2&&serial%3===0)return 6
 const n=serial-3
 if(day>=4&&n%6===2)return 6
 if(day>=3&&n%6===1)return 5
 if(day>=2&&n%6===0)return 4
 return k
}
function specialTick(dt){
 for(let i=0;i<2;i++)if(specials[i]>0){
  specials[i]-=dt
  if(specials[i]<=0){specials[i]=-1;events.emit('voice',i?'雞扒煎好喇！':'燒鴨斬好喇！');events.emit('fx','ready');msg((i?'雞扒':'燒鴨')+'好了，點一下裝盤')}
 }
}
function extraTap(x,y){
 const i=x<417?0:1
 if(day<3+i||x<295||x>535||y<500||y>570)return kitchenDown(x,y)
 const name=i?'雞扒':'燒鴨'
 if(specials[i]===0){
  specials[i]=i?3.5:2;events.emit('fx',i?'sizzle':'chop')
  msg(name+'製作中，先去盛飯吧')
 }else if(specials[i]>0)msg('再等 '+specials[i].toFixed(1)+' 秒')
 else {drag.item='main';drag.choice=i}
}
function plateSpecial(i){
 const name=i?'雞扒':'燒鴨'
 if(specials[i]!==-1)return
 if(!plate.r)msg('先盛飯，再放'+name)
 else if(plate.main||plate.m)msg('餐盤已有肉，請換盤')
 else{
  specials[i]=0;delete plate.undo;plate.main=i+1;events.emit('food','main');msg(name+'已裝盤')
 }
}
function specialMeat(i){
 if(i===1){
  for(let j=-1;j<=1;j++)at(j*42,-10,1,()=>{
   box(-24,-32,48,63,11,'#82341b',ink,3);box(-21,-21,42,44,9,'#ffc896')
   box(-22,-31,44,18,7,'#ce5313');line([-16,-25,12,-25],gold,3)
   oval(0,6,8,7,'#fff3bf','#a45227',2)
  },.22)
 }else{
  shape('M-73 3 Q-73 -39 -25 -39 Q45 -58 72 -10 Q89 31 19 36 Q-53 47 -73 3Z',grad(-37,78,'#d96a17','#ffcb56','#b45713'),ink,4)
  for(let j=-2;j<3;j++){
   line([j*21-6,-21,j*21+8,17],'#943d1c',6)
   line([j*21-2,-21,j*21+11,13],'#ffdd88',2)
   oval(j*22,22-j%2*3,3,1.5,'#793114')
  }
  shape('M-57 -19 Q-32 -33 -10 -27',null,'#fff2ba',4)
 }
}
function milkCup(){
 line([0,-45,15,-95],ink,12);line([0,-45,15,-95],'#37b1a5',6)
 shape('M-43 -53 L-31 55 Q0 66 31 55 L43 -53Z',grad(-48,100,'#ffdc9f','#c98952','#af5727'),ink,5)
 oval(0,-53,43,10,cream,ink);oval(0,0,25,25,red,cream,3);txt('茶',0,0,30,cream)
}
function specialArt(){
 for(let i=0;i<2;i++)if(day>=3+i){
  const x=359+118*i,t=specials[i]
  box(x-55,505,110,55,14,t<0?gold:t?cream:jade,ink,3)
  txt((i?'雞扒':'燒鴨')+(t<0?' ✓':t>0?' '+t.toFixed(1):''),x,532,19,t?ink:white,800,'center',103)
 }

}
function viewOutside(branch=campus){
 layer('branchScene',branch,0,140,1440,308,()=>{
  if(branch){
   const night=branch===2
   box(0,140,1440,310,0,night?grad(140,310,'#19284e','#695d93','#ef9b6a'):grad(140,310,'#75bdc9','#ffe4a2'))
   if(night)oval(1076,192,46,46,'#fff2bb')
   for(let i=0;i<21;i++){
    const x=i*73-10,y=172+Math.floor(98*(1+Math.sin(i*31.43)))
    box(x,y,71,310,3,night?['#2f406b','#243656','#485177'][i%3]:'#649da6')
    for(let j=0;j<5;j++)for(let k=0;k<14;k++)box(x+6+j*13,y+9+k*16,7,9,1,(i+j*3+k*7)%5<2?'#ffdb85':'#b7eff339')
   }
   if(night){
    box(0,390,1440,60,0,'#35638b')
    for(let j=0;j<100;j++)box(j*173%1440,394+j*13%52,27,3,2,j%2?'#fff196a6':'#e77366')
    for(let i of [440,486,950,985])line([i,340,i,450],'#172339',8)
    shape('M0 380 Q300 400 440 340 L486 340 Q720 422 950 340 L985 340 Q1200 411 1440 370',null,gold,3)
   }else{
    for(const x of [0,395,883,1318]){
     box(x,140,138,316,0,'#47302b',ink)
     for(let j=0;j<4;j++){
      for(let k=0;k<8;k++){
       const top=144+j*70+(k*11+j*5)%17
       box(x+6+k*16,top,14,202+j*70-top,2,['#d97345','#429484','#ffce72','#da5042'][k%4],ink,1)
       line([x+9+k*16,top+10,x+16+k*16,top+10],cream,2)
      }
      box(x,203+j*70,138,9,1,'#bb773f',ink,2)
     }
    }
   }
  }
  for(const x of [12,1428]){
   box(x-15,138,30,310,0,'#793420',ink,3)
   box(x-7,138,7,310,0,'#faaf57')
  }
  for(let x=0;x<1440;x+=42){
   box(x,407,41,42,0,'#236c65',ink,2)
   line([x+5,413,x+35,413],'#ffffff55',3)
  }
 })
 for(const x of [49,1391]){
  at(x,140,1,()=>{
   line([0,0,0,134],ink,5);line([0,119,0,151],gold,5)
   oval(0,72,35,56,grad(16,112,'#aa271d','#f16d2a','#ac2318'),ink,4)
   for(const d of [-1,1])oval(d*7,72,18,53,null,'#91281a',2)
   box(-18,13,36,11,4,gold,ink,3);box(-18,120,36,11,4,gold,ink,3)
   txt(x===49?'港':'味',0,73,31,cream)
  },Math.sin(clock*1.9+x)*.035)
 }
}
function counterDetail(){
 layer('bench',owned.join(),0,496,1440,332,()=>{
  for(const [x,w] of [[160,140],[421,113],[711,156],[1003,137],[1289,111]]){
   oval(x,730,w,29,'#73251337')
   oval(x,733,w*.86,20,'#59191330')
  }
  box(541,576,326,173,28,'#b15b39',ink,4)
  box(547,580,314,158,22,'#7d3826','#eb9d52',5)
  for(let j=0;j<13;j++)line([564,593+j*10,843,593+j*10],'#55281555',2)
  for(const x of [16,1424]){
   box(x-12,500,24,326,5,'#9a472b',ink,3)
   for(let y=524;y<826;y+=92)oval(x,y,6,6,gold,ink,2)
  }
 })
}
function equipmentParts(){
 if(owned[2]){
  box(331,651,180,79,15,'#356c78',ink)
  box(355,662,132,51,9,'#102f39',ink)
  txt('AUTO  '+supplies[1].qty,421,689,23,'#a6ffac')
 }
 if(owned[4])for(const x of [65,255])at(x,568,1,()=>{
  oval(0,0,20,20,'#8db4b9',ink)
  for(let n=0;n<6;n++)line([0,0,17*Math.sin(n*1.047),17*Math.cos(n*1.047)],ink,3)
  oval(0,0,6,6,gold,ink,2)
 },clock*3)
 if(owned[0])at(55,650,.75,()=>{
  box(-13,-46,32,65,3,'#e2f0ea',ink)
  box(-10,18,13,36,3,'#7f3623',ink)
 },.43)
 if(owned[1])for(let i=-3;i<=3;i++)oval(1003+i*17,693,6,4+3*Math.sin(clock*14+i),'#86eaff')
 if(owned[6]){line([1108,710,1123,627,1095,608],ink,17);line([1108,710,1123,627,1095,608],'#bce7e5',9);oval(1093,608,14,14,gold,ink)}
 if(owned[7]){box(656,510,99,26,7,red,ink);box(695,536,20,20,3,'#743419',ink);txt('自動汁',706,523,15,white)}
 if(owned[5])badge(1100,90,'PAY ✓')
 if(owned[8])badge(1379,90,'補貨車')
}
function visitor(i,o,age,leaving=false,bad=false){
 const dir=i===2?1:-1,x=pos[i],t=leaving?ease((age-.79)/.56):1-ease(age/.46)
 const wave=Math.sin(age*16),speaking=age<.78&&Math.sin(age*24)>.05
 c.save();c.globalAlpha=Math.max(0,1-t)
 at(x+t*dir*151+(o.warned?Math.sin(clock*15)*3:0),306+Math.sin(clock*3+i)*2+t*wave*12,.86,()=>{
  const mood=bad||o.warned?'sad':leaving?'happy':''
  const nod=leaving&&!bad?Math.sin(Math.min(1,age/.65)*Math.PI):0
  const shake=leaving&&bad?Math.sin(age*24)*Math.max(0,1-age):0
  at(shake*7,nod*7,1,()=>person(o.who,clock,mood),.065*shake+.03*nod)
  if(leaving&&o.meal&&!bad&&age>.32&&age<.9){
   const u=(age-.32)/.58
   c.save();c.globalAlpha*=1-u
   at(102,-4-u*46,.75+u*.5,()=>shape('M0 18 C-52 -13 -12 -32 0 -12 C12 -32 52 -13 0 18Z','#ff5862',cream,3))
   c.restore()
  }
  if(!leaving&&o.warned){
   at(105,37+Math.sin(clock*9)*4,1,()=>{oval(0,0,18,18,red,ink,3);txt('!',0,1,28,cream)})
  }
  if(speaking)oval(0,o.who===2?49:42,9,6,ink)
  if(!leaving&&(age<.77||o.warned)){
   const a=leaving?-1:1
   at(a*74,139,1,()=>{
    line([0,0,0,-57],ink,32);line([0,0,0,-57],['#197970','#de5340','#354475','#e99824','#835294','#167990'][o.who],23)
    oval(0,-65,19,21,'#ffcc9c',ink)
    for(let j=-1;j<=1;j++)line([j*8,-74,j*8,-87],'#ffcc9c',6)
   },a*(.54+wave*.31))
  }
 },t*dir*.13)
 c.restore()
}

// A returning campus photographer. Chapters commit with the shift, never mid-order.
const album=[
 ['中山廣場 · 第一張相','阿菲想重拍畢業合照，當年的飯檔還在嗎？','「搵到當年嗰張長枱喇！」'],
 ['智華館 · 末班車','她翻到一張通宵趕報告的相，桌上總有杯奶茶。','「嗰晚份報告，最後攞咗 A！」'],
 ['金鐘 · 再聚首','舊同學從各區趕來，約好下課後一起吃飯。','「齊人喇！今次換我幫你影張相。」']
]
const remodel=[
 ['備料冷櫃','每種食材上限 +2，補貨快 15%',400,850,'soup'],
 ['恆溫煎爐','每面快 15%，煎焦前多 2 秒',550,950,'flame'],
 ['校園茶座','客人耐心 +12%，添置新裝飾',650,1200,'utensils']
]
let levels=[0,0,0],chapter=0,chapterDone=false,workPage=0,workNote=''
function setupRemodel(){
 chapterDone=false
 supplies.forEach((s,i)=>{
  s.max=[7,8,5,5][i]+2*levels[0]
  s.delay=[2.4,4,1.8,2][i]*(1-.15*levels[0])
 })
}
function workPanel(){
 if(workPage>=2)return postcard(workPage-2)
 box(0,0,1440,900,0,'#102522ce')
 box(194,74,1052,751,36,cream,ink,6)
 button(426,148,278,'飯檔改裝',workPage?jade:gold,workPage?white:ink)
 button(731,148,278,'校友相簿  '+chapter+'/3',workPage?gold:jade,workPage?ink:white)
 button(1130,148,140,'返回')
 if(!workPage){
  txt('每項可升兩級，效果累加',473,224,24,jade)
  txt('餘額  HK$ '+cash,1007,224,26,red)
  remodel.forEach(([title,desc,cost,next,icon],i)=>{
   const y=328+146*i,n=levels[i]
   box(254,y-60,932,125,21,n===2?'#deebce':white,ink,3)
   oval(329,y,42,42,jade,ink,3);symbol(icon,329,y,43,cream)
   txt(title,402,y-21,27,ink,800,'left',172)
   for(let j=0;j<2;j++)box(583+j*50,y-33,43,19,7,n>j?gold:'#e0dace',ink,2)
   txt('每級  '+desc,402,y+24,21,jade,700,'left',512)
   button(1040,y,212,n===2?'已滿級':'升級  $'+(n?next:cost),n===2?jade:gold,n===2?cream:ink)
  })
  txt(workNote||'改裝後即時存檔，下一次開檔生效。',720,756,22,red)
 }else{
  txt(chapter===3?'相簿已集齊！點開相片重溫回憶，三款套餐已加入日常餐牌。':'第 5 天起，校友阿菲每天在第 4 張餐牌出現。送對套餐，收檔後解鎖下一頁。',720,224,21,jade,800,'center',932)
  album.forEach(([title,story,line],i)=>{
   const y=327+i*164,done=chapter>i,hidden=i>chapter
   box(253,y-70,934,147,18,done?'#e0edcf':hidden?'#eee1ca':white,ink,3)
   at(351,y+9,.51,()=>dish({r:true,main:i===1?2:1,e:i===0,t:i!==0,milk:i===1}))
   txt(title,466,y-36,24,jade,800,'left')
   txt(hidden?'完成上一頁，揭開下一段回憶。':story,466,y+4,20,ink,700,'left')
   txt(done?line:'點餐  ·  '+products[7+i],466,y+43,20,red,700,'left',657)
   badge(1109,y-37,done?'看相片 ›':hidden?'待解鎖':'下一張')
  })
 }
}
function workTap(x,y){
 if(workPage>=2){
  if(Math.abs(y-748)<33){
   if(Math.abs(x-720)<128)workPage=1
   else if(Math.abs(x-418)<95&&workPage>2)workPage--
   else if(Math.abs(x-1022)<95&&workPage<chapter+1)workPage++
  }
  return
 }
 if(workPage===1&&x>=253&&x<=1187){
  const row=Math.round((y-327)/164)
  if(row>=0&&row<chapter&&Math.abs(y-327-row*164)<=73){workPage=row+2;return}
 }
 if(Math.abs(y-148)<32){
  if(Math.abs(x-1130)<76)dialog=''
  if(Math.abs(x-426)<141)workPage=0
  if(Math.abs(x-731)<141)workPage=1
  return
 }
 if(workPage||Math.abs(x-1040)>108)return
 const i=Math.round((y-328)/146)
 if(i<0||i>2||Math.abs(y-328-146*i)>30||levels[i]>=2)return
 const cost=remodel[i][2+levels[i]]
 if(cost>cash){workNote='還差 HK$ '+(cost-cash);return}
 cash-=cost;levels[i]++
 if(!save()){cash+=cost;levels[i]--;workNote='儲存失敗，已退回款項';return}
 workNote=remodel[i][0]+' 已升至 '+levels[i]+' 級'
}
function decor(){
 if(!levels[2])return
 layer('remodel',levels[2],0,85,1440,362,()=>{
  for(const dir of [-1,1])at(720+dir*666,388,1,()=>{
   for(let j=-2;j<=2;j++)at(0,0,1,()=>{
    oval(0,-26,13,43,j%2?'#5db56d':'#228766',ink,2)
    line([0,-52,0,-2],'#bdd96c',2)
   },j*.5)
   box(-31,-5,62,47,12,'#b74227',ink,4);box(-36,-10,72,13,5,gold,ink,3)
   txt('港',0,21,22,cream)
  })
  if(levels[2]===2)for(const x of [493,947]){
   line([x,135,x,211],ink,5)
   oval(x,221,32,45,'#ffcf49',ink,4);oval(x,221,19,44,'#ff8e24','#be5321',3)
   for(let i=-1;i<2;i++)line([x+i*5,264,x+i*6,293],red,5)
   for(const y of [177,259])box(x-19,y,38,10,4,jade,ink,3)
  }
 })
}

function postcard(i){
 box(0,0,1440,900,0,'#102522e8')
 box(257,78,926,742,22,white,ink,6)
 txt('HKU   /   校 友 留 影      0'+(i+1)+'    ·    '+album[i][0],720,130,29,jade)
 c.save()
 c.beginPath();c.rect(293,176,854,420);c.clip()
 c.save();c.translate(720,176);c.scale(1.06,1.27);c.translate(-720,-140)
 if(i===0)c.drawImage(bg,0,0,1440,900)
 else viewOutside(i)
 c.restore()
 const cast=[[0,5],[5,1,4],[3,0,5,1,2]][i]
 cast.forEach((id,j)=>{
  const offset=j-(cast.length-1)/2
  at(720+offset*[286,230,170][i],368+Math.cos(j*4)*14,[1.23,1.12,.9][i],()=>person(id,0,'happy'),-offset*.067)
 })
 box(293,496,854,106,0,grad(496,110,'#f1b774','#b96e40'),ink,5)
 for(let j=0;j<3;j++)at(454+j*257,536,j===1?.89:.69,()=>dish(j===1?{r:true,main:i===1?2:1,e:i===0,t:i>0,milk:i===1}:{r:true,m:true,e:j===0,t:j===2}))
 c.restore()
 box(293,176,854,420,0,null,ink,4)
 txt(album[i][2],720,654,31,ink)
 if(i>0)button(418,748,186,'上一張')
 button(720,748,249,'返回相簿',gold,ink)
 if(i+1<chapter)button(1022,748,186,'下一張')
}
