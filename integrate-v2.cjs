// One-time mechanical integration of the dedicated campus module.
const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'web/app.js');let app=fs.readFileSync(file,'utf8');
function replace(before,after){if(!app.includes(before))throw Error('Missing integration anchor: '+before.slice(0,80));app=app.replace(before,after);}
replace("if(view.page==='club'){const c=club(view.ref);if(c?.owner===state.active)$('.main>.card')?.insertAdjacentHTML('beforeend',B('Kulüp bilgilerini düzenle','editClubForm',{id:c.id},'btn ghost full mt'));}",'');
replace("function activeNav(){return ['match','requests']", "function activeNav(){if(['clubs','club'].includes(view.page))return 'clubs';return ['match','requests']");
replace("['explore','club','event','listings'", "['explore','events','event','listings'");
replace("?'explore':['messages','chat']", "?'home':['messages','chat']");
replace("const items=[['home','home','Akış'],['match','match','StudyMatch'],['explore','compass','Keşfet'],['messages','chat','Mesajlar'],['profile','user','Profil']]", "const items=[['home','home','Akış'],['clubs','compass','Kulüpler'],['match','match','StudyMatch'],['messages','chat','Mesajlar'],['profile','user','Profil']]");
replace("${B(I('calendar')+'Planlayıcı'", "${B(I('compass')+'Tüm araçlar','go',{page:'explore'},view.page==='explore'?'active':'')}${B(I('calendar')+'Planlayıcı'");
replace("async function handle(action,p,el){", "async function handle(action,p,el){\nif(await CampusUI.handle(action,p,el))return;");
replace("case 'quick':if(p.page==='clubs'||p.page==='events'){explore=p.page==='clubs'?'Kulüpler':'Etkinlikler';nav('explore');}else go(p.page);break;", "case 'quick':if(p.page==='clubs')nav('clubs');else go(p.page);break;");
replace("const fd=new FormData(form),p=Object.fromEntries(fd.entries()),type=form.dataset.form;switch(type){", "const fd=new FormData(form),p=Object.fromEntries(fd.entries()),type=form.dataset.form;if(await CampusUI.submit(type,p,fd))return;switch(type){");
replace("searchTimer=setTimeout(()=>{if(view.page==='search')", "searchTimer=setTimeout(()=>{if(CampusUI.searchUpdate())return;if(view.page==='search')");
replace("(async()=>{try{state=await openDB();", "CampusUI.install();\n(async()=>{try{state=await openDB();");
replace("await act('notifications',{},false);if(n.route==='post')", "await act('readNotice',{id:n.id},false);if(n.route==='post')");
replace("UniCep 1.0 ·", "UniCep 2.0 ·");
replace("${E(c?c.name:u.department)} · ${ago(p.at)}", "${c?B(E(c.name),'go',{page:'club',ref:c.id},''):E(u.department)} · ${ago(p.at)}");
replace('<p class="post-text">${E(p.text)}</p>', '${p.kind!==\'Paylaşım\'?`<span class="post-type">${E(p.kind)}${p.answer?\' · Yanıtlandı ✓\':\'\'}</span>`:\'\'}<p class="post-text">${E(p.text)}</p>');
replace("${B('Paylaş','sharePost',p,'btn ghost full')}</div>`);break;}", "${post.club&&club(post.club)?.owner===state.active?B(club(post.club).pinnedPost===post.id?'Sabitlemeyi kaldır':'Kulüpte sabitle','pinClubPost',{club:post.club,id:post.id},'btn secondary full'):''}${B('Paylaş','sharePost',p,'btn ghost full')}</div>`);break;}");
replace("${p.user===state.active&&p.kind==='Soru'?B(p.answer===c.id?'İşareti kaldır':'Faydalı yanıt seç','resolveQuestion',{id:p.id,comment:c.id},'link'):''}", "<div class=\"comment-controls\">${p.user===state.active&&p.kind==='Soru'?B(p.answer===c.id?'İşareti kaldır':'Faydalı yanıt seç','resolveQuestion',{id:p.id,comment:c.id},'link'):''}${c.user===state.active||p.user===state.active?B('Yorumu sil','deleteComment',{id:p.id,comment:c.id},'link danger-text'):''}</div>");
replace("['Paylaşım','Soru','Çalışma','Duyuru','Anket'],'Paylaşım')", "['Paylaşım','Soru','Çalışma','Duyuru','Anket'],p.kind||'Paylaşım')");
replace("${field('Anket seçenekleri (virgülle ayır)','poll','','text','maxlength=\"400\"')}<p class=\"form-hint\">Anket oluşturmak için 2–6 seçenek yaz.</p>", "<div id=\"poll-fields\" ${p.kind==='Anket'?'':'hidden'}>${field('Anket seçenekleri (virgülle ayır)','poll','','text','maxlength=\"400\"')}<p class=\"form-hint\">Anket oluşturmak için 2–6 seçenek yaz.</p></div>");
replace("poll:p.poll.trim()?p.poll.split(','):null", "poll:p.kind==='Anket'?(p.poll||'').split(','):null");
replace("e.cancelled?'İptal edildi':r?", "e.cancelled?'İptal edildi':e.date<Date.now()?'Etkinlik sona erdi':r?");
replace("${!e.cancelled?`<div class=\"card-buttons mt\">", "${!e.cancelled&&e.date>Date.now()?`<div class=\"card-buttons mt\">");
replace("<p class=\"danger-text mt\">Bu etkinlik iptal edildi.</p>", "<p class=\"muted mt\">${e.cancelled?'Bu etkinlik iptal edildi.':'Bu etkinlik sona erdi.'}</p>");
replace("<button class=\"btn full\" type=\"submit\">Kaydet ${I('check','small-icon')}</button>", "<button class=\"btn full\" type=\"submit\">${({post:'Paylaş',club:'Kulübü oluştur',event:'Etkinliği oluştur',group:'Grubu oluştur',clubResource:'Kaynağı paylaş',report:'Bildir'})[form]||'Kaydet'} ${I('check','small-icon')}</button>");
// Remove superseded views instead of shipping duplicate implementations.
app=app.split(/\r?\n/).filter(line=>!/^home\(\)|^club\(\)|^messages\(\)/.test(line)).join('\n');
fs.writeFileSync(file,app);
const htmlFile=path.join(__dirname,'web/index.html');let html=fs.readFileSync(htmlFile,'utf8');html=html.replace('<link rel="stylesheet" href="style.css">','<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="campus.css">').replace('<script src="app.js">','<script src="campus.js"></script><script src="app.js">');fs.writeFileSync(htmlFile,html);
console.log('Campus views integrated.');
