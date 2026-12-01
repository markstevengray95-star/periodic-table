const assert=require('node:assert/strict');
const {handle,questions}=require('../api/element-live.js');
(async()=>{
 const env={ELEMENT_LIVE_ENABLED:'true',ELEMENT_DB_URL:'https://example.supabase.co',ELEMENT_DB_SERVER_KEY:'test-secret-key-only-for-unit-tests',ELEMENT_TEACHER_KEY:'test-teacher-key-1234'};
 let calls=[];const mock=async(url,req)=>{calls.push(JSON.parse(req.body).p);return {ok:true,json:async()=>({code:calls.at(-1).code,role:'host',phase:'lobby'})}};
 assert.equal((await handle({action:'create'},{})).status,503);
 assert.equal((await handle({action:'create',teacherKey:'wrong',level:'GCSE'},env,mock)).status,403);
 assert.equal((await handle({action:'create',teacherKey:env.ELEMENT_TEACHER_KEY,level:'GCSE'},{...env,ELEMENT_LIVE_ENABLED:'false'},mock)).status,503);
 assert.equal(calls.length,0);
 const r=await handle({action:'create',teacherKey:env.ELEMENT_TEACHER_KEY,level:'GCSE'},env,mock);
 assert.equal(r.status,200);assert.match(r.body.token,/^[a-f0-9]{64}$/);assert.match(r.body.code,/^[A-Z2-9]{8}$/);assert.equal(calls[0].questions.length,8);assert.notEqual(calls[0].token_hash,r.body.token);assert.ok(!('teacherKey' in calls[0]));
 const bad=await handle({action:'answer',code:r.body.code,token:r.body.token,round:0,choice:3},env,mock);assert.equal(bad.status,400);
 const q=await handle({action:'answer',code:r.body.code,token:r.body.token,round:0,choice:1},env,mock);assert.equal(q.status,200);assert.equal(calls.at(-1).choice,1);assert.ok(!('token' in calls.at(-1)));
 for(const level of ['GCSE','A-level','Mixed']){const a=questions(level);assert.equal(a.length,8);assert.equal(new Set(a.map(x=>x.prompt)).size,8);assert.ok(a.every(x=>x.options.length===3&&x.correct>=0&&x.correct<3))}
 console.log('PASS live endpoint configuration, teacher access validation, hashed sessions and question bank');
})().catch(e=>{console.error(e);process.exitCode=1});
