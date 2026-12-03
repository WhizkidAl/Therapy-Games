/* Participant-facing preview. The existing clinician adapter remains separate. */
window.mountClinicalWorkspace = function ({root,participant,openClinician,openToolkit}) {
  const {el,input,action,tree,board,attributeWeb,clone,icon}=window.ToolkitOrganisers;
  const content=window.TOOLKIT_CLINICAL_CONTENT;
  const modules=content.modules;
  const stages=[['learn','Learn'],['model','Watch a Model'],['practice','Practise Together'],
    ['apply','Apply Independently'],['transfer','Transfer and Reflect']];
  const navigation=[
    ['toolkit','My Toolkit','network'],['words','My Words and Meanings','book-open'],
    ['questions','Things I Wonder About','lightbulb'],['teach','Teach Me','message-circle'],
    ['investigate','Investigate','compass'],['saved','My Saved Work','bookmark'],['progress','My Progress','arrow-down']
  ];
  const key=()=> 'wk-clinical-preview-v1-'+participant();
  const initial=()=>({words:[],questions:[],work:[],drafts:{}});
  function retrieve(){
    try{return {...initial(),...JSON.parse(sessionStorage.getItem(key())||'{}')}}
    catch{return initial()}
  }
  let state=retrieve(),ui={view:'toolkit',module:'F02',stage:0,examples:{},wordDraft:null};
  let storedParticipant=participant(),storageIssue=false;
  function persist(){
    try{sessionStorage.setItem(key(),JSON.stringify(state));storageIssue=false;return true}
    catch{storageIssue=true;return false}
  }
  function show(view){
    ui.view=view;
    if(view==='words'||view==='words-clinician'){ui.wordDraft=null;ui.wordActivity=false}
    render();
    const heading=root.querySelector('.cr-main h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
  }
  function openModule(id){
    ui.module=id;ui.stage=0;show('toolkit');
  }
  function useWord(word){
    ui.module='F02.2';ui.stage=4;ui.view='toolkit';
    const module=modules.find(item=>item.id===ui.module);
    const draftKey=['F02.2',module.contentVersion,'transfer','triangle',word.id].join(':'),context={wordId:word.id,term:word.term};
    state.drafts[draftKey]??={entries:{},definition:word.own||word.initial||word.supported||word.reference||'',criteria:word.defining||'',newItems:[]};
    ui.classificationContext=context;
    persist();render();
  }
  function exampleFor(module) {
    const items=module.examples||module.variations||[];
    return items.find(item=>item.id===ui.examples[module.id])||items[0];
  }
  function mainActivity(panel) {
    const module=modules.find(item=>item.id===ui.module);
    const [stage,label]=stages[ui.stage];
    const chosen=exampleFor(module);
    const link=module.id==='F02.2'&&stage==='transfer'?ui.classificationContext:null;
    const subject=chosen?.id||'triangle';
    const prefix=[module.id,module.contentVersion,stage,subject,link?.wordId].filter(Boolean).join(':');
    const flag=['model-viewed',module.id,module.contentVersion,subject].join(':');
    const reveal=()=>{state.drafts[flag]=true;persist()};
    if(stage==='model'||stage==='learn')reveal();
    const draft=starter=>(state.drafts[prefix]??=clone(starter));
    const selectOptions=modules.map(item=>[item.id,item.id+' · '+item.title]);
    panel.append(input('Framework',module.id,openModule,{options:selectOptions}));
    panel.append(el('h2',module.id+' · '+module.title),el('p',module.purpose));
    if(chosen) {
      const choices=(module.examples||module.variations).map(item=>[item.id,item.name||item.topic]);
      panel.append(input(module.examples?'Teaching example':'What are you describing?',chosen.id,value=>{
        ui.examples[module.id]=value;render();
      },{options:choices}));
    }
    const stageNav=el('div',undefined,'cr-stages');stageNav.setAttribute('role','group');stageNav.setAttribute('aria-label','Teaching stages');
    for(const [index,[,name]] of stages.entries()) {
      const tab=action(name,()=>{ui.stage=index;render();root.querySelectorAll('.cr-stages button')[index]?.focus()});
      tab.setAttribute('aria-pressed',String(index===ui.stage));stageNav.append(tab);
    }
    panel.append(stageNav);
    const reference=el('details',undefined,'cr-reference');
    reference.append(el('summary','Open the visual reference'),el('p',module.lessons.learn));
    reference.ontoggle=()=>{
      if(!reference.open){reference.querySelector('.cr-reference-figure')?.remove();return;}
      const figure=el('div',undefined,'cr-reference-figure');
      figure.append(organiser('learn'));reference.append(figure);
      reveal();
    };
    panel.append(reference);
    const activity=el('section',undefined,'cr-activity');
    activity.append(el('h3',label),el('p',link?'Build a classification board for “'+link.term+'”.':stage==='model'&&chosen?.model?chosen.model:module.lessons[stage]));
    if(module.id==='F02'&&stage==='practice'&&chosen.id!=='transport')activity.querySelector('p').textContent='Add the missing example to its branch. Explain which rule you used.';
    activity.append(organiser(stage));
    function organiser(selectedStage){
      if(module.organiser==='semantic-hierarchy')return tree(chosen,selectedStage,draft,persist,render);
      if(module.organiser==='classification-board')return board(module,selectedStage,draft,persist,render,reveal);
      return attributeWeb(chosen,selectedStage,draft,persist);
    }
    const language=el('details',undefined,'cr-detail');
    language.append(el('summary','Words you can use'));
    const phrases=el('ul');for(const phrase of module.language)phrases.append(el('li',phrase));language.append(phrases);
    activity.append(language);
    if(stage==='practice'&&module.organiser!=='classification-board') {
      const feedback=el('details',undefined,'cr-detail');
      feedback.append(el('summary','Check a possible answer'),
        el('p',chosen?.feedback||'Choose details that help your listener identify the subject. Compare your choices with the worked example.'));
      feedback.ontoggle=()=>{if(feedback.open)reveal()};
      activity.append(feedback);
    }
    if((stage==='apply'||stage==='transfer')&&module.id==='F02.2')activity.append(action('Use a word from my library',()=>show('words')));
    if(stage==='apply'||stage==='transfer') {
      const response=draft({});
      const present=el('div',undefined,'cr-card');
      const status=el('p');status.setAttribute('role','status');
      present.append(el('h3','Share what you worked out'),
        input('How will you share it?',response.format||'oral',value=>{response.format=value;persist()},{options:[['oral','Say it aloud'],['written','Write it down']]}),
        input('My wording or notes for speaking',response.explanation,value=>{response.explanation=value;persist()},{multiline:true}),
        action('Save to My Saved Work',()=>{
          state.work.push({id:crypto.randomUUID(),moduleId:module.id,contentVersion:module.contentVersion,stage,title:module.title,
            example:subject,draft:clone(response),date:new Date().toISOString()});
          status.textContent=persist()?'Saved to My Saved Work.':'Saved for this visit. This browser is out of storage.';
        },'cr-primary'),status);
      activity.append(present);
    }
    panel.append(activity);
    const actions=el('div',undefined,'cr-stage-actions');
    const previous=action('Previous',()=>{ui.stage--;render();root.querySelector('.cr-activity h3')?.scrollIntoView({block:'nearest'})});
    const next=action('Next',()=>{ui.stage++;render();root.querySelector('.cr-activity h3')?.scrollIntoView({block:'nearest'})},'cr-primary');
    previous.disabled=ui.stage===0;next.disabled=ui.stage===stages.length-1;
    actions.append(previous,next);panel.append(actions);
  }
  function questions(panel) {
    panel.append(el('h2','Things I Wonder About'),el('p','Start with a question and keep it beside what you already know.'));
    const entry={text:'',known:'',next:'',moduleId:ui.module};
    panel.append(input('My question','',value=>entry.text=value),input('What I know so far','',value=>entry.known=value),
      input('What I could check next','',value=>entry.next=value),
      action('Save question',()=>{if(!entry.text.trim())return;state.questions.push({id:crypto.randomUUID(),...entry});persist();render()},'cr-primary'));
    for(const question of state.questions) {
      const card=el('div',undefined,'cr-card');
      card.append(el('h3',question.text),el('p',question.known),el('p',question.next),
        action('Investigate this',()=>{ui.question=question.id;show('investigate')}),
        action('Open its framework',()=>openModule(question.moduleId)));
      panel.append(card);
    }
  }
  function activity(panel,role) {
    const teach=role==='teach', item=state.questions.find(entry=>entry.id===ui.question);
    const activityKey=['workspace',role,item?.id||'new'].join(':');
    const response=state.drafts[activityKey]??={};
    panel.append(el('h2',teach?'Teach Me':'Investigate'),
      el('p',teach?'Explain something you know to a listener. Start with what they need to know.':'Choose a question. Use a framework to organise what you find.'));
    const fields=teach?[['topic','What I want to teach'],['listener','What my listener needs to know'],['explanation','My explanation'],['repair','What I could make clearer']]
      :[['topic','Question'],['known','What I already know'],['check','What I could check'],['explanation','What I found'],['repair','What is still uncertain']];
    if(item&&!teach){response.topic??=item.text;response.known??=item.known;response.check??=item.next;}
    for(const [key,label] of fields)panel.append(input(label,response[key],value=>{response[key]=value;persist()},{multiline:key!=='topic'}));
    const status=el('p');status.setAttribute('role','status');
    panel.append(action('Open the framework',()=>openModule(item?.moduleId||ui.module)),
      action('Save to My Saved Work',()=>{
        if(!response.topic?.trim()){status.textContent='Write a topic or question first.';return;}
        const selected=modules.find(module=>module.id===(item?.moduleId||ui.module));
        state.work.push({id:crypto.randomUUID(),moduleId:selected.id,contentVersion:selected.contentVersion,stage:role,title:response.topic,draft:clone(response),date:new Date().toISOString()});
        status.textContent=persist()?'Saved to My Saved Work.':'Saved for this visit. This browser is out of storage.';
      },'cr-primary'),status);
  }
  function saved(panel) {
    panel.append(el('h2','My Saved Work'));
    if(!state.work.length)panel.append(el('p','Saved activities and presentations appear here.'));
    for(const work of [...state.work].reverse()) {
      const card=el('details',undefined,'cr-card');
      card.append(el('summary',work.moduleId+' · '+work.title),el('p',work.contentVersion+' · '+work.stage,'cr-caption'));
      if(work.draft.topic)card.append(el('p',work.draft.topic));
      if(work.draft.rule)card.append(el('p','Sorting rule: '+work.draft.rule));
      if(work.draft.nodes) {
        const example={topic:work.draft.topic,rule:work.draft.rule,nodes:work.draft.nodes};
        card.append(tree(example,'model'));
      }
      if(work.draft.definition)card.append(el('p','Definition: '+work.draft.definition));
      if(work.draft.target)card.append(el('p','Description of '+work.draft.target));
      if(work.draft.entries) {
        const current=modules.find(module=>module.id===work.moduleId);
        const items=[...(work.draft.newItems||[]),...(current?.items||[])];
        for(const [id,result] of Object.entries(work.draft.entries)){
          const label=items.find(item=>item.id===id)?.text||id;
          if(result.choice||result.reason)card.append(el('p',[label,result.choice,result.reason].filter(Boolean).join(' · ')));
        }
      }
      if(work.draft.values) {
        const current=modules.find(module=>module.id===work.moduleId);
        const variation=current?.variations?.find(item=>item.id===work.example);
        if(current?.contentVersion===work.contentVersion&&variation) {
          const copy={...clone(variation),target:work.draft.target,
            attributes:variation.attributes.map(([label],index)=>[label,work.draft.values[index]||''])};
          card.append(attributeWeb(copy,'model'));
        } else for(const value of work.draft.values)if(value)card.append(el('p',value));
      }
      if(work.draft.explanation)card.append(el('p',work.draft.explanation));
      card.append(action('Open the framework',()=>openModule(work.moduleId)));panel.append(card);
    }
  }
  function render(){
    if(storedParticipant!==participant()){
      storedParticipant=participant();state=retrieve();ui={view:'toolkit',module:'F02',stage:0,examples:{},wordDraft:null};storageIssue=false;
    }
    const shell={state,ui,modules,render,persist,openModule,useWord};
    const title=el('h1','Communication and Reasoning Toolkit');
    const layout=el('div',undefined,'cr-layout');
    const sidebar=el('nav',undefined,'cr-nav');sidebar.setAttribute('aria-label','Toolkit navigation');
    const panel=el('div',undefined,'cr-main');panel.setAttribute('role','main');
    for(const [view,label,name] of navigation) {
      const button=action(label,()=>show(view));button.prepend(icon(name));
      button.setAttribute('aria-current',ui.view===view?'page':'false');sidebar.append(button);
    }
    const record=el('details',undefined,'cr-staff');
    record.append(el('summary','Clinician workspace'),action('Vocabulary support',()=>show('words-clinician')),
      action('Observations and assignments',()=>{
        const module=modules.find(item=>item.id===ui.module);
        const example=exampleFor(module)?.id||'triangle';
        openClinician({source:'clinical-preview',moduleId:module.id,topicId:example,phase:[0,1,2,4,5][ui.stage],
          modelSeen:!!state.drafts[['model-viewed',module.id,module.contentVersion,example].join(':')],lookFor:module.lookFor,
          version:module.contentVersion});
      }),action('Open full framework library',openToolkit));
    sidebar.append(record);
    if(ui.view==='toolkit')mainActivity(panel);
    if(ui.view==='words'||ui.view==='words-clinician')window.ToolkitWords.render(shell,panel,{clinician:ui.view==='words-clinician'});
    if(ui.view==='questions')questions(panel);
    if(ui.view==='teach'||ui.view==='investigate')activity(panel,ui.view);
    if(ui.view==='saved')saved(panel);
    if(ui.view==='progress'){
      panel.append(el('h2','My Progress'),el('p','Words saved: '+state.words.length),el('p','Questions saved: '+state.questions.length),el('p','Activities saved: '+state.work.length));
    }
    if(storageIssue)panel.prepend(el('p','Browser storage is full or unavailable. Recent changes are available while this page stays open.','cr-caption'));
    layout.append(sidebar,panel);
    root.replaceChildren(title,el('p','Review preview · use sample entries only. Work saves in this browser tab.','cr-notice'),layout);
  }
  return {render,reset(){state=retrieve();ui={view:'toolkit',module:'F02',stage:0,examples:{},wordDraft:null};}};
};
