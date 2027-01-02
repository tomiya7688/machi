// Floor cover is built here, after every world file has loaded (see world-floor.js).
{const t0=performance.now();buildFloorCover();window.__floorBuildMs=performance.now()-t0}
buildGrowth()
const $=s=>document.querySelector(s),modal=$('dialog')
const notes=[
[24,52,'眠る先頭車','青い帯の下に「2000」の数字が残っている。名古屋と海の上の空港を結んだ、ミュースカイだ。\n割れた窓から伸びた木の根が、車輪をすっかり抱き込んでいる。'],
[88,61,'水際の缶','ベンチの下で、茶筒が柱に当たって鳴っていた。中には小さな録音機。\n裏に子どもの字で「お母さんに、島の音を三つ」。電池の蓋が空っぽだ。'],
[19,70,'小さな旅行鞄','鞄の内ポケットから、新しい電池が二本出てきた。水際の録音機に合う型だ。持っていき、録音機に入れる。'],
[81,79,'特別車両券','窓ぎわの座席に、薄い紙が貼りついている。中部国際空港発、名鉄名古屋行き。こども一人。\n裏には青いクレヨンで、飛行機と、それを追いかける電車の絵。'],
[38,62,'最後の改札','改札の隙間に挟まった駅員の日誌。\n「連絡橋の通行が止まった。最後の子を船に乗せた。忘れ物を取りに戻る、と泣くので、私が預かると約束した」'],
[52,29,'出発案内板','消えた案内板の下に、手書きの矢印がある。\n「船着き場へ。手荷物は置いて、両手をあけてください」\n矢印の先は、今は静かな入江だ。'],
[48,65,'海に向いた手すり','錆びた手すりに、背丈を刻んだ傷が三つ。\nいちばん上の線には「こんどは、お母さんもいっしょに」。沖で白い鳥が一羽、滑走路に沿って飛び立った。'],
[-104.5,-1,'堤道の先の標識','潮が引くと現れる堤道の先に、白いペンキの標識柱が立っている。「満潮時　通行止め」。\n根元の潮位の板には、黒い線が一本だけ。線より下の板は、まだ藻で緑に濡れていた。'],
[-123,4,'駐機場の貝殻','エプロンの割れ目に、白い貝殻が寄り集まっている。干潮のあいだだけ歩ける、昔の海底だったところ。\n貝殻の下から、古い搭乗券の束が出てきた。行き先は「島の空港」。']]
// Hints for the journal, one per discovery (the tide ones say when to come).
const hints=['１番線の先頭、車両の前で','ホームのベンチの下を見る','車内、旅行鞄の近く','車内の窓ぎわの座席','改札口の付近','３階の出発ロビー','スカイデッキの手すり','干潮のあいだに、エプロンの堤道を渡る','干潮のあいだに、堤道を渡って駐機場の北側へ']
function show(k,title,body,action='閉じる',fn=()=>modal.close()){
 modal.innerHTML='<small>'+k+'</small><h2>'+title+'</h2>'+body+'<button class="actBtn">'+action+'</button>'
 // Bind the action by its class: the first button may be a control in the body or the × added later.
 modal.querySelector('.actBtn').onclick=fn
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function finish(){
 ended=true;update();saveProgress();if(!settings.audio)setAudio(true)
 ;[523,392,440,330,349,392,262].forEach((f,i)=>tone(f,i*.46))
 show('終章　／　潮の終着駅','島の音を三つ','<p>電池を入れ、再生を押す。<br>一つ目は、電車の扉が閉まる音。<br>二つ目は、飛行機の低いうなり。<br>三つ目は、長い沈黙のあとで……</p>','耳を澄ます',()=>show('終　／　中部国際空港駅','「これ、海の音だよ」','<p>百年前の波と、足もとの波が重なった。<br>私は録音機を鞄にしまった。あの子が渡った対岸まで、明日は私も船を出そう。</p>','探索に戻る'))
}
// Sound lives in audio.js (AUDIO): the 音 button, finds and the ending melody.
const tone=(f,delay=0)=>AUDIO.tone(f,delay),toggle=()=>AUDIO.toggle()
$('#audio').onclick=()=>setAudio(!settings.audio)
// Indices 7 and 8 are tide-gated: reachable on foot only while the apron causeway is open (game.js crossingOpen).
const points=[[-3.55,1.13,.31],[1,1.1,-10],[-4.84,1.04,-8],[-6.45,.95,-12],[2,1.6,12],[-49,7,18],[-115,11.5,22],[-104.5,-.5,-1],[-123,.4,4]]
const names=['１番線・先頭車','ホームのベンチ','車内の旅行鞄','車内の座席','改札口','３階・出発ロビー','スカイデッキ','干潮の堤道（エプロン）','干潮の駐機場']
const TOTAL=points.length // every discovery; the recorder on the deck (index 6) plays once all are found
const SAVE_KEY='machi-save-v1',SETTINGS_KEY='machi-settings-v1'
let found=new Set(),ended=false,near=-1
let settings={vol:.5,quality:'med',sens:1,audio:false}
function readStore(k){try{const v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}}
function writeStore(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function loadSettings(){
 const s=readStore(SETTINGS_KEY)
 if(s&&typeof s==='object'){
  if(Number.isFinite(s.vol))settings.vol=Math.max(0,Math.min(1,s.vol))
  if(s.quality==='low'||s.quality==='med'||s.quality==='high')settings.quality=s.quality
  if(Number.isFinite(s.sens))settings.sens=Math.max(.4,Math.min(2.5,s.sens))
  if(typeof s.audio==='boolean')settings.audio=s.audio
  loadKeyBinds(s.keys);settings.keys=keyBinds
 }
 AUDIO.setVolume(settings.vol)
 setQuality(settings.quality)
 // Sound is remembered too, but a browser may only start it after an input: the first gesture starts it.
 if(settings.audio){$('#audio').textContent='音 ON';armAudio()}
}
function saveSettings(){writeStore(SETTINGS_KEY,settings)}
// Start the stored audio state on the first input, so the 音 button and the sound never disagree.
function armAudio(){
 const go=()=>{
  window.removeEventListener('pointerdown',go,true);window.removeEventListener('keydown',go,true)
  if(settings.audio&&(!AUDIO.started()||AUDIO.state()!=='running'))toggle()
 }
 window.addEventListener('pointerdown',go,true);window.addEventListener('keydown',go,true)
}
function setAudio(on){
 settings.audio=!!on
 if(settings.audio){if(!AUDIO.started()||AUDIO.state()!=='running')toggle()}
 else if(AUDIO.started()&&AUDIO.state()==='running')toggle()
 $('#audio').textContent=settings.audio?'音 ON':'音 OFF'
 saveSettings()
}
function saveProgress(){
 const data={found:[...found],ended}
 if(typeof x==='number'&&!boat.on&&!ladder&&!airborne&&Number.isFinite(x)&&Number.isFinite(z)&&floor(x,z)!==undefined){
  data.x=+x.toFixed(2);data.z=+z.toFixed(2);data.y=+y.toFixed(2);data.yaw=+yaw.toFixed(3);data.pitch=+pitch.toFixed(3)
 }
 writeStore(SAVE_KEY,data)
}
function loadProgress(){
 const d=readStore(SAVE_KEY)
 if(!d||typeof d!=='object')return
 if(Array.isArray(d.found))d.found.forEach(i=>{if(Number.isInteger(i)&&i>=0&&i<TOTAL)found.add(i)})
 ended=!!d.ended
 if(Number.isFinite(d.x)&&Number.isFinite(d.z)){
  const prevY=y
  if(Number.isFinite(d.y))y=d.y
  const fy=floor(d.x,d.z)
  if(fy!==undefined){
   x=d.x;z=d.z;y=Number.isFinite(d.y)?d.y:fy;eyeY=y
   if(Number.isFinite(d.yaw))yaw=d.yaw
   if(Number.isFinite(d.pitch))pitch=Math.max(-1.44,Math.min(1.44,d.pitch))
  }else y=prevY
 }
}
function resetProgress(){
 found.clear();ended=false
 try{localStorage.removeItem(SAVE_KEY)}catch(e){}
 // Back to the platform: leave the boat, stop any sailing or ladder climb, and moor the boat at its first dock.
 boat.on=false;boat.grounded=false;boat.auto=null;boat.x=DOCKS[0].water[0];boat.z=DOCKS[0].water[1];ladder=null
 x=-3.23;z=camera.aspect<.8?5.5:3.35;y=0;eyeY=0;yaw=camera.aspect<.8?.31:.204;pitch=-.044;vx=vz=vy=0;airborne=false
 update()
}
const crystals=points.map(([x,y,z])=>{
 let a=new T.Mesh(new T.OctahedronGeometry(.066),new T.MeshBasicMaterial({color:0xffe28d}))
 a.position.set(x,y,z);a.scale.y=1.55;scene.add(a)
 const glow=new T.Sprite(new T.SpriteMaterial({map:texture(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffe9a8');g.addColorStop(.25,'#ffd45744');g.addColorStop(1,'#ffc65900');c.fillStyle=g;c.fillRect(0,0,128,128)
 }),blending:T.AdditiveBlending,depthWrite:false}))
 glow.scale.set(.42,.33,1);a.add(glow);return a
})
function update(){
 $('#score').innerHTML='探索記録　'+found.size+' / '+TOTAL+' '+points.map((_,i)=>'<i class="'+(found.has(i)?'filled':'')+'"></i>').join('')
 $('#mission').textContent=ended?'終章を終えた　島をまだ歩ける':found.size===TOTAL?'デッキの手すりで再生する':'金色の光に近づいて調べる'
 crystals.forEach((a,i)=>a.visible=!found.has(i)||i===6&&found.size===TOTAL&&!ended)
}
function read(){
 if(modal.open)return
 // Terminal 2 departure board: a single note, not part of the record.
 if(near<0){if(t2NearBoard(x,z))show('第２ターミナル・４番ゲート','破れた出発案内板','<p>一行だけ、文字が残っている。「最終便」。\n下には、半分溶けた搭乗券。行き先の欄は、もう読めない。</p>');return}
 if(ended)return
 if(found.size===TOTAL)return finish()
 let i=near;found.add(i);update();saveProgress();tone(440+i*55)
 show(names[i],notes[i][2],'<p>'+notes[i][3]+'</p>',found.size===TOTAL&&i===6?'録音機を再生':'探索に戻る',found.size===TOTAL&&i===6?finish:undefined)
}
function journal(){
 if(modal.open)return modal.close()
 const t=performance.now()/1000,ph=t%TIDE_PERIOD,toLow=(TIDE_PERIOD/2-ph+TIDE_PERIOD)%TIDE_PERIOD
 const nx=tideNext()
 const timetable='<p><small>潮の時刻表（推定）</small></p><p>次の干潮まで約 '+Math.max(1,Math.ceil(toLow/60))+' 分。堤道（エプロン）は潮位 -2.15 以下で開き、-1.80 以上で閉じる。開いている時間は約 '+Math.round(TIDE_OPEN_S/60)+' 分、干潮の前後に限られる。'+(nx?'<br>'+(crossingOpen?'いま開いている。閉じるまで約 ':'いま閉じている。開くまで約 ')+Math.ceil(nx.secs/60)+' 分。':'')+'</p>'
 show('潮の終着駅　 /　放棄から百年','探索手帳','<p>放棄されて百年。潮と緑に呑まれた駅で、九つの記憶を探す。２階の両端に手荷物受取所、３階の両端に搭乗待合室がある。矢印は次の目印の方向を示す。</p><p>車内へは１番線の先頭近くにある開いた扉から。ホーム南端の改札を出て右へ。左右の上り通路から３階へ進み、中央の階段を上ると海に出る。</p><p>記憶のほかにも歩ける場所がある。４階のスカイタウンと風の湯、そして南の空港島へ船で渡った先のフライトオブドリームズと第２ターミナルだ。</p>'+timetable+notes.map((n,i)=>'<details'+(found.has(i)?'':' open')+'><summary>'+(found.has(i)?'◆ '+n[2]:'◇ '+names[i])+'</summary>'+(found.has(i)?(i<7?'<img src="'+(i>>1)+'.png">':'')+'<p>'+n[3]+'</p>':'<p>未調査</p>')+'<p class="hint">ヒント：'+hints[i]+'</p></details>').join('')+'<p><span class="kb">'+['forward','left','back','right'].map(keyName).join(' ')+' で移動、'+keyName('run')+' で走る、'+keyName('jump')+' で跳ぶ、'+keyName('interact')+' で調べる。'+keyName('hud')+' で画面表示の切り替え。クリックで視点を固定、Esc で解除。矢印キーでも周囲を見渡せます。</span><span class="tc">左の円で移動、画面をなぞって視点変更。船は桟橋の「乗る」で乗り、「出航」で対岸へ。はしごはスティックの上下で段を移る。</span></p>')
 const close=document.createElement('button')
 close.className='closeJournal'
 close.setAttribute('aria-label','手帳を閉じる')
 close.textContent='×'
 close.onclick=()=>modal.close()
 modal.prepend(close)
 const credits=document.createElement('button')
 credits.type='button';credits.textContent='クレジットと免責'
 credits.onclick=()=>openCredits(journal)
 modal.append(credits)
 floorMap()
}
async function toggleFullscreen(){
 const tw=window.__TAURI__?.window?.getCurrentWindow?.()
 if(tw){
  try{await tw.setFullscreen(!(await tw.isFullscreen()))}catch(e){}
  return
 }
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen?.()
 }catch(e){}
}
function settingsDialog(){
 if(modal.open)return modal.close()
 const qLabels={low:'低',med:'標準',high:'高'}
 show('設定','環境設定',
  '<div class="settingRow"><label for="optVol">音量</label><input id="optVol" type="range" min="0" max="100" step="5" value="'+Math.round(settings.vol*100)+'"><output id="optVolOut">'+Math.round(settings.vol*100)+'%</output></div>'+
  '<div class="settingRow"><label for="optSens">視点感度</label><input id="optSens" type="range" min="40" max="250" step="10" value="'+Math.round(settings.sens*100)+'"><output id="optSensOut">'+settings.sens.toFixed(1)+'x</output></div>'+
  '<div class="settingRow"><label>描画品質</label><div class="seg">'+['low','med','high'].map(q=>'<button type="button" data-q="'+q+'" class="'+(settings.quality===q?'active':'')+'">'+qLabels[q]+'</button>').join('')+'</div></div>'+
  '<div class="settingRow kb"><label>キー操作</label><button type="button" id="optKeys">キー設定を変える</button></div>'+
  '<div class="settingRow"><label>表示モード</label><button type="button" id="optFull">全画面切替（F11）</button></div>'+
  '<div class="settingRow"><label>情報</label><button type="button" id="optCredits">クレジットと免責</button></div>'+
  '<div class="settingRow"><label>保存データ</label><span class="val">'+found.size+' / '+TOTAL+(ended?'（終章済）':'')+'</span></div>'+
  '<p class="hint">進行状況（発見した記憶と現在地）と設定は自動で保存されます。</p>'+
  '<p class="hint">描画 three.js（MIT、THREE-LICENSE に全文）／地図データ © OpenStreetMap contributors（ODbL）</p>'+
  '<div class="settingBtns"><button type="button" id="optReset" class="dangerBtn">最初からやり直す</button></div>',
  '探索に戻る'
 )
 const close=document.createElement('button')
 close.className='closeJournal';close.setAttribute('aria-label','設定を閉じる');close.textContent='×';close.onclick=()=>modal.close()
 modal.prepend(close)
 const volEl=$('#optVol'),volOut=$('#optVolOut')
 volEl.oninput=()=>{settings.vol=volEl.value/100;volOut.textContent=volEl.value+'%';AUDIO.setVolume(settings.vol);saveSettings()}
 const sensEl=$('#optSens'),sensOut=$('#optSensOut')
 sensEl.oninput=()=>{settings.sens=sensEl.value/100;sensOut.textContent=settings.sens.toFixed(1)+'x';saveSettings()}
 modal.querySelectorAll('[data-q]').forEach(btn=>btn.onclick=()=>{
  settings.quality=btn.dataset.q;setQuality(settings.quality);saveSettings()
  modal.querySelectorAll('[data-q]').forEach(b=>b.classList.toggle('active',b===btn))
 })
 $('#optFull').onclick=()=>{toggleFullscreen()}
 $('#optKeys').onclick=keysDialog
 $('#optCredits').onclick=()=>openCredits(settingsDialog)
 $('#optReset').onclick=()=>{
  show('確認','最初からやり直しますか？','<p>保存されている記憶（'+found.size+' / '+TOTAL+'）と現在地を消去し、駅のホームに戻ります。</p><div class="settingBtns"><button type="button" id="confirmReset" class="dangerBtn">消去してやり直す</button></div>','キャンセル',()=>{modal.close();settingsDialog()})
  $('#confirmReset').onclick=()=>{resetProgress();modal.close()}
 }
}
// Key settings: press a row, then the new key. Esc cancels the wait.
function keysDialog(){
 show('設定','キー設定',
  KEY_ACTIONS.map(([a,label])=>'<div class="settingRow"><label>'+label+'</label><button type="button" data-key="'+a+'">'+keyName(a)+'</button></div>').join('')+
  '<p class="hint">変えたい行を押してから、新しいキーを押してください。使用中のキーを選ぶと入れ替わります。矢印・Enter・Esc・Ctrl などは使えません。</p>'+
  '<div class="settingBtns"><button type="button" id="keysReset">初期設定に戻す</button></div>',
  '設定に戻る',()=>{modal.close();settingsDialog()})
 const done=()=>{settings.keys=keyBinds;saveSettings();keyLabels();keysDialog()}
 $('#keysReset').onclick=()=>{for(const a in keyBinds)delete keyBinds[a];done()}
 modal.querySelectorAll('[data-key]').forEach(btn=>btn.onclick=()=>{
  btn.textContent='キーを押してください'
  const stop=()=>{window.removeEventListener('keydown',wait,true);modal.removeEventListener('close',stop)}
  const wait=e=>{
   if(!btn.isConnected)return stop()
   e.preventDefault();e.stopPropagation()
   if(e.code==='Escape'){stop();btn.textContent=keyName(btn.dataset.key);return}
   if(e.repeat||KEY_RESERVED.test(e.code))return
   stop();setKeyBind(btn.dataset.key,e.code);done()
  }
  window.addEventListener('keydown',wait,true);modal.addEventListener('close',stop)
 })
}
// The key names shown on screen follow the bindings.
function keyLabels(){
 const move=['forward','left','back','right'].map(keyName),wasd=move.join(move.every(k=>k.length===1)?'':' ')
 $('#help .kb').textContent=wasd+'　移動　 /　マウス　視点　 /　'+keyName('run')+'　走る　 /　'+keyName('jump')+'　跳ぶ　 /　'+keyName('interact')+'　調べる　 /　'+keyName('hud')+'　表示'
 $('#book .kb').textContent='　'+keyName('book')
}
const kbd=a=>'<span class="kb">'+keyName(a)+'　</span>'
$('#book').onclick=journal;$('#settings').onclick=settingsDialog;$('#action').onclick=()=>boatKey()||read();$('#sail').onclick=startSail
// Touch jump button (shown only on coarse pointers, see index.html). Same one-shot flag as Space.
$('#jump').onpointerdown=e=>{e.preventDefault();jumpQ=true}
let x=-3.23,z=3.35,y=0,eyeY=y,yaw=.204,pitch=-.044,walk=0,joyX=0,joyY=0
if(camera.aspect<.8){z=5.5;yaw=.31}
let vx=0,vz=0,vy=0,airborne=false,jumpQ=false // vx/vz: eased ground velocity (m/s); vy: vertical velocity; jumpQ: Space pressed
const keys=new Set(),canvas=renderer.domElement
function clear(){keys.clear();joyX=joyY=0;$('#stick').style.transform=''}
window.onblur=clear
window.onkeydown=e=>{
 if(e.repeat)return
 const code=e.isTrusted?toDefaultCode(e.code):e.code
 if(code==='F11'){e.preventDefault();toggleFullscreen();return}
 if(code==='KeyM')return journal()
 if(modal.open)return
 if(code==='KeyH'){
  $('#hud').classList.toggle('quiet')
  return
 }
 if(code==='KeyQ'){startSail();return}
 if(ladder){ // on the ladder: each press is one rung; E is ignored
  if(code==='KeyW'||code==='KeyS')ladderStep(code==='KeyW'?1:-1)
  return
 }
 if(code==='KeyE')return boatKey()||read()
 if(code==='Space'){e.preventDefault();jumpQ=true}
 keys.add(code)
}
window.onkeyup=e=>keys.delete(e.isTrusted?toDefaultCode(e.code):e.code)
canvas.onclick=e=>{
 if(e.pointerType==='touch')return
 if(document.pointerLockElement)read()
 else canvas.requestPointerLock?.()?.catch(()=>{})
}
function look(dx,dy){
 if(modal.open)return
 const s=.0026*settings.sens
 yaw-=dx*s;pitch=Math.max(-1.44,Math.min(1.44,pitch-dy*s))
}
document.onmousemove=e=>{if(document.pointerLockElement)look(e.movementX,e.movementY)}
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{if(!document.pointerLockElement&&e.buttons)look(e.movementX*1.6,e.movementY*1.6)}
const pad=$('#pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 // Stick deflection: the vector length is the push strength (light < 0.9 walks, full >= 0.9 runs)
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
 if(Math.abs(Z-22)<2.26||Math.abs(Z-34)<2.26)return (Math.min(24,Math.floor((-17-X)/.8))+1)*.2
 }
 if(X<-37&&X>=-71&&Z>-8.6&&Z<64.6){
 if(y<2.5)return 0
 // Ramp to 4F, as wide as the visible steps (6 m). Its railings are walls (world-link.js incline), so the side drop is never crossed.
 if(X<-53&&Math.abs(Z-28)<3)return 5+(-53-X)*5/18
 return 5
 }
 if(X<-71&&X>-98.59&&(Math.abs(Z+1)<6.65||Math.abs(Z-57)<6.65))return y<2.5?0:5
 // Apron causeway (world-terminal.js): the door strip is always dry; the causeway and apron exist only while crossingOpen.
 if(X<=-98.59&&X>-99&&Z>-2.5&&Z<.5)return 0
 if(X<=-99&&X>-109.5&&Z>-2.5&&Z<.5)return crossingOpen?causewayTop(-X):undefined
 if(X<=-109.5&&X>-170&&Z>-42&&Z<20)return crossingOpen?CAUSEWAY_APRON:undefined
 if(X<-71&&X>=-89&&Z>6.4&&Z<49.6||X<-89&&X>-238.6&&Math.abs(Z-28)<6.65)return 10
 // Observation bath 風の湯 (world-bath.js): floor at 10 inside its footprint; its walls are solids.
 if(X<-89&&X>=-120&&Z>=34.5&&Z<49.5)return 10
 // Terminal 1 gates (world-t1-gates.js): connector and piers D, I at y 5; bus stairs and apron at y 0. Stair treads rise 0.2 m per 0.8 m run.
 if(X>=-70&&X<=-34&&Z>=64.6&&Z<66)return 5
 if(X>=-70&&X<=-54&&Z>=66&&Z<116||X>=-50&&X<=-34&&Z>=66&&Z<121)return 5
 if(X>=-62&&X<=-58&&Z>=116&&Z<136)return 5-.2*(Math.floor((Z-116)/.8)+1)
 if(X>=-46&&X<=-42&&Z>=121&&Z<141)return 5-.2*(Math.floor((Z-121)/.8)+1)
 if(X>=-70&&X<=-34&&Z>=121&&Z<150)return 0
 const t2=t2FloorAt(X,Z); if(t2!==undefined)return t2 // Terminal 2 interior (world-t2.js)
 return zaFloorAt(X,Z) // ZA001 ground floor and stage (world-za001.js)
}
// Boat: free movement on open water. Walking stays on land; the boat moves only where there is no land floor and no wall.
// Two docks, each with a land point (player stands) and a water point (boat moored).
const DOCKS=[{land:[-6.4,-40],water:[-8.4,-40]},{land:[14.4,-40],water:[16.4,-40]}]
const boat={on:false,x:-8.4,z:-40,mesh:new T.Group()}
// Hull: a flat-bottomed outline (wide stern, pointed bow) extruded 0.3 m up. Local +x is the bow.
const hullShape=new T.Shape().moveTo(-1.2,-.5).lineTo(.7,-.5).lineTo(1.4,0).lineTo(.7,.5).lineTo(-1.2,.5).closePath()
const hullGeo=new T.ExtrudeGeometry(hullShape,{depth:.3,bevelEnabled:false}).rotateX(-Math.PI/2)
const hull=new T.Mesh(hullGeo,new T.MeshStandardMaterial({color:0x3b2e22,roughness:.9}))
const cabin=new T.Mesh(new T.BoxGeometry(.9,.5,.7),new T.MeshStandardMaterial({color:0x2b3132,roughness:1}))
cabin.position.set(-.25,.55,0);hull.castShadow=cabin.castShadow=true
boat.mesh.add(hull,cabin)
// Hull bottom 0.1 m above the water plane (WATER_Y in world.js), so the boat floats
boat.mesh.position.set(boat.x,WATER_Y+.1,boat.z);scene.add(boat.mesh)
// Ladder keep-out: a moored hull (0.5 m half-width, quay-parallel) must stay clear of the rails, which end at x -7.2 and x 14.95.
function nearDock(X,Z){ return DOCKS.some(d=>Math.abs(Z-d.water[1])<3&&Math.abs(X-d.water[0])<3) }
// The apron (X -170..-109.5, Z -42..20, same extent as floor()) stays solid. The causeway strip (Z -3.5..1.5) blocks the boat only while its deck top is above the keel, so a submerged causeway leaves the channel open.
const BOAT_DRAFT=.3 // keel depth below the water surface (estimate)
// Track bed (world-track.js, soilRects box X 3.8..9.2, Z -77..1, top y 0): a raised ballast bed. It blocks the boat unless the keel (waterY - BOAT_DRAFT) clears its top.
// The tide never reaches that height (waterY max -0.475), so the bed is always dry for the boat.
const TRACK_BED_TOP=0
function trackBedBlocks(X,Z){ return X>3.8&&X<9.2&&Z>-77&&Z<1&&waterY-BOAT_DRAFT<TRACK_BED_TOP }
function boatBlocked(X,Z){
 return Math.abs(Z+40)<3&&(X>-7.75&&X<-6||X>14&&X<15.5)||(X>-170&&X<-109.5&&Z>-42&&Z<20)||(X>-109.5&&X<-98.5&&Z>-3.5&&Z<1.5&&causewayTop(-X)>waterY-BOAT_DRAFT)||t2BoatBlocked(X,Z)||trackBedBlocks(X,Z)
}
// Island ground (world-island.js, top ISLAND_GROUND_Y) is a solid for the boat: it can cross only while the water covers the ground top (waterY >= ISLAND_GROUND_Y).
// This one level is shared by grounding (boatNudge), sailing (floatsOn), stepping out (stepOutGrounded, islandWalkable) and reboarding (loop), so no tide height leaves the player with neither option.
function floatsOn(X,Z){ return !islandGroundAt(X,Z)||waterY>=ISLAND_GROUND_Y }
// On foot, the exposed island ground (top ISLAND_GROUND_Y) is walkable while the tide is below it. floor() stays unchanged, because boat physics reads undefined as water.
// Cells the walker must not stand on at island ground height: the track bed (raised, top y 0) and the apron/causeway strip (floor() when open, boatBlocked zones).
function boatOnlyZone(X,Z){ return X>3.8&&X<9.2&&Z>-77&&Z<1||X>-170&&X<-98.5&&Z>-42&&Z<20 }
function islandWalkable(X,Z){ return waterY<ISLAND_GROUND_Y&&floor(X,Z)===undefined&&!boatOnlyZone(X,Z)&&islandGroundAt(X,Z) }
function walkFloor(X,Z){ const g=floor(X,Z); return g!==undefined?g:islandWalkable(X,Z)?ISLAND_GROUND_Y:undefined }
// Step out of a grounded boat onto the exposed ground beside it (nearest spot 1.5-8 m away, clear of walls). The apron and causeway strip are boat-only ground, so a boat there may need the wider search. Returns false if no such spot exists.
function stepOutGrounded(){
 if(!boat.grounded||waterY>=ISLAND_GROUND_Y)return false
 for(let r=1.5;r<=8;r+=.5)for(let k=0;k<24;k++){
  const a=k*Math.PI/12,X=boat.x+Math.cos(a)*r,Z=boat.z+Math.sin(a)*r
  if(islandWalkable(X,Z)&&!wallBlocked(X,ISLAND_GROUND_Y,Z)){boat.on=false;x=X;z=Z;y=ISLAND_GROUND_Y;airborne=false;vx=vz=0;return true}
 }
 return false
}
// Hard solids for the boat: out of bounds, a floor (land or causeway deck), island ground the keel cannot clear, and walls. Zones in boatBlocked are not included.
// Sea bounds: |Z|<330, plus corridors south of it for the Flight of Dreams approach (ZA001 pier at Z≈512; world-za001.js)
// and, further south, for Terminal 2 (world-t2.js).
function seaBounds(X,Z){ return X>-440&&X<340&&(Math.abs(Z)<330||X>-20&&X<120&&Z>=330&&Z<560||X>-60&&X<200&&Z>=330&&Z<1180) }
function boatClear(X,Z){ return seaBounds(X,Z)&&floor(X,Z)===undefined&&floatsOn(X,Z)&&!walls.some(([a,b,c,d,lo,hi])=>X>a&&X<b&&Z>c&&Z<d&&lo<waterY+1.2&&hi>waterY) }
function onWater(X,Z){ return boatClear(X,Z)&&!boatBlocked(X,Z) }
// Train cars (world-train.js): four cars on the dock strip, centre z -12 - 19.6*car, aisle x -5.6 ±1.35, end walls at ±9.7 from the centre.
// Dock land point 0 (-6.4, -40) lies inside car 1. Inside a car the HUD shows the train, and the boat prompt appears only within 2.4 m of that land point (the west door opening in world-train.js).
function inTrain(X,Z){
 if(!(X>-6.95&&X<-4.25))return false
 for(let c=0;c<4;c++)if(Math.abs(Z-(-12-c*19.6))<9.8)return true
 return false
}
function dockHint(){
 if(!boat.on){ if(boat.grounded&&Math.hypot(x-boat.x,z-boat.z)<2.4)return '乗る'
  for(const d of DOCKS) if(Math.hypot(x-d.land[0],z-d.land[1])<2.4&&floor(x,z)===0)return '乗る'
  if(zaAtPier(x,z)&&zaBoatAtPier()&&zaDeckOK()||t2AtWaterStair(x,z)&&t2BoatInPool())return '乗る' }
 else{ if(boat.grounded&&waterY<ISLAND_GROUND_Y)return '陸へ降りる'
  for(const d of DOCKS) if(Math.hypot(boat.x-d.water[0],boat.z-d.water[1])<2.6)return boat.auto?'渡航中':'降りる（<span class="kb">'+keyName('sail')+'で</span><span class="gp">Bで</span>対岸へ）'
  if(zaBoatAtPier()&&zaDeckOK()||t2BoatInPool())return '上陸' }
 return ''
}
// Visible ladders. world-quay.js draws the rungs in dark concrete colours, and its batches are flushed before this file runs,
// so they read as a hint only. These meshes are added here: pale rails and rungs on the same spots, slightly larger than
// the quay ones (so no faces share a plane), with the rails rising 0.7 m above the walkway so the climb is easy to find.
const LADDER_RAIL_MAT=new T.MeshStandardMaterial({color:0x9aa39c,roughness:.6,metalness:.35})
const LADDER_RUNG_MAT=new T.MeshStandardMaterial({color:0xc4bca4,roughness:.55,metalness:.3})
const LADDER_RAIL_GEO=new T.BoxGeometry(.12,3.7,.08),LADDER_RUNG_GEO=new T.BoxGeometry(.22,.045,.72)
for(const L of LADDERS){
 const {cx,z}=L
 for(const dz of [-.35,.35]){const r=new T.Mesh(LADDER_RAIL_GEO,LADDER_RAIL_MAT);r.position.set(cx,-1.15,z+dz);scene.add(r)}
 for(let k=0;k<=12;k++){const g=new T.Mesh(LADDER_RUNG_GEO,LADDER_RUNG_MAT);g.position.set(cx,-k*LADDER_RUNG,z);scene.add(g)}
}
// Ladder climbing (replaces the teleport). ladder: {i: dock index, mode: 'board' | 'leave'}. y is on the rung grid (0 .. -3).
// While on a ladder the player moves only by rungs: S goes down, W goes up. Going up always reaches the walkway,
// so the player cannot be trapped on the ladder.
const LADDER_BOT=-3
let ladder=null,ladderArm=true // ladderArm: the touch stick has returned to centre, so the next push may step
// Apron causeway state. Open when the water falls to -2.15 or below; closed again when it reaches CAUSEWAY_LOW (-1.8), the lowest deck point.
let crossingOpen=false,retreatNoteUntil=0
function ladderStart(i,mode){
 const L=LADDERS[i]
 ladder={i,mode}
 x=L.cx;z=L.z;airborne=false;vx=vz=vy=0
 if(mode==='board')y=0
 else{ if(boat.on)boat.on=false; y=Math.max(LADDER_BOT,Math.min(0,Math.round((waterY+.4)/LADDER_RUNG)*LADDER_RUNG)) }
}
function ladderExit(){
 const L=LADDERS[ladder.i]
 x=L.land[0];z=L.land[1];y=0;airborne=false;vx=vz=0;ladder=null
}
function ladderStep(dir){ // dir +1 = up (W), -1 = down (S)
 const L=LADDERS[ladder.i]
 if(dir>0){
  if(y>=0){ ladderExit(); return }
  y=Math.min(0,Math.round((y+LADDER_RUNG)/LADDER_RUNG)*LADDER_RUNG)
  return
 }
 const ny=Math.max(LADDER_BOT,Math.round((y-LADDER_RUNG)/LADDER_RUNG)*LADDER_RUNG), deck=waterY+.4
 if(ladder.mode==='board'&&ny<=deck+.13){ // a rung within 0.13 m of the deck: step aboard
  const d=DOCKS[ladder.i]
  boat.on=true;boat.x=d.water[0];boat.z=d.water[1]
  x=boat.x;z=boat.z;y=deck;airborne=false;vx=vz=0;ladder=null
  return
 }
 y=ny
}
function boatKey(){
 if(boat.auto||ladder)return true
 if(boat.on&&stepOutGrounded())return true
 if(!boat.on&&boat.grounded&&Math.hypot(x-boat.x,z-boat.z)<2.4){boat.on=true;boat.grounded=false;x=boat.x;z=boat.z;y=ISLAND_GROUND_Y;airborne=false;vx=vz=0;return true}
 if(!boat.on){
  for(let i=0;i<DOCKS.length;i++){const d=DOCKS[i]; if(Math.hypot(x-d.land[0],z-d.land[1])<2.4&&floor(x,z)===0){ ladderStart(i,'board');return true }}
  // ZA001 pier: a step aboard, only while the deck is level with the stage (zaDeckOK)
  if(zaAtPier(x,z)&&zaBoatAtPier()&&zaDeckOK()){boat.on=true;x=boat.x;z=boat.z;y=waterY+.4;airborne=false;vx=vz=0;return true}
  if(t2AtWaterStair(x,z)&&t2BoatInPool()){boat.on=true;x=boat.x;z=boat.z;y=waterY+.4;airborne=false;vx=vz=0;return true}
  return false
 }
 for(let i=0;i<DOCKS.length;i++){const d=DOCKS[i]; if(Math.hypot(boat.x-d.water[0],boat.z-d.water[1])<2.6){ ladderStart(i,'leave');return true }}
 if(zaBoatAtPier()&&zaDeckOK()){x=ZA_PIER.land[0];z=ZA_PIER.land[1];y=ZA_STAGE_Y;boat.on=false;airborne=false;vx=vz=0;return true}
 if(t2BoatInPool()){const L=t2Landing();x=L.x;z=L.z;y=eyeY=L.y;boat.on=false;airborne=false;vx=vz=0;return true}
 return false
}
// ZA001 pier helpers (world-za001.js). The step needs the deck (waterY + .4) within .25 m of the stage top, so it works only near high tide.
function zaDeckOK(){ return Math.abs(waterY+.4-ZA_STAGE_Y)<=.25 }
function zaAtPier(X,Z){ return Math.hypot(X-ZA_PIER.land[0],Z-ZA_PIER.land[1])<2.4&&floor(X,Z)===ZA_STAGE_Y }
function zaBoatAtPier(){ return Math.hypot(boat.x-ZA_PIER.water[0],boat.z-ZA_PIER.water[1])<2.6 }
// Sailing: Q at a dock sends the boat along a fixed channel north of the quay to the other dock. Keys are ignored while sailing.
const CHANNEL_Z=-85
function startSail(){
 if(!boat.on||boat.auto)return
 const i=DOCKS.findIndex(d=>Math.hypot(boat.x-d.water[0],boat.z-d.water[1])<2.6)
 if(i<0)return
 const j=1-i
 boat.auto=[[DOCKS[i].water[0],CHANNEL_Z],[DOCKS[j].water[0],CHANNEL_Z],DOCKS[j].water.slice()]
}
function sailStep(dt){
 const t=boat.auto[0], dx=t[0]-boat.x, dz=t[1]-boat.z, d=Math.hypot(dx,dz), sp=4.5*dt
 if(d<=sp){ boat.x=t[0];boat.z=t[1];boat.auto.shift();if(!boat.auto.length)boat.auto=null }
 else { boat.x+=dx/d*sp; boat.z+=dz/d*sp; boat.heading=Math.atan2(-dz,dx) }
}
// Deck height under the player: afloat from the water surface, aground on the boat's grounded height (boatUpdate, mesh at ISLAND_GROUND_Y+.05).
function boatDeck(){ return boat.grounded?ISLAND_GROUND_Y+.35:waterY+.4 }
function boatStep(f,r,dt){
 if(boat.auto){ sailStep(dt); x=boat.x;z=boat.z;y=boatDeck();airborne=false;vx=vz=0; return }
 const m=Math.hypot(f,r)
 if(m>0){
  const dx=(r*cos(yaw)-f*sin(yaw))/m, dz=(-f*cos(yaw)-r*sin(yaw))/m, sp=2.6*Math.min(1,m)*dt
  const X=boat.x+dx*sp, Z=boat.z+dz*sp
  // A boat already inside a zone that closed around it may always move out: while it is not on water, any clear cell is allowed.
  const stuck=!onWater(boat.x,boat.z), can=(a,b)=>onWater(a,b)||stuck&&boatClear(a,b)
  if(can(X,Z)){boat.x=X;boat.z=Z}
  else if(can(X,boat.z))boat.x=X
  else if(can(boat.x,Z))boat.z=Z
 }
 x=boat.x;z=boat.z;y=boatDeck();airborne=false;vx=vz=0
}
// Aground: when the tide drops under a boat, it is either over exposed island ground or in a blocked zone on water.
// A boat over exposed ground stays where it lies (grounded); it is never moved across land. It floats again from where it lies when the tide rises.
// A boat afloat inside a blocked zone moves to the nearest water cell that it can reach through water only (seaPath).
// seaPath may leave a hemmed-in start (inside a wall or floor) through cells that still floatsOn, but never across land, and once it has reached a boatClear cell every later sample must be boatClear.
function seaPath(X0,Z0,X1,Z1){
 const n=Math.ceil(Math.hypot(X1-X0,Z1-Z0)/.25)
 let free=false
 for(let i=1;i<=n;i++){
  const t=i/n,X=X0+(X1-X0)*t,Z=Z0+(Z1-Z0)*t
  if(boatClear(X,Z))free=true
  else if(free||!seaBounds(X,Z)||!floatsOn(X,Z))return false
 }
 return true
}
function boatNudge(){
 boat.grounded=false
 if(floatsOn(boat.x,boat.z)&&!boatBlocked(boat.x,boat.z)&&floor(boat.x,boat.z)===undefined)return
 if(!floatsOn(boat.x,boat.z)){boat.grounded=true;return} // over exposed ground: stays put
 let best=null
 for(let r=.5;r<=6&&!best;r+=.5)for(let k=0;k<24&&!best;k++){
  const a=k*Math.PI/12,X=boat.x+Math.cos(a)*r,Z=boat.z+Math.sin(a)*r
  if(onWater(X,Z)&&seaPath(boat.x,boat.z,X,Z))best=[X,Z]
 }
 if(best){boat.x=best[0];boat.z=best[1];if(boat.on){x=boat.x;z=boat.z}}
 // No way out found: the boat stays afloat where it lies (grounded stays false over water); it is boardable and steerable out (boatStep).
}
function boatUpdate(now){
 boatNudge()
 boat.mesh.position.set(boat.x,boat.grounded?ISLAND_GROUND_Y+.05:waterY+.1+sin(now*.0017)*.025,boat.z)
 // Moored at a dock the hull is quay-parallel (long axis along z), so the bow cannot reach the ladder
 const parallel=!boat.auto&&nearDock(boat.x,boat.z)
 if(boat.on||parallel)boat.mesh.rotation.set(boat.on?sin(now*.0013)*.02:0,parallel?Math.PI/2:boat.auto&&boat.heading!=null?boat.heading:yaw+Math.PI/2,0,'YXZ')
}
// Wall grid: walls are bucketed into WALL_CELL m cells by their XZ box, so a test only reads the walls in the point's cell.
// The walls array is only pushed to (never edited in place), so walls added later are indexed on the next query.
const WALL_CELL=4,wallCells=new Map(),wallIndexed={n:0}
const wallKey=(cx,cz)=>(cx+32768)*65536+(cz+32768)
function wallIndex(){
 if(walls.length<wallIndexed.n){wallCells.clear();wallIndexed.n=0}
 for(let i=wallIndexed.n;i<walls.length;i++){
  const w=walls[i],[a,b,c,d]=w
  for(let cx=Math.floor(a/WALL_CELL);cx<=Math.floor(b/WALL_CELL);cx++)for(let cz=Math.floor(c/WALL_CELL);cz<=Math.floor(d/WALL_CELL);cz++){
   const k=wallKey(cx,cz),cell=wallCells.get(k)
   if(cell)cell.push(w);else wallCells.set(k,[w])
  }
 }
 wallIndexed.n=walls.length
}
// True when a walker standing at height Y (feet) at X,Z is blocked by a wall.
function wallBlocked(X,Y,Z){
 wallIndex()
 const cell=wallCells.get(wallKey(Math.floor(X/WALL_CELL),Math.floor(Z/WALL_CELL)))
 if(cell)for(const [a,b,c,d,lo,hi] of cell)if(X>a&&X<b&&Z>c&&Z<d&&Y+1.68>lo&&Y+.15<hi)return true
 return false
}
function move(X,Z){
 let doorNear=1e9
 for(let c=0;c<4;c++)for(const d of [-5,5])doorNear=Math.min(doorNear,Math.abs(Z-(-12-c*19.6+d)))
 if(Z<0 && X < -3.71 && X>-4.28 && doorNear>.5)return
 if(Z<0 && X>3.55 && X<9.45)return
 let Y=walkFloor(X,Z)
 // While airborne the 0.25 step limit is skipped; walls still block using the ground height under the target, so a jump cannot pass through them
 if(Y===undefined||(!airborne&&Math.abs(Y-y)>.25))return
 // Terminal 2: no jumping off an edge to a lower level, and no wading down the water stair past knee depth (going up is always allowed).
 if(t2Inside(x,z)){const g=floor(x,z);if(g!==undefined&&(airborne&&g-Y>.25||Y<g&&Y<waterY-.45))return}
 if(wallBlocked(X,Y,Z))return
 x=X;z=Z;if(!airborne)y=Y
}
function locationName(){
 if(ladder)return '岸壁のはしご'
 if(boat.on)return '海上（船上）'
 if(t2Inside(x,z)||x<-10&&z>990&&z<1060&&y>3)return '第２ターミナル（廃墟）'
 if(zaInside(x,z))return 'フライトオブドリームズ（内部）'
 if(zaInStage(x,z))return '船着き（フライトオブドリームズ）'
 // Terminal hall west of T1 (floor(): x -98.59..-71, z -8.6..64.6). Only inside that footprint does the domestic/international label apply.
 if(x<-71&&x>-98.59&&z>-8.6&&z<64.6&&y<7)return (z<28?'国内線':'国際線')+(y<2.5?'・手荷物受取所':'・搭乗待合室')
 // Apron, causeway and airfield outside the hall footprint: never a terminal label.
 if(x<-71&&y<7)return '空港エプロン'
 // Sky deck: x below -89 along z 21.35..34.65, at height 10 (floor(): the X < -89 band).
if(x<-89&&x>=-120&&z>=35&&z<49.5&&y>7)return '風の湯'
if(x<-89&&Math.abs(z-28)<6.65&&y>7)return 'スカイデッキ'
 // Brick street and lantern alley: x -89..-71 at height 10, away from the z 28 cross street.
if(x<-71&&x>=-89&&y>9&&Math.abs(z-28)>5)return z<28?'レンガ通り':'ちょうちん横丁'
 if(y>7)return 'スカイタウン'
 if(x<-37)return y>3?'第１ターミナル・出発':'第１ターミナル・到着'
 // Airport island (the apron, hotels and Terminal 2 are south of the plaza, z beyond about 60 m; plaza tiles end near z 42).
 if(z>60)return '空港島'
 if(z>14)return 'アクセスプラザ'
 if(z>8)return '改札口'
 // Train cars stand on the dock strip (inTrain). Checked first, so the car is never labelled as the dock.
 if(y<2.5&&inTrain(x,z))return 'ミュースカイ車内'
 // Open dock strip (floor(): x -7..-3.85, z -75..-3). The train body stands on this strip at the same height, so it is not labelled as inside the car.
 if(z<-3&&z>-75&&x>-7&&x<=-3.85)return '船着き'
 return x>9&&z<0?'３番線ホーム':'中部国際空港駅'
}
function guide(){
 let i=points.findIndex((_,j)=>!found.has(j))
 if(i<0)i=6
 let [a,,b]=points[i],label=names[i]
 if(i>=7){ // tide places: the causeway door while shut, otherwise straight to the find
  if(!crossingOpen){a=-98.2;b=-1;label='堤道の扉（干潮に開く）'}
 }
 else if(x<-71&&y<7){a=-67;b=z<28?-1:57;label='ロビーへ戻る'}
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
// Tide gauge: level bar (scale -3.125 .. -0.475, from world-water.js), rising or falling, minutes to the next low tide.
// Game time is the page clock (tideY uses performance.now()), so 1 game second = 1 real second.
const tideFill=$('#tideFill'),tideTxt=$('#tideTxt'),TIDE_MIN=-3.125,TIDE_MAX=-.475
const TIDE_SLACK_S=60 // within 60 s of a low or high the water is at slack (潮どまり); this window is an estimate
let tideShown=''
// Seconds the causeway is open in one tide cycle (estimate from the tide curve, threshold -2.15).
let TIDE_OPEN_S=0;for(let s=0;s<TIDE_PERIOD;s++)if(tideY(s)<=-2.15)TIDE_OPEN_S++
let nextCache={sec:-1,open:null,v:null}
// Next change of the apron causeway: {open: true when it opens next, secs} from the same thresholds as loop().
function tideNext(){
 const now=performance.now()/1000,sec=Math.floor(now)
 if(nextCache.sec===sec&&nextCache.open===crossingOpen)return nextCache.v
 let v=null
 for(let k=1;k<=TIDE_PERIOD;k++){
  const w=tideY(now+k)
  if(crossingOpen?w>=CAUSEWAY_LOW:w<=-2.15){v={open:!crossingOpen,secs:k};break}
 }
 nextCache={sec,open:crossingOpen,v}
 return v
}
function tideHUD(){
 const t=performance.now()/1000,ph=t%TIDE_PERIOD
 const rising=Math.sin(2*pi*t/TIDE_PERIOD)<0 // waterY = mean + amp*cos(...), so it rises when the sine is negative
 const toLow=(TIDE_PERIOD/2-ph+TIDE_PERIOD)%TIDE_PERIOD
 const mins=Math.max(1,Math.ceil(toLow/60))
 const dLow=Math.min(toLow,TIDE_PERIOD-toLow),dHigh=Math.min(ph,TIDE_PERIOD-ph) // seconds from the nearest low / high
 const lvl='潮位 '+waterY.toFixed(2)+'（推定）　'
 let s=dLow<=TIDE_SLACK_S?lvl+'干潮\n潮どまり（推定）'
  :dHigh<=TIDE_SLACK_S?lvl+'満潮\n潮どまり（推定）'
  :lvl+(rising?'上げ潮':'下げ潮')+'\n干潮まで約 '+mins+' 分'
 const nx=tideNext() // next opening or closing of the causeway
 if(nx)s+='\n堤道（エプロン）'+(nx.open?'が開くまで約 ':'が閉じるまで約 ')+Math.ceil(nx.secs/60)+' 分'
 // Warning while the causeway is still open and the water is rising toward it (last ~0.5 m before it closes)
 if(crossingOpen&&waterY>=-2.3&&rising)s+='\n潮が満ちてくる。桟橋から戻ること'
 if(performance.now()<retreatNoteUntil)s+='\n潮が満ちた。扉まで戻された'
 if(performance.now()<floodNoteUntil)s+='\n潮が満ちた。船に戻された'
 else if(!boat.on&&!ladder&&waterY>ISLAND_GROUND_Y-.6&&floor(x,z)===undefined&&islandGroundAt(x,z))s+='\n潮が満ちてくる。船に戻ること'
 if(s!==tideShown){tideShown=s;tideTxt.textContent=s}
 tideFill.style.height=(Math.max(0,Math.min(1,(waterY-TIDE_MIN)/(TIDE_MAX-TIDE_MIN)))*100).toFixed(1)+'%'
}
let last=performance.now(),actLabel='',floodNoteUntil=0
function loop(now){
 const dt=Math.min(.1,(now-last)*.001);last=now
 // Tide: move the water surface and shoreline foam to the current tide height (game time from the page clock)
 waterY=tideY(performance.now()/1000);water.position.y=waterY;for(const f of foams)f.position.y=waterY+.02
 const wasOpen=crossingOpen
 if(!crossingOpen&&waterY<=-2.15)crossingOpen=true
 else if(crossingOpen&&waterY>=CAUSEWAY_LOW)crossingOpen=false
 // Closing under the player: a player standing on the gated causeway or apron is carried back to the hall door, so the tide cannot trap them.
 if(wasOpen&&!crossingOpen&&!ladder&&!boat.on&&walkFloor(x,z)===undefined&&!islandGroundAt(x,z)){
 x=-98.2;z=-1;y=0;eyeY=y;airborne=false;vx=vz=vy=0
 retreatNoteUntil=performance.now()+6000
 }
 tideHUD()
 // Tide over the exposed ground while on foot: the player is put back in the boat, which floats again from waterY ISLAND_GROUND_Y (boatNudge).
 if(!boat.on&&!ladder&&waterY>=ISLAND_GROUND_Y&&floor(x,z)===undefined&&islandGroundAt(x,z)){boat.on=true;boat.grounded=false;x=boat.x;z=boat.z;y=waterY+.4;airborne=false;vx=vz=0;floodNoteUntil=performance.now()+6000}
 if(modal.open){clear();jumpQ=false;vx=vz=0;if(document.pointerLockElement)document.exitPointerLock();requestAnimationFrame(loop);return}
 const key=k=>Number(keys.has(k))
 yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*1.9
 pitch=Math.min(1.44,Math.max(-1.44,pitch+(key('ArrowUp')-key('ArrowDown'))*dt))
 let f=key('KeyW')-key('KeyS')-joyY,r=key('KeyD')-key('KeyA')+joyX
 // Target speed (walk 3.1 / run 6 m/s) in the input direction; the real velocity eases toward it for weighted start and stop
 // Run with Shift, or with a full stick push (length >= 0.9); a light push walks at a speed proportional to the push
 let goal=(key('ShiftLeft')||key('ShiftRight')||Math.hypot(joyX,joyY)>=.9?6:3.1)/Math.max(1,Math.hypot(f,r))*t2Slow(x,z)
 let ease=Math.min(1,dt*10)
 vx+=((r*cos(yaw)-f*sin(yaw))*goal-vx)*ease
 vz+=((-f*cos(yaw)-r*sin(yaw))*goal-vz)*ease
 // Jump: a Space press starts a jump only when on the ground
 if(jumpQ&&!airborne&&!boat.on&&!ladder){vy=5.2;airborne=true}
 jumpQ=false
 let dx=vx*dt,dz=vz*dt
 if(ladder){ // touch: one rung per stick push; the stick must return to centre before the next push
 if(Math.abs(joyY)<.5)ladderArm=true
 else if(ladderArm){ladderArm=false;ladderStep(joyY<0?1:-1)}
 }
 if(ladder){dx=dz=0;vx=vz=0;airborne=false} // on the ladder: no walking, rungs only
 else if(boat.on)boatStep(f,r,dt);else for(let i=0;i<4;i++){move(x+dx/4,z);move(x,z+dz/4)}
 // Vertical step: gravity while airborne; land (snap to floor, vy=0) when the next step would reach the floor
 if(airborne){
 vy-=18*dt
 const ny=y+vy*dt,g=walkFloor(x,z)
 if(g===undefined||(vy<=0&&ny<=g)){y=g??y;vy=0;airborne=false}
 else y=ny
 }
 eyeY+=(y-eyeY)*Math.min(1,dt*8) // camera eye height eases toward the real floor height
 walk+=Math.hypot(dx,dz)*2.8
 if(walk>=6&&!document.body.classList.contains('walked'))document.body.classList.add('walked')
 const bob=Math.min(1.4,Math.hypot(vx,vz)/3.1) // head bob amplitude scales with speed (0 when still)
 boatUpdate(now)
 window.eyeH=(window.eyeH??1.63)+((inTrain(x,z)&&y<.5&&!boat.on?1.55:1.63)-(window.eyeH??1.63))*Math.min(1,dt*6);camera.position.set(x,Math.min(eyeY+window.eyeH+sin(walk)*.028*bob,boat.on?t2Duck(x,z):1e9),z);camera.rotation.set(pitch,yaw,0,'YXZ')
 if(Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>14)shadows(x,z)
 water.material.uniforms.time.value=now*.00058;atmo.update(now,camera)
 near=-1
 crystals.forEach((a,i)=>{
 a.rotation.y=now*.001;a.position.y=points[i][1]+sin(now*.002+i)*.048
 if(a.visible&&Math.hypot(a.position.x-x,a.position.y-y-1.63,a.position.z-z)<2.65&&(!(i===2||i===3)||x<-4))near=i
 })
 // Action button: the E key label is hidden on touch (.kb); on the ladder the hint names the stick instead.
 const dh=near<0?dockHint():''
 let label=''
 if(ladder)label='<span class="kb">'+keyName('forward')+' / '+keyName('back')+'　段を移動</span><span class="tc">スティックで段を移動</span><span class="gp">左スティックで段を移動</span>'
 else if(near>=0)label=kbd('interact')+'<span class="gp">X　</span>'+(found.size===TOTAL?'録音機を再生':notes[near][2])
 else if(dh)label=kbd('interact')+'<span class="gp">X　</span>'+dh
 else if(!boat.on&&t2NearBoard(x,z))label=kbd('interact')+'<span class="gp">X　</span>破れた出発案内板'
 if(label!==actLabel){actLabel=label;$('#action').innerHTML=label}
 $('#action').hidden=!label
 // Sail button (touch): shown when the moored boat can cross to the other dock.
 $('#sail').hidden=!(boat.on&&!boat.auto&&DOCKS.some(d=>Math.hypot(boat.x-d.water[0],boat.z-d.water[1])<2.6))
 $('#name').textContent=locationName();guide()
 renderer.render(scene,camera);requestAnimationFrame(loop)
}
loadSettings();keyLabels();loadProgress();update();requestAnimationFrame(loop)
window.addEventListener('pagehide',saveProgress)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveProgress()})

