// SORA MD V0.1 - PAIRING SITE FOR RENDER
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
const PORT = process.env.PORT || 3000;
const PAIRING_ID = 'soramdv1';
const CHANNEL_ID = process.env.CHANNEL_ID || '0029Vb9Lm921NCrOCKMFSh1M';
const CHANNEL_LINK = 'https://whatsapp.com/channel/' + CHANNEL_ID;
let pairingSockets = {};
app.get('/', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'index.html')); });
app.post('/api/pair', async (req, res) => {
  let { number } = req.body;
  if(!number) return res.json({ success: false, message: 'Enter number' });
  number = number.replace(/[^0-9]/g, '');
  if(number.length < 10) return res.json({ success: false, message: 'Invalid number. Use 263771234567' });
  const sessionDir = `./pair-${number}`;
  if(fs.existsSync(sessionDir)) fs.rmSync(sessionDir, { recursive: true, force: true });
  try{
    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
    const sock = makeWASocket({ logger: pino({level:'silent'}), auth: state, browser: ['Sora MD V0.1','Chrome','1.0'] });
    pairingSockets[number] = sock;
    sock.ev.on('creds.update', saveCreds);
    await new Promise(r => setTimeout(r, 2000));
    if(sock.authState.creds.registered){ return res.json({ success: false, message: 'Already paired!' }); }
    const code = await sock.requestPairingCode(number);
    console.log(`🔑 PAIR CODE for ${number}: ${code} | Pairing ID: ${PAIRING_ID}`);
    sock.ev.on('connection.update', async (u) => {
      if(u.connection === 'open'){
        console.log(`✅ ${number} PAIRED!`);
        try{
          await new Promise(r => setTimeout(r, 2000));
          const creds = fs.readFileSync(`${sessionDir}/creds.json`, 'utf-8');
          const sessionId = PAIRING_ID + '~' + Buffer.from(creds).toString('base64');
          fs.writeFileSync(`./session-${number}.txt`, sessionId);
          if(!fs.existsSync('./soramdv1')) fs.mkdirSync('./soramdv1', { recursive: true });
          fs.copyFileSync(`${sessionDir}/creds.json`, './soramdv1/creds.json');
          try{ await sock.newsletterFollow(CHANNEL_ID + '@newsletter'); console.log('✅ Auto-followed channel'); }catch(e){ console.log('Channel follow: ' + e.message); }
          try{ await sock.sendMessage(number + '@s.whatsapp.net', { text: `✅ *SORA MD V0.1 PAIRED!*\n\n🆔 Pairing ID: ${PAIRING_ID}\n\n🔑 *YOUR SESSION ID:*\n${sessionId}\n\n📢 *YOU JOINED OUR CHANNEL!*\n${CHANNEL_LINK}\n\nTap link > FOLLOW ✅\n\nCopy Session ID and paste in Render > SESSION_ID` }); }catch{}
        }catch(e){ console.log('Session gen error: ' + e.message); }
      }
    });
    return res.json({ success: true, code, pairingId: PAIRING_ID, number, channelLink: CHANNEL_LINK, message: 'Enter this code in WhatsApp > Linked Devices' });
  }catch(e){ return res.json({ success: false, message: 'Pair failed: ' + e.message }); }
});
app.get('/api/session/:number', async (req, res) => {
  let number = req.params.number.replace(/[^0-9]/g, '');
  const file = `./session-${number}.txt`;
  if(fs.existsSync(file)){
    const sessionId = fs.readFileSync(file, 'utf-8');
    return res.json({ success: true, paired: true, sessionId, pairingId: PAIRING_ID, channelLink: CHANNEL_LINK });
  }
  return res.json({ success: false, paired: false, message: 'Not paired yet' });
});
app.get('/api/health', (req, res) => res.json({ status: 'online', bot: 'SORA MD V0.1', pairingId: PAIRING_ID, channel: CHANNEL_LINK }));
app.listen(PORT, () => { console.log('🌐 SORA MD V0.1 PAIR SITE RUNNING on ' + PORT); console.log('📢 Channel: ' + CHANNEL_LINK); });