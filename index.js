// If SESSION_ID from Render Pair Site exists, restore session from it
if(process.env.SESSION_ID && process.env.SESSION_ID.startsWith('soramdv1~')){
  try{
    const b64 = process.env.SESSION_ID.split('~')[1];
    const creds = Buffer.from(b64, 'base64').toString('utf-8');
    if(!fs.existsSync('./soramdv1')) fs.mkdirSync('./soramdv1', { recursive: true });
    if(!fs.existsSync('./soramdv1/creds.json')){
      fs.writeFileSync('./soramdv1/creds.json', creds);
      console.log('✅ Session restored from SESSION_ID env!');
    }
  }catch(e){ console.log('Session restore failed: ' + e.message); }
}

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, downloadContentFromMessage } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');

const PREFIX = '.';
const CATEGORIES = ['ai','download','settings','fun','games','group','economy','owner','tools','search'];
let config = { number: '', owner: '', pairingId: 'soramdv1', sessionId: '' };
try{ config = JSON.parse(fs.readFileSync('./config.json')); }catch{}
const BOT_NUMBER = (process.env.BOT_NUMBER || config.number || '').replace(/[^0-9]/g, '');
const OWNER_NUMBER = (process.env.OWNER_NUMBER || config.owner || BOT_NUMBER).replace(/[^0-9]/g, '');
const PAIRING_ID = 'soramdv1';

console.log('==========================================');
console.log('🤖 SORA MD V1 PRO - STARTING...');
console.log('🆔 PAIRING ID: ' + PAIRING_ID);
console.log('📱 BOT NUMBER: ' + (BOT_NUMBER || 'NOT SET'));
console.log('==========================================');

global.db = { settings: {}, game: {}, economy: {}, deleted: {} };
if(fs.existsSync('./db.json')){ try{ global.db = JSON.parse(fs.readFileSync('./db.json')); global.db.settings = global.db.settings||{}; global.db.game = global.db.game||{}; global.db.economy = global.db.economy||{}; }catch{} }
const saveDB = ()=> fs.writeFileSync('./db.json', JSON.stringify(global.db));
let allCommands = {};
CATEGORIES.forEach(cat => {
  try{
    const cmds = require(`./commands/${cat}.js`);
    cmds.forEach(c => allCommands[c.name] = { ...c, category: cat });
  }catch(e){ console.log('❌ Failed to load ' + cat + ': ' + e.message); }
});
console.log(`📦 Loaded ${Object.keys(allCommands).length} commands in ${CATEGORIES.length} categories`);

// ===== ANTI-DELETE + ANTI-VIEWONCE CACHE =====
const msgCache = new Map(); // keyId -> { text, sender, from, type, buffer }
function makeSessionId(){
  try{
    const creds = fs.readFileSync('./soramdv1/creds.json', 'utf-8');
    return PAIRING_ID + '~' + Buffer.from(creds).toString('base64');
  }catch{ return null; }
}
async function sendSessionId(sock){
  const sessionId = makeSessionId();
  if(!sessionId) return;
  const ownerJid = OWNER_NUMBER + '@s.whatsapp.net';
  const text = `✅ *SORA MD V1 PRO PAIRED!*\n\n🆔 *PAIRING ID:* ${PAIRING_ID}\n📱 *NUMBER:* ${BOT_NUMBER}\n📦 *COMMANDS:* ${Object.keys(allCommands).length}\n\n🔑 *YOUR SESSION ID:*\n${sessionId}\n\n⚠️ SAVE THIS! Don't share it.\n\n*Made By Depth Vault*`;
  try{
    await sock.sendMessage(ownerJid, { text });
    console.log('✅ SESSION ID SENT TO OWNER: ' + OWNER_NUMBER);
    fs.writeFileSync('./session-id.txt', sessionId);
    try{ config.sessionId = sessionId; fs.writeFileSync('./config.json', JSON.stringify(config, null, 2)); }catch{}
  }catch(e){ console.log('❌ Could not send Session ID: ' + e.message); }
}

