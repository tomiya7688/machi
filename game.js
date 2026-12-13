const $=s=>document.querySelector(s),modal=$('dialog')
const notes=[
[24,52,'眠る先頭車','青い帯の下に「2200」の数字が残っている。名古屋と海の上の空港を結んだ、ミュースカイだ。\n割れた窓から伸びた木の根が、車輪をすっかり抱き込んでいる。'],
[88,61,'水際の缶','ベンチの下で、茶筒が柱に当たって鳴っていた。中には小さな録音機。\n裏に子どもの字で「お母さんに、島の音を三つ」。電池の蓋が空っぽだ。'],
[19,70,'小さな旅行鞄','鞄の内ポケットから、乾いた電池が二本出てきた。私のランタンと同じ型だ。古い電池をしまい、代わりにランタンの電池を持っていく。'],
[81,79,'特別車両券','窓ぎわの座席に、薄い紙が貼りついている。中部国際空港発、名鉄名古屋行き。こども一人。\n裏には青いクレヨンで、飛行機と、それを追いかける電車の絵。'],
[38,62,'最後の改札','改札の隙間に挟まった駅員の日誌。\n「連絡橋の通行が止まった。最後の子を船に乗せた。忘れ物を取りに戻る、と泣くので、私が預かると約束した」'],
[52,29,'出発案内板','消えた案内板の下に、手書きの矢印がある。\n「船着き場へ。手荷物は置いて、両手をあけてください」\n矢印の先は、今は静かな入江だ。'],
[48,65,'海に向いた手すり','錆びた手すりに、背丈を刻んだ傷が三つ。\nいちばん上の線には「こんどは、お母さんもいっしょに」。沖で白い鳥が一羽、滑走路に沿って飛び立った。']]
function show(k,title,body,action='閉じる',fn=()=>modal.close()){
 modal.innerHTML='<small>'+k+'</small><h2>'+title+'</h2>'+body+'<button>'+action+'　→</button>'
 modal.querySelector('button').onclick=fn
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function finish(){
 ended=true;update();if(!ctx)toggle()
 ;[523,392,440,330,349,392,262].forEach((f,i)=>tone(f,i*.46))
 show('終章　／　潮の終着駅','島の音を三つ','<p>電池を入れ、再生を押す。<br>一つ目は、電車の扉が閉まる音。<br>二つ目は、飛行機の低いうなり。<br>三つ目は、長い沈黙のあとで……</p>','耳を澄ます',()=>show('終　／　中部国際空港駅','「これ、海の音だよ」','<p>百年前の波と、足もとの波が重なった。<br>私は録音機を鞄にしまった。あの子が渡った対岸まで、明日は私も船を出そう。</p>','探索に戻る'))
}
let ctx
function tone(f,delay=0){
 if(ctx?.state!=='running')return
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+2)
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+2)
}
function toggle(){
 if(!ctx){
 ctx=new AudioContext()
 let buf=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*(.24+.12*Math.sin(i/data.length*6.283))
 let sea=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 filter.frequency.value=530;sea.buffer=buf;sea.loop=true;sea.connect(filter).connect(ctx.destination);sea.start()
 }else if(ctx.state==='running')ctx.suspend();else ctx.resume()
 ctx.onstatechange=()=>$('#audio').textContent=ctx.state==='running'?'音 ON':'音 OFF'
 ctx.onstatechange()
}
$('#audio').onclick=toggle
const points=[[-3.55,1.13,.31],[1,1.1,-10],[-4.84,1.04,-8],[-6.45,.95,-12],[2,1.6,12],[-49,7,18],[-115,11.5,22]]
const names=['１番線・先頭車','ホームのベンチ','車内の旅行鞄','車内の座席','改札口','３階・出発ロビー','スカイデッキ']
let found=new Set(),ended=false,near=-1
const crystals=points.map(([x,y,z])=>{
 let a=new T.Mesh(new T.OctahedronGeometry(.14),new T.MeshBasicMaterial({color:0xffe28d}))
 a.position.set(x,y,z);a.scale.y=1.55;scene.add(a)
 const glow=new T.Sprite(new T.SpriteMaterial({map:texture(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fffac9');g.addColorStop(.3,'#ffd45777');g.addColorStop(1,'#ffc65900');c.fillStyle=g;c.fillRect(0,0,128,128)
 }),blending:T.AdditiveBlending,depthWrite:false}))
 a.add(glow);return a
})
function update(){
 $('#score').textContent='探索記録　 0'+found.size+' / 07'
 $('#mission').textContent=ended?'終章　島の音を三つ':found.size===7?'デッキの手すりで再生する':'金色の光に近づいて調べる'
 crystals.forEach((a,i)=>a.visible=!found.has(i)||i===6&&found.size===7)
}
function read(){
 if(near<0||modal.open)return
 if(found.size===7)return finish()
 let i=near;found.add(i);update();tone(440+i*55)
 show(names[i],notes[i][2],'<p>'+notes[i][3]+'</p>',found.size===7&&i===6?'録音機を再生':'探索に戻る',found.size===7&&i===6?finish:undefined)
}
function journal(){
 if(modal.open)return modal.close()
 show('潮の終着駅　 /　放棄から百年','探索手帳','<p>放棄されて百年。潮と緑に呑まれた駅で、七つの記憶を探す。２階の両端に手荷物受取所、３階の両端に搭乗待合室がある。矢印は次の目印の方向を示す。</p><p>車内へは１番線の先頭近くにある開いた扉から。ホーム南端の改札を出て右へ。左右の上り通路から３階へ進み、中央の階段を上ると海に出る。</p>'+notes.map((n,i)=>'<details><summary>'+(found.has(i)?'◆ '+n[2]:'◇ '+names[i])+'</summary>'+(found.has(i)?'<img src="'+(i>>1)+'.png"><p>'+n[3]+'</p>':'未調査')+'</details>').join('')+'<p>クリックで視点を固定、Esc で解除。矢印キーでも周囲を見渡せます。タッチ操作は左の円で移動、画面をなぞって視点変更。</p>')
 floorMap()
}
$('#book').onclick=journal;$('#action').onclick=read
let x=-3.23,z=3.35,y=0,eyeY=y,yaw=.204,pitch=-.044,walk=0,joyX=0,joyY=0
let vx=0,vz=0,vy=0,airborne=false,jumpQ=false // vx/vz: eased ground velocity (m/s); vy: vertical velocity; jumpQ: Space pressed
const keys=new Set(),canvas=renderer.domElement
function clear(){keys.clear();joyX=joyY=0;$('#stick').style.transform=''}
window.onblur=clear
window.onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='KeyM')return journal()
 if(modal.open)return
 if(e.code==='KeyE')return read()
 if(e.code==='Space'){e.preventDefault();jumpQ=true}
 keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
