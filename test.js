// SORA MD V1 - TEST FOR ACODE CONSOLE
const fs = require('fs');
console.log('==========================================');
console.log('🧪 SORA MD V1 - ACODE CONSOLE TEST');
console.log('==========================================');

// 1. Check files
const files = ['index.js','package.json','config.json','menu.jpg','commands/ai.js','commands/download.js','commands/settings.js','commands/fun.js','commands/games.js','commands/group.js'];
let ok = true;
files.forEach(f=>{
  if(fs.existsSync('./'+f)) console.log('✅ Found: ' + f);
  else { console.log('❌ MISSING: ' + f + ' <- Layer wrong!'); ok = false; }
});

// 2. Check config
try{
  const cfg = JSON.parse(fs.readFileSync('./config.json'));
  console.log('------------------------------------------');
  console.log('🆔 Pairing ID: ' + cfg.pairingId);
  console.log('📱 Bot Number: ' + cfg.number);
  if(!cfg.number || cfg.number === '263771234567') console.log('⚠️ WARNING: Change number in config.json to your real number!');
  if(cfg.pairingId !== 'soramdv1') console.log('⚠️ WARNING: pairingId must be soramdv1');
  else console.log('✅ Pairing ID is soramdv1');
}catch(e){ console.log('❌ config.json error: ' + e.message); ok = false; }

// 3. Count commands
let total = 0;
['ai','download','settings','fun','games','group'].forEach(cat=>{
  try{
    const cmds = require(`./commands/${cat}.js`);
    console.log(`✅ ${cat}: ${cmds.length} commands`);
    total += cmds.length;
  }catch(e){ console.log(`❌ ${cat} FAILED: ` + e.message); ok = false; }
});
console.log('------------------------------------------');
console.log(`📦 TOTAL: ${total} / 70`);
if(total === 70) console.log('✅ ALL 70 COMMANDS LOADED!');
else console.log('❌ Should be 70, you are missing some!');

// 4. Check menu.jpg size
try{
  const stat = fs.statSync('./menu.jpg');
  console.log(`🖼️ menu.jpg: ${(stat.size/1024).toFixed(0)} KB - OK`);
}catch{ console.log('❌ menu.jpg missing - .menu will be text only'); }

console.log('==========================================');
if(ok && total===70) console.log('🎉 READY! Now run: node index.js');
else console.log('⚠️ FIX ERRORS ABOVE, THEN RUN AGAIN');
console.log('==========================================');