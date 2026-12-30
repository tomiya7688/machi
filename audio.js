// Procedural sound for the ruin: WebAudio only, no files. Loaded before game.js.
// game.js uses AUDIO.toggle (音 button), AUDIO.tone (finds and the ending) and AUDIO.started.
// Layers: sea (tide-driven swell), wind (gusts, muffled under roof), rain (weather state from atmo.rainLevel),
// footsteps by surface, train-car hum and creaks, drips under roof with a short echo, a glass bell for finds.
// Tones played while the context is suspended are queued and sounded on resume.
const AUDIO=(()=>{
 const TAU=Math.PI*2
 const rnd=(a,b)=>a+(b-a)*Math.random()
 let ctx=null,master,amb,verb,verbOut,silent,rainIn,rainLP,hissBuf
 let bus={},wind={},meters={},clicks=[],queue=[],live=[]
 let force=null,covered=false,roofT=-1,nextDrip=0,nextCreak=0,lastPhase=null,rainAcc=0,tickT=0,wasOn=false,vol=.5
 const label=()=>{const b=document.getElementById('audio');if(b&&ctx)b.textContent=ctx.state==='running'?'音 ON':'音 OFF'}
 const set=(p,v)=>p.setTargetAtTime(v,ctx.currentTime,.35)

 // Noise buffer, peak normalised to 0.5. 'brown' is a smoothed random walk. A loop is crossfaded at its start so it has no click.
 function noise(sec,kind,loop){
  const n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0)
  let s=0,peak=0
  for(let i=0;i<n;i++){const w=Math.random()*2-1;s=kind==='brown'?(s+.02*w)/1.02:w;d[i]=s;peak=Math.max(peak,Math.abs(s))}
  const k=.5/peak;for(let i=0;i<n;i++)d[i]*=k
  if(!loop)return {b,len:sec}
  const f=Math.floor(ctx.sampleRate*.25),L=n-f
  for(let i=0;i<f;i++){const a=i/f;d[i]=d[i]*a+d[L+i]*(1-a)}
  return {b,len:L/ctx.sampleRate}
 }
 function loopOf(buf){const s=ctx.createBufferSource();s.buffer=buf.b;s.loop=true;s.loopEnd=buf.len;return s}
 // Room reverb: 2.2 s stereo noise decay, low-passed near 3 kHz.
 function impulse(){
  const n=Math.floor(ctx.sampleRate*2.2),b=ctx.createBuffer(2,n,ctx.sampleRate),a=1-Math.exp(-TAU*3000/ctx.sampleRate)
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0
   for(let i=0;i<n;i++){y+=a*((Math.random()*2-1)*Math.exp(-i/ctx.sampleRate*2.4)-y);d[i]=y}}
  return b
 }
 // A layer bus: goes to dest, sends a share to the reverb, and feeds an analyser (metered, then muted to the output).
 function layer(name,dest,send,gain){
  const g=ctx.createGain(),sn=ctx.createGain(),an=ctx.createAnalyser()
  g.gain.value=gain;sn.gain.value=send;an.fftSize=2048
  g.connect(dest);g.connect(sn).connect(verb);g.connect(an).connect(silent)
  meters[name]=an;bus[name]=g
 }
 // One short filtered noise burst (footsteps, creaks).
 function hit(dest,t,dur,gain,type,freq,q){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
  s.buffer=hissBuf;f.type=type;f.frequency.value=freq;f.Q.value=q
  g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  s.connect(f).connect(g).connect(dest);s.start(t,Math.random()*.5,dur+.02);s.onended=()=>g.disconnect()
 }
 // One decaying sine, optionally sweeping down to sweepTo over 40 ms.
 function ping(dest,t,f,dur,gain,sweepTo){
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.frequency.setValueAtTime(f,t);if(sweepTo)o.frequency.exponentialRampToValueAtTime(sweepTo,t+.04)
  g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  o.connect(g).connect(dest);o.start(t);o.stop(t+dur+.02);o.onended=()=>g.disconnect()
 }
 // Glass bell: inharmonic partials (2.76x, 5.4x) with shorter decays.
 function bell(f,delay=0){
  const t=ctx.currentTime+delay
  ;[[1,1.6,.05],[2.76,.9,.018],[5.4,.4,.008]].forEach(([r,dur,g])=>ping(bus.bell,t,f*r,dur,g))
 }
 function drop(t){ // raindrop: a short bandpassed click, randomised pitch and level
  const s=ctx.createBufferSource(),g=ctx.createGain()
  s.buffer=clicks[Math.floor(Math.random()*clicks.length)];s.playbackRate.value=rnd(.85,1.15)
  g.gain.value=rnd(.1,.2);s.connect(g).connect(rainIn);s.start(t);s.onended=()=>g.disconnect()
 }
 function surfaceAt(){
  if(force&&force.surface)return force.surface
  if(!boat.on&&y<-.1&&t2AtWaterStair(x,z))return 'water'
  if(inTrain(x,z)&&y<.5)return 'carpet'
  if(y>.2&&x>-37&&x<-17&&z>19&&z<37)return 'metal'
  if(typeof zaBand==='function'&&zaBand(x,z))return 'wood'
  return 'stone'
 }
 // Footstep by surface. At most six step voices at once.
 function step(kind){
  const t=ctx.currentTime+.005,d=bus.steps
  live=live.filter(e=>e>t);if(live.length>=6)return;live.push(t+.3)
  if(kind==='wood'){hit(d,t,.025,.2,'bandpass',1100,1.2);ping(d,t,180,.06,.05)}
  else if(kind==='metal'){hit(d,t,.02,.1,'bandpass',2500,2);ping(d,t,2100,.09,.02);ping(d,t,3400,.09,.012)}
  else if(kind==='water'){hit(d,t+.02,.16,.2,'lowpass',1400,.6);ping(d,t+.03,520,.08,.015,700)}
  else if(kind==='carpet')hit(d,t,.06,.8,'lowpass',500,.6)
  else hit(d,t,.035,.4,'lowpass',900,.7)
 }
 function creak(t){hit(bus.train,t,.3,.02,'bandpass',1400,8)}
 function tick(){
  requestAnimationFrame(tick)
  if(!ctx||ctx.state!=='running')return
  frame()
 }
 // One update of the ambient levels from the game state (or the force override).
 function frame(){
  const t=ctx.currentTime,dt=Math.min(.1,t-tickT);tickT=t
  const F=force||{}
  const train=F.train!==undefined?F.train:!boat.on&&inTrain(x,z)&&y<.5
  if(F.covered!==undefined)covered=F.covered
  else if(!train&&t-roofT>.25){roofT=t;covered=atmo.roofHeight(x,z)>y+1.8}
  const cov=!train&&covered
  const rain=F.rain!==undefined?F.rain:atmo.rainLevel()
  const tide=F.tide!==undefined?F.tide:Math.max(0,Math.min(1,(waterY-TIDE_MIN)/(TIDE_MAX-TIDE_MIN)))
  // Sea: louder at high tide, quieter under roof and in the train (the car lowpass muffles it further).
  set(bus.sea.gain,(boat.on?.2:.09+.12*tide)*(train?.6:cov?.35:1))
  set(bus.wind.gain,train?0:cov?.016:.045);set(wind.lp.frequency,cov?900:8000);set(wind.gustA.gain,cov?.006:.02)
  set(bus.rain.gain,train?0:.16*rain*(cov?.35:1));set(rainLP.frequency,cov?1200:6000)
  set(bus.train.gain,train?1:0);set(amb.frequency,train?320:20000);set(verbOut.gain,train?0:cov?.18:.04)
  rainAcc+=dt*70*rain*(cov?.25:1)*(train?0:1)
  while(rainAcc>=1){rainAcc-=1;drop(t+Math.random()*dt)}
  if(cov&&t>nextDrip){ping(bus.drip,t,1900,.35,.06,950);nextDrip=t+6+Math.random()*12}
  if(!cov&&nextDrip<t+1)nextDrip=t+1
  const moving=F.walking!==undefined?F.walking:Math.hypot(vx,vz)>.6&&!airborne&&!boat.on&&!ladder
  if(train&&moving&&t>nextCreak){creak(t);nextCreak=t+2+Math.random()*2}
  if(moving){const p=Math.floor(walk/Math.PI);if(p!==lastPhase){lastPhase=p;step(surfaceAt())}}
  else lastPhase=null
 }
 function build(){
  master=ctx.createGain();master.gain.value=vol
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-24;comp.ratio.value=3;comp.attack.value=.01;comp.release.value=.25
  master.connect(comp).connect(ctx.destination)
  silent=ctx.createGain();silent.gain.value=0;silent.connect(ctx.destination)
  verb=ctx.createConvolver();verb.buffer=impulse();verbOut=ctx.createGain();verbOut.gain.value=.04
  verb.connect(verbOut).connect(master)
  amb=ctx.createBiquadFilter();amb.type='lowpass';amb.frequency.value=20000;amb.connect(master)
  layer('sea',amb,0,0);layer('wind',amb,0,0);layer('rain',master,0,0)
  layer('steps',master,.25,1);layer('train',master,0,0);layer('drip',master,.5,1);layer('bell',master,.35,1)

  // Sea: brown-noise bed, low-passed at 530 Hz, with a slow 10 s swell.
  const sea=loopOf(noise(17,'brown',true)),seaLP=ctx.createBiquadFilter()
  seaLP.type='lowpass';seaLP.frequency.value=530
  sea.connect(seaLP).connect(bus.sea)
  const swell=ctx.createOscillator(),swellG=ctx.createGain();swell.frequency.value=.1;swellG.gain.value=.05
  swell.connect(swellG).connect(bus.sea.gain);swell.start();sea.start()

  // Wind: band-passed brown noise, with two slow gust LFOs (0.06 Hz on level, 0.045 Hz on the band centre).
  const wsrc=loopOf(noise(10,'brown',true))
  wind.bp=ctx.createBiquadFilter();wind.bp.type='bandpass';wind.bp.frequency.value=520;wind.bp.Q.value=.7
  wind.lp=ctx.createBiquadFilter();wind.lp.type='lowpass';wind.lp.frequency.value=8000
  wsrc.connect(wind.bp).connect(wind.lp).connect(bus.wind)
  const gA=ctx.createOscillator(),gAG=ctx.createGain(),gB=ctx.createOscillator(),gBG=ctx.createGain()
  gA.frequency.value=.06;gAG.gain.value=.02;gA.connect(gAG).connect(bus.wind.gain)
  gB.frequency.value=.045;gBG.gain.value=150;gB.connect(gBG).connect(wind.bp.frequency)
  wind.gustA=gAG;gA.start();gB.start();wsrc.start()

  // Rain: hiss (high-passed white noise) and droplets, both through one lowpass that closes under roof.
  rainLP=ctx.createBiquadFilter();rainLP.type='lowpass';rainLP.frequency.value=6000;rainIn=ctx.createGain();rainIn.connect(rainLP).connect(bus.rain)
  hissBuf=noise(1,'white',false).b
  const hiss=loopOf(noise(4,'white',true)),hp=ctx.createBiquadFilter()
  hp.type='highpass';hp.frequency.value=1800;hiss.connect(hp).connect(rainIn);hiss.start()
  clicks=[2400,2800,3100,3400,3800].map(f=>{
   const n=Math.floor(ctx.sampleRate*.012),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0)
   for(let i=0;i<n;i++)d[i]=Math.sin(TAU*f*i/ctx.sampleRate)*Math.exp(-i/(ctx.sampleRate*.0025))*.5
   return b
  })

  // Train car: 58 Hz and 116 Hz hum with a slow drift. Creaks come from tick() while walking.
  ;[58,116].forEach((f,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain()
   o.frequency.value=f;g.gain.value=.012;lfo.frequency.value=.07;lg.gain.value=4
   lfo.connect(lg).connect(o.detune);o.connect(g).connect(bus.train);o.start();lfo.start()
  })

  // Drips: a short downward chirp into a 0.19 s echo with feedback 0.25.
  const dly=ctx.createDelay(1);dly.delayTime.value=.19;const fb=ctx.createGain();fb.gain.value=.25
  dly.connect(fb).connect(dly);dly.connect(bus.drip)

  if(ctx.state==='running')flush()
 }
 function flush(){const q=queue;queue=[];q.forEach(([f,d])=>bell(f,d))}
 function start(){
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  build()
  ctx.onstatechange=()=>{if(ctx.state==='running')flush();label()}
  label()
 }
 function toggle(){
  if(!ctx){start();return}
  if(ctx.state==='running')ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{})
 }
 // Tones played before the context runs are kept and sounded on resume, instead of being dropped.
 function tone(f,delay=0){
  if(ctx&&ctx.state==='running'){bell(f,delay);return}
  queue.push([f,delay]);if(queue.length>16)queue.shift()
 }
 document.addEventListener('visibilitychange',()=>{
  if(!ctx)return
  if(document.hidden){wasOn=ctx.state==='running';if(wasOn)ctx.suspend().catch(()=>{})}
  else if(wasOn){wasOn=false;ctx.resume().catch(()=>{})}
 })
 requestAnimationFrame(tick)
 return {
  toggle,tone,started:()=>!!ctx,
  setVolume:v=>{vol=Math.max(0,Math.min(1,Number(v)));if(master&&ctx)master.gain.setTargetAtTime(vol,ctx.currentTime,.04)},
  getVolume:()=>vol,
  // Test hooks: force room, rain, tide, surface or walking (null clears); one-shot step; RMS and peak of a layer.
  force:f=>{force=f},step:k=>ctx&&step(k),bell:f=>ctx&&bell(f),
  meter(name){
   const an=name==='master'?null:meters[name];if(!an)return null
   const d=new Float32Array(an.fftSize);an.getFloatTimeDomainData(d)
   let s=0,p=0;for(const v of d){s+=v*v;p=Math.max(p,Math.abs(v))}
   return {rms:Math.sqrt(s/d.length),peak:p}
  },
  state:()=>ctx&&ctx.state,
  // Test hooks for OfflineAudioContext renders: build the graph on an offline context, then drive it and read its output.
  _test:{offline:c=>{ctx=c;build()},frame,bus:()=>bus,ping,step,bell,drop,flush}
 }
})()
