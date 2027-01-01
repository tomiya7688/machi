// Credits and disclaimer screen. Opened from the settings dialog and the journal (game.js).
// Uses show() and modal from game.js; both are global at call time.
const THREE_LICENSE="The MIT License\n\nCopyright © 2010-2024 three.js authors\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in\nall copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN\nTHE SOFTWARE.\n"
function creditsEsc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
// back: the dialog to return to (game.js settingsDialog or journal). Closing first lets it reopen.
function openCredits(back){
 const done=()=>{modal.close();if(back)back()}
 show('クレジット　／　免責','作品の情報と使用素材',
  '<p><b>免責</b></p>'+
  '<p>本作は非公式の作品です。本文や画面に名前が現れる空港の運営会社、鉄道事業者、航空機メーカーとは、提携・公認・後援の関係はなく、いずれからも承認を受けていません。</p>'+
  '<p><b>使用しているライブラリ</b></p>'+
  '<p>three.js（MIT License）<br>Copyright © 2010-2024 three.js authors</p>'+
  '<div style="white-space:pre-wrap;font-size:12px;line-height:1.5;letter-spacing:0;max-height:40vh;overflow:auto;background:#1c2a2c12;padding:8px 10px;margin:6px 0">'+creditsEsc(THREE_LICENSE)+'</div>'+
  '<p><b>地図データ</b></p>'+
  '<p>地図データ © OpenStreetMap contributors<br>島や建物の形の一部は OpenStreetMap のデータから座標を取り出して作成しています。<br>ライセンス：Open Database License (ODbL)<br>著作権表示：https://www.openstreetmap.org/copyright</p>',
  '戻る',done)
}
