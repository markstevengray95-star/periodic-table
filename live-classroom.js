/* Teacher-controlled live rooms, with no student names or accounts. */
(()=>{
 const nav=$('nav'),tab=document.createElement('button');tab.dataset.page='live';tab.textContent='Live classroom';nav.insertBefore(tab,nav.querySelector('[data-page="quiz"]'));
 const root=document.createElement('section');root.id='live';root.className='hidden panel live-page';
 root.innerHTML='<div class="eyebrow">CLASSROOM CHALLENGES</div><h2>Live chemistry challenge</h2><p class="notice">Teachers create a room, students join with an eight-character code, and the teacher controls each round. Students receive anonymous player numbers. No email or name is requested.</p><div id="live-entry" class="live-grid"><div class="live-panel"><h3>Host a challenge</h3><label>Teacher access key <input id="live-key" type="password" autocomplete="off"></label><label>Level <select id="live-level"><option>GCSE</option><option>A-level</option><option>Mixed</option></select></label><button id="live-create">Create room</button></div><div class="live-panel"><h3>Join a challenge</h3><label>Room code <input id="live-code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button id="live-join">Join room</button></div></div><p id="live-status" class="notice" role="status"></p><div id="live-room" hidden><div class="live-head"><div><small>ROOM CODE</small><strong id="live-room-code"></strong></div><div><small>YOUR ROLE</small><strong id="live-name"></strong></div><div><small>ROUND</small><strong id="live-round"></strong></div><button id="live-leave">Leave room</button></div><div class="live-grid"><div class="live-panel"><h3 id="live-title"></h3><p id="live-prompt"></p><div id="live-options"></div><p id="live-feedback" aria-live="polite"></p><div id="live-host" class="live-host" hidden><button id="live-lock">Lock room</button><button id="live-start">Start</button><button id="live-reveal">Reveal answer</button><button id="live-next">Next question</button><button id="live-end">End challenge</button><button id="live-delete">Delete room</button></div></div><div class="live-panel"><h3>Class leaderboard</h3><p id="live-count"></p><div id="live-scores"></div></div></div></div><p class="notice">Rooms expire after two hours. Teachers can delete rooms immediately. Scores are for low-stakes practice only. If live rooms are not configured, the existing Classroom and Games tools still work offline.</p>';
 $('quiz').before(root);
 let active=false,session=null,state=null,poll=null,busy=false,revision=0;
 const key='element-live-session-v1';try{const s=JSON.parse(sessionStorage.getItem(key)||'null');if(s&&/^[A-Z2-9]{8}$/.test(s.code)&&/^[a-f0-9]{64}$/.test(s.token))session=s}catch{}
 function remember(){try{if(session)sessionStorage.setItem(key,JSON.stringify(session));else sessionStorage.removeItem(key)}catch{}}
 function status(s){$('live-status').textContent=s}
 function stop(){if(poll!==null)clearTimeout(poll);poll=null}
 function schedule(){stop();if(active&&session&&!document.hidden)poll=setTimeout(()=>request('state'),4000)}
 function showEntry(){state=null;$('live-entry').hidden=false;$('live-room').hidden=true}
 function render(){
 if(!state){showEntry();return}
 $('live-entry').hidden=true;$('live-room').hidden=false;$('live-room-code').textContent=state.code;$('live-name').textContent=state.name;$('live-round').textContent=state.round<0?'Lobby':(state.round+1)+' / '+state.totalRounds;
 const phase=state.phase,host=state.role==='host',q=state.question;
 $('live-title').textContent={lobby:'Waiting for players',question:'Choose your answer',reveal:'Answer revealed',finished:'Challenge complete'}[phase]||'Live room';
 $('live-prompt').textContent=q?.prompt||(phase==='lobby'?'Share the room code with the class.':'Review the final leaderboard.');
 $('live-options').replaceChildren(...(q?.options||[]).map((s,i)=>{const b=document.createElement('button');b.textContent=String.fromCharCode(65+i)+'. '+s;b.disabled=host||phase!=='question'||state.ownAnswer!==null||busy;b.classList.toggle('live-selected',state.ownAnswer===i);if((phase==='reveal'||phase==='finished')&&q.correct===i)b.classList.add('live-correct');b.onclick=()=>request('answer',{round:state.round,choice:i});return b}));
 $('live-feedback').textContent=phase==='reveal'||phase==='finished'?q?.feedback||'':state.ownAnswer!==null&&!host?'Answer recorded. Wait for the teacher.':'';
 $('live-host').hidden=!host;
 for(const [id,visible] of [['lock',phase==='lobby'],['start',phase==='lobby'],['reveal',phase==='question'],['next',phase==='reveal'],['end',phase!=='finished'],['delete',true]]){$('live-'+id).hidden=!visible;$('live-'+id).disabled=busy||(id==='start'&&state.playerCount===0)}
 $('live-lock').textContent=state.locked?'Unlock room':'Lock room';$('live-next').textContent=state.round+1>=state.totalRounds?'Finish challenge':'Next question';
 $('live-count').textContent=state.playerCount+' joined · '+state.answered+' answered this round';
 $('live-scores').replaceChildren(...state.players.map(p=>{const r=document.createElement('div');r.className='live-score';const n=document.createElement('span');n.textContent=p.name;const v=document.createElement('strong');v.textContent=p.score===null?'—':p.score+' pts';r.append(n,v);return r}));
 }
 async function request(action,extra={}){
 if(busy)return;busy=true;stop();const stamp=revision;
 $('live-create').disabled=$('live-join').disabled=true; if(state)render();
 try{
 const res=await fetch('/api/element-live',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...session,...extra}),cache:'no-store',signal:AbortSignal.timeout(12000)});
 let data;try{data=await res.json()}catch{throw Error('Live rooms are not available on this server. Use Classroom or Games instead.')}
 if(stamp!==revision)return;
 if(!res.ok){if(action==='state'&&res.status===409){session=null;remember();showEntry()}throw Error(data.error||'Could not connect.')}
 if(data.deleted){session=null;remember();showEntry();status('Room deleted.');return}
 if(data.token){session={code:data.code,token:data.token};remember()}
 state=data;status('Connected · updates every four seconds.');
 }catch(e){if(stamp===revision)status(e.message||'Connection unavailable.')}finally{if(stamp===revision){busy=false;$('live-create').disabled=$('live-join').disabled=false;render();schedule()}}
 }
 $('live-create').onclick=()=>{const teacherKey=$('live-key').value;$('live-key').value='';request('create',{teacherKey,level:$('live-level').value})};
 $('live-join').onclick=()=>request('join',{code:$('live-code').value.trim().toUpperCase()});
 $('live-leave').onclick=()=>{revision++;busy=false;stop();session=null;remember();showEntry();$('live-create').disabled=$('live-join').disabled=false;status('You left the room. Teachers should delete rooms when finished.')};
 for(const a of ['lock','start','reveal','next','end','delete'])$('live-'+a).onclick=()=>{if(a==='delete'&&!confirm('Delete this room and its scores for everyone?'))return;request(a)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(active&&session)request('state')});
 const oldPage=page;page=function(p){active=p==='live';if(!active)stop();oldPage(p);root.classList.toggle('hidden',!active);if(active){for(const b of nav.querySelectorAll('button'))b.classList.toggle('active',b.dataset.page==='live');render();if(session)request('state')}};
 showEntry();
})();
