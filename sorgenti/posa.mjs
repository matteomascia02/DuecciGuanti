import{chromium}from'playwright-core';import fs from'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all([['computer',2700,1080],['telefono',980,1400],['tavoletta',1400,1050]].map(async([n,W,H])=>{const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,300)));
await p.goto('http://127.0.0.1:8123/t/s.html?p=0&s=40',{waitUntil:'commit'});await p.waitForFunction('window.sc',null,{timeout:55000});if(W>900)await p.waitForFunction('sc.piena',null,{timeout:20000}).catch(()=>console.log('hd no'));
const u=await p.evaluate(()=>{sc.piatta(innerWidth>2000);sc.prova(0,40);return c.toDataURL('image/png')});fs.writeFileSync(`posa-${n}.png`,Buffer.from(u.split(',')[1],'base64'))}));await b.close()
