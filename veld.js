#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),old=require('./v3'),A=require('./arena3d');
const read=f=>fs.readFileSync(f,'utf8'),safe=s=>s.replace(/<\/script/gi,'<\\/script');
function isArena(s){return /^\s*world\s+3d\s+arena\s*$/m.test(s.split(/^\s*script\s*$/m)[0])}
function fallback(s){return s.replace(/^(\s*)veld 0\.4\s*$/m,'$1veld 0.3')}
function parse(s,f){return isArena(s)?{arena:true,config:A.parse(s)}:old.parse(fallback(s),f)}
function instantiate(p){return p.arena?{api:{model:A.model(p.config)},tests:[]}:old.instantiate(p)}
function withOld(f,fn){const s=read(f);if(s===fallback(s))return fn(f);let dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'veld04-')),t=path.join(dir,path.basename(f));try{fs.writeFileSync(t,fallback(s));return fn(t)}finally{fs.rmSync(dir,{recursive:true,force:true})}}
function build(f,out){let p=parse(read(f),f);if(!p.arena)return withOld(f,t=>old.build(t,out));let c=p.config;const title=c.title.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');let html=`<!doctype html><html lang="${c.lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>html,body{margin:0;height:100%;background:#182429}body{display:grid;place-items:center}canvas{max-width:100vw;max-height:100vh;object-fit:contain;touch-action:none}</style><canvas id="game"></canvas><script>${safe(read(path.join(__dirname,'arena3d.js')))}\nVeldArena.mount(document.getElementById('game'),${safe(JSON.stringify(c))});</script></html>`;fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);return out}
function test(f){let p=parse(read(f),f);if(!p.arena)return withOld(f,t=>old.test(t));return require('./arena-tests').run(p.config)}
if(require.main===module){try{let [cmd,f,out,...rest]=process.argv.slice(2);if(!f||!['check','build','test'].includes(cmd)||rest.length||out?.startsWith('--'))throw Error('Usage: node veld.js check|test|build game.veld [output.html]');if(cmd==='check'){parse(read(f),f);console.log('OK '+f)}else if(cmd==='test')console.log(test(f)+' tests passed');else console.log(build(f,out||f.replace(/\.veld$/,'')+'.html'))}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={parse,instantiate,build,test};
