// Startup and runtime guards. Explains failures in Japanese on the loading screen instead of leaving it spinning,
// recovers the message when the WebGL context is lost, and pauses the game while the window is hidden.
// Loaded as a plain script before the loader in index.html; the loader calls BootGuard.hasWebGL2, fail and ready.
(function(){
 var screen=document.getElementById('ldScreen'),msg=document.getElementById('ldMsg'),err=document.getElementById('ldErr')
 var loading=true,failed=false,paused=false,lostTimer=0,notice=null,pauseEl=null

 var MSG={
  webgl2:'この環境では WebGL 2 を使えないため、島を描けません。WebGL 2 が有効なブラウザ（最新の Chrome、Edge、Firefox、Safari など）で開いてください。',
  reload:'ページを再読み込みしてください。それでも直らないときは、別のブラウザで開いてください。'
 }

 // Styles for the notice and pause plates, so index.html only needs the script tag.
 var style=document.createElement('style')
 style.textContent='#bgNotice{position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:65;max-width:min(560px,90vw);padding:12px 20px;background:#0f2326ee;border:1px solid #e9d6a066;color:#e2cf99;font:14px/1.8 "Yu Mincho","Noto Serif CJK JP",serif;letter-spacing:.08em;text-align:center}'
  +'#bgPause{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0d181bd9;color:#e4dfc6;font:16px "Yu Mincho","Noto Serif CJK JP",serif;letter-spacing:.16em;cursor:pointer}'
  +'#bgPause small{color:#97a8a2;font-size:13px;letter-spacing:.1em}'
 document.head.appendChild(style)

 function hasWebGL2(){
  try{
   var c=document.createElement('canvas'),gl=c.getContext('webgl2')
   if(!gl)return false
   // Release the probe context at once so it does not count against the game's own.
   var ext=gl.getExtension('WEBGL_lose_context');if(ext)ext.loseContext()
   return true
  }catch(e){return false}
 }

 // Shows the startup failure on the loading screen. Only the first failure is kept, and only before the game is ready.
 function fail(text){
  if(!loading||failed)return
  failed=true
  if(msg)msg.hidden=true
  if(err){err.hidden=false;err.textContent=text}
  if(screen){screen.classList.remove('done');screen.style.display='flex'}
 }

 // Called once the first frame is due. A failure that came first keeps the loader stopped and the message on screen.
 function ready(){if(!failed)loading=false}

 function showNotice(text){
  if(!notice){notice=document.createElement('div');notice.id='bgNotice';notice.setAttribute('role','status');document.body.appendChild(notice)}
  notice.textContent=text
  notice.hidden=false
 }
 function hideNotice(){if(notice)notice.hidden=true}

 window.addEventListener('error',function(e){
  if(!loading)return
  var m=String(e.message||'')
  fail(/webgl/i.test(m)?MSG.webgl2:'描画の準備中にエラーが起きました（'+m+'）。'+MSG.reload)
 })
 window.addEventListener('unhandledrejection',function(e){
  if(!loading)return
  var r=e.reason,m=String(r&&r.message?r.message:r)
  fail('描画の準備中に未処理のエラーが起きました（'+m+'）。'+MSG.reload)
 })

 // WebGL context lost: three.js keeps the context restorable; show a notice until it comes back, then clear it.
 document.addEventListener('webglcontextlost',function(e){
  e.preventDefault()
  showNotice('画面の描画が一時的に止まりました。自動で戻るまで、しばらくお待ちください。')
  clearTimeout(lostTimer)
  lostTimer=setTimeout(function(){showNotice('描画が戻りません。'+MSG.reload)},15000)
 },true)
 document.addEventListener('webglcontextrestored',function(){
  clearTimeout(lostTimer)
  hideNotice()
 },true)

 // Pause: while the window is hidden the game is suspended (the loop is frame-driven and audio.js suspends the sound).
 // On return a plate waits for a click, so the game never resumes on its own. Input is blocked while paused.
 var BLOCKED=['keydown','keyup','keypress','pointerdown','pointerup','pointermove','mousedown','mouseup','mousemove','wheel','touchstart','touchmove','touchend','contextmenu']
 function blockInput(e){
  if(!paused)return
  if(pauseEl&&pauseEl.contains(e.target))return
  e.stopImmediatePropagation()
  if(e.cancelable&&e.type!=='keyup')e.preventDefault()
 }
 BLOCKED.forEach(function(t){window.addEventListener(t,blockInput,true)})

 function pauseGame(){
  if(paused)return
  paused=true
  // Clears held keys and the joystick (game.js clears them on window blur), so nothing keeps moving after resume.
  window.dispatchEvent(new Event('blur'))
  if(document.pointerLockElement)document.exitPointerLock()
 }
 function showPausePlate(){
  if(pauseEl)return
  pauseEl=document.createElement('div')
  pauseEl.id='bgPause'
  pauseEl.setAttribute('role','dialog')
  pauseEl.innerHTML='<div>一時停止中</div><small>ウィンドウが隠れたため止めました。クリックすると再開します。</small>'
  pauseEl.addEventListener('click',function(){
   paused=false
   pauseEl.remove();pauseEl=null
  })
  document.body.appendChild(pauseEl)
 }

 document.addEventListener('visibilitychange',function(){
  if(loading)return
  if(document.hidden){pauseGame();return}
  if(paused)showPausePlate()
 })

 window.BootGuard={MSG:MSG,hasWebGL2:hasWebGL2,fail:fail,failed:function(){return failed},ready:ready,isPaused:function(){return paused}}
})()
