import fs from 'node:fs';import {spawn} from 'node:child_process';
const [url,startText,endText,dest]=process.argv.slice(2),start=Number(startText),end=Number(endText),size=end-start+1;
if(!(url?.startsWith('https://dl.google.com/android/repository/')||url?.startsWith('https://github.com/adoptium/temurin17-binaries/releases/download/'))||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start)throw Error('Invalid official tool range');
const prefix=fs.existsSync(dest)?fs.readFileSync(dest):Buffer.alloc(0);if(prefix.length>size)throw Error('Oversized range');if(prefix.length===size)process.exit(0);
const chunks=[];for(let p=start+prefix.length;p<=end;p+=1024*1024)chunks.push({start:p,end:Math.min(end,p+1024*1024-1),file:dest+'.part-'+p});
let next=0,completed=0;
async function download(c){if(fs.existsSync(c.file)&&fs.statSync(c.file).size===c.end-c.start+1)return;await new Promise((resolve,reject)=>{const child=spawn('curl.exe',['-sS','-L','--fail','--retry','2','--connect-timeout','20','--max-time','240','-r',c.start+'-'+c.end,'-o',c.file,url],{stdio:['ignore','ignore','pipe']});let errors='';child.stderr.on('data',d=>errors+=d);child.on('exit',code=>code===0?resolve():reject(Error('SDK part failed: '+errors)));});if(fs.statSync(c.file).size!==c.end-c.start+1)throw Error('SDK part length mismatch');}
await Promise.all(Array.from({length:Math.min(8,chunks.length)},async()=>{while(next<chunks.length){const c=chunks[next++];await download(c);completed++;console.log('SDK range: '+completed+'/'+chunks.length+' parts');}}));
const full=Buffer.concat([prefix,...chunks.map(c=>fs.readFileSync(c.file))]);if(full.length!==size)throw Error('SDK combined length mismatch');fs.writeFileSync(dest,full);for(const c of chunks)fs.unlinkSync(c.file);
