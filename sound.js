// Short synthesized kitchen sounds. No network, audio files or microphone required.
let noiseBuffer,voice,voiceAt=-10,fxGain
function primeSound(){
 if(!sound)return
 try{
  if(!audio)audio=new AudioContext()
  if(!fxGain){fxGain=audio.createGain();fxGain.connect(audio.destination)}
  fxGain.gain.value=1
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function quiet(){
 stopMusic()
 if(fxGain)fxGain.gain.value=0
 if(window.speechSynthesis&&voice)window.speechSynthesis.cancel()
}
function toggleSound(){
 sound=!sound
 if(sound){primeSound();tone(740);events.emit('voice','歡迎光臨！')}
 else quiet()
}
function cantonese(){
 const voices=window.speechSynthesis?.getVoices()||[]
 voice=voices.find(v=>v.localService&&/^(zh[-_]HK|yue)/i.test(v.lang))
}
if(window.speechSynthesis){
 cantonese()
 window.speechSynthesis.addEventListener?.('voiceschanged',cantonese)
}
events.on('voice',words=>{
 if(!sound||!voice||clock-voiceAt<2.2||window.speechSynthesis.speaking)return
 try{
  const u=new SpeechSynthesisUtterance(words)
  u.voice=voice;u.lang=voice.lang;u.rate=1.1;u.volume=.72
  window.speechSynthesis.speak(u);voiceAt=clock
 }catch{}
})
// pitch, end pitch, duration, gain, time offset, waveform (filtered noise for water and oil)
const sounds={
 chop:[[1450,250,.06,.16,0,'noise'],[220,62,.11,.22,0,'triangle']],
 sizzle:[[6200,3700,.41,.037,0,'noise'],[5300,1900,.04,.06,.11,'noise'],[4100,1300,.06,.05,.27,'noise']],
 water:[[1100,600,.65,.145,0,'noise'],[391,635,.38,.025,.13,'sine']],
 ice:[[1550,1390,.09,.06,0],[2140,1920,.12,.064,.05],[1750,1690,.1,.053,.11]],
 coin:[[990,1050,.13,.085,0],[1470,1620,.25,.07,.075]],
 plate:[[830,680,.08,.045,0],[2210,1900,.055,.02,.022]],
 refill:[[240,365,.17,.09,0,'triangle']],
 ready:[[660,660,.16,.055,0],[880,880,.24,.09,.09]]
}
events.on('fx',id=>{
 if(!sound)return
 primeSound()
 if(!fxGain)return
 for(const [a,b,d,v,delay,wave] of sounds[id]){
  const t=audio.currentTime+delay,g=audio.createGain()
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008)
  g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(fxGain)
  let src,frequency
  if(wave==='noise'){
   if(!noiseBuffer){
    noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
    const data=noiseBuffer.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
   }
   src=audio.createBufferSource();src.buffer=noiseBuffer
   const filter=audio.createBiquadFilter();filter.type='bandpass';filter.Q.value=.75
   src.connect(filter);filter.connect(g);frequency=filter.frequency
  }else{
   src=audio.createOscillator();src.type=wave||'sine';src.connect(g);frequency=src.frequency
  }
  frequency.setValueAtTime(a,t);frequency.exponentialRampToValueAtTime(b,t+d)
  src.start(t);src.stop(t+d)
 }
})

// Original instrumental. Schedule against the audio clock, never the frame count.
let music=true,nextBeat=0,beat=0,musicBus
try{music=localStorage.hkuMusic!=='off'}catch{}
// 《落堂，開飯！》16 bars in 4/4. Each column is an eighth note.
const hook=[
 [76,0,79,81,0,79,76,72],[74,76,0,79,0,74,0,71],
 [72,0,76,79,81,0,84,81],[79,0,76,0,0,72,74,0],
 [77,0,81,84,0,81,79,77],[76,0,79,0,72,0,69,72],
 [74,0,77,81,79,0,76,74],[72,0,0,0,0,67,69,71],
 [72,76,79,0,0,81,84,0],[83,0,79,74,0,76,79,0],
 [81,0,84,88,0,84,81,0],[79,76,0,72,0,0,74,76],
 [77,81,84,0,86,0,84,81],[79,0,76,0,72,74,76,0],
 [74,76,77,81,79,0,71,74],[72,0,0,79,0,76,72,0]
]
const backing=[[48,64,67],[43,59,62],[45,60,64],[40,59,64],
 [41,60,65],[48,60,64],[43,59,65],[48,64,67]]
function themeNotes(step,branch=0,fast=false){
 const bar=step>>3,i=step%8,key=hook[bar][i],notes=[]
 const [root,a,b]=backing[bar%8]
 if(key){
  notes.push([key,.078,hook[bar][i+1] ? .32:.56,branch===1?'sine':'triangle',0])
  notes.push([key+12,.017,.16,'sine',.009])
 }
 if(i===0||i===4)notes.push([root+(i===4?7:0),.107,.49,'sine',0],[36,.063,.145,'sine',0])
 if(i===3||i===6||(fast&&i===1)){
  notes.push([a,.035,.235,'triangle',0],[b,.029,.24,'triangle',.018])
 }
 if(i===2||i===6)notes.push([89,.023,.05,'triangle',0],[96,.015,.062,'sine',.016])
 if(branch===2&&i===7)notes.push([root+12,.044,.2,'triangle',0])
 return notes
}
function stopMusic(){
 if(musicBus)musicBus.gain.value=0
 nextBeat=0
}
function toggleMusic(){
 music=!music
 try{localStorage.hkuMusic=music?'on':'off'}catch{}
 if(!music)stopMusic()
}
function soundtrack(){
 if(!sound||!music||mode!=='play'||screenMode||!fxGain||audio.state!=='running')return
 if(!musicBus){musicBus=audio.createGain();musicBus.connect(fxGain)}
 musicBus.gain.value=.48
 const t=audio.currentTime
 if(nextBeat<t)nextBeat=t+.015
 const branch=typeof campus==='undefined'?0:campus
 const fast=left<=30||(typeof mission!=='undefined'&&!!mission)
 while(nextBeat<t+.12){
  for(const [key,vol,len,wave,delay] of themeNotes(beat,branch,fast)){
   const start=nextBeat+delay,src=audio.createOscillator(),g=audio.createGain()
   src.type=wave;src.frequency.value=440*2**((key-69)/12)
   g.gain.setValueAtTime(.0001,start)
   g.gain.exponentialRampToValueAtTime(vol,start+.009)
   g.gain.exponentialRampToValueAtTime(.0001,start+len)
   src.connect(g);g.connect(musicBus);src.start(start);src.stop(start+len)
  }
  nextBeat+=(fast ? .221:branch===1 ? .289:.25)*(beat%2 ? .92:1.08)
  beat=(beat+1)%128
 }
}

// A short opening fanfare and a contrasting cadence on graduation.
function campusTheme(finale=false){
 if(!music||!sound)return
 primeSound()
 if(!fxGain)return
 if(!musicBus){musicBus=audio.createGain();musicBus.connect(fxGain)}
 musicBus.gain.value=.5
 const start=audio.currentTime+.025
 const tune=finale?[72,76,79,84,83,79,81,84]:[67,72,76,74,72,0,79,76,81,79,72]
 tune.forEach((key,i)=>{
  if(!key)return
  const time=start+i*.154
  for(const n of [key,...(i%3===0?[key-12]:[])]){
   const src=audio.createOscillator(),g=audio.createGain()
   src.type='triangle';src.frequency.value=440*2**((n-69)/12)
   g.gain.setValueAtTime(.0001,time)
   g.gain.exponentialRampToValueAtTime(.095,time+.016)
   g.gain.exponentialRampToValueAtTime(.0001,time+.42)
   src.connect(g);g.connect(musicBus);src.start(time);src.stop(time+.43)
  }
 })
}
