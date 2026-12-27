#!/bin/sh
# 將 src/ 內的原始碼合併成單一 index.html
python3 - <<'PY'
s=open('src/shell.html',encoding='utf-8').read()
js=''.join(open('src/'+f,encoding='utf-8').read()+'\n' for f in ['data.js','bf.js','portraits.js','events.js','engine.js','battle.js','ui.js'])
js=js.replace("if(typeof module!=='undefined') module.exports={};","")
s=s.replace('<script>/*DATA*/</script>','<script>\n'+js+'</script>')
open('index.html','w',encoding='utf-8').write(s)
PY
