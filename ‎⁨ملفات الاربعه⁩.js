const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const files={'/':['index.html','text/html; charset=utf-8'],'/index.html':['index.html','text/html; charset=utf-8'],'/three.min.js':['three.min.js','text/javascript']};
const srv=http.createServer((q,r)=>{const f=files[q.url.split('?')[0]];if(!f){r.writeHead(404);return r.end('not found')}
fs.readFile(path.join(__dirname,f[0]),(e,d)=>{if(e){r.writeHead(404);return r.end('not found')}r.writeHead(200,{'Content-Type':f[1]});r.end(d)})});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:65536}),peers=new Map();let n=0;
wss.on('connection',ws=>{const id='p'+(++n).toString(36).padStart(4,'0');peers.set(id,{ws,pr:{}});
ws.send(JSON.stringify({t:'hi',id,peers:Object.fromEntries([...peers].filter(([k])=>k!=id).map(([k,v])=>[k,v.pr]))}));
ws.on('message',m=>{let d;try{d=JSON.parse(m)}catch(e){return}if(!d||d.t!='p'||typeof d.d!='object'||!d.d)return;const e=peers.get(id);
for(const k in d.d){if(d.d[k]===null)delete e.pr[k];else e.pr[k]=d.d[k]}
const out=JSON.stringify({t:'p',id,d:d.d});for(const [k,v] of peers)if(k!=id&&v.ws.readyState==1)v.ws.send(out)});
ws.on('close',()=>{peers.delete(id);const out=JSON.stringify({t:'x',id});for(const v of peers.values())if(v.ws.readyState==1)v.ws.send(out)})});
const port=process.env.PORT||3000;srv.listen(port,()=>console.log('Shooter X: http://localhost:'+port));
