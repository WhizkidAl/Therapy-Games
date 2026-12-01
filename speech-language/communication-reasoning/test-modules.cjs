const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
test('expanded modules, Teach Me, saved responses, independent support and private exports',async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{const page=await browser.newPage();const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});page.on('dialog',d=>d.accept());
 await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
 assert.equal(await page.locator('#library button').count(),12);assert.equal(await page.locator('#module').inputValue(),'F02.2');
 assert.equal(await page.locator('.classification select').count(),4);
 await page.locator('#assign').click();await page.fill('#r-definition','A closed flat shape with three straight sides.');await page.selectOption('#performance','independent');await page.selectOption('#visual','independent');await page.fill('#verbal','1');await page.locator('#save').click();assert.match(await page.locator('#status').innerText(),/supported/);assert.equal(await page.locator('#history tr').count(),0);
 await page.fill('#verbal','0');await page.selectOption('#rating-context','2');await page.locator('#save').click();assert.equal(await page.locator('#history tr').count(),1);await page.reload();assert.equal(await page.locator('#history tr').count(),1);
 await page.selectOption('#participant','demo-02');assert.equal(await page.locator('#history tr').count(),0);assert.equal(await page.locator('#save').isDisabled(),true);
 await page.selectOption('#participant','demo-01');await page.getByRole('button',{name:'F09 · Beyond the literal meaning',exact:true}).click();assert.equal(await page.locator('#module option').count(),5);
 await page.selectOption('#module','F09.4');await page.selectOption('#mode','teach-me');await page.selectOption('#context','inside-joke');assert.equal(await page.locator('#context option').count(),9);await page.selectOption('#context','own-example');assert.equal(await page.locator('#exampleLabel').innerText(),'Your own example');assert.equal(await page.locator('#revealMeaning').isVisible(),false);await page.selectOption('#context','inside-joke');assert.match(await page.locator('#belonging').innerText(),/not a requirement/);
 await page.locator('#assign').click();await page.fill('#r-listener-before','The listener has not heard the picnic story.');await page.fill('#r-teach-explanation','SYNTHETIC_SECRET <img src=x onerror=alert(1)> The purple spoon reminds them of a picnic.');await page.selectOption('#performance','independent');await page.selectOption('#visual','independent');for(const id of ['context','specificity','structure','listener'])await page.selectOption('#rating-'+id,'2');await page.locator('#save').click();assert.equal(await page.locator('#history tr').count(),1);
 await page.locator('#history button').click();assert.match(await page.locator('#savedText').innerText(),/SYNTHETIC_SECRET/);assert.equal(await page.locator('#savedText img').count(),0);await page.locator('#closeSaved').click();
 await page.locator('#newResponse').click();await page.fill('#r-teach-explanation','I can explain the shared event first.');await page.selectOption('#performance','independent');await page.locator('#revealBackground').click();await page.locator('#save').click();assert.match(await page.locator('#status').innerText(),/changes the conditions/);
 await page.selectOption('#phase','teaching');await page.selectOption('#performance','supported');await page.fill('#verbal','1');await page.fill('#specific','2');await page.fill('#modelling','1');await page.selectOption('#visual','prompted');await page.locator('#save').click();assert.equal(await page.locator('#history tr').count(),2);assert.match(await page.locator('#history').innerText(),/specific 2; models 1/);
 const dp=page.waitForEvent('download');await page.locator('#canva').click();const csv=fs.readFileSync(await(await dp).path(),'utf8');assert.match(csv,/F09.4/);assert.doesNotMatch(csv,/SYNTHETIC_SECRET|demo-01|responses/);
 const jp=page.waitForEvent('download');await page.locator('#export').click();const json=JSON.parse(fs.readFileSync(await(await jp).path(),'utf8'));assert.equal(json.attempts.length,3);assert.equal(json.attempts[1].payload.ratings.listener,2);assert.equal(json.attempts[2].payload.support.specific,2);
 await page.emulateMedia({media:'print'});assert.equal(await page.locator('#activity').isVisible(),false);assert.equal(await page.locator('#review').isVisible(),false);await page.emulateMedia({media:'screen'});
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:path.join(__dirname,'modules-mobile.png'),fullPage:true});
 await page.setViewportSize({width:1400,height:1000});await page.screenshot({path:path.join(__dirname,'modules-desktop.png'),fullPage:true});
 await page.getByRole('button',{name:'F04 · Explain it',exact:true}).click();assert.equal(await page.locator('#module').inputValue(),'F04.3');assert.equal(await page.locator('#r-purpose-basis').inputValue(),'unknown');assert.equal(await page.locator('#r-effect-basis').inputValue(),'unknown');
 await page.locator('#cloud').click();assert.match(await page.locator('#status').innerText(),/activation is pending/);await page.locator('#reset').click();assert.equal(await page.evaluate(()=>sessionStorage.getItem('wk-toolkit-synthetic-v2')),null);
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 }finally{await browser.close()}
});

