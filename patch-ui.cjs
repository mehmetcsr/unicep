const fs=require('node:fs');
const file='web/app.js';let s=fs.readFileSync(file,'utf8');
const changes=[
  ["${B(I('settings')+'Ayarlar','go',{page:'settings'})}","${B(I('settings')+'Ayarlar','go',{page:'settings'},'')}"] ,
  ["${E(me().university)}</span>","${E(me().university)} · Demo</span>"],
  ["if(reset)window.scrollTo(0,0);if(view.page==='pomodoro')tickTimer();}","decorate();if(reset)window.scrollTo(0,0);if(view.page==='pomodoro')tickTimer();}"],
  ["groupForm':sheet('Çalışma grubu oluştur'","groupForm':sheet('Çalışma grubu oluştur'"],
  ["${E(u.name)}</label>`).join('')}</div>`,'group');break;","${E(u.name)}</label>`).join('')}</div><div id=\"group-common\" class=\"mini-banner\">Katılımcı seçince ortak boş saatler burada hesaplanır.</div>`,'group');break;"],
  ["if(e.target.id==='f-file'||e.target.id==='chat-file'){","if(e.target.name==='members'){groupAvailability();return;}if(e.target.id==='f-file'||e.target.id==='chat-file'){"],
  ["<p class=\"detail-body mt\" style=\"margin-top:7px\">${E(c.text)}</p></div>","<p class=\"detail-body mt\" style=\"margin-top:7px\">${E(c.text)}</p>${p.answer===c.id?'<span class=\"badge lime mt\">Faydalı yanıt ✓</span>':''}${p.user===state.active&&p.kind==='Soru'?B(p.answer===c.id?'İşareti kaldır':'Faydalı yanıt seç','resolveQuestion',{id:p.id,comment:c.id},'link'):''}</div>"]
];
for(const [before,after] of changes){if(!s.includes(before))throw Error('Patch target absent: '+before);s=s.replace(before,after);}
fs.writeFileSync(file,s);
