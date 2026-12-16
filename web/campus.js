'use strict';
// Campus views share the existing transactional model and navigation.
const CampusUI = (() => {
  const categories = ['Teknoloji','Sanat','Müzik','Spor','Girişimcilik','Gönüllülük','Akademik','Sosyal'];
  let clubFilter='Tümü', clubCategory='Tümü', eventFilter='Yaklaşan', eventCategory='Tümü', messageFilter='Tümü';
  const memberOf=id=>state.memberships.find(m=>m.club===id&&m.user===state.active);
  const joined=id=>memberOf(id)?.status==='member';
  const contains=(text)=>text.toLocaleLowerCase('tr-TR').includes(query.trim().toLocaleLowerCase('tr-TR'));
  const tabs=(values,active,action)=>`<div class="filters" role="group" aria-label="Filtreler">${values.map(value=>B(E(value),action,{value},value===active?'active':'')).join('')}</div>`;
  const countMembers=id=>state.memberships.filter(m=>m.club===id&&m.status==='member').length;
  const categoryPicker=(id,value)=>`<label class="category-picker">Kategori<select id="${id}" aria-label="Kategori">${opts(['Tümü',...categories],value)}</select></label>`;
  const status=c=>c.owner===state.active?'Kurucusun':memberOf(c.id)?.status==='pending'?'Başvurun bekliyor':joined(c.id)?'Üyesin':c.approval?'Başvuruyla katılım':'Herkese açık';

  function home(){
    let posts=state.posts.filter(p=>UniCore.visible(state,p.user));
    if(filter==='Takip ettiklerim')posts=posts.filter(p=>state.follows.some(f=>f.by===state.active&&f.user===p.user)||p.user===state.active);
    if(filter==='Kulüplerim')posts=posts.filter(p=>joined(p.club));
    if(filter==='Derslerim')posts=posts.filter(p=>me().courses.includes(p.course));
    if(filter==='Sorular')posts=posts.filter(p=>p.kind==='Soru');
    posts.sort(filter==='Popüler'?(a,b)=>(b.likes.length+b.comments.length)-(a.likes.length+a.comments.length)||b.at-a.at:(a,b)=>b.at-a.at);
    const tasks=state.tasks.filter(t=>t.user===state.active&&!t.done).length;
    const next=state.events.filter(e=>!e.cancelled&&e.date>Date.now()).sort((a,b)=>a.date-b.date)[0];
    return `<div class="campus-greeting"><span class="eyebrow muted">KAMPÜSÜNLE BAĞ KUR</span><h1>Selam, ${E(me().name.split(' ')[0])}<span class="hello-dot">.</span></h1><p>Bir soru, yeni bir arkadaş, birlikte bir plan.</p></div>
      <div class="campus-pulse">${B(I('match')+`<span><b>${state.memberships.filter(m=>m.user===state.active&&m.status==='member').length}</b> kulübün</span>`,'nav',{page:'clubs'},'pulse-item')}${B(I('check')+`<span><b>${tasks}</b> açık görev</span>`,'go',{page:'planner'},'pulse-item')}${B(I('save')+'<span>Kaydettiklerin</span>','go',{page:'saved'},'pulse-item')}</div>
      <section class="study-ribbon"><span class="ribbon-symbol">${I('spark')}</span><div class="grow"><span class="eyebrow">STUDYMATCH</span><h2>Birlikte daha kolay.</h2><p>Dersine ve boş saatine uygun arkadaşını bul.</p></div>${B(I('arrow'),'nav',{page:'match'},'ribbon-arrow')}</section>
      <div class="quick-grid campus-shortcuts">${[['calendar','events','Etkinlikler'],['book','courses','Derslerim'],['bag','listings','İlanlar'],['compass','explore','Tüm araçlar']].map(([i,p,l])=>B(`<span>${I(i)}</span><span>${l}</span>`,'go',{page:p},'quick-item')).join('')}</div>
      ${state.stories.some(s=>Date.now()-s.at<86400000&&UniCore.visible(state,s.user))?stories():`<div class="story-prompt">${B(I('plus','small-icon')+' Hikâye ekle','storyForm',{},'link')}<span>24 saatlik bir kampüs anı</span></div>`}
      <section class="social-composer"><button class="composer" ${A('compose')}>${avatar(me(),'sm')}<span class="placeholder">Kampüsle ne paylaşmak istersin?</span>${I('edit','small-icon')}</button><div class="compose-types">${B(I('camera','small-icon')+' Fotoğraf','compose',{kind:'Paylaşım'},'')}${B(I('help','small-icon')+' Soru','compose',{kind:'Soru'},'')}${B(I('filter','small-icon')+' Anket','compose',{kind:'Anket'},'')}</div></section>
      ${section('Kampüs akışı',`<span class="tiny muted">Bu cihazdaki paylaşımlar</span>`)}
      ${tabs(['Kampüsüm','Takip ettiklerim','Kulüplerim','Derslerim','Sorular','Popüler'],filter,'feedFilter')}
      ${posts.length?posts.map(postCard).join(''):empty('Bu akışta henüz paylaşım yok','Bir kulübe katıl, arkadaşlarını takip et veya ilk paylaşımı sen yap.','chat',B('Paylaşım oluştur','compose'))}
      ${next?section('Sıradaki buluşma',B('Tüm etkinlikler','go',{page:'events'},'link'))+eventCard(next):''}
      ${section('Kendine bir topluluk bul',B('Keşfet '+I('arrow','small-icon'),'nav',{page:'clubs'},'link'))}<div class="scroll-cards">${state.clubs.slice(0,6).map(clubCard).join('')}</div><p class="offline-note">Çevrimdışı demo · Gerçek kişiler arası iletişim sunucu gerektirir.</p>`;
  }

  function clubDirectoryCard(c){
    const upcoming=state.events.filter(e=>e.club===c.id&&!e.cancelled&&e.date>Date.now()).length;
    return `<article class="directory-card"><div class="directory-top ${E(c.color)}"><span class="club-emblem ${E(c.color)}">${I(c.icon)}</span><span class="badge">${E(status(c))}</span><span class="directory-orbit" aria-hidden="true"></span></div><div class="directory-body"><span class="eyebrow muted">${E(c.category)}</span><h2>${E(c.name)}</h2><p>${E(c.description)}</p><div class="directory-meta"><span>${countMembers(c.id)} üye</span><span>${upcoming} yaklaşan etkinlik</span></div>${B('Kulübü keşfet '+I('arrow','small-icon'),'go',{page:'club',ref:c.id},'btn secondary full')}</div></article>`;
  }
  function clubResults(){
    const cs=state.clubs.filter(c=>(clubCategory==='Tümü'||c.category===clubCategory)&&contains(c.name+' '+c.category+' '+c.description)&&(clubFilter==='Tümü'||clubFilter==='Kulüplerim'&&joined(c.id)||clubFilter==='Başvurularım'&&memberOf(c.id)?.status==='pending'||clubFilter==='Yönettiklerim'&&c.owner===state.active));
    return `<p class="result-count">${cs.length} topluluk</p><div class="directory-grid">${cs.map(clubDirectoryCard).join('')}</div>`+(cs.length?'':empty('Henüz burada bir kulüp yok','Filtreleri değiştirebilir veya kendi topluluğunu kurabilirsin.','match',B('Kulüp oluştur','clubForm')));
  }
  function clubs(){
    return head('İyi ki aynı kampüsteyiz.','İlgi alanını paylaş, ekibine katıl, birlikte üret.')+`<div class="club-intro"><div><span class="eyebrow">TOPLULUKLAR</span><h2>Senin insanlarını bul.</h2><p>Teknolojiden sanata, bir kulüp dolusu yeni ihtimal.</p></div><span aria-hidden="true">✳</span></div><div class="row between wrap mb">${B(I('plus')+' Kulüp oluştur','clubForm',{},'btn small-btn')}${B(I('calendar','small-icon')+' Etkinlik takvimi','go',{page:'events'},'link')}</div>`+search('Kulüp adı veya ilgi alanı ara…')+tabs(['Tümü','Kulüplerim','Başvurularım','Yönettiklerim'],clubFilter,'clubFilter')+categoryPicker('club-category',clubCategory)+`<div id="club-results">${clubResults()}</div>`;
  }

  function clubPage(){
    const c=club(view.ref);if(!c)throw Error('Kulüp bulunamadı.');
    const owner=c.owner===state.active,member=memberOf(c.id),members=state.memberships.filter(m=>m.club===c.id&&m.status==='member'),pending=state.memberships.filter(m=>m.club===c.id&&m.status==='pending');
    const current=view.tab||'Akış',values=['Akış','Etkinlikler','Üyeler','Kaynaklar','Hakkında',...(owner?['Yönetim']:[])];
    const ps=state.posts.filter(p=>p.club===c.id&&UniCore.visible(state,p.user)).sort((a,b)=>Number(b.id===c.pinnedPost)-Number(a.id===c.pinnedPost)||b.at-a.at);
    let content='';
    if(current==='Akış')content=(member?.status==='member'?B(I('edit')+' Kulüple paylaş','compose',{club:c.id},'btn secondary full mb'):'')+ps.map(p=>(p.id===c.pinnedPost?'<div class="pinned-label">'+I('pin','small-icon')+' Kulübün sabitlenmiş paylaşımı</div>':'')+postCard(p)).join('')+(ps.length?'':empty('İlk sohbeti başlat','Kulüp üyelerinin paylaşımları burada görünür.','chat'));
    if(current==='Etkinlikler'){const es=state.events.filter(e=>e.club===c.id).sort((a,b)=>Number(a.cancelled)-Number(b.cancelled)||Number(a.date<Date.now())-Number(b.date<Date.now())||a.date-b.date);content=(owner?B(I('plus')+' Kulüp etkinliği oluştur','eventForm',{club:c.id},'btn secondary full mb'):'')+es.map(eventCard).join('')+(es.length?'':empty('Bir sonraki buluşma burada','Kulübün etkinlikleri yayınlandığında bu alanda görünür.','calendar'));}
    if(current==='Üyeler')content=`<p class="small muted mb">${members.length} yerel üye · Profili görmek için kişiye dokun.</p>`+members.filter(m=>UniCore.visible(state,m.user)).map(m=>B(avatar(user(m.user))+`<span class="grow"><h3>${E(user(m.user).name)}</h3><p class="small muted">${E(user(m.user).department)}</p></span><span class="badge">${m.user===c.owner?'Kurucu':'Üye'}</span>`,'go',{page:'profile',ref:m.user},'chat-row')).join('');
    if(current==='Kaynaklar')content=(owner?B(I('plus')+' Kulüp kaynağı ekle','resourceForm',{club:c.id},'btn secondary full mb'):'')+`<p class="small muted mb">Kulübün herkese açık rehberleri, notları ve dosyaları.</p>`+(c.resources||[]).map(r=>`<article class="card resource-card mb"><span class="note-icon">${I('file')}</span><div class="grow"><h3>${E(r.title)}</h3><p class="small muted mt">${date(r.at)}${r.attachment?' · Dosya içerir':''}</p>${B('Kaynağı aç','openResource',{club:c.id,id:r.id},'link mt')}</div></article>`).join('')+((c.resources||[]).length?'':empty('Bilgi birlikte çoğalır','Kulüp yöneticisinin paylaştığı kaynaklar burada birikir.','book'));
    if(current==='Hakkında')content=`<div class="card"><span class="eyebrow muted">BİZ KİMİZ?</span><p class="detail-body mt">${E(c.description)}</p><h3 class="mt">Topluluk kuralları</h3><p class="detail-body mt">${E(c.rules||'Birbirine saygılı ol. Konuyla ilgili paylaşım yap. Başkalarının kişisel bilgilerini izinsiz paylaşma.')}</p><div class="mini-banner mt">${I('shield')} ${c.approval?'Yeni üyeler kurucu onayıyla katılır.':'Üyelik herkese açıktır.'}</div><p class="small muted mt">Kurucu: ${E(user(c.owner).name)}</p></div>`;
    if(current==='Yönetim'&&owner)content=`<div class="card mb"><div class="row between"><div><h3>Kulübünün kontrolü sende.</h3><p class="small muted mt">${members.length} üye · ${pending.length} başvuru</p></div>${I('shield')}</div>${B('Bilgiler, kurallar ve üyelik ayarları','clubSettings',{id:c.id},'btn secondary full mt')}</div>`+section('Bekleyen başvurular')+(pending.length?pending.map(m=>`<div class="card mb"><div class="row mb">${avatar(user(m.user),'sm')}<h3>${E(user(m.user).name)}</h3></div><div class="card-buttons">${B('Onayla','approveClub',{club:c.id,user:m.user,accept:1})}${B('Reddet','approveClub',{club:c.id,user:m.user,accept:0},'btn ghost')}</div></div>`).join(''):empty('Başvurular güncel','Yeni üyelik başvuruları burada görünür.','check'))+section('Üyeleri yönet')+members.map(m=>`<div class="row member-management">${avatar(user(m.user),'sm')}<span class="grow small">${E(user(m.user).name)}</span>${m.user===c.owner?'<span class="badge">Kurucu</span>':B('Çıkar','removeMember',{club:c.id,user:m.user},'link danger-text')}</div>`).join('');
    return back('Kulüp')+`<section class="club-cover ${E(c.color)}"><span class="club-emblem ${E(c.color)}">${I(c.icon)}</span><span class="eyebrow">${E(c.category)}</span><h1>${E(c.name)}</h1><div class="row wrap"><span>${members.length} üye</span><span>·</span><span>${E(status(c))}</span></div></section><div class="club-actions">${owner?B(I('shield')+' Kulübü yönet','clubTab',{value:'Yönetim'},'btn secondary'):B(member?(member.status==='pending'?'Başvuruyu geri çek':'Üyelikten ayrıl'):c.approval?'Katılmak için başvur':'Kulübe katıl','joinClub',{id:c.id},member?'btn secondary':'btn')}${member?.status==='member'?B(I('chat')+' Kulüp sohbeti','go',{page:'chat',ref:c.thread},'btn ghost'):''}</div>${tabs(values,current,'clubTab')}<div class="club-content">${content}</div><p class="offline-note">Kulüp işlemleri bu cihazda saklanır · Demo</p>`;
  }

  function eventResults(){
    const now=Date.now(),end=new Date();end.setHours(23,59,59,999);
    const es=state.events.filter(e=>{
      if(eventCategory!=='Tümü'&&e.category!==eventCategory||!contains(e.title+' '+e.description+' '+e.location))return false;
      if(eventFilter==='Geçmiş')return e.cancelled||e.date<now;
      if(e.cancelled||e.date<now)return false;
      if(eventFilter==='Bugün')return e.date<=end.getTime();
      if(eventFilter==='Bu hafta')return e.date<=now+7*86400000;
      if(eventFilter==='Katıldıklarım')return state.rsvps.some(r=>r.event===e.id&&r.user===state.active);
      if(eventFilter==='Kulüplerim')return joined(e.club);
      return true;
    }).sort((a,b)=>eventFilter==='Geçmiş'?b.date-a.date:a.date-b.date);
    return `<p class="result-count">${es.length} etkinlik${eventFilter==='Katıldıklarım'?' · Bekleme listesi dahil':''}</p>`+(es.map(eventCard).join('')||empty('Takviminde yeni ihtimallere yer var','Başka bir filtre dene veya bir buluşma oluştur.','calendar',B('Etkinlik oluştur','eventForm')));
  }
  function events(){return back('Kampüs etkinlikleri')+head('Birlikte bir plan yap.','Atölyeler, buluşmalar ve kampüsün küçük molaları.',B(I('plus'),'eventForm',{},'icon-btn'))+search('Etkinlik, konu veya konum ara…')+tabs(['Yaklaşan','Bugün','Bu hafta','Katıldıklarım','Kulüplerim','Geçmiş'],eventFilter,'eventFilter')+categoryPicker('event-category',eventCategory)+`<div id="event-results">${eventResults()}</div>`;}

  function messageResults(){
    const types={'Dersler':'course','Arkadaşlar':'direct','Gruplar':'group','Kulüpler':'club','Etkinlikler':'event'};
    const lastAt=t=>state.messages.filter(m=>m.thread===t.id).at(-1)?.at||t.createdAt||0;
    const ts=state.threads.filter(t=>t.members.includes(state.active)&&(messageFilter==='Tümü'||t.kind===types[messageFilter])&&(t.kind!=='direct'||t.members.filter(u=>u!==state.active).every(u=>UniCore.visible(state,u)))&&contains(t.kind==='direct'?user(t.members.find(u=>u!==state.active)).name:t.title)).sort((a,b)=>lastAt(b)-lastAt(a));
    return ts.map(t=>{const msgs=state.messages.filter(m=>m.thread===t.id),last=msgs.at(-1),u=t.kind==='direct'?user(t.members.find(u=>u!==state.active)):null,unread=msgs.filter(m=>m.user!==state.active&&m.at>(t.reads[state.active]||0)).length;return B(`${u?avatar(u):`<span class="avatar">${I(t.kind==='event'?'calendar':t.kind==='club'?'match':'chat')}</span>`}<div class="grow"><div class="row between"><h3>${E(u?.name||t.title)}</h3><span class="tiny muted">${last?clock(last.at):''}</span></div><p class="chat-preview">${E(last?.text||(last?'Dosya':'İlk mesajını gönder'))}${t.muted.includes(state.active)?' · Sessiz':''}</p></div>${unread?`<span class="chat-badge">${unread}</span>`:''}`,'go',{page:'chat',ref:t.id},'chat-row');}).join('')||empty('Burada henüz sohbet yok','Bir kulübe katıl, StudyMatch ile eşleş veya bir çalışma grubu kur.','chat',B('Kulüpleri keşfet','nav',{page:'clubs'}));
  }
  function messages(){return head('Sohbetlerin.','Arkadaşların ve toplulukların bir arada.',B(I('plus')+' Grup','groupForm',{},'btn secondary small-btn'))+`<div class="mini-banner mb">${I('info')}Demo sohbeti · Mesajlar yalnızca bu cihazdaki profiller arasında görünür.</div>`+search('Sohbet adı veya arkadaş ara…')+tabs(['Tümü','Dersler','Arkadaşlar','Kulüpler','Gruplar','Etkinlikler'],messageFilter,'messageFilter')+`<div id="message-results">${messageResults()}</div>`;}

  function exploreResults(){
    if(query.trim())return searchResults();
    const tools=[['book','courses','Ders gruplarım','Aynı dersi alanlarla sohbet, duyuru ve notlar.'],['calendar','schedule','Ders programım','Haftalık dersler ve hatırlatmalar.'],['match','match','StudyMatch','Dersine uygun çalışma arkadaşını bul.'],['compass','clubs','Kulüpler','Topluluğuna katıl, birlikte üret.'],['calendar','events','Etkinlikler','Kampüste buluş, biletini oluştur.'],['book','notes','Notlar & kaynaklar','Ders notlarını ve dosyalarını paylaş.'],['bag','listings','Kampüs ilanları','Kitap, ev arkadaşı ve proje ekibi.'],['calendar','planner','Planlayıcı','Dersler, ödevler ve buluşmalar.'],['clock','pomodoro','Odaklan','25 dakika çalış, 5 dakika mola ver.'],['save','saved','Kaydettiklerin','İlgini çeken içeriklere geri dön.']];
    return `<div class="tool-grid">${tools.map(([i,p,title,sub])=>B(`<span class="tool-icon">${I(i)}</span><h3>${title}</h3><p>${sub}</p>`,'go',{page:p},'tool-card')).join('')}</div>`+section('Ders toplulukların',B('Derslerini düzenle','editProfile',{},'link'))+(me().courses.map(c=>B(`<span class="note-icon">${I('book')}</span><span class="grow"><h3>${E(c)}</h3><p class="small muted">Sorular, kaynaklar ve aynı dersi alanlar</p></span>${I('chevron','small-icon')}`,'go',{page:'course',ref:c},'card note-card')).join('')||empty('Derslerini ekle','Profilinde ders kodlarını belirleyerek topluluklarına ulaş.','book'))+B(I('help')+' Demo nasıl kullanılır?','go',{page:'guide'},'btn ghost full mt');
  }
  function explorePage(){return back('Tüm araçlar')+head('Kampüsün için bir cep dolusu araç.','Ne yapmak istersin?')+search('Kişi, kulüp, etkinlik, ders veya ilan ara…')+`<div id="explore-content">${exploreResults()}</div>`;}

  async function handle(action,p){
    switch(action){
      case 'clubFilter':clubFilter=p.value;render(false);return true;
      case 'clubTab':view.tab=p.value;render(false);return true;
      case 'eventFilter':eventFilter=p.value;render(false);return true;
      case 'messageFilter':messageFilter=p.value;render(false);return true;
      case 'clubSettings':{const c=club(p.id);sheet('Kulüp ayarları',field('Kulüp adı','name',c.name,'text','required maxlength="80"')+area('Açıklama','description',c.description)+select('Kategori','category',categories,c.category)+area('Topluluk kuralları','rules',c.rules||'',1500)+`<label class="check-list"><input type="checkbox" name="approval" ${c.approval?'checked':''}>Yeni üyeler onayla katılsın</label><p class="form-hint">Mevcut başvuruları Yönetim sekmesinden yanıtlayabilirsin.</p><input type="hidden" name="id" value="${E(c.id)}">`,'clubSettings');return true;}
      case 'editClubForm':return handle('clubSettings',p);
      case 'pinClubPost':await act('pinClubPost',p);closeSheet();toast('Sabitlenmiş paylaşım güncellendi.');return true;
      case 'removeMember':if(confirm(user(p.user).name+' kulüpten çıkarılsın mı? Sohbet erişimi de kapanır.')){await act('removeClubMember',p);toast('Üyelik kapatıldı.');}return true;
      case 'resourceForm':sheet('Kulüp kaynağı ekle',field('Kaynak başlığı','title','','text','required maxlength="100"')+area('Açıklama veya rehber','text','',6000)+fileField('Dosya (isteğe bağlı)','image/*,application/pdf,text/plain')+`<input type="hidden" name="club" value="${E(p.club)}">`,'clubResource');return true;
      case 'openResource':{const c=club(p.club),r=c?.resources?.find(r=>r.id===p.id);if(!r)throw Error('Kaynak bulunamadı.');sheet(r.title,`<p class="detail-body mb">${E(r.text)}</p>${r.attachment?attachmentHtml(r.attachment):''}${c.owner===state.active?B('Kaynağı sil','deleteClubResource',p,'btn danger full mt'):''}`);return true;}
      case 'deleteClubResource':if(confirm('Kulüp kaynağı silinsin mi?')){await act('deleteClubResource',p);closeSheet();toast('Kaynak silindi.');}return true;
      case 'deleteComment':if(confirm('Yorum silinsin mi?')){await act('deleteComment',p,false);render(false);showPost(p.id);}return true;
      default:return false;
    }
  }
  async function submit(type,p,fd){
    if(type==='clubSettings'){await act('editClub',{...p,approval:fd.has('approval')});closeSheet();toast('Kulüp ayarları güncellendi.');return true;}
    if(type==='clubResource'){await act('clubResource',{...p,attachment});closeSheet();toast('Kulüp kaynağı eklendi.');return true;}
    return false;
  }
  function searchUpdate(){const targets={clubs:['#club-results',clubResults],events:['#event-results',eventResults],messages:['#message-results',messageResults],explore:['#explore-content',exploreResults]};const target=targets[view.page];if(!target)return false;$(target[0]).innerHTML=target[1]();return true;}
  function install(){Object.assign(pages,{home,clubs,club:clubPage,events,messages,explore:explorePage});}
  document.addEventListener('change',e=>{if(e.target.id==='club-category'){clubCategory=e.target.value;searchUpdate();}if(e.target.id==='event-category'){eventCategory=e.target.value;searchUpdate();}if(e.target.name==='kind'&&e.target.closest('[data-form="post"]')){const group=$('#poll-fields');if(group)group.hidden=e.target.value!=='Anket';}});
  return {install,handle,submit,searchUpdate};
})();
