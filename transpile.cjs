const fs=require('node:fs'),path=require('node:path');
let esbuild;try{esbuild=require('./build-deps/node_modules/esbuild');}catch{esbuild=require('esbuild');}
const dest=process.argv[2]||path.join(__dirname,'build/assets/web');
for(const name of ['polyfills.js','academics.js','model.js','seed.js','campus.js','student.js','ui.js','app.js']){const source=fs.readFileSync(path.join(__dirname,'web',name),'utf8');const out=esbuild.transformSync(source,{target:'es2017',charset:'utf8',minify:false,legalComments:'inline'});fs.writeFileSync(path.join(dest,name),out.code);}
console.log('Android JavaScript compatibility: ES2017');
