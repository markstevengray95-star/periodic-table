// Server-only Vercel endpoint. Never ship database credentials or teacher key to clients.
const {randomBytes,randomInt,createHash,timingSafeEqual}=require('node:crypto');
const bank=[
 ['GCSE','Which particle determines an element’s atomic number?',['Neutron','Proton','Electron'],1,'Atomic number is the proton number.'],
 ['GCSE','What is the electron arrangement of neutral sodium?',['2,8,1','2,7,2','2,8,8'],0,'Sodium has 11 electrons when neutral.'],
 ['GCSE','Which particles differ between isotopes of the same element?',['Protons','Electrons in neutral atoms','Neutrons'],2,'Isotopes have equal proton numbers and different neutron numbers.'],
 ['GCSE','Why does solid sodium chloride not conduct electricity?',['Its ions cannot move freely','It has no ions','Its protons move freely'],0,'Ions are held in fixed lattice positions.'],
 ['GCSE','Why can graphite conduct electricity along its layers?',['Mobile protons','Delocalised electrons','Free carbon ions'],1,'Delocalised electrons carry charge.'],
 ['GCSE','Which halogen can displace bromine from bromide solution?',['Iodine','Helium','Chlorine'],2,'Chlorine is more reactive than bromine.'],
 ['GCSE','Which gas is produced when magnesium reacts with dilute hydrochloric acid?',['Hydrogen','Oxygen','Nitrogen'],0,'A metal reacting with dilute acid can form hydrogen and a salt.'],
 ['GCSE','What is the bond in a chlorine molecule?',['Metallic','Covalent','Ionic'],1,'The atoms share a pair of electrons.'],
 ['A-level','What is the maximum population of a d subshell?',['6','2','10'],2,'Five d orbitals each hold up to two electrons.'],
 ['A-level','What is the ground-state configuration of neutral copper?',['[Ar] 3d¹⁰ 4s¹','[Ar] 3d⁹ 4s²','[Ar] 3d⁸ 4s³'],0,'The observed lowest-energy configuration is [Ar] 3d¹⁰ 4s¹.'],
 ['A-level','Why is first ionisation energy lower for Al than Mg?',['Al has fewer protons','Al loses a higher-energy 3p electron','Al has no electron shielding'],1,'A 3p electron is removed from aluminium, rather than a 3s electron.'],
 ['A-level','What is the approximate H–O–H bond angle in water?',['180°','109.5°','104.5°'],2,'Two lone pairs compress the bond angle.'],
 ['A-level','Which molecular shape does CO₂ have?',['Linear','Bent','Trigonal planar'],0,'Two regions of electron density around carbon give a linear geometry.'],
 ['A-level','Which change explains the first ionisation energy decrease from P to S?',['A new principal shell','Pairing in a 3p orbital','A lower proton number'],1,'Paired electrons experience repulsion.'],
 ['A-level','How many nearest neighbours are around an ion in an ideal NaCl lattice?',['4','8','6'],2,'Each ion has six nearest neighbours of opposite charge.'],
 ['A-level','What type of attraction holds separate simple molecules together?',['Intermolecular forces','Metallic bonds','Ionic lattice attractions in all cases'],0,'Intermolecular forces act between molecules.']
];
const actions=new Set(['create','join','state','lock','start','reveal','next','answer','end','delete']);
const hash=s=>createHash('sha256').update(s).digest('hex');
const equal=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)));
function questions(level){const q=bank.filter(x=>level==='Mixed'||x[0]===level).map(([_,prompt,options,correct,feedback])=>({prompt,options:[...options],correct,feedback}));for(let i=q.length-1;i>0;i--){const j=randomInt(i+1);[q[i],q[j]]=[q[j],q[i]]}return q.slice(0,8)}
function roomCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from({length:8},()=>chars[randomInt(chars.length)]).join('')}
function config(env){return typeof env.ELEMENT_DB_URL==='string'&&/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(env.ELEMENT_DB_URL)&&typeof env.ELEMENT_DB_SERVER_KEY==='string'&&env.ELEMENT_DB_SERVER_KEY.length>=20&&typeof env.ELEMENT_TEACHER_KEY==='string'&&env.ELEMENT_TEACHER_KEY.length>=16}
async function handle(body,env=process.env,request=fetch){
 if(env.ELEMENT_LIVE_ENABLED!=='true'||!config(env))return {status:503,body:{error:'Live rooms are not configured yet.',configured:false}};
 if(!body||typeof body!=='object'||Array.isArray(body)||!actions.has(body.action))return {status:400,body:{error:'Invalid request.'}};
 const a=body.action;let token=body.token,code=typeof body.code==='string'?body.code.toUpperCase():'',p={action:a};
 if(a==='create'){
  if(typeof body.teacherKey!=='string'||body.teacherKey.length>256||!equal(body.teacherKey,env.ELEMENT_TEACHER_KEY))return {status:403,body:{error:'Invalid teacher access key.'}};
  if(!['GCSE','A-level','Mixed'].includes(body.level))return {status:400,body:{error:'Invalid level.'}};
  code=roomCode();token=randomBytes(32).toString('hex');p.questions=questions(body.level);
 }else{
  if(!/^[A-Z2-9]{8}$/.test(code))return {status:400,body:{error:'Enter an eight-character room code.'}};
  if(a==='join')token=randomBytes(32).toString('hex');
  else if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return {status:403,body:{error:'Invalid room session.'}};
 }
 if(a==='answer'){
  if(!Number.isInteger(body.round)||body.round<0||body.round>14||!Number.isInteger(body.choice)||body.choice<0||body.choice>2)return {status:400,body:{error:'Invalid answer.'}};
  p.round=body.round;p.choice=body.choice;
 }
 p.code=code;p.token_hash=hash(token);
 try{
  const key=env.ELEMENT_DB_SERVER_KEY,headers={'Content-Type':'application/json',apikey:key};
  if(!key.startsWith('sb_secret_'))headers.Authorization='Bearer '+key;
  const r=await request(env.ELEMENT_DB_URL.replace(/\/$/,'')+'/rest/v1/rpc/element_live_action',{method:'POST',headers,body:JSON.stringify({p}),signal:AbortSignal.timeout(9000)});
  if(!r.ok)return {status:503,body:{error:'Live room service is unavailable. Contact the teacher.'}};
  const result=await r.json();if(!result||typeof result!=='object')return {status:503,body:{error:'Invalid room service response.'}};
  if(result.error)return {status:409,body:{error:String(result.error)}};
  return {status:200,body:{...result,...(['create','join'].includes(a)?{token}:{})}};
 }catch(e){return {status:503,body:{error:'Live room service could not be reached.'}}}
}
async function endpoint(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).json({error:'POST required.'});
 if(req.headers.origin&&req.headers.host){try{if(new URL(req.headers.origin).host!==req.headers.host)return res.status(403).json({error:'Cross-origin request denied.'})}catch{return res.status(403).json({error:'Invalid origin.'})}}
 let body=req.body;
 try{if(typeof body==='string'){if(body.length>4096)throw Error();body=JSON.parse(body)}if(JSON.stringify(body??null).length>4096)throw Error()}catch{return res.status(400).json({error:'Invalid request body.'})}
 const r=await handle(body);return res.status(r.status).json(r.body);
}
module.exports=endpoint;module.exports.handle=handle;module.exports.questions=questions;
