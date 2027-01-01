// Gamepad input (Standard mapping). Loaded after game.js, so it can use game.js's top-level bindings (modal, joyX, joyY, look).
// Every frame it reads navigator.getGamepads() and feeds the inputs the keyboard and touch already use, so the rules stay in game.js:
//  - held keys (D-pad, LT / L3 to run) are sent as keydown / keyup on window, which game.js's onkeydown / onkeyup handle;
//  - single presses (A jump, X interact, Y notebook, B sail, Back hide HUD) are one keydown + keyup pair;
//  - the left stick sets joyX / joyY, the same variables the touch stick uses (walk, run, and ladder steps);
//  - the right stick calls look(), so it follows the sensitivity setting like the mouse does.
// In a dialog, the D-pad and left stick move focus, A presses the focused control, the range sliders step with left / right,
// B or Start closes the dialog. Buttons: A jump, X interact (boats and ladders too), Y notebook, B sail, Start settings, Back hide HUD.
(function(){
 if(!navigator.getGamepads)return
 const DEAD=.18 // stick dead zone
 const LOOK=2 // look speed in rad/s at sensitivity 1 (settings.sens scales it inside look())
 const prev=new Array(17).fill(false) // button states of the last frame, for press edges
 const held=new Set() // key codes currently sent as down
 const nav={} // dialog navigation: next time each direction fires (repeat)
 let stickOn=false, lastT=performance.now()

 function dz(v){v=v||0;return Math.abs(v)<DEAD?0:(v-Math.sign(v)*DEAD)/(1-DEAD)}
 function firstPad(){
  for(const g of navigator.getGamepads()||[])if(g&&g.connected)return g
  return null
 }
 function key(type,code){window.dispatchEvent(new KeyboardEvent(type,{code,key:code}))}
 function tap(code){key('keydown',code);key('keyup',code)}
 // Makes the held set match want: sends keydown for new codes and keyup for codes no longer wanted.
 function setHeld(want){
  for(const c of [...held])if(!want.has(c)){held.delete(c);key('keyup',c)}
  for(const c of want)if(!held.has(c)){held.add(c);key('keydown',c)}
 }
 function focusables(){
  return [...modal.querySelectorAll('button,input,summary,select,textarea,a[href]')].filter(el=>!el.disabled&&el.getClientRects().length)
 }
 function moveFocus(d){
  const list=focusables()
  if(!list.length)return
  const i=list.indexOf(document.activeElement)
  list[i<0?(d>0?0:list.length-1):Math.max(0,Math.min(list.length-1,i+d))].focus()
 }
 // Left / right on a range slider changes its value (the game listens for input); returns false when the focus is not a slider.
 function nudge(d){
  const el=document.activeElement
  if(!el||el.type!=='range')return false
  d>0?el.stepUp():el.stepDown()
  el.dispatchEvent(new Event('input',{bubbles:true}))
  return true
 }
 function activate(){
  const el=document.activeElement
  if(el&&modal.contains(el)&&el.type!=='range')el.click()
 }
 function reset(){
  setHeld(new Set())
  if(stickOn){joyX=joyY=0;stickOn=false}
  prev.fill(false)
  for(const k in nav)delete nav[k]
 }

 function tick(now){
  requestAnimationFrame(tick)
  const dt=Math.min(.1,(now-lastT)/1000)
  lastT=now
  const g=firstPad()
  if(!g){reset();return}
  const b=i=>!!(g.buttons[i]&&g.buttons[i].pressed)
  const edge=i=>b(i)&&!prev[i]
  const lx=dz(g.axes[0]),ly=dz(g.axes[1]),rx=dz(g.axes[2]),ry=dz(g.axes[3])
  // Any pad input marks the pad as the last device used, so the on-screen hints show pad labels (body.padmode, see index.html).
  if(lx||ly||rx||ry||g.buttons.some(x=>x&&x.pressed))document.body.classList.add('padmode')

  if(modal.open){
   setHeld(new Set()) // no walking while a dialog is open
   if(stickOn){joyX=joyY=0;stickOn=false}
   if(!modal.contains(document.activeElement))focusables()[0]?.focus()
   const dirs={up:b(12)||ly<-.5,down:b(13)||ly>.5,left:b(14)||lx<-.5,right:b(15)||lx>.5}
   const fire={
    up:()=>moveFocus(-1),down:()=>moveFocus(1),
    left:()=>nudge(-1)||moveFocus(-1),right:()=>nudge(1)||moveFocus(1)
   }
   for(const k in dirs){
    if(!dirs[k]){delete nav[k];continue}
    // First push moves at once, then repeats after a short hold.
    if(nav[k]===undefined){fire[k]();nav[k]=now+400}
    else if(now>=nav[k]){fire[k]();nav[k]=now+120}
   }
   if(edge(0))activate()
   if(edge(1)||edge(9))modal.close()
   if(edge(3))tap('KeyM') // the notebook key closes the journal, as it does on the keyboard
  }else{
   for(const k in nav)delete nav[k]
   // Left stick: the touch stick's variables (joyY is negative when pushed forward). Light push walks, full push runs.
   if(lx||ly||stickOn){joyX=lx;joyY=ly;stickOn=!!(lx||ly)}
   // Right stick: look(dx, dy) scales by settings.sens, the same as the mouse. Pushing right turns right, pushing down looks down.
   if(rx||ry){const k=dt*LOOK/.0026;look(rx*k,ry*k)}
   const want=new Set()
   if(b(12))want.add('KeyW')
   if(b(13))want.add('KeyS') // on a ladder each press is one rung (game.js)
   if(b(14))want.add('KeyA')
   if(b(15))want.add('KeyD')
   if(b(6)||b(10))want.add('ShiftLeft') // LT or L3: run
   setHeld(want)
   if(edge(0))tap('Space') // A: jump
   if(edge(2))tap('KeyE') // X: interact (notes, boats, ladders)
   if(edge(3))tap('KeyM') // Y: notebook
   if(edge(1))tap('KeyQ') // B: sail from a dock
   if(edge(8))tap('KeyH') // Back: hide the HUD
   if(edge(9))document.querySelector('#settings').click() // Start: settings
  }
  for(let i=0;i<prev.length;i++)prev[i]=b(i)
 }

 // A press with the keyboard or mouse switches the hints back to keyboard labels. Our own synthetic events have isTrusted false.
 const untrusted=e=>{if(e.isTrusted)document.body.classList.remove('padmode')}
 window.addEventListener('keydown',untrusted,true)
 window.addEventListener('pointerdown',untrusted,true)
 window.addEventListener('blur',reset)
 requestAnimationFrame(tick)
})()
