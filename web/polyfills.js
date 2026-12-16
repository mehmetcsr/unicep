'use strict';
if(typeof globalThis==='undefined')window.globalThis=window;
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this[i];},configurable:true,writable:true});
if(!Object.fromEntries)Object.fromEntries=function(entries){const out={};for(const item of entries)Object.defineProperty(out,item[0],{value:item[1],enumerable:true,configurable:true,writable:true});return out;};
if(!Blob.prototype.text)Blob.prototype.text=function(){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsText(this);});};
