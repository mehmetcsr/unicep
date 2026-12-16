(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.UniAcademics=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const norm=v=>String(v||'').trim().replace(/\s+/g,' ').toLocaleUpperCase('tr-TR').replace(/İ/g,'I');
const code=v=>norm(v).replace(/\s/g,'').slice(0,40);
const campus=(a,b)=>norm(a)===norm(b);
const uid=()=>globalThis.crypto?.randomUUID?.()||'a'+Date.now().toString(36)+Math.random().toString(36).slice(2);
const required=(v,label,max=100)=>{const s=String(v||'').trim().slice(0,max);if(!s)throw Error(label+' boş bırakılamaz.');return s;};
const courseCodes=v=>[...new Set((Array.isArray(v)?v:String(v||'').split(',')).map(code).filter(Boolean))].slice(0,20);
function sync(s){
  for(const u of s.users)u.courses=courseCodes(u.courses);
  s.courseRooms=s.courseRooms||[];s.courseNotices=s.courseNotices||[];
  for(const u of s.users)for(const c of u.courses){if(s.courseRooms.some(r=>r.code===c&&campus(r.university,u.university)))continue;const r={id:uid(),code:c,university:u.university,thread:uid()};s.courseRooms.push(r);s.threads.push({id:r.thread,title:c+' · Ders grubu',kind:'course',ref:r.id,members:[],muted:[],reads:{},createdAt:Date.now()});}
  for(const r of s.courseRooms){const t=s.threads.find(t=>t.id===r.thread);if(t){t.members=s.users.filter(u=>campus(r.university,u.university)&&u.courses.includes(r.code)).map(u=>u.id);t.muted=t.muted.filter(u=>t.members.includes(u));}}
  for(const x of [...s.posts,...s.notes])if(x.university===undefined)x.university=s.users.find(u=>u.id===x.user)?.university||'';
}
function upgrade(s){if(s.academicVersion===undefined){s.courseRooms=[];s.courseNotices=[];s.signedOut=false;s.academicVersion=1;sync(s);}return s;}
function room(s,c,u=s.users.find(u=>u.id===s.active)){return (s.courseRooms||[]).find(r=>r.code===code(c)&&campus(r.university,u.university));}
function nextLesson(l,at=Date.now(),lead=0){const d=new Date(at);d.setHours(0,0,0,0);const day=(d.getDay()+6)%7;d.setDate(d.getDate()+(l.day-day+7)%7);d.setMinutes(l.start-lead);if(d.getTime()<=at)d.setDate(d.getDate()+7);return d.getTime();}
function action(s,type,p){
  const u=s.users.find(u=>u.id===s.active);let result=null;
  const requireRoom=()=>{const r=room(s,p.course);if(!r||!u.courses.includes(r.code))throw Error('Önce bu derse katıl.');return r;};
  switch(type){
    case 'login':{if(!s.users.some(u=>u.id===p.user))throw Error('Profil bulunamadı.');s.active=p.user;s.signedOut=false;s.onboarded=true;break;}
    case 'logout':if(s.pomodoro.running){s.pomodoro.remaining=Math.max(0,Math.ceil((s.pomodoro.endAt-Date.now())/1000));s.pomodoro.running=false;s.pomodoro.endAt=0;}s.signedOut=true;break;
    case 'register':{if(s.users.filter(u=>!u.demo).length>=20)throw Error('Bu demo en fazla 20 yerel profil destekler.');const user={id:uid(),name:required(p.name,'Ad soyad',50),university:required(p.university,'Üniversite'),department:required(p.department,'Bölüm'),year:'1. sınıf',bio:'',courses:courseCodes(p.courses),interests:[],style:'Sessiz',mode:'Yüz yüze',goal:'Sınava hazırlık',slots:[],demo:false,color:'purple',avatar:''};s.users.push(user);s.active=user.id;s.onboarded=true;s.signedOut=false;result=user.id;break;}
    case 'joinCourse':{const c=code(required(p.course,'Ders kodu',40));if(!u.courses.includes(c)){if(u.courses.length>=20)throw Error('En fazla 20 ders eklenebilir.');u.courses.push(c);}result=c;break;}
    case 'leaveCourse':{const c=code(p.course);u.courses=u.courses.filter(x=>x!==c);s.lessons=s.lessons.filter(l=>l.user!==u.id||code(l.course||l.title)!==c);break;}
    case 'saveLesson':{const c=code(required(p.course,'Ders kodu',40)),day=Number(p.day),start=Number(p.start),end=Number(p.end),lead=Number(p.lead);if(!Number.isInteger(day)||day<0||day>6||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>1440||end<=start)throw Error('Gün ve ders saatlerini kontrol et.');if(![0,5,10,15,30,60].includes(lead))throw Error('Hatırlatma süresi geçersiz.');let l=p.id?s.lessons.find(l=>l.id===p.id):null;if(p.id&&(!l||l.user!==u.id))throw Error('Bu dersi düzenleme yetkin yok.');if(s.lessons.some(x=>x.id!==p.id&&x.user===u.id&&x.day===day&&Math.max(x.start,start)<Math.min(x.end,end)))throw Error('Bu saatlerde başka bir dersin var. Saatleri kontrol et.');if(!u.courses.includes(c)){if(u.courses.length>=20)throw Error('En fazla 20 ders eklenebilir.');u.courses.push(c);}const data={course:c,title:required(p.title||c,'Ders adı',80),room:String(p.room||'').trim().slice(0,80),instructor:String(p.instructor||'').trim().slice(0,80),day,start,end,reminder:!!p.reminder,lead};if(l)Object.assign(l,data);else{s.lessons.push({id:uid(),user:u.id,...data});l=s.lessons.at(-1);}result=l.id;break;}
    case 'lessonReminder':{const l=s.lessons.find(l=>l.id===p.id&&l.user===u.id);if(!l)throw Error('Ders bulunamadı.');l.reminder=!l.reminder;l.lead=l.lead??15;break;}
    case 'courseNotice':{const r=requireRoom(),kind=required(p.kind,'Tür',40),hours=Number(p.hours||24);if(!['Duyuru','Yoklama bilgisi','Derslik değişikliği','Ders iptali','Sınav & ödev'].includes(kind)||![1,6,24,168].includes(hours))throw Error('Duyuru türü veya süresi geçersiz.');const n={id:uid(),room:r.id,user:u.id,kind,text:required(p.text,'Duyuru',1500),code:kind==='Yoklama bilgisi'?String(p.code||'').trim().slice(0,40):'',at:Date.now(),expires:Date.now()+hours*3600000,confirmations:[]};s.courseNotices.unshift(n);for(const other of s.threads.find(t=>t.id===r.thread).members.filter(id=>id!==u.id))s.notifications.unshift({id:uid(),user:other,text:r.code+' · '+kind+': '+n.text.slice(0,80),route:'course',ref:r.code,read:false,at:n.at});result=n.id;break;}
    case 'confirmCourseNotice':{const n=s.courseNotices.find(n=>n.id===p.id),r=s.courseRooms.find(r=>r.id===n?.room);if(!r||!campus(r.university,u.university)||!u.courses.includes(r.code)||n.expires<Date.now())throw Error('Bu duyuruya işlem yapılamıyor.');n.confirmations=n.confirmations.includes(u.id)?n.confirmations.filter(id=>id!==u.id):[...n.confirmations,u.id];break;}
    case 'deleteCourseNotice':{const n=s.courseNotices.find(n=>n.id===p.id);if(!n||n.user!==u.id)throw Error('Yalnızca kendi duyurunu kaldırabilirsin.');s.courseNotices=s.courseNotices.filter(x=>x!==n);break;}
    default:return {handled:false};
  }
  return {handled:true,result};
}
function validate(s){
  if(s.academicVersion===undefined)return;
  const fail=()=>{throw Error('Ders grubu veya oturum verileri geçersiz.');};
  if(s.academicVersion!==1||typeof s.signedOut!=='boolean'||!Array.isArray(s.courseRooms)||!Array.isArray(s.courseNotices))fail();
  const ids=new Set(),keys=new Set();
  for(const r of s.courseRooms){if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||typeof r.code!=='string'||!r.code||r.code!==code(r.code)||typeof r.university!=='string')fail();ids.add(r.id);const key=norm(r.university)+'|'+r.code;if(keys.has(key))fail();keys.add(key);const t=s.threads.find(t=>t.id===r.thread);if(!t||t.kind!=='course'||t.ref!==r.id)fail();const wanted=s.users.filter(u=>campus(u.university,r.university)&&u.courses.includes(r.code)).map(u=>u.id);if(wanted.length!==t.members.length||wanted.some(id=>!t.members.includes(id)))fail();}
  if(s.threads.some(t=>t.kind==='course'&&!s.courseRooms.some(r=>r.thread===t.id)))fail();
  const notices=new Set();for(const n of s.courseNotices){if(!n||typeof n.id!=='string'||notices.has(n.id)||!ids.has(n.room)||!s.users.some(u=>u.id===n.user)||typeof n.kind!=='string'||typeof n.text!=='string'||typeof n.code!=='string'||!Number.isFinite(n.at)||!Number.isFinite(n.expires)||n.expires<=n.at||!Array.isArray(n.confirmations)||new Set(n.confirmations).size!==n.confirmations.length||n.confirmations.some(id=>!s.users.some(u=>u.id===id)))fail();notices.add(n.id);}
  for(const l of s.lessons){if(l.reminder!==undefined&&typeof l.reminder!=='boolean'||l.lead!==undefined&&![0,5,10,15,30,60].includes(l.lead)||l.course!==undefined&&typeof l.course!=='string'||l.instructor!==undefined&&typeof l.instructor!=='string')fail();}
  for(const x of [...s.posts,...s.notes])if(x.university!==undefined&&typeof x.university!=='string')fail();
}
return {norm,code,campus,courseCodes,room,nextLesson,sync,upgrade,action,validate};
});