canvas.onclick=e=>{
 if(e.pointerType==='touch')return
 if(document.pointerLockElement)read()
 else canvas.requestPointerLock?.()?.catch(()=>{})
}
function look(dx,dy){
 if(modal.open)return
 yaw-=dx*.0026;pitch=Math.max(-1.44,Math.min(1.44,pitch-dy*.0026))
}
document.onmousemove=e=>{if(document.pointerLockElement)look(e.movementX,e.movementY)}
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{if(!document.pointerLockElement&&e.buttons)look(e.movementX*1.6,e.movementY*1.6)}
const pad=$('#pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 const r=pad.getBoundingClientRect(),a=e.clientX-r.x-50,b=e.clientY-r.y-50,l=Math.max(32,Math.hypot(a,b))
 joyX=a/l;joyY=b/l;$('#stick').style.transform='translate('+joyX*32+'px,'+joyY*32+'px)'
}
pad.onlostpointercapture=clear
function floor(X,Z){
 if(Z<0&&Z>-77.65){
 if(Math.abs(X)<3.85||X>9.2&&X<14.7)return 0
 if(X>-7&&X<=-3.85&&Z<-3&&Z>-75)return 0
 }
 if(Z>=0&&Z<14&&X>-6.7&&X<14.7||Z>=14&&Z<41.5&&Math.abs(X)<=17)return 0
 if(X<-17&&X>=-37){
 if(Math.abs(Z-28)<2.8)return 0
 if(Math.abs(Z-22)<2.26||Math.abs(Z-34)<2.26)return (-17-X)/4
 }
 if(X<-37&&X>=-71&&Z>-8.6&&Z<64.6){
 if(y<2.5)return 0
 if(X<-53&&Math.abs(Z-28)<2.75)return 5+(-53-X)*5/18
 return 5
 }
 if(X<-71&&X>-98.59&&(Math.abs(Z+1)<6.65||Math.abs(Z-57)<6.65))return y<2.5?0:5
 if(X<-71&&X>=-89&&Z>6.4&&Z<49.6||X<-89&&X>-238.6&&Math.abs(Z-28)<6.65)return 10
}
function move(X,Z){
 const doorDistance=Math.abs((Z+4.75)-18*Math.round((Z+4.75)/18))
 if(Z<0 && X < -3.55 && X>-4.12 && doorDistance>.52)return
 if(Z<0 && X>3.55 && X<9.45)return
 let Y=floor(X,Z)
 // While airborne the 0.25 step limit is skipped; walls still block using the ground height under the target, so a jump cannot pass through them
 if(Y===undefined||(!airborne&&Math.abs(Y-y)>.25))return
 for(const [a,b,c,d,lo,hi] of walls)if(X>a&&X<b&&Z>c&&Z<d&&Y+1.68>lo&&Y+.15<hi)return
 x=X;z=Z;if(!airborne)y=Y
}
function locationName(){
 if(x<-71&&y<7)return (z<28?'国内線':'国際線')+(y<2.5?'・手荷物受取所':'・搭乗待合室')
 if(x<-71&&y>9&&Math.abs(z-28)>5)return z<28?'レンガ通り':'ちょうちん横丁'
 if(x<-89)return 'スカイデッキ'
 if(y>7)return 'スカイタウン'
 if(x<-37)return y>3?'第１ターミナル・出発':'第１ターミナル・到着'
 if(z>14)return 'アクセスプラザ'
 if(z>8)return '改札口'
 if(z<-3&&x<-4)return 'ミュースカイ車内'
 return x>9&&z<0?'３番線ホーム':'中部国際空港駅'
}
function guide(){
 let i=points.findIndex((_,j)=>!found.has(j))
 if(i<0)i=6
 let [a,,b]=points[i],label=names[i]
 if(x<-71&&y<7){a=-67;b=z<28?-1:57;label='ロビーへ戻る'}
 else if(x<-4&&x>-8&&z<-3&&i!==2&&i!==3){a=-3;b=-4.5;label='降車口'}
 else if((i===2||i===3)&&x>=-4){a=-4.5;b=-4.5;label='乗車口'}
 else if(i>=4&&z<11){a=2;b=12;label='改札口'}
 else if(i>=5&&x>-17&&z<19){a=0;b=24;label='アクセスプラザ'}
 else if(i>=5&&x>-17){a=-17;b=22;label='３階への上り口'}
 else if(i>=5&&x>=-37&&Math.abs(z-28)<3){a=-15;b=28;label="プラザの上り通路へ"}
 else if(i>=5&&x>=-37){a=-38;b=z>31?34:z<25?22:28;label='連絡通路'}
 else if(i>=5&&y<2){a=-36;b=28;label='アクセスプラザに戻る'}
 else if(i===6&&x>-53){a=-54;b=28;label='４階への階段'}
 else if(i===6&&x>-89){a=-90;b=28;label='スカイデッキ'}
 $('#arrow').style.transform='rotate('+(Math.atan2(a-x,z-b)+yaw)+'rad)'
 $('#target').textContent=label+'　'+Math.round(Math.hypot(a-x,b-z))+' m'
 $('#direction').hidden=ended
}
let last=performance.now()
function loop(now){
 const dt=Math.min(.1,(now-last)*.001);last=now
 if(modal.open){clear();jumpQ=false;vx=vz=0;if(document.pointerLockElement)document.exitPointerLock();requestAnimationFrame(loop);return}
 const key=k=>Number(keys.has(k))
 yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*1.9
 pitch=Math.min(1.44,Math.max(-1.44,pitch+(key('ArrowUp')-key('ArrowDown'))*dt))
 let f=key('KeyW')-key('KeyS')-joyY,r=key('KeyD')-key('KeyA')+joyX
 // Target speed (walk 3.1 / run 6 m/s) in the input direction; the real velocity eases toward it for weighted start and stop
 let goal=(key('ShiftLeft')||key('ShiftRight')||Math.abs(joyY)>.93?6:3.1)/Math.max(1,Math.hypot(f,r))
 let ease=Math.min(1,dt*10)
 vx+=((r*cos(yaw)-f*sin(yaw))*goal-vx)*ease
 vz+=((-f*cos(yaw)-r*sin(yaw))*goal-vz)*ease
 // Jump: a Space press starts a jump only when on the ground
 if(jumpQ&&!airborne){vy=5.2;airborne=true}
 jumpQ=false
 let dx=vx*dt,dz=vz*dt
 for(let i=0;i<4;i++){move(x+dx/4,z);move(x,z+dz/4)}
 // Vertical step: gravity while airborne; land (snap to floor, vy=0) when the next step would reach the floor
 if(airborne){
 vy-=18*dt
 const ny=y+vy*dt,g=floor(x,z)
 if(g===undefined||(vy<=0&&ny<=g)){y=g??y;vy=0;airborne=false}
 else y=ny
 }
 eyeY+=(y-eyeY)*Math.min(1,dt*8) // camera eye height eases toward the real floor height
 walk+=Math.hypot(dx,dz)*2.8
 const bob=Math.min(1.4,Math.hypot(vx,vz)/3.1) // head bob amplitude scales with speed (0 when still)
 camera.position.set(x,eyeY+1.63+sin(walk)*.028*bob,z);camera.rotation.set(pitch,yaw,0,'YXZ')
 if(Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>14)shadows(x,z)
 water.material.uniforms.time.value=now*.00058;atmo.update(now,camera)
 near=-1
 crystals.forEach((a,i)=>{
 a.rotation.y=now*.001;a.position.y=points[i][1]+sin(now*.002+i)*.09
 if(a.visible&&Math.hypot(a.position.x-x,a.position.y-y-1.63,a.position.z-z)<2.65&&(!(i===2||i===3)||x<-4))near=i
 })
 $('#action').hidden=near<0
 if(near>=0)$('#action').textContent='E　'+(found.size===7?'録音機を再生':notes[near][2])
 $('#name').textContent=locationName();guide()
 renderer.render(scene,camera);requestAnimationFrame(loop)
}
update();requestAnimationFrame(loop)

