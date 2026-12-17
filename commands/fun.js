const axios=require('axios');
module.exports=[
 {name:'joke',desc:'Random joke',run:async(s,f,m,a,reply)=>{ try{ const r=await axios.get('https://official-joke-api.appspot.com/random_joke'); reply('😂 '+r.data.setup+'\n'+r.data.punchline);}catch{ reply('😂 Why did Sora cross the road? To reply to you!'); } }},
 {name:'meme',desc:'Random meme',run:async(s,f,m,a,reply,ex)=>{ try{ const r=await axios.get('https://meme-api.com/gimme'); await ex.sendImg(r.data.url, '😂 '+r.data.title); }catch{ reply('😂 Meme failed'); } }},
 {name:'quote',desc:'Quote',run:async(s,f,m,a,reply)=>{ const qs=['Never give up - Kaito','Work hard, dream big','Sora MD is the best']; reply('💪 "'+qs[Math.floor(Math.random()*qs.length)]+'"'); }},
 {name:'fact',desc:'Random fact',run:async(s,f,m,a,reply)=>{ try{ const r=await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random'); reply('🧠 '+r.data.text);}catch{ reply('🧠 Honey never goes bad!'); } }},
 {name:'roast',desc:'Roast',run:async(s,f,m,a,reply)=> reply('🔥 '+(a.join(' ')||'You')+' - Your phone has more storage than your brain! 😂')},
 {name:'compliment',desc:'Compliment',run:async(s,f,m,a,reply)=> reply('✨ You are amazing! Sora says so!')},
 {name:'ship',desc:'Ship 2 people',run:async(s,f,m,a,reply)=>{ if(a.length<2) return reply('Use: .ship Kaito Sora'); reply(`💕 ${a[0]} ❤️ ${a[1]} = ${Math.floor(Math.random()*100)}% match!`); }},
 {name:'love',desc:'Love calc',run:async(s,f,m,a,reply)=> reply(`❤️ Love between ${a.join(' ')||'you'} = ${Math.floor(Math.random()*100)}%`)},
 {name:'8ball',desc:'Magic 8ball',run:async(s,f,m,a,reply)=> reply('🎱 '+['Yes!','No!','Maybe...','Definitely!','Ask again later'][Math.floor(Math.random()*5)])},
 {name:'flip',desc:'Coin flip',run:async(s,f,m,a,reply)=> reply('🪙 '+(Math.random()>0.5?'Heads':'Tails'))},
 {name:'dice',desc:'Roll dice',run:async(s,f,m,a,reply)=> reply('🎲 You rolled: '+(Math.floor(Math.random()*6)+1))},
 {name:'truth',desc:'Truth question',run:async(s,f,m,a,reply)=>{ const t=['What is your biggest secret?','Who is your crush?','What is your embarrassing moment?']; reply('🤔 Truth: '+t[Math.floor(Math.random()*t.length)]); }},
];