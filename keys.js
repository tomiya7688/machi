// Key bindings. game.js keeps testing the default codes; a rebound physical key is translated to the default code of its
// action (toDefaultCode). Gamepad events are synthetic and already use the default codes, so they are not translated.
const KEY_ACTIONS=[['forward','前へ','KeyW'],['back','後ろへ','KeyS'],['left','左へ','KeyA'],['right','右へ','KeyD'],
 ['run','走る','ShiftLeft'],['jump','跳ぶ','Space'],['interact','調べる','KeyE'],['sail','出航','KeyQ'],['book','手帳','KeyM'],['hud','画面表示','KeyH']]
// Keys with a fixed use (menus, looking around, full screen).
const KEY_RESERVED=/^(Escape|Tab|Enter|NumpadEnter|Arrow|F\d|Meta|Control|Alt|OS|ContextMenu)|^$/
const keyBinds={} // action -> code, only where it differs from the default
const keyBound=a=>keyBinds[a]||KEY_ACTIONS.find(k=>k[0]===a)[2]
const keyName=a=>keyBound(a).replace(/^(Key|Digit)/,'').replace(/^ShiftLeft$/,'Shift').replace(/^ShiftRight$/,'右Shift').replace(/^Numpad/,'テンキー')
function toDefaultCode(code){
 const hit=KEY_ACTIONS.find(([a])=>keyBound(a)===code)
 if(hit)return hit[2]
 if(code==='ShiftRight'&&!keyBinds.run)return code
 return KEY_ACTIONS.some(k=>k[2]===code)?'':code // a default key whose action moved elsewhere does nothing
}
// Gives action `a` the key `code`. An action that already had that key takes the old one, so no two share a key.
function setKeyBind(a,code){
 const old=keyBound(a),other=KEY_ACTIONS.find(([b])=>b!==a&&keyBound(b)===code)
 const put=(b,c)=>{if(c===KEY_ACTIONS.find(k=>k[0]===b)[2])delete keyBinds[b];else keyBinds[b]=c}
 put(a,code);if(other)put(other[0],old)
}
// Restores saved bindings; anything unknown, reserved or doubled is dropped.
function loadKeyBinds(saved){
 for(const [a] of KEY_ACTIONS){const c=saved&&saved[a];if(typeof c==='string'&&!KEY_RESERVED.test(c))setKeyBind(a,c)}
}
