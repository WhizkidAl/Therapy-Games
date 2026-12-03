window.ToolkitWordCategories=(()=>{
 const {el,input,action}=window.ToolkitOrganisers;
 const starters=[
  {id:'noun',type:'grammar',name:'Noun',definition:'A word used to name a person, place, thing or idea.',examples:'book, Perth, fairness',nonexamples:'quickly, in “moved quickly”',features:'Can head a noun group, such as “the book”.'},
  {id:'verb',type:'grammar',name:'Verb',definition:'A word used to express an action, event or state.',examples:'run, happen, seem',nonexamples:'very, in “very bright”',features:'Often changes with tense or appears after an auxiliary.'},
  {id:'adjective',type:'grammar',name:'Adjective',definition:'A word used to describe or classify a noun.',examples:'heavy, in “a heavy bag”',nonexamples:'quietly, in “walked quietly”',features:'Can appear before a noun or after a linking verb.'},
  {id:'object',type:'semantic',name:'Object',definition:'A physical thing that can be referred to as a unit.',examples:'watering can, notebook',nonexamples:'fairness, yesterday',features:'Has material parts or physical features.'},
  {id:'process',type:'semantic',name:'Process',definition:'A series of changes or actions over time.',examples:'evaporation, editing a draft',nonexamples:'a ruler, courage',features:'There is a change or sequence to describe.'},
  {id:'principle',type:'semantic',name:'Abstract principle',definition:'A general idea used to guide reasoning or action.',examples:'fairness, conservation',nonexamples:'these headphones, a single lunch break',features:'Can apply across different situations.'}
 ];
 function all(state){return state.categories??=structuredClone(starters)}
 function library(shell,panel){
  const {state,ui}=shell;
  const type=ui.classType||'semantic';
  panel.append(el('h2','Classification libraries'));
  panel.append(action('Back to My Words and Meanings',()=>{ui.view='words';shell.render()}),
   input('Library type',type,value=>{ui.classType=value;ui.categoryEdit=null;shell.render()},{options:[['semantic','Semantic concepts'],['grammar','Grammatical classes']]}));
  for(const entry of all(state).filter(item=>item.type===type)){
   const card=el('div',undefined,'cr-card');
   card.append(el('h3',entry.name),el('p',entry.definition),
    el('p','Examples: '+entry.examples),el('p','Non-examples: '+entry.nonexamples),el('p','Characteristics: '+entry.features),
    action('Edit '+entry.name,()=>{ui.categoryEdit=structuredClone(entry);shell.render()}));
   panel.append(card);
  }
  panel.append(action('Create custom category',()=>{ui.categoryEdit={id:crypto.randomUUID(),type,name:'',definition:'',examples:'',nonexamples:'',features:''};shell.render()}));
  if(!ui.categoryEdit)return;
  const value=ui.categoryEdit,card=el('div',undefined,'cr-card');
  card.append(el('h3','Edit category'));
  for(const [key,label] of [['name','Category name'],['definition','Definition'],['examples','Examples'],['nonexamples','Non-examples'],['features','Relevant characteristics']]){
   card.append(input(label,value[key],text=>{value[key]=text},{multiline:key!=='name'}));
  }
  const status=el('p');status.setAttribute('role','status');
  card.append(action('Save category',()=>{
   if(!value.name.trim()||!value.definition.trim()){status.textContent='Add a name and definition.';return}
   if(all(state).some(item=>item.id!==value.id&&item.type===value.type&&item.name.trim().toLowerCase()===value.name.trim().toLowerCase())){status.textContent='A category already uses that name in this library.';return}
   const index=all(state).findIndex(item=>item.id===value.id);
   if(index<0)all(state).push(value);else all(state)[index]=value;
   ui.categoryEdit=null;shell.persist();shell.render();
  },'cr-primary'),status);
  panel.prepend(card);
 }
 function classify(shell,panel,word){
  const {state,ui}=shell;
  const box=el('details',undefined,'cr-card');box.open=true;
  box.append(el('summary','Classify this word'));
  word.categoryLinks??={};
  for(const [type,title] of [['grammar','Grammatical classes'],['semantic','Semantic categories']]){
   const field=el('fieldset');field.append(el('legend',title));
   for(const entry of all(state).filter(item=>item.type===type)){
    const label=el('label',entry.name,'cr-checkbox'), check=el('input');check.type='checkbox';check.checked=entry.id in word.categoryLinks;
    const reason=input('Why it fits '+entry.name,word.categoryLinks[entry.id],value=>{word.categoryLinks[entry.id]=value},{multiline:true});
    reason.hidden=!check.checked;
    check.onchange=()=>{if(check.checked){word.categoryLinks[entry.id]='';reason.querySelector('textarea').value=''}else delete word.categoryLinks[entry.id];reason.hidden=!check.checked};
    label.prepend(check);field.append(label,el('p',entry.definition,'cr-caption'),reason);
   }
   box.append(field);
  }
  box.append(action('Open classification libraries',()=>{ui.view='categories';shell.render()}));
  panel.append(box);
 }
 function relations(shell,panel,word){
  const {state,ui}=shell;
  const box=el('div',undefined,'cr-card');box.append(el('h3','Related ideas map'));
  word.connections??=[];
  const map=el('div',undefined,'review-word-map');
  map.append(el('div',word.term||'This word','cr-root'));
  const lane=el('ul',undefined,'review-word-links');
  for(const [i,link] of word.connections.entries()){
   const target=state.words.find(item=>item.id===link.wordId),category=all(state).find(item=>item.id===link.categoryId);
   const label=target?.term||category?.name||link.label;
   const item=el('li');
   item.append(el('span',link.relationship,'cr-caption'),el('strong',label,'cr-node cr-node-subcategory'));
   if(target)item.append(action('Open '+target.term,()=>{ui.wordDraft=structuredClone(target);shell.render()}));
   item.append(action('Remove link to '+label,()=>{word.connections.splice(i,1);shell.render()}));
   lane.append(item);
  }
  map.append(lane);box.append(map);
  const options=state.words.filter(item=>item.id!==word.id).map(item=>['word:'+item.id,item.term]);
  options.push(...all(state).filter(item=>item.type==='semantic').map(item=>['category:'+item.id,item.name+' (concept)']));
  let selected='',relationship='',label='';
  const status=el('p');status.setAttribute('role','status');
  box.append(input('Link to a saved word or concept','',value=>selected=value,{options:[['','Choose…'],...options]}),
   input('Or name a new related idea','',value=>label=value),
   input('How are they related?','',value=>relationship=value),
   action('Add relationship',()=>{
    if(!(selected||label.trim())||!relationship.trim()){status.textContent='Choose an idea and name the connection.';return}
    const [kind,id]=selected.split(':');
    word.connections.push({wordId:kind==='word'?id:null,categoryId:kind==='category'?id:null,label:label.trim(),relationship:relationship.trim()});
    shell.render();
   }),status);
  panel.append(box);
 }
 function continuum(shell,panel,word){
  const card=el('div',undefined,'cr-card');
  card.append(el('h3','Practise with this word'));
  const sequence=[
   ['recognise','Recognise','Point to the word in a sentence. Say what it seems to mean in that context.'],
   ['classify','Classify','Choose a grammatical class or a semantic group. Explain what made it fit.'],
   ['define','Define it in my own words','Say what the word means and name one feature that helps distinguish it.'],
   ['transfer','Use it somewhere new','Pick a different topic or listener and use the word in a new sentence. Explain why it fits.']
  ];
  const id=shell.ui.wordPractice||'recognise';
  const controls=el('div',undefined,'cr-stages');
  for(const [key,label] of sequence){
   const button=action(label,()=>{shell.ui.wordPractice=key;shell.render()});
   button.setAttribute('aria-pressed',String(key===id));controls.append(button);
  }
  word.practice??={};
  card.append(controls,el('p',sequence.find(item=>item[0]===id)[2]),input('My practice wording',word.practice[id],value=>{word.practice[id]=value},{multiline:true}));
  panel.append(card);
 }
 return {library,classify,relations,continuum};
})();
