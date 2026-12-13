const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
fs.writeFileSync('index.html',read('shell.html').replace('/* CSS */',()=>read('style.css')).replace('/* JS */',()=>['engine','strategy','art','ui'].map(file=>read(file+'.js')).join('\n')));