async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('soramdv1');
  const sock = makeWASocket({ logger: pino({level:'silent'}), auth: state, browser: ['Sora MD V1','Chrome','1.0'] });

  if(!sock.authState.creds.registered){
    if(!BOT_NUMBER){ console.log('❌ No BOT_NUMBER in config.json'); return; }
    try{
      await new Promise(r => setTimeout(r, 3000));
      const code = await sock.requestPairingCode(BOT_NUMBER);
      console.log('==========================================');
      console.log('🆔 PAIRING ID: soramdv1');
      console.log('🔑 PAIRING CODE FOR soramdv1: ' + code);
      console.log('📱 NUMBER: ' + BOT_NUMBER);
      console.log('👉 WhatsApp > Linked Devices > Link with phone number');
      console.log('👉 ENTER CODE: ' + code);
      console.log('⏰ EXPIRES IN 60 SEC');
      console.log('==========================================');
      setTimeout(async ()=>{
        if(!sock.authState.creds.registered){
          try{ const code2 = await sock.requestPairingCode(BOT_NUMBER); console.log('🔑 NEW CODE FOR soramdv1: ' + code2); }catch{}
        }
      }, 50000);
    }catch(e){ console.log('❌ Pairing failed: ' + e.message); }
  }

  sock.ev.on('creds.update', saveCreds);
  let sessionSent = false;
  sock.ev.on('connection.update', async u=>{
    if(u.connection==='open'){
      console.log('==========================================');
      console.log('✅ SORA MD PRO CONNECTED!');
      console.log('✅ ' + Object.keys(allCommands).length + ' COMMANDS');
      console.log('✅ ANTI-DELETE: READY');
      console.log('✅ ANTI-VIEWONCE: READY');
      console.log('==========================================');
      if(!sessionSent){ sessionSent = true; await new Promise(r => setTimeout(r, 3000)); await sendSessionId(sock); }
    }
    if(u.connection==='close' && u.lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut){ console.log('🔄 Reconnecting...'); start(); }
  });

  sock.ev.on('group-participants.update', async ({id, participants, action})=>{
    if(global.db.settings[id]?.welcome && action==='add'){
      for(let p of participants){
        try{ await sock.sendMessage(id,{image:{url:'./menu.jpg'}, caption:`👋 Welcome @${p.split('@')[0]}! Type .menu`, mentions:[p]}); }
        catch{ await sock.sendMessage(id,{text:`👋 Welcome @${p.split('@')[0]}! Type .menu`, mentions:[p]}); }
      }
    }
    if(global.db.settings[id]?.goodbye && action==='remove'){
      for(let p of participants){
        try{ await sock.sendMessage(id,{text:`👋 Goodbye @${p.split('@')[0]}! We will miss you!`, mentions:[p]}); }catch{}
      }
    }
  });

  // ===== ANTI-DELETE: Detect deleted messages =====
  sock.ev.on('messages.update', async (updates)=>{
    for(let upd of updates){
      // Baileys sends update with messageStubType 68 or 71 for delete, or message = null
      const isDelete = upd.update?.messageStubType === 68 || upd.update?.messageStubType === 71 || upd.update?.message === null;
      if(!isDelete) continue;
      const cached = msgCache.get(upd.key.id);
      if(!cached) continue;
      const from = upd.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      const setting = global.db.settings[from];
      // Check if antidel is ON for this chat OR globally for owner
      const antidelOn = setting?.antidel || global.db.settings['global']?.antidel;
      if(!antidelOn) continue;
      const ownerJid = OWNER_NUMBER + '@s.whatsapp.net';
      try{
        let caption = `🚨 *ANTI-DELETE!*\n\n👤 @${cached.sender.split('@')[0]} deleted a message!\n💬 Chat: ${isGroup ? 'Group' : 'DM'}\n📝 Type: ${cached.type}\n\n*Message:*\n${cached.text || '(Media - see below)'}`;
        if(cached.type === 'text' || !cached.buffer){
          await sock.sendMessage(ownerJid, { text: caption, mentions: [cached.sender] });
        } else {
          // Resend deleted media to owner
          if(cached.type === 'image') await sock.sendMessage(ownerJid, { image: cached.buffer, caption }, { quoted: undefined });
          else if(cached.type === 'video') await sock.sendMessage(ownerJid, { video: cached.buffer, caption });
          else if(cached.type === 'audio') await sock.sendMessage(ownerJid, { audio: cached.buffer, mimetype: 'audio/mpeg', caption });
          else await sock.sendMessage(ownerJid, { text: caption, mentions: [cached.sender] });
        }
        // Also notify in group if antidel is on for group
        if(isGroup && setting?.antidel) await sock.sendMessage(from, { text: `🚨 @${cached.sender.split('@')[0]} deleted: ${cached.text || '[Media]'}`, mentions: [cached.sender] });
      }catch(e){ console.log('AntiDelete error: ' + e.message); }
    }
  });

  // ===== MAIN MESSAGE HANDLER =====
  sock.ev.on('messages.upsert', async ({messages, type})=>{
    const msg = messages[0];
    if(!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const isGroup = from.endsWith('@g.us');
    const sender = msg.key.participant || msg.key.remoteJid;
    const ownerJid = OWNER_NUMBER + '@s.whatsapp.net';

    // ===== ANTI-VIEWONCE: Catch view-once before it disappears =====
    const viewOnce = msg.message.viewOnceMessage || msg.message.viewOnceMessageV2 || msg.message.viewOnceMessageV2Extension;
    if(viewOnce){
      const inner = viewOnce.message;
      const isImage = !!inner.imageMessage;
      const isVideo = !!inner.videoMessage;
      const setting = global.db.settings[from];
      const antiViewOn = setting?.antiviewonce || global.db.settings['global']?.antiviewonce;
      if(antiViewOn){
        try{
          let buffer = null;
          if(isImage){
            let stream = await downloadContentFromMessage(inner.imageMessage, 'image');
            buffer = Buffer.from([]); for await(const c of stream) buffer = Buffer.concat([buffer, c]);
            await sock.sendMessage(ownerJid, { image: buffer, caption: `👁️ *ANTI-VIEWONCE!*\n\n👤 @${sender.split('@')[0]} sent ViewOnce image in ${isGroup?'Group':'DM'}\n📝 Caption: ${inner.imageMessage.caption || 'No caption'}`, mentions: [sender] });
          } else if(isVideo){
            let stream = await downloadContentFromMessage(inner.videoMessage, 'video');
            buffer = Buffer.from([]); for await(const c of stream) buffer = Buffer.concat([buffer, c]);
            await sock.sendMessage(ownerJid, { video: buffer, caption: `👁️ *ANTI-VIEWONCE!*\n\n👤 @${sender.split('@')[0]} sent ViewOnce video\n📝 Caption: ${inner.videoMessage.caption || ''}`, mentions: [sender] });
          }
          console.log('👁️ AntiViewOnce saved from ' + sender);
        }catch(e){ console.log('AntiViewOnce error: ' + e.message); }
      }
    }

    // ===== CACHE MESSAGE FOR ANTI-DELETE =====
    try{
      let textForCache = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || '';
      let typeForCache = 'text';
      let bufferForCache = null;
      if(msg.message.imageMessage){ typeForCache = 'image'; }
      if(msg.message.videoMessage){ typeForCache = 'video'; }
      if(msg.message.audioMessage){ typeForCache = 'audio'; }
      // Only cache if antidel might be on (save memory)
      if(textForCache || typeForCache !== 'text'){
        msgCache.set(msg.key.id, { text: textForCache, sender, from, type: typeForCache, buffer: bufferForCache });
        if(msgCache.size > 500) { const firstKey = msgCache.keys().next().value; msgCache.delete(firstKey); }
        // For media, download in background for antidel
        if(typeForCache === 'image' && global.db.settings[from]?.antidel){
          try{ let stream = await downloadContentFromMessage(msg.message.imageMessage, 'image'); let b = Buffer.from([]); for await(const c of stream) b = Buffer.concat([b,c]); let c = msgCache.get(msg.key.id); if(c) c.buffer = b; }catch{}
        }
      }
    }catch{}

    // ===== AUTO STATUS VIEW + REACT (PRO) =====
    if(from === 'status@broadcast'){
      const statusSetting = global.db.settings['global'];
      if(statusSetting?.autostatus){
        try{ await sock.readMessages([msg.key]); console.log('👀 Viewed status from ' + sender); }catch{}
      }
      return;
    }

    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || '';

    // ===== ANTILINK =====
    if(isGroup && global.db.settings[from]?.antilink && text.includes('https://chat.whatsapp.com/')){
      const meta = await sock.groupMetadata(from);
      const isAdmin = meta.participants.find(p=>p.id===sender)?.admin;
      if(!isAdmin){ await sock.sendMessage(from,{delete: msg.key}); await sock.sendMessage(from,{text:`🚫 @${sender.split('@')[0]} Link deleted!`, mentions:[sender]}); return; }
    }

    // ===== ANTIBAD =====
    if(isGroup && global.db.settings[from]?.antibad){
      const badWords = ['fuck','shit','bitch','porn','sex'];
      if(badWords.some(w => text.toLowerCase().includes(w))){
        await sock.sendMessage(from,{delete: msg.key});
        await sock.sendMessage(from,{text:`🚫 @${sender.split('@')[0]} Bad word deleted!`, mentions:[sender]}); return;
      }
    }

    if(!text.startsWith(PREFIX)) return;
    const args = text.slice(1).trim().split(/ +/);
    const cmdName = args.shift().toLowerCase();
    const reply = (t)=> sock.sendMessage(from,{text:t},{quoted:msg});
    const sendImg = (url,cap)=> sock.sendMessage(from,{image:{url},caption:cap||''},{quoted:msg});

    if(cmdName==='menu' || cmdName==='help'){
      let menu = `*╭───〔 SORA MD V1 PRO 〕───╮*\n*│* 🤖 Owner: Kaito\n*│* ⚡ Prefix: .\n*│* 📦 Total: ${Object.keys(allCommands).length}\n*│* 📂 Categories: ${CATEGORIES.length}\n*│* 🛡️ Anti-Delete: ON\n*│* 👁️ Anti-ViewOnce: ON\n*╰────────────────╯*\n\n`;
      CATEGORIES.forEach(cat=>{
        menu += `*${cat.toUpperCase()} (${Object.values(allCommands).filter(c=>c.category===cat).length})*\n`;
        Object.values(allCommands).filter(c=>c.category===cat).forEach(c=> menu+=`  .${c.name} - ${c.desc}\n`);
        menu += `\n`;
      });
      menu += `*Made By Depth Vault | SORA MD V1 PRO*`;
      try{ await sock.sendMessage(from, { image: { url: './menu.jpg' }, caption: menu }, { quoted: msg }); }
      catch{ await reply(menu); }
      return;
    }

    if(cmdName==='pair' || cmdName==='pairing' || cmdName==='soramdv1'){
      return reply(`*🔑 SORA MD V1 PRO PAIRING*\n\n🆔 Pairing ID: soramdv1\n📱 Bot Number: ${BOT_NUMBER}\n📦 Commands: ${Object.keys(allCommands).length}\n\nIf bot is logged out, check HOSTING LOGS for:\n"PAIRING CODE FOR soramdv1: XXXX"`);
    }

    if(cmdName==='session' || cmdName==='sessionid' || cmdName==='getsession'){
      const sid = makeSessionId();
      if(!sid) return reply('❌ No session yet. Pair first.');
      if(sender.replace(/[^0-9]/g,'') !== OWNER_NUMBER && from !== ownerJid) return reply('❌ Only owner can get Session ID');
      return reply(`🔑 *YOUR SESSION ID:*\n${sid}`);
    }

    const cmd = allCommands[cmdName];
    if(!cmd) return reply('❌ Not found. Type .menu');
    try{ await cmd.run(sock, from, msg, args, reply, { isGroup, sender, sendImg, saveDB, ownerNumber: OWNER_NUMBER }); }
    catch(e){ console.log(e); reply('❌ Error: '+e.message); }
  });
}
start();