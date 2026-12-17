module.exports=[
 {name:'antilink',desc:'Antilink on/off',run:async(s,f,m,a,reply,ex)=>{ if(!ex.isGroup) return reply('Only in groups'); global.db.settings[f]=global.db.settings[f]||{}; global.db.settings[f].antilink=a[0]!=='off'; ex.saveDB(); reply('🔗 Antilink: '+(global.db.settings[f].antilink?'ON ✅':'OFF ❌')); }},
 {name:'welcome',desc:'Welcome on/off',run:async(s,f,m,a,reply,ex)=>{ global.db.settings[f]=global.db.settings[f]||{}; global.db.settings[f].welcome=a[0]!=='off'; ex.saveDB(); reply('👋 Welcome: '+(global.db.settings[f].welcome?'ON':'OFF')); }},
 {name:'goodbye',desc:'Goodbye on/off',run:async(s,f,m,a,reply,ex)=>{ global.db.settings[f]=global.db.settings[f]||{}; global.db.settings[f].goodbye=a[0]!=='off'; ex.saveDB(); reply('👋 Goodbye: '+(global.db.settings[f].goodbye?'ON':'OFF')); }},
 {name:'antibad',desc:'Anti bad words',run:async(s,f,m,a,reply,ex)=>{ global.db.settings[f]=global.db.settings[f]||{}; global.db.settings[f].antibad=a[0]!=='off'; ex.saveDB(); reply('🚫 Antibad: '+(global.db.settings[f].antibad?'ON':'OFF')); }},
 {name:'setprefix',desc:'Change prefix',run:async(s,f,m,a,reply)=> reply('Prefix is . - change in index.js')},
 {name:'setname',desc:'Bot name',run:async(s,f,m,a,reply)=> reply('🤖 I am SORA MD')},
 {name:'setpp',desc:'Set bot PP to menu pic',run:async(s,f,m,a,reply)=>{ try{ await s.updateProfilePicture(s.user.id, { url: './menu.jpg' }); reply('✅ Bot PP changed!'); }catch{ reply('❌ Failed - menu.jpg missing'); } }},
 {name:'owner',desc:'Owner info',run:async(s,f,m,a,reply)=>{ try{ await s.sendMessage(f,{image:{url:'./menu.jpg'}, caption:'👑 *SORA MD OWNER*\nName: Kaito\nBot: Sora MD V1\nMade By Depth Vault'},{quoted:m}); }catch{ reply('👑 Owner: Kaito'); } }},
 {name:'ping',desc:'Bot speed',run:async(s,f,m,a,reply)=>{ const st=Date.now(); await reply('Pong! 🏓'); reply(`Speed: ${Date.now()-st}ms`); }},
 {name:'uptime',desc:'Bot uptime',run:async(s,f,m,a,reply)=>{ const u=Math.floor(process.uptime()); reply(`⏰ Uptime: ${Math.floor(u/60)}m ${u%60}s`); }},
];