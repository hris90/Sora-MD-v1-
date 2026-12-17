const axios = require('axios');
async function ai(prompt){
  try{
    const r = await axios.post('https://text.pollinations.ai/openai', { messages: [{ role: 'user', content: prompt }], model: 'openai' }, { timeout: 20000, headers: { 'Content-Type': 'application/json' } });
    if(r.data?.choices?.[0]?.message?.content) return r.data.choices[0].message.content;
  }catch{}
  try{
    const r = await axios.get(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai`, { timeout: 20000 });
    if(typeof r.data === 'string' && r.data.length > 5) return r.data;
  }catch{}
  return "Sora AI busy, try again.";
}
module.exports=[
 {name:'ai',desc:'Ask Sora AI',run:async(s,f,m,a,reply)=>{ if(!a.length) return reply('Use: .ai hello'); reply('🤖 Sora: '+await ai(a.join(' '))) }},
 {name:'gpt',desc:'ChatGPT style',run:async(s,f,m,a,reply)=> reply(await ai(a.join(' ')||'Hi'))},
 {name:'gemini',desc:'Gemini AI',run:async(s,f,m,a,reply)=> reply(await ai(a.join(' ')||'Hi'))},
 {name:'sora',desc:'Talk to Sora',run:async(s,f,m,a,reply)=> reply('✨ Sora: '+await ai(a.join(' ')||'Hi'))},
 {name:'ask',desc:'Ask anything',run:async(s,f,m,a,reply)=> reply(await ai(a.join(' ')))},
 {name:'imagine',desc:'AI Image',run:async(s,f,m,a,reply)=>{ if(!a.length) return reply('Use: .imagine a cat'); await s.sendMessage(f,{image:{url:`https://image.pollinations.ai/prompt/${encodeURIComponent(a.join(' '))}?nologo=true`},caption:'🎨 Sora: '+a.join(' ')},{quoted:m}) }},
 {name:'code',desc:'Generate code',run:async(s,f,m,a,reply)=> reply(await ai('Write clean code for: '+a.join(' ')))},
 {name:'translate',desc:'Translate Shona/English',run:async(s,f,m,a,reply)=> reply(await ai('Translate to Shona and English: '+a.join(' ')))},
 {name:'story',desc:'AI Story',run:async(s,f,m,a,reply)=> reply(await ai('Write short story about '+a.join(' ')))},
 {name:'poem',desc:'AI Poem',run:async(s,f,m,a,reply)=> reply(await ai('Write poem about '+a.join(' ')))},
 {name:'lyrics',desc:'Song lyrics',run:async(s,f,m,a,reply)=> reply(await ai('Write song lyrics about '+a.join(' ')))},
 {name:'math',desc:'Solve math',run:async(s,f,m,a,reply)=>{ try{ reply('🧮 Answer: '+eval(a.join(' '))) }catch{ reply('Use: .math 5*5') } }},
];