const fs=require('node:fs');let s=fs.readFileSync('web/app.js','utf8');const changes=[
["if(!button.textContent.trim())","if(!button.textContent.trim()||['like','postDetail'].includes(button.dataset.action))"],
["button.setAttribute('aria-label',label);","if(['like','postDetail'].includes(button.dataset.action))label+=' · '+button.textContent.trim();button.setAttribute('aria-label',label);"],
["$('.main>.card:last-of-type')","$('.main>div.card')"],
["case 'deleteTask':await act('deleteTask',p);break;","case 'deleteTask':await act('deleteTask',p);if(window.UniNative)UniNative.cancelReminder(p.id);break;"],
["case 'toggleNotifications':await act('settings',{notifications:!state.settings.notifications});break;","case 'toggleNotifications':await act('settings',{notifications:!state.settings.notifications});if(!state.settings.notifications&&window.UniNative)UniNative.cancelAllReminders();break;"],
["case 'cancelEvent':if(!confirm('Etkinlik iptal edilsin mi? Katılımcılara yerel bildirim düşer.'))break;await act('cancelEvent',p);","case 'cancelEvent':if(!confirm('Etkinlik iptal edilsin mi? Katılımcılara yerel bildirim düşer.'))break;await act('cancelEvent',p);if(window.UniNative)UniNative.cancelReminder(p.id);"]
];for(const [a,b] of changes){if(!s.includes(a))throw Error('Patch absent: '+a);s=s.replace(a,b);}fs.writeFileSync('web/app.js',s);
let m=fs.readFileSync('web/model.js','utf8');const a="me.university=requireText(p.university,'Üniversite',100);",b="const previousUniversity=me.university;me.university=requireText(p.university,'Üniversite',100);if(uid==='me'&&me.university!==previousUniversity)s.users.filter(x=>x.demo).forEach(x=>x.university=me.university);";if(!m.includes(a))throw Error('Profile patch absent');m=m.replace(a,b);fs.writeFileSync('web/model.js',m);
