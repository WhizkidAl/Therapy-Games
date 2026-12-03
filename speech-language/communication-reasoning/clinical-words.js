window.ToolkitWords = (() => {
  const {el,input,action,clone}=window.ToolkitOrganisers;
  const lexicalFields=[
    ['term','Word, phrase or expression'],
    ['reference','Reference definition'],['source','Reference source'],
    ['wordClass','Grammatical word class'],['concept','Semantic concept classification'],
    ['category','Custom category'],['subcategory','Custom subcategory'],
    ['collections','Collections (comma separated)'],['defining','Defining characteristics'],
    ['associated','Associated characteristics'],['examples','Examples'],['nonexamples','Non-examples'],
    ['related','Related words (comma separated)'],['synonyms','Synonyms'],['antonyms','Antonyms'],
    ['sentences','My example sentences'],['visualNotes','Visual description or sketch notes'],
    ['notes','Personal notes'],['questions','My questions about this word']
  ];
  const stages=['New','Exploring','Can explain','Can use in a new context'];
  const entries=values=>[...new Set(String(values||'').split(',').map(value=>value.trim()).filter(Boolean))];
  function newWord(term='') {
    return {id:crypto.randomUUID(),term,initial:'',own:'',supported:'',meanings:[],modules:[],status:'New',reviewDate:''};
  }
  function render(shell,panel,{clinician=false}={}) {
    const state=shell.state,ui=shell.ui;
    panel.append(el('h2',clinician?'Clinician vocabulary support':'My Words and Meanings'));
    if(ui.wordDraft) return edit(shell,panel,ui.wordDraft,clinician);
    panel.append(action('Add a word or phrase',()=>{
      ui.wordDraft=newWord();shell.render();
    }),action('Browse classification libraries',()=>{ui.view='categories';shell.render()}));
    const filters=el('div',undefined,'cr-editor-bar');
    const result=el('div',undefined,'cr-cards');
    filters.append(input('Search words and meanings',ui.wordQuery||'',value=>{ui.wordQuery=value;showEntries()}),
      input('Collection',ui.collection||'',value=>{ui.collection=value;showEntries()},{options:[['','All collections'],...entries(state.words.flatMap(word=>entries(word.collections)).join(',')).map(name=>[name,name])]}),
      input('Learning status',ui.wordStatus||'',value=>{ui.wordStatus=value;showEntries()},{options:[['','All statuses'],...stages.map(status=>[status,status])]}));
    panel.append(filters,result);
    function showEntries(){
      result.replaceChildren();
      const words=state.words.filter(word=>{
        const comparable={...word};delete comparable.image;
        return JSON.stringify(comparable).toLocaleLowerCase().includes((ui.wordQuery||'').toLocaleLowerCase())&&
          (!ui.collection||entries(word.collections).includes(ui.collection))&&(!ui.wordStatus||word.status===ui.wordStatus);
      });
      for(const word of words) {
        const card=el('article',undefined,'cr-card');
        card.append(el('h3',word.term),el('p',word.own||word.initial||word.reference||'Meaning to explore'),
          el('p',word.status+(word.reviewDate?' · Review '+word.reviewDate:''),'cr-caption'),
          action(clinician?'Open clinician support':'Open word',()=>{ui.wordDraft=clone(word);shell.render()}));
        result.append(card);
      }
      if(!words.length) result.append(el('p','No words match this view.'));
    }
    showEntries();
  }
  function edit(shell,panel,word,clinician) {
    const ui=shell.ui,state=shell.state;
    panel.append(action('Back to the word library',()=>{ui.wordDraft=null;shell.render()}));
    const card=el('div',undefined,'cr-card');
    const field=(key,label,extra={})=>input(label,word[key],value=>{word[key]=value},extra);
    card.append(field('term','Word, phrase or expression'));
    if(word.initial)card.append(el('h3','First independent explanation'),el('p',word.initial,'cr-participant-quote'));
    else if(!clinician)card.append(field('initial','First independent explanation',{multiline:true}));
    if(!clinician)card.append(field('own','My current explanation',{multiline:true}));
    if(clinician)card.append(field('supported','Clinician-supported definition',{multiline:true}));
    else if(word.supported)card.append(el('h3','Clinician-supported definition'),el('p',word.supported));
    card.append(field('reference','Reference definition',{multiline:true}),field('source','Reference source'));
    panel.append(card);
    const definitions=el('div',undefined,'cr-card');
    definitions.append(el('h3','Different meanings and contexts'));
    for(const meaning of word.meanings) {
      const row=el('div',undefined,'cr-meaning');
      row.append(input('Meaning',meaning.definition,value=>meaning.definition=value),
        input('Example context',meaning.context,value=>meaning.context=value));
      definitions.append(row);
    }
    definitions.append(action('Add another meaning',()=>{word.meanings.push({definition:'',context:''});shell.render()}));
    panel.append(definitions);
    const detail=el('details',undefined,'cr-card');detail.open=true;
    detail.append(el('summary','Classify, connect and review this word'));
    for (const [key,label] of lexicalFields.slice(3)) {
      detail.append(field(key,label,{multiline:['defining','associated','examples','nonexamples','sentences','visualNotes','notes','questions'].includes(key)}));
    }
    detail.append(field('status','Learning status',{options:stages.map(value=>[value,value])}),field('reviewDate','Review date',{type:'date'}));
    const links=el('fieldset');
    links.append(el('legend','Link to frameworks'));
    for(const module of shell.modules) {
      const label=el('label',module.id+' · '+module.title,'cr-checkbox'), control=el('input');
      control.type='checkbox';control.checked=word.modules.includes(module.id);
      control.onchange=()=>{word.modules=control.checked?[...word.modules,module.id]:word.modules.filter(id=>id!==module.id)};
      label.prepend(control);links.append(label);
      if(control.checked)links.append(action('Open '+module.id,()=>shell.openModule(module.id)));
    }
    detail.append(links);
    for(const term of entries(word.related)) {
      const related=state.words.find(other=>other.term.toLocaleLowerCase()===term.toLocaleLowerCase()&&word.id!==other.id);
      if(related)detail.append(action('Open related word: '+related.term,()=>{ui.wordDraft=clone(related);shell.render()}));
    }
    panel.append(detail);
    window.ToolkitWordCategories.classify(shell,panel,word);
    window.ToolkitWordCategories.relations(shell,panel,word);
    if(!clinician)window.ToolkitWordCategories.continuum(shell,panel,word);
    const illustration=el('div',undefined,'cr-card');
    illustration.append(el('h3','Illustration'));
    if(word.image) {
      const image=el('img');image.src=word.image;image.alt=word.visualNotes||('Illustration for '+word.term);
      illustration.append(image,action('Remove illustration',()=>{delete word.image;shell.render()}));
    }
    const upload=el('input');upload.type='file';upload.accept='image/png,image/jpeg,image/webp';
    const label=el('label','Add a sample illustration','cr-field');label.append(upload);
    const status=el('p');status.setAttribute('role','status');
    upload.onchange=()=>{
      const file=upload.files[0];if(!file)return;
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>180000){status.textContent='Use a PNG, JPEG or WebP smaller than 180 KB.';return;}
      const reader=new FileReader();reader.onload=()=>{word.image=reader.result;shell.render()};reader.readAsDataURL(file);
    };
    illustration.append(label,status);
    panel.append(illustration);
    panel.append(action('Save word',()=>{
      if(!word.term.trim()){status.textContent='Enter a word, phrase or expression.';return;}
      const prior=state.words.find(existing=>existing.id===word.id);
      word.initial=prior?.initial||word.initial;
      const next=clone(word);
      const index=state.words.findIndex(entry=>entry.id===word.id);
      if(index<0)state.words.push(next);else state.words[index]=next;
      shell.persist();ui.wordDraft=null;shell.render();
    },'cr-primary'));
    const activity=el('div',undefined,'cr-card');
    activity.append(el('h3','Use this word'),el('p','Explain it in your own words, compare your meaning with the reference, or use it in a new sentence.'),
      action('Sort and connect ideas',()=>shell.openModule('F02')),
      action('Test examples and non-examples',()=>shell.useWord(word)),
      action('Match meanings to contexts',()=>{
        const ready=word.meanings.filter(item=>item.definition.trim()&&item.context.trim());
        if(ready.length<2){ui.wordActivity=false;shell.render();const note=document.getElementById('cr-word-activity');if(note)note.textContent='Add two meanings with contexts to try matching.';return;}
        ui.wordActivity=!ui.wordActivity;shell.render();
      }));
    const activityStatus=el('p');activityStatus.id='cr-word-activity';activityStatus.setAttribute('role','status');activity.append(activityStatus);
    if(ui.wordActivity) {
      const choices=word.meanings.filter(item=>item.definition.trim()&&item.context.trim());
      for(const meaning of choices) {
        activity.append(input('Which context fits “'+meaning.definition+'”?','',value=>{
          activityStatus.textContent=value===meaning.context?'This context fits.':'Check the meaning against that context.';
        },{options:[['','Choose a context'],...choices.map(choice=>[choice.context,choice.context]).reverse()]}));
      }
    }
    panel.append(activity);
  }
  return {render,newWord};
})();
