python3 - <<'PY'
s=open('shell.html').read()
js=''.join(open(f).read()+'\n' for f in ['data.js','bf.js','portraits.js','events.js','engine.js','battle.js','ui.js'])
js=js.replace("if(typeof module!=='undefined') module.exports={};","")
import glob,os
js=js.replace('__IDS__',','.join(sorted(os.path.basename(p)[:-5] for p in glob.glob('pz/*.webp'))))
s=s.replace('<script>/*DATA*/</script>','<script>\n'+js+'</script>')
open('index.html','w').write(s)
PY
