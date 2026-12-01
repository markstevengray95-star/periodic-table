/* Phase 14 — game question generator and scoring. All questions use bundled data. */
(function(root){
 const modes=[
  {id:'detective',name:'Element detective',description:'Identify elements from atomic number, shell clues and familiar families.',timed:false},
  {id:'map',name:'Periodic table hunt',description:'Locate elements on a clickable periodic table using their names or atomic numbers.',timed:false},
  {id:'sprint',name:'Chemistry sprint',description:'A 90-second mixed-knowledge challenge with a streak bonus.',timed:true},
  {id:'mission',name:'Research station',description:'Recover five research modules by solving chemistry questions. Wrong answers provide hints and allow another attempt.',timed:false}
 ];
 function shuffle(items,random=Math.random){let a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function generate(DATA,config,learning,random=Math.random){
  const elements=DATA.slice(0,36),questions=[];
  const opts=(e)=>shuffle([e,...shuffle(elements.filter(x=>x.z!==e.z),random).slice(0,3)],random);
  for(const e of elements){const shells=config.shellCounts(e.z),options=opts(e);questions.push({id:'detect'+e.z,mode:'detective',prompt:'Which element has '+e.z+' protons'+(e.z<=20?' and a neutral electron arrangement of '+shells.join(', '):'')+'?',options:options.map(x=>x.n+' ('+x.s+')'),correct:options.findIndex(x=>x.z===e.z),z:e.z,feedback:'Atomic number '+e.z+' identifies '+e.n+' ('+e.s+').',link:'explore'});}
  for(const e of DATA.slice(0,54)){questions.push({id:'map'+e.z,mode:'map',prompt:'Locate '+e.n+' ('+e.s+') on the periodic table.',correct:e.z,z:e.z,feedback:e.n+' has atomic number '+e.z+' and is in period '+e.period+'.',link:'explore'})}
  for(const q of learning.filter(q=>q.type==='choice'||q.type==='number'||q.type==='text')){
   if(q.type==='choice'){const options=shuffle(q.options.map((x,i)=>({x,i})),random);questions.push({id:'sprint'+q.id,mode:'sprint',level:q.level,prompt:q.prompt,options:options.map(o=>o.x),correct:options.findIndex(o=>o.i===q.correct),feedback:q.feedback,link:q.link,z:q.z,topic:q.topic})}
   else if(q.type==='number'&&Number.isInteger(q.correct)){const n=q.correct,other=[n+1,n+2,n>0?n-1:n+3],options=shuffle([n,...other],random);questions.push({id:'sprint'+q.id,mode:'sprint',level:q.level,prompt:q.prompt,options:options.map(String),correct:options.indexOf(n),feedback:q.feedback,link:q.link,z:q.z,topic:q.topic})}
  }
  return questions;
 }
 function mission(questions,level,random=Math.random){const pool=questions.filter(q=>q.mode==='sprint'&&(level==='mixed'||q.level===level));const order=['Atomic structure','Periodic trends','Bonding & materials','Reactions','History'];return order.map((topic,i)=>{const available=pool.filter(q=>q.topic===topic);return shuffle(available,random)[0]}).filter(Boolean)}
 function points(correct,streak,timed,seconds){return correct?100+Math.min(Math.max(streak-1,0),5)*20+(timed?Math.min(50,Math.floor(Math.max(0,seconds)/2)):0):0}
 root.ElementGames={modes,shuffle,generate,mission,points};
})(globalThis);