function floorMap(){
 const t=texture(820,476,c=>{
 c.scale(2,2)
 c.fillStyle='#123941';c.fillRect(0,0,410,238)
 c.font='12px sans-serif';c.fillStyle='#fff9db';c.fillText('N ↑',20,24)
 c.fillText('１・２番線',215,48);c.fillText('３番線',344,48)
 c.fillText('改札',355,153);c.fillText('アクセスプラザ',255,222)
 c.fillText('第１ターミナル',115,61);c.fillText('４階',70,88)
 c.fillText('デッキ',8,149)
 c.fillStyle='#507478'
 for(let r of [[281,9,14,127],[317,9,11,127],[269,135,62,25],[254,159,81,47],[133,160,123,9],[133,177,123,9],[133,194,123,9],[78,146,60,45],[112,111,72,114],[76,137,32,80],[8,159,70,22]])c.fillRect(...r)
 c.fillStyle='#123941';c.fillRect(184,111,75,19);c.fillStyle="#507478";for(let h of [111,211])c.fillRect(70,h,45,19)
 c.fillStyle='#deebe2';c.fillText('3F',209,158);c.fillText('2F',209,182);c.fillText('3F',209,207)
 c.strokeStyle='#c7dab7';c.setLineDash([3,3]);c.beginPath();c.moveTo(268,154);c.lineTo(331,154);c.stroke()
 function pos(a,b){
 return [a>=-17?288+2*a:a>=-37?254+(a+17)*3.5:a>=-71?184+(a+37)*2.1:a>=-89?112+(a+71)*2:76+(a+89)*.45,a<-37?170+(b-28)*1.52:180+(b-28)*(b<0?1.6:1.85)]
 }
 points.forEach(([a,,b],i)=>{if(!found.has(i)){c.fillStyle='#ffe096';c.beginPath();c.arc(...pos(a,b),3,0,7);c.fill()}})
 c.translate(...pos(x,z));c.rotate(-yaw);c.fillStyle='white';c.beginPath();c.moveTo(0,-8);c.lineTo(6,6);c.lineTo(0,3);c.lineTo(-6,6);c.closePath();c.fill()
 })
 t.image.style.width='100%';modal.querySelector('h2').after(t.image);t.dispose()
}