function floorMap(){
 const map=texture(1200,750,c=>{
  c.scale(3,3)
  const ink='#294847',gold='#96551f'
  function label(text,x,y,size=11,color=ink){
   c.fillStyle=color;c.font='500 '+size+'px sans-serif';c.fillText(text,x,y)
  }
  c.fillStyle='#d1d4c5';c.fillRect(0,0,400,250)
  c.strokeStyle='#5f77651c'
  for(let i=0;i<400;i+=16){
   c.beginPath();c.moveTo(i,0);c.lineTo(i,250);c.moveTo(0,i);c.lineTo(400,i);c.stroke()
  }
  // South island (概略・推定の作図): the station plan ends near z 65, so beyond the terminal the sheet switches to
  // the south island, where Flight of Dreams (ZA_CX, ZA_CZ) and Terminal 2 (t2W) stand.
  if(z>70){
   const SX=a=>20+(a+120)*1.13
   // z 60..560 at 0.26 px/m, a slip for the empty open sea (560..960), then z 960..1180 at 0.28 px/m.
   const SZ=b=>b<=560?30+(b-60)*.26:b<=960?160+(b-560)*.0225:169+(b-960)*.28
   const box=(a,b,u,v,color='#faf3de')=>{
    c.fillStyle=color;c.strokeStyle='#6e8276'
    c.fillRect(SX(a),SZ(b),SX(u)-SX(a),SZ(v)-SZ(b));c.strokeRect(SX(a),SZ(b),SX(u)-SX(a),SZ(v)-SZ(b))
   }
   label('空港島　南側（概略）',14,18,11);label('↑ N',358,18,12)
   box(-71,60,-34,150) // Terminal 1 piers (the station plan covers the terminal itself)
   label('第１ターミナル',SX(-70),SZ(150)+10,9)
   // Boat channels (seaBounds): south along the island, then out to each ruin.
   c.setLineDash([4,3]);c.strokeStyle='#6e8276';c.lineWidth=1
   c.strokeRect(SX(-20),SZ(330),SX(120)-SX(-20),SZ(560)-SZ(330))
   c.strokeRect(SX(-60),SZ(960),SX(200)-SX(-60),SZ(1180)-SZ(960))
   c.setLineDash([])
   label('船の通り道',SX(-18),SZ(330)+11,8,'#6e8276')
   box(ZA_CX-31,ZA_CZ-31,ZA_CX+32,ZA_CZ+31,'#e1cfac')
   label('フライトオブドリームズ',SX(ZA_CX-31),SZ(ZA_CZ-31)-4,8)
   const cor=[t2W(-10.35,0),t2W(10.35,0),t2W(10.35,T2_VN),t2W(-10.35,T2_VN)]
   box(Math.min(...cor.map(p=>p[0])),Math.min(...cor.map(p=>p[1])),Math.max(...cor.map(p=>p[0])),Math.max(...cor.map(p=>p[1])))
   label('第２ターミナル',SX(-27),SZ(1077)+11,8)
   // The slip where the open sea is left out.
   c.setLineDash([2,3]);c.strokeStyle='#6e827699';c.beginPath();c.moveTo(14,164.5);c.lineTo(386,164.5);c.stroke();c.setLineDash([])
   label('≈',196,167,10,'#6e8276')
   label('● 現在地',14,244,10,ink)
   c.translate(SX(x),SZ(z));c.rotate(-yaw);c.fillStyle=ink;c.strokeStyle='white';c.lineWidth=1.5
   c.beginPath();c.moveTo(0,-9);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fill();c.stroke()
   return
  }
  // Keep the long deck and track ends condensed without moving the player off the plan.
  const X=a=>a<-89?54+(a+89)*.29:276+a*2.5
  const Z=b=>b<-16?73+(b+16)*.99:105+b*2
  function area(a,b,u,v,color='#faf3de'){
   c.fillStyle=color;c.fillRect(X(a),Z(b),X(u)-X(a),Z(v)-Z(b))
   c.strokeStyle='#6e8276';c.strokeRect(X(a),Z(b),X(u)-X(a),Z(v)-Z(b))
  }
  area(-239,21,-89,35)
  area(-170,-42,-99,20,'#dedfcf') // apron (open only at low tide)
  area(-109.5,-2.5,-99,.5,'#c9c3ad') // apron causeway
  for(let b of [-8,50])area(-99,b,-71,b+14)
  area(-89,6,-71,50,'#e1cfac')
  area(-71,-9,-37,65)
  for(let b of [19,25,31])area(-37,b,-17,b+6,b===25?'#faf3de':'#e1cfac')
  area(-17,14,17,42)
  area(-7,0,15,14)
  area(-4,-78,4,0);area(9,-78,15,0)
  for(let i=0;i<4;i++)area(-7,-75+18*i,-4,-57+18*i,ink)
  label('↑ N',15,24,13);label('名鉄空港線',181,29)
  label('ミュースカイ',176,51);label('１・２番線',319,38);label('３番線',319,59)
  label('改札',320,126);label('アクセスプラザ',262,210)
  label('第１ターミナル',89,73,12)
  label('２階 到着',112,184);label('３階 出発',112,201)
  label('４階',64,151);label('デッキ',10,165)
  label('国内線',9,103);label('国際線',9,218)
  label('● 未調査',14,53,11,gold);label('▲ 現在地',14,70,11,ink)
  points.forEach(([a,,b],i)=>{
   if(found.has(i)&&!(i===6&&found.size===TOTAL&&!ended))return
   c.fillStyle=gold;c.beginPath();c.arc(X(a),Z(b),3.25,0,pi*2);c.fill()
   c.strokeStyle='#fff8da';c.stroke()
  })
  c.translate(X(x),Z(z));c.rotate(-yaw);c.fillStyle=ink;c.strokeStyle='white';c.lineWidth=1.5
  c.beginPath();c.moveTo(0,-9);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fill();c.stroke()
 })
 map.image.style.width='100%';map.image.setAttribute('aria-label','探索地図　現在地 '+locationName())
 modal.querySelector('h2').after(map.image);map.dispose()
}
