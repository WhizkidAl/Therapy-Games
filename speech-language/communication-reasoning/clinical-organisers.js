/* Reusable visual organisers. All clinical copy comes from the module package. */
window.ToolkitOrganisers = (() => {
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  function action(text, callback, className='secondary') {
    const button = el('button',text,className);
    button.type='button';
    button.onclick=callback;
    return button;
  }
  function input(label, value, change, {multiline=false,type='text',options}={}) {
    const wrap=el('label',label,'cr-field');
    const control=el(options?'select':multiline?'textarea':'input');
    control.setAttribute('aria-label',label);
    if (options) {
      for (const [key,name] of options) {
        const option=el('option',name);
        option.value=key;
        control.append(option);
      }
      control.value=value;
      control.onchange=()=>change(control.value);
    } else {
      if(multiline) control.rows=2; else control.type=type;
      control.maxLength=800;
      control.value=value||'';
      control.oninput=()=>change(control.value);
    }
    wrap.append(control);
    return wrap;
  }
  const clone = value => JSON.parse(JSON.stringify(value));
  const boardLabels={examples:'Examples','non-examples':'Non-examples',uncertain:'Borderline or unsure'};
  function icon(name) {
    const value=window.TOOLKIT_LUCIDE[name];
    if(!value)return el('span');
    const svg=new DOMParser().parseFromString(value,'image/svg+xml').documentElement;
    svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    return document.importNode(svg,true);
  }

  function tree(example, stage, draft, persist, redraw) {
    const full = stage==='learn'||stage==='model';
    const partial = stage==='practice';
    const initial = full ? clone(example.nodes) : partial ? clone(example.nodes.filter(n=>!example.practiceOmit.includes(n.id))
      .map(node=>({...node,parent:example.practiceMoves?.[node.id]??node.parent}))) : stage==='transfer'&&example.alternatives?.length ? clone(example.nodes) : [];
    const started=partial||initial.length>0;
    const state=full?{topic:example.topic,rule:example.rule,nodes:initial}:draft({topic:started?example.topic:'',rule:started?example.rule:'',nodes:initial});
    const panel=el('div');
    const drawTree=el('figure',undefined,'cr-tree');
    const title=el('figcaption',state.topic||'Topic','cr-root');
    const descendants=(parent) => {
      const children=state.nodes.filter(node=>node.parent===parent);
      if(!children.length)return null;
      const list=el('ul',undefined,'cr-branch-list');
      for(const child of children) {
        const branch=el('li',undefined,'cr-branch');
        const wording=child.label||('New '+child.kind);
        const label=el('span',wording,'cr-node cr-node-'+child.kind);
        label.dataset.node=child.id;
        branch.append(label);
        const underneath=descendants(child.id);
        if(underneath)branch.append(underneath);
        list.append(branch);
      }
      return list;
    };
    drawTree.append(title);
    const branches=descendants(null);
    if(branches) drawTree.append(branches); else drawTree.append(el('p','Add categories to start your tree.','cr-tree-empty'));
    panel.append(drawTree);
    if(state.rule)panel.append(el('p','Sorting rule: '+state.rule,'cr-rule'));
    if(full)return panel;
    if(stage==='transfer'&&example.alternatives?.length) {
      const options=el('div',undefined,'cr-card');
      options.append(el('p','Try another sorting rule for exactly the same examples. You can edit either arrangement.'));
      for(const alternative of example.alternatives)options.append(action(alternative.title,()=>{
        state.rule=alternative.rule;state.nodes=clone(alternative.nodes);state.topic=example.topic;persist();redraw();
      }));
      options.append(input('Why might both systems be useful?',state.alternativeReason,value=>{state.alternativeReason=value;persist()},{multiline:true}));
      panel.append(options);
    }
    if(!partial) panel.append(input('Topic',state.topic,v=>{state.topic=v;title.textContent=v||'Topic';persist()}),
      input('Sorting rule',state.rule,v=>{state.rule=v;persist()}));
    if(partial) {
      const missing=example.nodes.filter(n=>example.practiceOmit.includes(n.id)&&!state.nodes.some(current=>current.id===n.id));
      if(missing.length)panel.append(el('p','Examples to place: '+missing.map(n=>n.label).join(', ')));
    }
    const editor=el('details',undefined,'cr-detail');
    const editorKey=JSON.stringify(state.nodes.map(n=>n.id));
    editor.open=!state.nodes.length||!!state.editOpen;
    editor.ontoggle=()=>{if(editorKey===JSON.stringify(state.nodes.map(n=>n.id)))state.editOpen=editor.open};
    editor.append(el('summary','Edit or move branches'));
    function changeStructure(update){update();state.editOpen=true;persist();redraw()}
    for(const item of state.nodes) {
      const detail=el('div',undefined,'cr-tree-edit');
      const below=id=>state.nodes.filter(n=>n.parent===id).flatMap(n=>[n.id,...below(n.id)]);
      const subtree=below(item.id), descendantsOfItem=new Set(subtree);
      const choices=state.nodes.filter(n=>n.id!==item.id&&!descendantsOfItem.has(n.id)&&n.kind!=='example');
      function move(parent) {
        changeStructure(()=>{item.parent=parent||null;item.kind=parent?(item.kind==='category'?'subcategory':item.kind):'category'});
      }
      detail.append(
        input('Node name',item.label,v=>{item.label=v;persist();const label=[...drawTree.querySelectorAll('.cr-node')].find(node=>node.dataset.node===item.id);if(label)label.textContent=v||('New '+item.kind)}),
        input('Move under',item.parent||'',move,{options:[['','Topic'],...choices.map(n=>[n.id,n.label||n.kind])]}));
      if(item.parent) detail.append(input('Kind of node',item.kind,value=>changeStructure(()=>{item.kind=value}),{options:[['subcategory','Subcategory'],...(subtree.length?[]:[['example','Example']])]}));
      detail.append(action('Remove '+(item.label||'node')+(subtree.length?' and its branch':''),()=>changeStructure(()=>{
        state.nodes=state.nodes.filter(n=>n.id!==item.id&&!descendantsOfItem.has(n.id));
      })));
      editor.append(detail);
    }
    const groups=state.nodes.filter(n=>n.kind!=='example');
    editor.append(action('Add category',()=>changeStructure(()=>state.nodes.push({id:crypto.randomUUID(),kind:'category',label:'',parent:null}))));
    if(groups.length) {
      const add=el('div',undefined,'cr-tree-edit');
      let parent=groups[0].id;
      add.append(input('Add a child to',parent,value=>{parent=value},{options:groups.map(n=>[n.id,n.label||n.kind])}));
      for(const kind of ['example','subcategory'])add.append(action('Add '+kind,()=>changeStructure(()=>state.nodes.push({
        id:crypto.randomUUID(),kind,label:'',parent
      }))));
      if(partial) for(const item of example.nodes.filter(n=>example.practiceOmit.includes(n.id)&&!state.nodes.some(current=>current.id===n.id))) {
        add.append(action('Place '+item.label,()=>changeStructure(()=>state.nodes.push({...item,parent}))));
      }
      editor.append(add);
    }
    panel.append(editor);
    if(!partial){
      const examples=state.nodes.filter(node=>node.kind==='example'&&!node.repeatedFrom);
      const groups=state.nodes.filter(node=>node.kind!=='example');
      if(examples.length&&groups.length>1){
        const overlap=el('details',undefined,'cr-detail');overlap.append(el('summary','Show an example in more than one branch'));
        let exampleId=examples[0].id,destination=groups[0].id;
        const status=el('p');status.setAttribute('role','status');
        overlap.append(input('Example to connect',exampleId,value=>exampleId=value,{options:examples.map(node=>[node.id,node.label||'Example'])}),
          input('Second branch',destination,value=>destination=value,{options:groups.map(node=>[node.id,node.label||'Branch'])}),
          action('Connect to this branch',()=>{
            const original=examples.find(node=>node.id===exampleId);
            if(original.parent===destination||state.nodes.some(node=>node.repeatedFrom===exampleId&&node.parent===destination)){status.textContent='This example is already shown on that branch.';return;}
            state.nodes.push({...original,id:crypto.randomUUID(),parent:destination,repeatedFrom:original.id});persist();redraw();
          }),status);
        panel.append(overlap);
      }
      panel.append(input('Why could an example fit more than one branch?',state.overlap,value=>{state.overlap=value;persist()},{multiline:true}));
    }
    return panel;
  }

  function board(module, stage, draft, persist, redraw, reveal) {
    const full=stage==='learn'||stage==='model', practice=stage==='practice', custom=stage==='transfer';
    const items=module.items.filter(item=>item.set===(full?'model':practice?'practice':'apply'));
    const state=full?{entries:{}}:draft({entries:{},definition:module.definition,criteria:module.characteristics.join(', '),newItems:[]});
    const activeItems=custom?state.newItems:items;
    const panel=el('div',undefined,'cr-board');
    const definition=el('div',undefined,'cr-flow-card');
    definition.append(el('h3','Definition'));
    if(custom) definition.append(input('Define the category',state.definition,v=>{state.definition=v;persist()}));
    else definition.append(el('p',module.definition));
    if(module.alternative){
      const alternative=el('details');alternative.append(el('summary','Try a competing definition'),el('p',module.alternative));
      if(!full)alternative.append(input('Working definition I am using',state.definitionChoice||'a',value=>{
        state.definitionChoice=value;persist();
      },{options:[['a','A · Coordinated performance'],['b','B · Shared team result']]}));
      definition.append(alternative);
    }
    const characteristics=el('div',undefined,'cr-flow-card');
    characteristics.append(el('h3','Defining characteristics'));
    if(custom) characteristics.append(input('What has to be true?',state.criteria,v=>{state.criteria=v;persist()}));
    else characteristics.append(el('p',module.characteristics.join(' · ')));
    panel.append(definition,characteristics);
    const step=el('div',undefined,'cr-flow-card');
    step.append(el('h3','Classification'));
    const lanes=el('div',undefined,'cr-lanes');
    const buckets=Object.fromEntries(Object.entries(boardLabels).map(([key,label])=>{
      const lane=el('div',undefined,'cr-lane cr-lane-'+key);
      const heading=el('h4',label,'cr-heading-icon');
      heading.prepend(icon({examples:'check-circle','non-examples':'circle-x',uncertain:'circle-help'}[key]));
      lane.append(heading);lanes.append(lane);
      return [key,lane];
    }));
    const toPlace=el('div',undefined,'cr-unplaced');
    for (const item of activeItems) {
      const answer=full?{choice:item.answer,reason:item.reason}:(state.entries[item.id]??={choice:'',reason:''});
      const card=el('div',undefined,'cr-example-item');
      card.append(el('p',item.text));
      if(full)card.append(el('small',item.reason));
      else {
        card.append(input('Place in',answer.choice,value=>{answer.choice=value;persist();redraw()},{options:[['','Choose a column'],...Object.entries(boardLabels)]}));
        card.append(input('Which defining feature matters?',answer.reason,value=>{answer.reason=value;persist()},{multiline:true}));
      }
      (buckets[answer.choice]||toPlace).append(card);
    }
    if(custom) {
      let name='';
      const add=el('div',undefined,'cr-editor-bar');
      add.append(input('New example to classify','',value=>name=value),action('Add item',()=>{
        if(!name.trim())return;
        state.newItems.push({id:crypto.randomUUID(),text:name.trim()});persist();redraw();
      }));
      step.append(add);
    }
    if(toPlace.childElementCount) step.append(toPlace);
    step.append(lanes);
    const justification=el('div',undefined,'cr-flow-card');
    justification.append(el('h3','Justification'),el('p',full?'Point to the feature that supports each placement.':'Explain your placement using a defining feature. For an uncertain choice, say what is missing.'));
    if(!full&&!custom) {
      const feedback=el('div',undefined,'cr-feedback');
      feedback.setAttribute('role','status');
      justification.append(action('Check my choices',()=>{
        const completed=activeItems.filter(item=>state.entries[item.id]?.choice);
        if(state.definitionChoice==='b'){
          feedback.replaceChildren(el('p','You are using definition B. Check whether you explained how each performance contributes to a named team result.'));
          return;
        }
        if(completed.length)reveal?.();
        feedback.replaceChildren(...(completed.length?completed.map(item=>{
          const correct=state.entries[item.id].choice===item.answer;
          return el('p',item.text+' — '+(correct?'This placement fits. ':module.alternative?'Compare your explanation with the first definition. ':'Check the definition. ')+item.reason);
        }):[el('p','Place an item first.')]));
      }),feedback);
    }
    panel.append(step,justification);
    return panel;
  }

  function attributeWeb(variation, stage, draft, persist) {
    const blank=stage==='blank',full=stage==='learn'||stage==='model'||blank,partial=stage==='practice';
    const initial=variation.attributes.map(([,value],i)=>full||(partial&&i%3!==2)?value:'');
    const state=full?{target:variation.target,values:initial}:draft({target:partial?variation.target:'',values:initial});
    const figure=el('figure',undefined,'cr-web');
    const title=el('figcaption',blank?'Your target':state.target||'Your target','cr-root');
    figure.append(title);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 300 300');svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');svg.classList.add('cr-spokes');
    const positions=[[50,50],[150,50],[250,50],[50,150],[250,150],[50,250],[150,250],[250,250]];
    for(const [x,y] of positions) {
      const line=document.createElementNS(svg.namespaceURI,'line');
      Object.entries({x1:150,y1:150,x2:x,y2:y}).forEach(([key,value])=>line.setAttribute(key,value));
      svg.append(line);
    }
    figure.append(svg);
    for(const [index,[label]] of variation.attributes.entries()) {
      const card=el('div',undefined,'cr-attribute');
      card.style.gridArea='spoke'+index;
      if(full)card.append(el('h3',label),el('p',blank?'':state.values[index]));
      else card.append(input(label,state.values[index],value=>{state.values[index]=value;persist()},{multiline:true}));
      figure.append(card);
    }
    const panel=el('div');
    if(!full&&!partial) panel.append(input('What are you describing?',state.target,v=>{state.target=v;title.textContent=v||'Your target';persist()}));
    panel.append(figure);
    return panel;
  }
  return {el,input,action,tree,board,attributeWeb,clone,icon};
})();
