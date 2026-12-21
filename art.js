const canvas=document.querySelector('canvas'),ink='#382528',cream='#fff4cd',jade='#10544c',gold='#ffca51',red='#bb4330',white='#fffdf2';
let c=canvas.getContext('2d',{alpha:false})
c.scale(1.5,1.5)
// Each slot holds exactly one bitmap. Animated positions stay outside the cache.
const layers=new Map()
function layer(slot,key,x,y,w,h,paintLayer){
 let entry=layers.get(slot)
 if(!entry){
  const surface=document.createElement('canvas')
  surface.width=w*1.5;surface.height=h*1.5
  const ctx=surface.getContext('2d')
  ctx.scale(1.5,1.5);ctx.translate(-x,-y)
  entry={surface,ctx};layers.set(slot,entry)
 }
 if(entry.key!==key){
  const dest=c
  try{
   c=entry.ctx;c.clearRect(x,y,w,h);paintLayer();entry.key=key
  }finally{c=dest}
 }
 c.drawImage(entry.surface,x,y,w,h)
}

function paint(f,s,w=4){c.lineJoin=c.lineCap='round';if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function box(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l)}
function oval(x,y,a,b,f,s,l){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);paint(f,s,l)}
function line(d,s=ink,w=4,f){c.beginPath();for(let i=0;i<d.length;i+=2)c.lineTo(d[i],d[i+1]);paint(f,s,w)}
function shape(d,f,s,w){let p=new Path2D(d);c.beginPath();if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w||4;c.stroke(p)}}
function at(x,y,z,draw,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);draw();c.restore()}
function txt(t,x,y,size,col=ink,b=850,align='center',maxWidth=1400){c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.font="bold"+' '+size+'px "PingFang SC","Heiti SC","Trebuchet MS","PingFang HK","Microsoft Yahei",sans-serif';c.fillText(localize(t),x,y,maxWidth)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
function scene(){
box(0,0,1440,470,0,grad(90,360,'#64cce0','#fff6c5'))
for(let i=0;i<22;i++)oval(i*75,200+40*Math.cos(i*2),80,30,'#ffffed99')
for(let i=0;i<26;i++){let y=260+Math.sin(i*3)*50;box(i*60,y,54,210,2,'#93c4bc');for(let j=0;j<4;j++)box(i*60+6+j*12,y+9,5,170,0,'#c4e0ca')}
at(720,0,1,()=>{
box(-550,300,1100,160,0,'#bf6952','#814739')
line([-580,300,-508,256,508,256,580,300,-580,300],'#804738',4,'#994132')
for(let i=-8;i<=8;i++){let x=i*64;box(x-18,319,36,130,17,'#503c37','#ffe4b3',7);box(x-12,325,24,90,12,'#638782');box(x-2,325,4,80,2,cream)}
for(let y of [300,376,388])box(-560,y,1120,9,1,'#ffe1ad','#995446',2)
box(-80,211,160,150,0,'#c16947','#7d4033')
oval(0,206,69,49,'#318577',ink);box(-82,201,164,15,2,cream,'#995446')
oval(0,244,23,23,cream,ink,3);line([0,230,0,244,12,248],ink,3)
for(let x of [-140,-89,89,140])box(x-10,305,20,150,2,cream,'#a85a3a',3)
line([-185,312,0,259,185,312,-185,312],'#8a4b38',4,'#ffdfa4')
txt('HKU',0,292,23,'#8a4b38')
})
for(let x of [0,145,1295,1440]){
box(x-18,224,36,230,5,'#865039')
for(let i=0;i<25;i++){let a=i*2.4;oval(x+Math.sin(a)*i*6,194+Math.cos(a)*i*5,65,54,['#397960','#59955b','#97bb5b','#c4d968'][i%4])}}
box(0,413,1440,43,0,'#f1cc92',ink)
box(0,443,1440,458,0,grad(443,450,'#e19759','#ffd48b','#e5964c'),ink)
for(let i=0;i<6;i++){let y=448+i*75;box(0,y,1440,4,0,'#98472d77');for(let j=0;j<12;j++)oval((i*53+j*187)%1450,y+12+(j*37)%54,40+j*6,2,'#99442426')}
for(let i=0;i<20;i++){let x=i*72,f=i%2?'#ffedba':'#df5136';box(x,90,72,55,24,'#4c292b55');box(x,82,72,55,24,f,ink,3);box(x,79,72,35,0,f);box(x,103,72,10,0,'#60241522')}
box(0,-6,1440,99,0,jade,ink,5);box(0,84,1440,6,0,gold)
for(let x of [455,655,871,1100])box(x,20,2,48,1,'#ffffff44')
}
function person(i,t,mood=''){
 const blink=Math.sin(t*3+i)>.985
 layer('face'+i+blink+mood,1,-110,-130,220,336,()=>portrait(i,t,mood))
}
function portrait(i,t,mood){
 const skin=['#ffcc97','#ffd4b2','#f7b98a','#bd704c','#ffd1b0','#f1ac7d'][i]
 const hair=['#242137','#733324','#e4ded0','#302535','#552b39','#402832'][i]
 const coat=['#197970','#de5340','#354475','#e99824','#835294','#167990'][i]
 const prof=i===2,blink=Math.sin(t*3+i)>.985
 if(i===4)box(-89,-89,178,234,81,hair,ink,5)
 if(i===1)for(let a of [-1,1])oval(74*a,-49,29,43,hair,ink)
 // Jackets, hood, school collars and lanyards
 box(-99,52,198,146,58,grad(52,135,coat,coat,'#262144'),ink,6)
 for(let a of [-1,1]){
  if(i===0||i===3)line([a*57,66,a*65,97,a*71,175],ink,18)
  if(i===0||i===3)line([a*57,66,a*65,97,a*71,175],'#554752',10)
  if(prof||i===1)line([a*52,61,0,124,0,64],ink,3,white)
  if(prof)line([a*48,57,a*60,79,a*42,85,a*49,94,0,133],ink,3,'#536491')
  if(i===0||i===4)line([a*48,64,a*19,98,a*19,121],cream,5)
  oval(77*a,7,16,21,skin,ink)
  oval(82*a,8,5,9,'#ba644a')
 }
 if(prof)line([0,72,-11,84,0,118,11,84,0,72],ink,3,red)
 if(i===1||i===4)for(let a of [-1,1])oval(a*84,25,6,7,gold,ink,2)
 box(-79,-88,158,164,prof?52:69,grad(-60,132,skin,skin,'#dc865a'),ink,5)
 if(prof){
  shape('M-77 8 Q-110 -80 -60 -91 Q0 -127 64 -91 Q98 -71 76 10 L61 -43 Q40 -50 33 -63 Q0 -49 -52 -55 L-68 -2Z',hair,ink,5)
  for(let j=0;j<3;j++)shape('M-20 -45 Q0 -39 20 -45',null,'#da916b',2)
 }else if(i===1){
  shape('M-78 11 Q-105 -80 -37 -91 Q45 -133 79 -62 L76 18 Q47 -11 41 -51 Q18 -25 -21 -24 L-7 -46 Q-40 -35 -59 -36Z',hair,ink,5)
  for(let a of [-1,1])oval(a*77,-38,10,11,gold,ink,3)
 }else if(i===3){
  shape('M-76 8 Q-100 -67 -64 -76 Q-6 -120 67 -71 L77 6 L55 -37 Q0 -25 -59 -40Z',hair,ink,4)
  shape('M-88 -44 Q-69 -125 22 -102 Q77 -100 82 -37 Q2 -52 -88 -44Z','#195455',ink,5)
  shape('M-93 -44 Q-19 -60 80 -41 Q111 -19 77 -18 Q-42 -36 -93 -30Z',gold,ink,4)
  for(let a of [-1,1])box(a*84-13,-13,26,55,12,'#388fa0',ink,5)
 }else if(i===5){
  shape('M-78 12 Q-115 -99 -19 -100 Q93 -131 81 25 L56 -4 L32 -45 Q-17 -15 -63 -22Z',hair,ink,5)
  shape('M-87 -48 Q-108 -97 -38 -106 Q72 -141 91 -66 L76 -48 Q22 -65 -87 -48Z',red,ink,5)
  line([-72,-49,-27,-57,33,-58,76,-49],gold,6)
  for(const a of [-1,1]){oval(a*80,24,6,9,gold,ink,2);line([a*50,66,a*24,99],ink,6)}
  box(-37,86,74,44,7,'#46677c',ink,4);oval(0,108,17,17,'#82cad1',ink,5);oval(-5,102,5,4,white)
  box(-29,92,12,7,2,cream)
 }else if(i===4){
  shape('M-81 21 Q-106 -62 -53 -91 Q17 -126 67 -78 Q93 -50 78 21 L52 -22 L35 -51 Q12 -18 -45 -20 L-31 -41 Q-66 -20 -81 21Z',hair,ink,5)
  line([52,-45,70,-54],gold,6);line([58,-36,73,-43],cream,5)
 }else shape('M-78 3 Q-105 -88 -47 -86 L-55 -111 L-8 -97 Q32 -122 72 -84 Q105 -67 78 6 L55 -36 Q21 -27 1 -50 Q-19 -25 -62 -29 Z',hair,ink,5)
 shape('M-54 -66 Q-31 -91 12 -86 Q-16 -79 -25 -67Z','#ffffff38')
 for(let a of [-1,1]){
  const x=33*a
  oval(49*a,25,15,8,'#ed756880')
  if(mood==='happy'||blink)at(x,8,1,()=>shape('M-10 3 Q0 -10 10 3',null,ink,5))
  else{
   oval(x,7,10,14,ink);oval(x,10,7,8,'#74402f');oval(x-2,3,3.8,4,white)
   if(i===1||i===4)line([x+6*a,-2,x+13*a,-5],ink,3)
  }
  line([a*22,mood==='sad'?-9:-16,a*43,mood==='sad'?-20:-15],ink,prof?6:4)
  if(i===0)box(x-28,-12,56,42,13,'#b9f5ff25',ink,5)
  if(prof||i===4)oval(x,9,26,24,'#c3edff22',prof?ink:'#9c511e',4)
  if(i===1)for(let j=0;j<3;j++)oval((42+j*6)*a,22+j%2*3,1.6,1.6,'#ba5b41')
  if(prof)oval(a*11,35,13,6,hair,ink,1.5)
 }
 if(i%2===0)line([-6,4,6,4],ink,4)
 at(0,prof?7:0,1,()=>{
  if(mood==='sad')shape('M-12 46 Q0 32 12 46',null,ink,4)
  else if(mood==='happy')shape('M-17 35 L17 35 Q0 65 -17 35','#ff736b',ink,3)
  else shape('M-11 37 Q0 47 11 37',null,ink,4)
 })
 txt(prof?'PROF':'HKU',0,143,19,white)
 for(let a of [-1,1])oval(a*70,166,23,14,skin,ink)
}
function meat(){
 shape('M-43 -4 Q-41 -23 -20 -19 L25 -18 Q44 -18 43 1 Q40 21 23 19 L-27 18 Q-46 17 -43 -4Z',grad(-20,40,'#ff783a','#b52119','#6a2215'),ink,3)
 shape('M-35 -4 Q-34 -15 -17 -14 L24 -12 Q40 -8 32 4 Q29 13 15 10 L-22 11 Q-36 13 -35 -4Z',grad(-13,25,'#ffcf88','#ff9370','#ec6544'))
 shape('M-29 -4 Q-16 2 0 -4 T28 -3',null,'#ffe1a3',3)
 for(let j=0;j<5;j++)line([-22+11*j,4,-18+11*j,7],'#d54f32',2)
 shape('M-31 1 Q-12 -9 0 1 T31 0',null,'#ffebc6aa',2)
 for(let j=0;j<8;j++)oval(j*8-30,14+Math.sin(j)*2,2.4,1.4,'#5b1d11')
 line([-26,-16,-10,-16],'#fff0af',3);oval(20,-10,7,2,'#fff6cd')
}
function rice(){
 oval(0,9,98,42,'#7e3b2159')
 oval(0,0,92,43,grad(-28,66,'#fff6cf','#e9b36e'),ink,3)
 for(let i=0;i<38;i++)oval(Math.sin(i*4)*Math.sqrt(i)*13,-10+Math.cos(i*4)*Math.sqrt(i)*5,17,11,i%4?white:'#ffe9b9')
 for(let i=0;i<56;i++)at(Math.sin(i*3.7)*Math.sqrt(i)*11,-9+Math.cos(i*3.7)*Math.sqrt(i)*4.5,1,()=>{
  oval(0,0,5,2.4,'#fffdf2','#ebc988',.85)
 },i*.7)
}
function egg(){
 shape('M-59 5 Q-78 -32 -30 -33 Q-6 -56 28 -34 Q84 -33 61 7 Q71 41 24 35 Q-20 56 -38 30 Q-76 29 -59 5',grad(-35,73,'#fff6bc',white,'#ffe7a6'),'#a35323',4)
 shape('M-58 7 Q-70 25 -39 26 Q-12 51 23 31 Q55 40 58 14',null,'#df8e30',3)
 oval(7,0,32,25,'#e298285c')
 oval(4,-4,29,24,'#efb941');oval(3,-7,26,22,grad(-28,44,'#ffe33f','#ffae13','#ec6b09'),'#eb7216',2)
 shape('M-15 3 Q-5 18 15 5',null,'#ffcb32',4)
 oval(-6,-15,10,5,'#fffbd9');oval(9,-17,3,3,white)
 for(let i=0;i<15;i++)oval(49*Math.cos(i*1.7),28*Math.sin(i*1.7),1.6,1.4,'#aa542c')
}
function tea(){line([9,-56,16,-89,39,-96],ink,12);line([9,-56,16,-89,39,-96],'#ff5748',6);shape('M-42 -56 L-32 54 Q0 67 32 54 L42 -56Z',grad(-55,120,'#893318','#df6417','#ffb521'),ink,5);for(let i=-1;i<2;i++)at(21*i,-33,1,()=>box(-11,-12,24,24,4,'#ffe8aaa0',white,2),i*.5);oval(0,-57,43,8,'#ffc467',ink);oval(4,12,27,26,gold,cream,4);for(let i=0;i<6;i++)line([4,12,4+23*Math.sin(i*1.047),12+23*Math.cos(i*1.047)],cream,2);line([-30,-34,-24,35],'#ffffff88',6);for(let j=0;j<9;j++)oval(27*Math.cos(7*j),-40+j*10,2,3,'#fff5d7b5')}
function dish(o){oval(0,17,132,58,'#78b9ab',ink,5);oval(0,6,135,60,white,ink,5);oval(0,4,111,45,grad(-41,88,'#8ec2b4','#efffeb'),jade,3);for(let j=0;j<24;j++)oval(121*Math.cos(j*Math.PI/12),6+52*Math.sin(j*Math.PI/12),3,2,jade);if(o.r)rice();if(o.m)for(let i=-2;i<=2;i++)at(i*30,-8,0.95,meat,-1.05);if(o.main)specialMeat(o.main);if(o.e)at(29,-14,.91,egg);if(o.extra)toppings(o.extra);if(o.t)at(124,-38,.82,o.milk?milkCup:tea)}
function roast(n,count=3){box(-123,-112,246,233,16,'#944939',ink,6);box(-113,-102,226,211,10,grad(-105,215,'#562430','#f49a41'));box(-133,-124,266,26,9,'#fbc770',ink);for(let i=-1;i<count-1;i++)at(i*71,-79,1,()=>{shape('M-8 -27 Q-8 -48 5 -34 L5 -4 Q3 11 -10 5',null,'#d2e9db',6);shape('M-10 -6 Q25 -15 26 27 L31 83 Q37 133 12 142 Q-29 154 -30 116 L-26 36 Q-27 6 -10 -6',grad(0,140,'#9d2418','#ff7326','#aa1d11','#641822'),ink,5);for(let j=0;j<5;j++)line([-18,25+j*21,9,17+j*21,21,22+j*21],'#85221c',6);for(let j=0;j<9;j++)oval(14*Math.sin(j*3.7),21+j*12,3,2,'#ffe29e');line([-13,11,-19,31,-17,49],'#ffbf64',6)},i*-.1)
box(-133,76,266,46,12,'#eba054',ink);for(let i=0;i<n;i++)at(-80+i*40,92,.8,meat,-.3)}
function cooker(){oval(0,94,108,21,'#6b31254d');box(-97,-42,194,141,41,grad(-40,140,'#fff7cb','#f4e3bb','#db9965'),ink,6);box(-113,-44,226,47,16,jade,ink);oval(0,-43,100,46,'#607778',ink,6);at(0,-36,.91,rice);box(-47,23,94,54,16,jade,ink);oval(0,49,15,15,gold,ink);line([-57,-74,-80,-126],ink,17);line([-57,-74,-80,-126],cream,10)}
function pan(state){box(-125,-80,250,188,25,grad(-80,186,'#52b8a1','#225f5b'),ink,6);box(-118,-78,236,145,25,'#74aaa0',ink);for(let a of [-1,1])for(let j=0;j<6;j++)box(a*(46+10*j),77,5,15,2,'#102e31');oval(0,84,15,15,red,ink);line([0,84,6,76],white,3);line([58,4,130,47],ink,32);line([58,4,130,47],'#b95831',20);oval(0,-6,112,72,ink,ink);oval(0,-19,112,70,'#585460',ink,6);oval(0,-19,95,56,grad(-74,112,'#1b1d31','#484655','#292a37'),'#79737c',4);if(state===1)at(0,-20,.83,egg);if(state===2)at(0,-20,1.16,egg);if(state===3)oval(0,-20,74,45,'#5f3225',ink);if(!state)for(let i of [-1,1])oval(i*22,-20,26,35,'#ffc68a',ink)}
function drinks(){box(-88,-120,176,233,22,grad(-120,230,'#fd835c','#bc3523','#942118'),ink,6);box(-69,-47,138,139,12,'#76302c',ink);box(-97,-124,194,76,15,cream,ink,5);txt('凍 檸 茶',0,-86,30,red);box(-20,-47,40,27,6,ink);at(0,39,.8,tea)}


function steam(x,y,i){
 for(let j=0;j<2;j++){
  const u=(shiftTime*.81+j*.52+i*.33)%1
  c.save();c.globalAlpha=.65*Math.sin(u*Math.PI)
  at(x-30+35*j+5*Math.sin(u*6),y-u*30,.6+u*.3,()=>shape('M0 0 Q10 -6 0 -13 T1 -27',null,'#fffbe6',3))
  c.restore()
 }
}
function handover(o,i){
 const age=1.35-o.wait,u=ease(age/.28),exit=ease((age-.79)/.56)
 const x=pos[i]+(i===2?1:-1)*151*exit
 const y=383-14*Math.sin(Math.PI*ease((age-.23)/.63))
 const reach=ease((age-.08)/.25)
 c.save();c.globalAlpha=1-exit
 for(const a of [-1,1]){
  const hx=x+a*(72-20*reach),hy=422-(422-y-4)*reach
  line([x+a*75,391,hx,hy],ink,22)
  line([x+a*75,391,hx,hy],['#197970','#de5340','#354475','#e99824','#835294','#167990'][o.who],16)
 }
 at(o.originX+(x-o.originX)*u,o.originY+(y-o.originY)*u-56*u*(1-u),.57-.16*u,()=>{
  layer('served'+i,[o.meal.main,o.meal.r,o.meal.m,o.meal.e,o.meal.t,o.meal.milk,o.meal.extra].join(),-148,-128,328,214,()=>dish(o.meal))
 },.08*(1-u))
 const skin=['#ffcc97','#ffd4b2','#f7b98a','#bd704c','#ffd1b0','#f1ac7d'][o.who]
 for(const a of [-1,1])oval(x+a*(72-20*reach),422-(422-y-8)*reach,13,10,skin,ink,3)
 c.restore()
}
