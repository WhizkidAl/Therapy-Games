/* Generic UI; participant data comes only from the selected repository adapter. */
(function(){
'use strict';
const C=window.TOOLKIT_CONTENT, $=id=>document.getElementById(id);
const teaching=window.ToolkitTeaching;
const stages=teaching.stages.map(stage=>stage[0]);
const S={framework:'F02',module:'F02.2',participant:'demo-01',mode:'organiser',stage:0,assignments:[],attempts:[],pending:null,dirty:false,cloud:false,adapter:null,generation:0,busy:false,knowledgeRevealed:false,modelViewed:false};
const demoKey='wk-toolkit-synthetic-v2';
let f02Science, f02Observation, clinicalWorkspace;
function n(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e}
function option(value,text){const e=n('option',text);e.value=value;return e}
function msg(text){$('status').textContent=text}
function framework(){return C.frameworks.find(f=>f.id===S.framework)}
function mod(){return C.modules.find(m=>m.id===S.module)||{id:S.framework,parentId:S.framework,version:framework().version,title:framework().title,purpose:framework().purpose,prompts:framework().steps.map((s,i)=>['step-'+i,s,'Use a specific example and explain your thinking.']),model:framework().example,practice:'Use a new example. Explain it to someone who does not know the topic.'}}
const ownContext={id:'own-example',presented:'Use a story, clip, question or activity you already work with. Discuss it aloud or refer to it outside this page.',source:'Your material provides the example. The toolkit provides the prompts.',clarify:'“What background would help me understand this?”'};
function contexts(){return [ownContext,...teaching.packs.filter(pack=>pack.module===mod().id),...C.contexts];}
function context(){return contexts().find(c=>c.id===$('context').value)||C.contexts[0];}
function setContexts(preferred=$('context').value||C.contexts[0].id){
 const options=contexts();
 $('context').replaceChildren(...options.map(c=>option(c.id,c===ownContext?'Use my own material':c.domain+' · '+c.title)));
 $('context').value=options.some(c=>c.id===preferred)?preferred:C.contexts[0].id;
 S.lastContext=$('context').value;
}
function syncStage(){
 const [name,title,action,prompts]=teaching.stages[S.stage];
 const c=context(),m=mod();
 $('stageTitle').textContent=title;
 $('stageFocus').textContent=c.focus||m.purpose;
 $('stageHelp').textContent=action;
 $('stageSteps').replaceChildren(...(c.prompts?.[S.stage]||prompts).map(prompt=>n('li',prompt)));
 $('example').textContent=c.model||m.model;
 const visible=!!S.showModel||S.stage===1;
 $('example').hidden=!visible;
 if(visible)S.modelViewed=true;
 $('captureStage').textContent='Current teaching stage: '+name+'.';
 $('stages').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',S.stage===i));
}

function assignment(){return S.assignments.find(a=>a.participant_id===S.participant&&a.module_id===mod().id&&a.content_version===mod().version)}
function persistDemo(){if(!S.cloud){try{sessionStorage.setItem(demoKey,JSON.stringify({assignments:S.assignments,attempts:S.attempts}));return true}catch{msg('Browser storage is unavailable. Sample entries remain in this tab only.');return false}}}
function restoreDemo(){try{const v=JSON.parse(sessionStorage.getItem(demoKey)||'{}');S.assignments=Array.isArray(v.assignments)?v.assignments.filter(a=>a.participant_id?.startsWith('demo-')):[];S.attempts=Array.isArray(v.attempts)?v.attempts.filter(a=>a.synthetic===true):[]}catch{S.assignments=[];S.attempts=[]}}
function confirmLeave(){return !S.dirty&&!S.pending&&!S.wonderDirty||confirm('There is an unsaved response. Discard it and change selection?')}
function clearDraft(){S.wonderDirty=false;$('wonderQuestion').value='';S.wonderId=null;S.continuationId=null;S.stage=0;S.dirty=false;S.pending=null;S.knowledgeRevealed=false;S.modelViewed=false;S.showModel=false;$('observation').reset();$('sessionDate').value=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Perth'}).format(new Date());$('responseForm').replaceChildren();$('retry').hidden=true;$('save').disabled=false;setBusy(false)}
function setBusy(b){S.busy=b;document.querySelectorAll('[data-lock]').forEach(e=>e.disabled=b);document.querySelectorAll('#responseForm button,#responseForm input,#responseForm textarea,#responseForm select,#observation input,#observation select,#observation textarea,#wonderQuestion').forEach(e=>e.disabled=b||!!S.pending);$('save').disabled=b||!assignment()||!!S.pending;$('retry').disabled=b;$('assign').disabled=b||S.mode==='enjoy'||!!assignment();}
function supportSummary(d){const a=d.support;return d.performance+'; visual '+a.visual+'; verbal '+a.verbal+'; specific '+a.specific+'; models '+a.modelling}
function measureSummary(d){const m=d.measures;if(!m)return 'No skill observation recorded';const title=C.targets.find(t=>t[0]===m.target)?.[1]||'Not assessed';return title+' · '+(m.accuracy?m.accuracy.successful+'/'+m.accuracy.applicable+' opportunities':'accuracy not assessed')+' · '+m.complexity+' · '+m.familiarity;}
function render(preferredContext){const f=framework(),m=mod();setContexts(preferredContext);$('title').textContent=m.title;$('ref').textContent=m.id+' · v'+m.version+' · '+f.id+' '+f.title;$('purpose').textContent=m.purpose;
 $('library').replaceChildren(...C.frameworks.map(x=>{const b=n('button',x.id+' · '+x.title);b.type='button';b.dataset.lock='';b.setAttribute('aria-pressed',x.id===f.id);b.onclick=()=>{if(S.busy||!confirmLeave())return;clearDraft();S.framework=x.id;S.module=x.modules[0]||x.id;render()};return b}));
 $('module').replaceChildren(option(f.id,'Core reference'),...C.modules.filter(x=>x.parentId===f.id).map(x=>option(x.id,x.id+' · '+x.title)));$('module').value=S.module;
 $('steps').replaceChildren(...m.prompts.map(p=>n('li',p[1])));$('practice').textContent=m.practice;
 $('model').textContent='Show a sample answer';
 $('stages').replaceChildren(...stages.map((title,i)=>{const b=n('button',title);b.type='button';b.className='secondary';b.dataset.lock='';b.onclick=()=>{if(S.busy||S.pending)return;S.stage=i;S.showModel=false;syncStage();if(i===1)S.dirty=true};return b}));
 $('assignment').textContent=assignment()?'Assigned version: '+m.id+' v'+m.version:'Assign this module version before recording.';$('assign').disabled=!!assignment();$('save').disabled=!assignment();
 $('belonging').hidden=!S.framework.startsWith('F09');$('flow').hidden=S.framework!=='F09';renderActivity();renderHistory();
}

function field(id,label,help){const box=n('div');box.className='organiser-card';const l=n('label',label);l.htmlFor='r-'+id;const t=n('textarea');t.id='r-'+id;t.rows=3;t.maxLength=2000;t.dataset.response=id;t.setAttribute('aria-describedby','help-'+id);const h=n('p',help);h.id='help-'+id;h.className='help';box.append(l,h,t);return box}
function renderActivity(){const m=mod(),c=context();const own=c===ownContext;$('exampleLabel').textContent=own?'Your own example':c.title||'Ready-made example';$('revealBackground').hidden=!c.knowledge;$('revealMeaning').hidden=!c.meaning;const link=$('exampleSource');link.hidden=!c.link;if(c.link){link.textContent=c.link[0];link.href=c.link[1]}else{link.textContent='';link.removeAttribute('href')}syncStage();$('stimulus').textContent=c.presented;$('source').textContent=c.source;$('background').textContent=c.knowledge||'';$('background').hidden=true;$('meaning').textContent=c.meaning||'';$('meaning').hidden=true;
 $('modeHelp').textContent=S.mode==='teach-me'?'Teach Me: you are the expert. Choose something the listener does not know. Establish what they know, explain the missing context and connection, then invite them to tell you what they understood. You may type or explain aloud; the clinician records only the relevant response.':'Use the panels to organise your thinking, then explain it to a listener.';
 $('modeHelp').textContent+=' '+(m.activity||'');
 let fields=(S.mode==='investigate'?C.investigate.map(([id,title,help,refs])=>field(id,title,help+' Frameworks: '+refs)):m.prompts.map(p=>field(...p)));
 if(S.mode==='investigate'||S.mode==='teach-me')fields.unshift(field('topic','My chosen topic or interest','Choose something you want to explore or explain. The generic context is optional; use your own topic here.'));
 if(S.mode==='investigate'){
  $('modeHelp').textContent='Investigate: follow your own curiosity. Use any of these frameworks together; you do not need to complete every panel in one session. Save your response and return to it later.';
  const bank=n('details'),summary=n('summary','Optional social investigation ideas — F10.2');bank.append(summary,n('p','Explore how people and groups work; the aim is understanding, not conformity.'));
  C.socialInvestigations.forEach(([title,q])=>bank.append(n('p',title+': '+q)));fields.unshift(bank);
  const refs=n('details');refs.append(n('summary','Open F02 and F06 reference scaffolds'));
  for(const id of ['F02','F06']){const f=C.frameworks.find(x=>x.id===id);refs.append(n('h3',id+' · '+f.title));const ol=n('ol');f.steps.forEach(s=>ol.append(n('li',s)));refs.append(ol)}fields.push(refs);
 }
 if(m.id==='F01.2'||S.mode==='investigate'){
  const types=n('div');types.className='organiser-card';const l=n('label','Try a question type');l.htmlFor='questionType';const select=n('select');select.id='questionType';select.dataset.response='question-type';select.append(option('','Choose…'),...C.questionTypes.map(([kind,q])=>option(kind,kind+' — '+q)));types.append(l,select,n('p','Compare a vague observation with a narrower question. Name what you want to find out and how you could investigate it.'));fields.unshift(types);
 }
 if(S.mode==='teach-me')fields.unshift(field('listener-before','Before: what does your listener know?','Ask; do not guess from their age, culture or interests.'));
 if(S.mode==='teach-me'){fields.push(field('teach-explanation','My Teach Me explanation','Explain the unfamiliar idea with enough context, precise details and meaningful links.'),field('listener-after','After: what did the listener understand?','Invite clarification and adapt if needed. Not knowing a reference is not a deficit.'));const box=n('div');box.className='organiser-card';box.append(n('h3','My self-check'));C.teachSelfCheck.forEach((q,i)=>{const l=n('label',q),s=n('select');s.id='self-'+i;l.htmlFor=s.id;s.dataset.response='self-'+i;s.append(option('','Not checked'),option('yes','Yes'),option('revisit','Revisit'),option('unsure','Unsure'));box.append(l,s)});fields.push(box);}
 if(m.id==='F04.3'&&S.mode!=='investigate')for(const kind of ['purpose','effect']){const box=fields.find(x=>x.querySelector('[data-response="'+kind+'"]'));const l=n('label',kind==='purpose'?'Evidence for intention':'Evidence for effect');l.htmlFor='r-'+kind+'-basis';const s=n('select');s.id=l.htmlFor;s.dataset.response=kind+'-basis';s.append(option('unknown','Unknown / not established'),option('observed','Observed'),option('reported','Reported by the person / source'),option('inferred','Inferred / possible'));box.append(l,s);}
 if(m.cards&&S.mode!=='investigate'){const box=n('div');box.className='classification';box.append(n('h3','Apply the working definition'),n('p','A triangle is a closed, flat shape with exactly three straight sides. Decide before revealing feedback.'));
 m.cards.forEach(([text,answer,why],i)=>{const card=field('card-'+i+'-why',text,'Explain which defining characteristic supports your decision.');const l=n('label','Classification');l.htmlFor='r-card-'+i;const select=n('select');select.id=l.htmlFor;select.dataset.response='card-'+i;select.append(option('','Choose…'),option('example','Example'),option('non-example','Non-example'),option('borderline','Borderline / insufficient information'));card.prepend(l,select);const b=n('button','Reveal feedback');b.type='button';b.className='secondary';const feedback=n('p');b.onclick=()=>{feedback.textContent=answer+': '+why;S.modelViewed=true;S.dirty=true};card.append(b,feedback);box.append(card)});fields.push(box);}
 if(S.framework==='F07'&&S.mode==='organiser')fields=[window.ToolkitUpdate03.matrix(n,field,C,c.id==='english-audience'?['Audience','Language']:[])];
 if(m.relational&&S.mode!=='investigate'){const box=n('details');box.className='classification';box.id='relational';box.append(n('summary','Explain why things fit, match or work together'));const examples=n('details');examples.append(n('summary','Show worked examples (changes task conditions)'));examples.querySelector('summary').onclick=()=>{if(!examples.open){S.modelViewed=true;S.dirty=true}};C.relationalExamples.forEach(([kind,text])=>examples.append(n('p',kind+': '+text)));box.append(examples);m.relational.forEach(([id,title,help])=>box.append(field('relational-'+id,title,help)));fields.push(box);}
 if(S.framework==='F09'){const box=n('details');box.className='classification';box.id='humour';box.append(n('summary','Explore humour and shared knowledge'));C.humourPrompts.forEach(([id,title,help])=>box.append(field('humour-'+id,title,help)));fields.push(box);}
 const enjoyment=S.mode==='enjoy';$('assign').disabled=enjoyment||!!assignment();$('assignment').textContent=enjoyment?'Enjoy and share needs no assignment.':assignment()?'Assigned version: '+m.id+' v'+m.version:'Assign this module version before recording.';window.ToolkitPilot.reset(m.id);$('capture').hidden=enjoyment;$('review').hidden=enjoyment;$('wonders').hidden=enjoyment;
 if(enjoyment){$('modeHelp').textContent='Enjoy and share: choose your own example, explore a surprise or simply enjoy the interaction. No scores or responses are saved in this mode. You can decline, change the topic or ask for context. Shared knowledge is one pathway to connection, never a requirement for acceptance.';fields=[field('topic','Something I would like to share','A joke, reference, surprising event or everyday moment. These notes are temporary and are not saved.'),...C.humourPrompts.map(([id,title,help])=>field('humour-'+id,title,help))];}
 const questions=n('details');questions.className='classification';questions.append(n('summary','Need a bit more information?'),field('clarification','A question I could ask','Use this if a detail is missing and it would change your answer. Try '+c.clarify));fields.push(questions);
 $('responseForm').replaceChildren(...fields);$('responseForm').className='organiser';
 $('ratings').replaceChildren(...C.rubric.map(r=>{const box=n('div');const l=n('label',r.title);l.htmlFor='rating-'+r.id;const select=n('select');select.id=l.htmlFor;select.dataset.rating=r.id;select.append(option('','Not observed / not applicable'),...r.anchors.map((a,i)=>option(String(i),i+' — '+a)));box.append(l,select);return box}));
}
function collect(){if(S.mode==='enjoy')throw Error('Enjoy and share does not save or score responses.');const m=mod(),a=assignment();if(!a)throw Error('Assign this version first.');const support={visual:$('visual').value,verbal:Number($('verbal').value),specific:Number($('specific').value),modelling:Number($('modelling').value)};
 const performance=$('performance').value;if(!performance)throw Error('Record whether this response was independent, supported or not observed.');
 for(const key of ['verbal','specific','modelling'])if(!Number.isInteger(support[key])||support[key]<0||support[key]>100)throw Error('Support counts must be whole numbers from 0 to 100.');
 if(performance==='independent'&&(support.verbal+support.specific+support.modelling>0||support.visual==='prompted'))throw Error('Record this as supported: a clinician prompt or model was given during the response.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test($('sessionDate').value))throw Error('Choose a valid session date.');
 if($('phase').value==='first'&&(S.modelViewed||S.knowledgeRevealed||S.stage===1||S.stage===2||performance==='supported'||support.verbal+support.specific+support.modelling>0||support.visual==='prompted'))throw Error('Teaching or clinician support changes the conditions. Use a teaching or transfer response rather than an uncued first response.');
 const pilot=window.ToolkitPilot.collect(m.id,{phase:$('phase').value,performance,visual:support.visual,prompted:support.visual==='prompted'||support.verbal+support.specific+support.modelling>0,teachingRevealed:S.modelViewed||S.knowledgeRevealed||[1,2].includes(S.stage)});
 if(!pilot&&S.framework==='F07'&&S.mode==='organiser'&&!document.querySelector('[data-response="comparison-dimensions"]'))throw Error('Select dimensions and build the comparison matrix first.');
 const f02Note=f02Observation&&document.body.dataset.f02View==='clinician';
 const work=f02Note?f02Observation.work:null;
 const responses=f02Note?{observation:$('qualityNotes').value.trim()}:Object.fromEntries([...document.querySelectorAll('[data-response]')].map(e=>[e.dataset.response,e.value.trim()]));if(!pilot&&!Object.entries(responses).some(([key,value])=>value&&!(key==='comparison-dimensions'||key==='comparison-format'||(key.endsWith('-basis')&&value==='unknown'))))throw Error('Record at least one response or observation before saving.');
 const ratings=Object.fromEntries([...document.querySelectorAll('[data-rating]')].map(e=>[e.dataset.rating,e.value===''?null:Number(e.value)]));
 const target=$('target').value,success=$('accuracy').value,total=$('opportunities').value;
 let accuracy=null;
 if(success!==''||total!==''){if(!target||success===''||total===''||!Number.isInteger(Number(success))||!Number.isInteger(Number(total))||Number(success)<0||Number(total)<1||Number(total)>100||Number(success)>Number(total))throw Error('Choose a target and valid whole-number successful/applicable opportunities.');accuracy={successful:Number(success),applicable:Number(total)};}
 const measures={version:C.measurementVersion,target,definition:C.targets.find(x=>x[0]===target)?.[2]||null,accuracy,complexity:$('complexity').value,familiarity:$('familiarity').value,presentation:$('presentation').value,qualitative:$('qualityNotes').value.trim()};
 const prior=$('firstResponse').value||null;
 if(prior&&$('phase').value==='first')throw Error('A first response cannot link to another first response.');
 if(prior&&!S.attempts.some(r=>r.id===prior&&r.assignment_id===a.id))throw Error('The linked first response must belong to this assignment.');
 return {id:crypto.randomUUID(),participant_id:S.participant,assignment_id:a.id,synthetic:!S.cloud,payload:{schemaVersion:2,entryType:'response',activityVersion:C.activityVersion,measures,...(work?{participantWork:{id:work.id,moduleId:work.moduleId,contentVersion:work.contentVersion,organiser:work.organiser||null,example:work.example||null,stage:work.stage}}:{}),...(pilot?{pilot}:{}),wonderId:S.wonderId||null,continuationOf:S.continuationId||null,frameworkId:S.framework,moduleId:m.id,contentVersion:m.version,rubricVersion:C.rubricVersion,contextId:f02Note?(f02Observation.source||'f02')+'-'+f02Observation.topicId:context().id,contextVersion:f02Note?(f02Observation.version||'1.0.0'):(context().focus?'1.0.0':'0.1.0'),mode:S.mode,stage:stages[S.stage],sessionDate:$('sessionDate').value,phase:$('phase').value,firstResponseId:prior,performance,support,selection:$('selection').value,participation:$('engagement').value,backgroundRevealed:S.knowledgeRevealed,modelViewed:S.modelViewed,responses,ratings},created_at:new Date().toISOString()};
}
async function savePending(){if(S.busy||!S.pending)return;setBusy(true);const row=S.pending,ticket=S.generation;try{const saved=S.cloud?await S.adapter.saveAttempt(row):row;if(ticket!==S.generation)return;if(!S.attempts.some(a=>a.id===saved.id))S.attempts.push(saved);S.pending=null;S.dirty=false;if(saved.payload.entryType==='wonder'){S.wonderDirty=false;$('wonderQuestion').value='';}const stored=persistDemo();msg(S.cloud?'Saved to authorised participant record and read back.':stored?'Saved synthetic response in this browser tab session.':'Saved in memory only; browser storage is unavailable.');$('retry').hidden=true;renderHistory();}catch(e){if(ticket===S.generation){msg('Not confirmed saved. Your response remains here. '+e.message);$('retry').hidden=false;}}finally{if(ticket===S.generation)setBusy(false)}}
function renderHistory(){renderWonders();if(f02Observation&&document.body.dataset.f02View==='clinician')$('assignF02').hidden=!!assignment();const a=assignment();$('firstResponse').replaceChildren(option('','No linked first response'),...S.attempts.filter(r=>r.assignment_id===a?.id&&r.payload.phase==='first').map(r=>option(r.id,r.payload.sessionDate+' · '+r.payload.contextId)));
 const rows=S.attempts.filter(r=>r.participant_id===S.participant&&r.payload.moduleId===mod().id&&r.payload.entryType!=='wonder').sort((x,y)=>x.created_at.localeCompare(y.created_at));$('summary').textContent=rows.length+' saved responses for '+mod().id+'. Versions and support conditions remain separate; no automatic mastery judgement.';
 $('history').replaceChildren(...rows.map(r=>{const tr=n('tr');const d=r.payload;[d.sessionDate,d.contentVersion,d.mode,d.contextId,d.phase,supportSummary(d),C.rubric.map(x=>x.title+': '+(d.ratings[x.id]??'not observed')).join('; ')].forEach(v=>tr.append(n('td',v)));const td=n('td'),b=n('button','View response');b.type='button';b.className='secondary';b.onclick=()=>{$('savedText').textContent=JSON.stringify(d,null,2);$('savedDialog').showModal()};td.append(b);tr.append(td);return tr}));
 $('history').querySelectorAll('tr').forEach((tr,i)=>{tr.children[6].prepend(n('p',measureSummary(rows[i].payload)));if(rows[i].payload.mode==='investigate'){const b=n('button','Continue investigation');b.onclick=()=>resumeInvestigation(rows[i]);tr.lastChild.append(b)}});
 window.ToolkitPilot.render(rows,mod().id);
 const groups=new Map();for(const r of rows){const d=r.payload;if(d.pilot)continue;const key=[d.contentVersion,d.rubricVersion,d.activityVersion||'0.1.0',d.contextId,d.responses.topic||'generic example',d.mode,d.phase,d.measures?.target||'rubric only',d.measures?.complexity||'not recorded',d.measures?.familiarity||'unknown',supportSummary(d)].join(' | ');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(d)}
 $('trend').replaceChildren(...[...groups].map(([key,ds])=>{const box=n('div');box.className='trend';box.append(n('strong',key),n('p',ds.length+' observations; '+C.rubric.map(r=>r.title+': '+ds.map(d=>d.sessionDate+' = '+(d.ratings[r.id]??'not observed')).join(' → ')).join(' | ')));return box}));
}
async function loadParticipant(){const ticket=++S.generation;S.assignments=[];S.attempts=[];render();setBusy(true);try{const data=await S.adapter.load(S.participant);if(ticket!==S.generation)return;S.assignments=data.assignments;S.attempts=data.attempts;render();msg('Loaded authorised records.');}catch(e){if(ticket===S.generation)msg('Records could not load; old records were cleared. '+e.message)}finally{if(ticket===S.generation)setBusy(false)}}
async function enterCloud(){if(!confirmLeave())return;if(!window.ToolkitHost?.client){msg('Cloud activation is pending. This branch has no configured live connection.');return;}setBusy(true);try{const adapter=new window.ToolkitSupabaseAdapter(window.ToolkitHost.client);const people=await adapter.participants();if(!people.length)throw Error('No active toolkit clinician access is assigned.');clearDraft();S.adapter=adapter;S.cloud=true;if(window.ToolkitHost.client.auth.onAuthStateChange){S.authSubscription=window.ToolkitHost.client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(session?.user&&session.user.id!==adapter.user.id))setTimeout(()=>exitCloud(true),0)}).data.subscription;}S.assignments=[];S.attempts=[];S.participant=people[0].id;$('participant').replaceChildren(...people.map(p=>option(p.id,p.display_name)));$('notice').textContent='Authorised clinician workspace. Records save to the existing Supabase project. Responses are not stored in this browser after closing. Generic exports exclude responses.';$('demoControls').hidden=true;$('cloud').hidden=true;$('leaveCloud').hidden=false;await loadParticipant();}catch(e){msg('Could not open authorised records. '+e.message)}finally{setBusy(false)}}
function exitCloud(force=false){if(!force&&(S.busy||!confirmLeave()))return;S.authSubscription?.unsubscribe();S.authSubscription=null;S.generation++;$('savedDialog').close();$('savedText').textContent='';clearDraft();S.cloud=false;S.adapter=null;S.participant='demo-01';$('participant').replaceChildren(option('demo-01','Demo learner 01'),option('demo-02','Demo learner 02'));$('notice').textContent='Demo workspace. You can discuss familiar material in your session. Use fictional names and sample responses in anything you enter here. Samples stay in this browser tab.';$('demoControls').hidden=false;$('cloud').hidden=false;$('leaveCloud').hidden=true;restoreDemo();render();msg('Participant data cleared from this view. Host sign-in is managed by the existing app.');}
function renderWonders(){
 const rows=S.attempts.filter(r=>r.participant_id===S.participant&&r.payload.entryType==='wonder');
 $('wonderList').replaceChildren(...rows.map(r=>{const box=n('div');box.append(n('p',r.payload.responses.question));const b=n('button','Revisit question');b.className='secondary';b.onclick=()=>{if(S.busy||!confirmLeave())return;clearDraft();S.framework=r.payload.frameworkId;S.module=r.payload.moduleId;S.mode='investigate';S.wonderId=r.id;$('mode').value='investigate';render();$('r-question').value=r.payload.responses.question;S.dirty=true;$('activity').scrollIntoView({block:'start'});msg('Question reopened. Your original question is retained.');};box.append(b);return box}));
}
async function saveWonder(){if(S.busy||S.pending)return;if(S.dirty)return msg('Save or finish the current response before saving a separate question.');const a=assignment(),m=mod(),question=$('wonderQuestion').value.trim();if(!a)return msg('Assign a module version before saving a question.');if(!question)return msg('Write a question you would like to revisit.');
 S.pending={id:crypto.randomUUID(),participant_id:S.participant,assignment_id:a.id,synthetic:!S.cloud,created_at:new Date().toISOString(),payload:{schemaVersion:2,entryType:'wonder',activityVersion:C.activityVersion,frameworkId:S.framework,moduleId:m.id,contentVersion:m.version,rubricVersion:C.rubricVersion,mode:'investigate',contextId:'own-question',contextVersion:'0.1.0',stage:'Recognise',sessionDate:new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Perth'}).format(new Date()),phase:'transfer',firstResponseId:null,performance:'not-observed',support:{visual:'not-observed',verbal:0,specific:0,modelling:0},selection:'not-observed',participation:'not-observed',backgroundRevealed:false,modelViewed:false,responses:{question},ratings:{context:null,specificity:null,structure:null,listener:null}}};
 await savePending();if(!S.pending){$('wonderQuestion').value='';S.wonderDirty=false;}
}
function resumeInvestigation(row){if(S.busy||!confirmLeave())return;clearDraft();const d=row.payload;S.framework=d.frameworkId;S.module=d.moduleId;S.mode='investigate';S.continuationId=row.id;S.wonderId=d.wonderId||null;$('mode').value='investigate';render(d.contextId);for(const e of document.querySelectorAll('[data-response]'))e.value=d.responses[e.dataset.response]||'';$('phase').value='teaching';S.dirty=true;msg('Continuing in a new response. Earlier work is unchanged; record fresh observations and support.');}
function download(text,type,name){const url=URL.createObjectURL(new Blob([text],{type}));const a=n('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function csvExport(){const m=mod(),q=t=>'"'+t.replaceAll('"','""')+'"';download('module_id,content_version,title,purpose,organiser,example\r\n'+[m.id,m.version,m.title,m.purpose,m.prompts.map(x=>x[1]).join(' | '),m.model].map(q).join(','),'text/csv;charset=utf-8','generic-'+m.id+'-'+m.version+'.csv')}
 $('target').replaceChildren(option('','Not assessed'),...C.targets.map(t=>option(t[0],t[1]+' — '+t[2])));
 $('saveWonder').onclick=saveWonder;$('wonderQuestion').oninput=()=>{S.wonderDirty=true};

 $('sessionDate').value=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Perth'}).format(new Date());
 $('module').onchange=e=>{if(S.busy||!confirmLeave()){e.target.value=S.module;return}clearDraft();S.module=e.target.value;render()};
 $('context').onchange=()=>{if(S.busy)return;if(!confirmLeave()){ $('context').value=S.lastContext||'film';return;}S.lastContext=$('context').value;clearDraft();renderActivity()};
 $('mode').onchange=e=>{if(S.busy||!confirmLeave()){e.target.value=S.mode;return}clearDraft();S.mode=e.target.value;renderActivity()};
 $('participant').onchange=async e=>{if(S.busy||!confirmLeave()){e.target.value=S.participant;return}clearDraft();S.participant=e.target.value;if(S.cloud)await loadParticipant();else render()};
 $('assign').onclick=async()=>{if(S.busy||S.mode==='enjoy'||assignment())return;setBusy(true);try{const m=mod();let a={id:crypto.randomUUID(),participant_id:S.participant,framework_id:S.framework,module_id:m.id,content_version:m.version,rubric_version:C.rubricVersion};if(S.cloud)a=await S.adapter.assign(a);S.assignments.push(a);persistDemo();$('assignment').textContent='Assigned version: '+m.id+' v'+m.version;renderHistory();msg('Module version assigned.')}catch(e){msg('Assignment not saved. '+e.message)}finally{setBusy(false)}};
 $('save').onclick=async()=>{if(S.busy||S.pending)return;try{S.pending=collect();await savePending()}catch(e){msg(e.message)}};$('retry').onclick=savePending;
 $('newResponse').onclick=()=>{if(S.busy||!confirmLeave())return;clearDraft();renderActivity();msg('New response ready. Keep first and supported responses separate.')};
 $('model').onclick=()=>{if(S.pending)return;S.showModel=true;S.dirty=true;syncStage()};
 $('revealBackground').onclick=()=>{S.knowledgeRevealed=true;S.dirty=true;$('background').hidden=false};
 $('revealMeaning').onclick=()=>{S.modelViewed=true;S.dirty=true;$('meaning').hidden=false};
 $('responseForm').oninput=()=>{S.dirty=true};$('observation').oninput=()=>{S.dirty=true};
 $('canva').onclick=csvExport;$('print').onclick=()=>window.print();$('closeSaved').onclick=()=>{$('savedDialog').close();$('savedText').textContent=''};
 $('reset').onclick=()=>{if(S.cloud||S.busy||!confirm('Clear all fictional responses and assignments in this tab?'))return;sessionStorage.removeItem(demoKey);for(const id of ['demo-01','demo-02']){sessionStorage.removeItem('wk-f02-science-v1-'+id);sessionStorage.removeItem('wk-clinical-preview-v1-'+id)}S.assignments=[];S.attempts=[];clearDraft();render();msg('Synthetic records cleared.')};
 $('export').onclick=()=>{if(S.cloud)return;download(JSON.stringify({schemaVersion:2,synthetic:true,assignments:S.assignments.filter(a=>a.participant_id===S.participant),attempts:S.attempts.filter(a=>a.participant_id===S.participant)},null,2),'application/json','synthetic-toolkit-responses.json')};
 $('cloud').onclick=enterCloud;$('leaveCloud').onclick=()=>exitCloud();
 window.addEventListener('beforeunload',e=>{if(S.dirty||S.pending||S.wonderDirty){e.preventDefault();e.returnValue='Unsaved response'}});
 window.ToolkitPilot.bind();
 $('exportPilot').onclick=()=>{if(S.cloud)return;download(window.ToolkitPilot.csv(S.attempts.filter(a=>a.synthetic===true&&a.participant_id===S.participant)),'text/csv;charset=utf-8','synthetic-toolkit-pilot.csv')};
 restoreDemo();render();

function showF02(){
 if(S.cloud){msg('Close participant records before opening the demo tree.');return;}
 if(S.busy||!confirmLeave())return;
 if(document.body.dataset.f02View!=='clinician')f02Science.reset();
 clearDraft();
 $('clinicalWorkspace').hidden=true;
 document.body.dataset.f02View='activity';
 $('f02RecordNav').hidden=true;
 $('f02Workspace').hidden=false;
 f02Science.render();
 window.scrollTo(0,0);
}
function showFullToolkit(){
 if(S.busy||!confirmLeave())return;
 clearDraft();
 delete document.body.dataset.f02View;
 $('clinicalWorkspace').hidden=true;
 $('f02Workspace').hidden=true;
 $('f02RecordNav').hidden=true;
 f02Observation=null;
 if(location.hash!=='#classic')history.replaceState(null,'','#classic');
 render();
 window.scrollTo(0,0);
}
function showF02Clinician(activity){
 clearDraft();
 f02Observation=activity;
 S.module=activity.moduleId||'F02';
 S.framework=S.module.split('.')[0];
 S.mode='organiser';
 $('mode').value=S.mode;
 document.body.dataset.f02View='clinician';
 $('clinicalWorkspace').hidden=true;
 $('f02Workspace').hidden=true;
 $('f02RecordNav').hidden=false;
 render();
 S.stage=activity.source==='clinical-preview'?activity.phase:[0,1,2,3][activity.phase];
 syncStage();
 S.modelViewed=activity.modelSeen;
 $('phase').value='teaching';
 $('presentation').value='oral';
 $('backF02').textContent=activity.source==='clinical-preview'?'Back to teaching workspace':'Back to the tree';
 $('assignF02').textContent='Assign '+S.module+' for recording';
 const linked=$('linkedParticipantWork');
 linked.replaceChildren();linked.hidden=!activity.work;
 if(activity.work){
  const work=activity.work;
  linked.append(n('strong','Linked participant work'),n('p',work.title+' · '+work.stage+' · '+work.contentVersion+' · '+(work.organiser||'saved response')));
  if(work.draft.explanation)linked.append(n('p',work.draft.explanation));
  if(work.draft.nodes)linked.append(n('p',work.draft.nodes.map(item=>item.label).filter(Boolean).join(' · ')));
 }
 $('f02RecordSkill').textContent='Skill to listen for: '+(activity.lookFor||'Uses a sorting rule to place an example and explain why it belongs.')+(activity.usedHelp?' The learner opened the practice clue.':'');
 window.scrollTo(0,0);
}
f02Science=window.mountF02Science({root:$('f02Workspace'),participant:()=>S.participant,openClinician:showF02Clinician,openToolkit:showFullToolkit});
 $('openF02').onclick=showF02;
 $('backF02').onclick=()=>f02Observation?.source==='clinical-preview'?showClinicalWorkspace():showF02();
 $('assignF02').onclick=()=>$('assign').click();
 function showClinicalWorkspace(){
   if(S.cloud){msg('Close participant records before opening the sample teaching workspace.');return;}
   if(S.busy||!confirmLeave())return;
   clearDraft();
   document.body.dataset.f02View='clinical-preview';
   $('f02Workspace').hidden=true;
   $('f02RecordNav').hidden=true;
   $('clinicalWorkspace').hidden=false;
   clinicalWorkspace.render();
   if(location.hash!=='#workspace')history.replaceState(null,'','#workspace');
   window.scrollTo(0,0);
 }
 clinicalWorkspace=window.mountClinicalWorkspace({root:$('clinicalWorkspace'),participant:()=>S.participant,openClinician:showF02Clinician,openToolkit:showFullToolkit});
 $('openClinicalWorkspace').onclick=showClinicalWorkspace;
 if(location.hash==='#f02')showF02();
 else if(location.hash!=='#classic')showClinicalWorkspace();
})();