const {ToolkitSupabaseAdapter}=require('./cloud.js');
function client(results){const calls=[];return {calls,auth:{getUser:async()=>({data:{user:{id:'clinician-test'}}})},from(table){const call={table};calls.push(call);const q={select(){return q},insert(row){call.row=row;return q},eq(k,v){call[k]=v;return q},single:async()=>results.shift()};return q}}}
test('cloud retry reads back same immutable response without changing identity',async()=>{const row={id:'attempt-test',participant_id:'participant-test',assignment_id:'assignment-test',payload:{support:{verbal:0},responses:{meaning:'synthetic'}}};const saved={...row,created_by:'clinician-test'};const db=client([{error:{code:'23505'}},{data:saved}]);const result=await new ToolkitSupabaseAdapter(db).saveAttempt(row);assert.equal(result.id,row.id);assert.equal(db.calls[0].row.created_by,'clinician-test');assert.equal(result.synthetic,false);});
test('cloud read-back mismatch and expired identity are rejected',async()=>{const row={id:'a',participant_id:'p',assignment_id:'x',payload:{responses:{meaning:'synthetic'}}};const db=client([{data:{}},{data:{...row,participant_id:'another',created_by:'clinician-test'}}]);await assert.rejects(new ToolkitSupabaseAdapter(db).saveAttempt(row),/differs/);db.auth.getUser=async()=>({data:{user:null}});await assert.rejects(new ToolkitSupabaseAdapter(db).saveAttempt(row),/Sign in/);});
test('catalogue keeps parent IDs and complete module prompt/rubric definitions',()=>{const c=JSON.parse(fs.readFileSync(path.join(__dirname,'content.json')));assert.deepEqual(c.frameworks.map(f=>f.id),Array.from({length:12},(_,i)=>'F'+String(i+1).padStart(2,'0')));assert.deepEqual(c.modules.map(m=>m.id),['F01.2','F02.2','F04.3','F09.1','F09.2','F09.3','F09.4','F01.3']);for(const m of c.modules.filter(m=>m.parentId==='F09'))assert.equal(m.prompts.length,7);assert.equal(c.rubric.length,4);assert.equal(c.contexts.length,8);});
test('authorised host simulation: uncertain save retry, reopening and sign-out clearing',async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{const page=await browser.newPage();page.on('dialog',d=>d.accept());
 await page.addInitScript(()=>{
 const db={toolkit_assignments:[],toolkit_attempts:[]};let failOnce=true;window.fixture={db};
 const client={auth:{getUser:async()=>({data:{user:{id:'clinician-test'}}}),onAuthStateChange(cb){window.fixture.signout=()=>cb('SIGNED_OUT',null);return {data:{subscription:{unsubscribe(){}}}}}},from(table){let insert=null,filters={},single=false;
 const run=async()=>{if(table==='toolkit_access')return {data:[{participant_id:'p-test',participants:{id:'p-test',display_name:'Synthetic authorised learner'}}]};if(insert){if(db[table].some(x=>x.id===insert.id))return {error:{code:'23505'}};db[table].push({...insert,created_at:'2026-12-01T08:00:00Z'});if(table==='toolkit_attempts'&&failOnce){failOnce=false;return {error:{code:'timeout'}}}return {data:db[table].at(-1)}}const rows=db[table].filter(x=>Object.entries(filters).every(([k,v])=>x[k]===v));return {data:single?rows[0]:rows}};
 const q={select(){return q},insert(row){insert=row;return q},eq(k,v){filters[k]=v;return q},order(){return q},range(){return q},single(){single=true;return run()},then(resolve,reject){return run().then(resolve,reject)}};return q}};
 window.ToolkitHost={client};});
 await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.locator('#cloud').click();assert.equal(await page.locator('#participant').inputValue(),'p-test');await page.locator('#assign').click();await page.fill('#r-definition','PRIVATE_SYNTHETIC_MARKER');await page.selectOption('#performance','independent');await page.locator('#save').click();assert.match(await page.locator('#status').innerText(),/Not confirmed/);assert.equal(await page.locator('#r-definition').isDisabled(),true);await page.locator('#retry').click();assert.match(await page.locator('#status').innerText(),/read back/);assert.equal(await page.evaluate(()=>fixture.db.toolkit_attempts.length),1);assert.equal(await page.evaluate(()=>sessionStorage.getItem('wk-toolkit-synthetic-v2')),null);
 await page.locator('#leaveCloud').click();assert.equal(await page.locator('#history tr').count(),0);await page.locator('#cloud').click();assert.equal(await page.locator('#history tr').count(),1);await page.locator('#history button').click();assert.match(await page.locator('#savedText').innerText(),/PRIVATE_SYNTHETIC_MARKER/);
 await page.evaluate(()=>fixture.signout());await page.waitForFunction(()=>document.getElementById('participant').value==='demo-01');assert.equal(await page.locator('#savedText').innerText(),'');assert.equal(await page.locator('#history tr').count(),0);assert.equal(await page.locator('#savedDialog').isVisible(),false);
 }finally{await browser.close()}
});
test('Update 02: participant-led questions, Investigate continuation and separate measures',async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{const page=await browser.newPage();page.on('dialog',d=>d.accept());const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
 await page.getByRole('button',{name:'F01 · Understand the question',exact:true}).click();assert.equal(await page.locator('#module').inputValue(),'F01.2');assert.equal(await page.locator('#questionType option').count(),10);await page.locator('#assign').click();
 await page.fill('#wonderQuestion','Why do some invented clubs use secret symbols?');await page.locator('#saveWonder').click();assert.equal(await page.locator('#wonderList button').count(),1);assert.equal(await page.locator('#history tr').count(),0);
 await page.reload();await page.locator('#wonderList button').click();assert.equal(await page.locator('#mode').inputValue(),'investigate');assert.match(await page.locator('#r-question').inputValue(),/secret symbols/);assert.equal(await page.locator('[data-response]').count()>=12,true);await page.fill('#r-topic','My fictional symbol club');await page.fill('#r-conclusion','Some groups use symbols to recognise shared interests; others may not.');await page.selectOption('#performance','independent');await page.selectOption('#target','question');await page.fill('#accuracy','2');await page.fill('#opportunities','1');await page.locator('#save').click();assert.match(await page.locator('#status').innerText(),/valid whole/);await page.fill('#accuracy','1');await page.selectOption('#complexity','multiple');await page.selectOption('#familiarity','unfamiliar');await page.fill('#qualityNotes','Synthetic: relevant question with a defined group; no inference about real people.');await page.locator('#save').click();assert.equal(await page.locator('#history tr').count(),1);
 await page.getByRole('button',{name:'Continue investigation',exact:true}).click();assert.match(await page.locator('#r-topic').inputValue(),/symbol club/);assert.equal(await page.locator('#performance').inputValue(),'');await page.fill('#r-reflection','A new question: how can newcomers learn the symbol?');await page.selectOption('#performance','independent');await page.locator('#save').click();assert.equal(await page.locator('#history tr').count(),2);
 const saved=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('wk-toolkit-synthetic-v2')).attempts);assert.equal(saved.length,3);assert.equal(saved[0].payload.entryType,'wonder');assert.equal(saved[1].payload.wonderId,saved[0].id);assert.equal(saved[1].payload.measures.accuracy.successful,1);assert.equal(saved[2].payload.continuationOf,saved[1].id);assert.equal(saved[2].payload.measures.accuracy,null);
 await page.selectOption('#participant','demo-02');assert.equal(await page.locator('#wonderList button').count(),0);assert.equal(await page.locator('#history tr').count(),0);await page.selectOption('#mode','teach-me');assert.equal(await page.locator('[id^="self-"]').count(),6);assert.equal(await page.locator('#presentation option').count(),3);
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
});
test('Update 03: comparison gate, multi-subject persistence, relational explanation and unscored enjoyment',async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{const page=await browser.newPage();page.on('dialog',d=>d.accept());const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
 await page.locator('#library button').filter({hasText:'F07 ·'}).click();await page.locator('#assign').click();await page.locator('#buildMatrix').click();assert.equal(await page.locator('#r-comparative-output').count(),0);await page.selectOption('#performance','independent');await page.locator('#save').click();assert.match(await page.locator('#status').innerText(),/Select dimensions/);
 await page.fill('#r-subject-0','Bicycle');await page.fill('#r-subject-1','Bus');await page.check('#dimension-function');await page.check('#dimension-mechanism');await page.locator('#buildMatrix').click();await page.fill('#r-compare-function-0-attribute','Carries a rider');await page.fill('#r-compare-function-0-evidence','Synthetic description');await page.locator('#addSubject').click();await page.fill('#r-subject-2','Train');assert.equal(await page.locator('#r-compare-function-0-attribute').inputValue(),'Carries a rider');await page.fill('#r-compare-function-2-example','Fictional commuter service');await page.fill('#r-comparative-output','Both carry passengers, whereas their mechanisms differ.');await page.selectOption('#comparisonFormat','oral');await page.locator('#save').click();assert.equal(await page.locator('#history tr').count(),1);
 let saved=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('wk-toolkit-synthetic-v2')).attempts);assert.equal(saved[0].payload.responses['comparison-format'],'oral');assert.equal(saved[0].payload.responses['subject-2'],'Train');assert.equal(saved[0].payload.responses['compare-function-0-evidence'],'Synthetic description');assert.equal(saved[0].payload.activityVersion,'0.3.0');
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.locator('#library button').filter({hasText:'F04 ·'}).click();await page.locator('#relational > summary').click();assert.equal(await page.locator('[data-response^="relational-"]').count(),5);assert.equal(await page.locator('#r-purpose-basis').count(),1);assert.equal(await page.locator('#r-effect-basis').count(),1);
 await page.locator('#library button').filter({hasText:'F01 ·'}).click();await page.selectOption('#module','F01.3');assert.equal(await page.locator('#r-understand').count(),1);assert.match(await page.locator('#practice').innerText(),/moment to think/);
 await page.locator('#library button').filter({hasText:'F09 ·'}).click();await page.selectOption('#mode','enjoy');assert.equal(await page.locator('#capture').isVisible(),false);assert.equal(await page.locator('#review').isVisible(),false);await page.fill('#r-topic','A synthetic surprising ending');assert.equal(await page.locator('[data-response^="humour-"]').count(),6);saved=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('wk-toolkit-synthetic-v2')).attempts);assert.equal(saved.length,1);await page.selectOption('#mode','teach-me');assert.equal(await page.locator('#capture').isVisible(),true);assert.equal(await page.locator('#r-topic').count(),1);await page.selectOption('#mode','investigate');assert.equal(await page.locator('#r-topic').count(),1);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
});
test('pilot keeps baseline, supported practice, transfer and missing observations distinct',async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
  await page.locator('#library button').filter({hasText:'F04 ·'}).click();
  await page.fill('#r-action','FICTIONAL_FREE_TEXT');
  await page.locator('#assign').click();
  assert.equal(await page.locator('#r-action').inputValue(),'FICTIONAL_FREE_TEXT');
  async function card({phase,item,exposure,result,performance,visual,date}) {
   await page.locator('#pilotPanel summary').click();
   await page.fill('#pilotSeries','explain-a');
   await page.fill('#pilotItem',item);
   await page.selectOption('#pilotPhase',phase);
   await page.selectOption('#pilotExposure',exposure);
   await page.selectOption('#pilotResult',result);
   await page.selectOption('#performance',performance);
   await page.selectOption('#visual',visual);
   await page.selectOption('#presentation','oral');
   await page.selectOption('#complexity','concrete');
   await page.selectOption('#familiarity','familiar');
   await page.fill('#sessionDate',date);
  }
  await card({phase:'baseline',item:'probe-01',exposure:'unknown',result:'not-met',performance:'independent',visual:'none',date:'2026-12-01'});
  await page.locator('#save').click();
  assert.match(await page.locator('#status').innerText(),/unpracticed item/);
  await page.selectOption('#pilotExposure','unseen');
  await page.locator('#save').click();
  await page.locator('#newResponse').click();
  await card({phase:'practice',item:'practice-01',exposure:'practised',result:'met',performance:'supported',visual:'prompted',date:'2026-12-01'});
  await page.fill('#specific','1');
  await page.locator('#save').click();
  await page.locator('#newResponse').click();
  await card({phase:'transfer',item:'probe-02',exposure:'unseen',result:'met',performance:'independent',visual:'none',date:'2026-12-08'});
  await page.locator('#relational > summary').first().click();
  await page.getByText('Show worked examples (changes task conditions)',{exact:true}).click();
  await page.locator('#save').click();
  assert.match(await page.locator('#status').innerText(),/before teaching/);
  await page.on('dialog',d=>d.accept());
  await page.locator('#newResponse').click();
  await card({phase:'transfer',item:'probe-03',exposure:'unseen',result:'met',performance:'independent',visual:'none',date:'2026-12-08'});
  await page.locator('#save').click();
  await page.locator('#newResponse').click();
  await card({phase:'maintenance',item:'probe-04',exposure:'unseen',result:'not-sampled',performance:'not-observed',visual:'not-observed',date:'2026-12-15'});
  await page.locator('#save').click();
  await page.reload();
  await page.locator('#library button').filter({hasText:'F04 ·'}).click();
  assert.equal(await page.locator('#pilotRows li').count(),4);
  const download=page.waitForEvent('download');
  await page.locator('#exportPilot').click();
  const csv=fs.readFileSync(await (await download).path(),'utf8');
  assert.match(csv,/"explain-a","probe-03","transfer","unseen","met"/);
  assert.match(csv,/"maintenance","unseen","not-sampled"/);
  assert.doesNotMatch(csv,/FICTIONAL_FREE_TEXT|demo-01|probe-02/);
  await page.selectOption('#participant','demo-02');
  assert.equal(await page.locator('#pilotHistory').isVisible(),false);
  await page.locator('#library button').filter({hasText:'F07 ·'}).click();
  await page.locator('#assign').click();
  await card({phase:'baseline',item:'probe-01',exposure:'unseen',result:'met',performance:'independent',visual:'none',date:'2026-12-01'});
  await page.locator('#save').click();
  assert.match(await page.locator('#pilotRows').innerText(),/baseline.*unseen.*met/);
  assert.equal(await page.locator('#r-comparative-output').count(),0);
  assert.deepEqual(errors,[]);
 } finally { await browser.close(); }
});
