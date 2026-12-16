const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createDrafts}=require('../web/ui.js');
const read=name=>fs.readFileSync(path.join(__dirname,'../web',name),'utf8');
const luminance=hex=>{
  const rgb=hex.replace('#','').match(/../g).map(x=>parseInt(x,16)/255)
    .map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
  return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
};
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
test('application styles have no text smaller than 12 CSS pixels',()=>{
  for(const file of ['style.css','campus.css','student.css','readability.css'])
    for(const m of read(file).matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g))
      assert.ok(Number(m[1])>=12,`${file}: ${m[0]}`);
});
test('light and dark text tokens exceed 4.5:1 on their actual surfaces',()=>{
  const css=read('readability.css');
  const variables=selector=>Object.fromEntries([...css.match(selector)[1].matchAll(/--([\w-]+):\s*(#[\da-f]{6});/g)].map(m=>[m[1],m[2]]));
  const light=variables(/:root\s*\{([^}]+)\}/),dark={...light,...variables(/body\.dark\s*\{([^}]+)\}/)};
  for(const [theme,v,surfaces] of [['light',light,['#ffffff','#f7f6f2','#f1edfc']],['dark',dark,['#232431','#171822','#363044']]]){
    for(const token of ['muted','purple'])for(const surface of surfaces)
      assert.ok(ratio(v[token],surface)>=4.5,`${theme} ${token} on ${surface}`);
    assert.ok(ratio(v['on-solid'],v.solid)>=4.5,`${theme} filled buttons`);
  }
});
test('readability stylesheet is last and UI helpers load before application',()=>{
  const html=read('index.html');
  const sheets=[...html.matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(sheets.at(-1),'readability.css');
  assert.ok(html.indexOf('src="ui.js"')<html.indexOf('src="app.js"'));
});
test('draft is retained through repeated chat renders',()=>{
  const d=createDrafts();d.save('student:thread','Türkçe taslak: ş, İ, ı');
  assert.equal(d.read('student:thread'),'Türkçe taslak: ş, İ, ı');
  d.save('student:thread',d.read('student:thread'));
  assert.equal(d.read('student:thread'),'Türkçe taslak: ş, İ, ı');
});
test('drafts are isolated by profile and conversation',()=>{
  const d=createDrafts();d.save(JSON.stringify(['deniz','club']),'Kulüp taslağı');
  d.save(JSON.stringify(['deniz','course']),'Ders taslağı');
  assert.equal(d.read(JSON.stringify(['ece','club'])),'');
  assert.equal(d.read(JSON.stringify(['deniz','course'])),'Ders taslağı');
});
test('sending or clearing a draft cannot restore the previous message',()=>{
  const d=createDrafts();d.save('chat','Gönderilecek');d.clear('chat');
  assert.equal(d.read('chat'),'');d.save('chat','Yeni metin');d.save('chat','');
  assert.equal(d.read('chat'),'');d.save(undefined,'Yanlış hedef');
  assert.equal(d.read(undefined),'');
});
