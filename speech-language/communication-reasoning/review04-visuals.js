window.ToolkitReviewVisuals=(()=>{
 const {el,input,action,icon,clone}=window.ToolkitOrganisers;
 const icons={action:'scan-eye',mechanism:'settings',purpose:'target',effect:'heart',connection:'link'};
 const primary='cr-primary';
 function map(route,stage,draft,persist,reveal){
  const worked=['learn','model'].includes(stage), guided=stage==='practice';
  const state=worked?{}:draft({});
  const values=state.mapValues??={};
  const section=el('div');
  const graph=el('figure',undefined,'review-map');
  graph.append(el('figcaption',route.intention,'review-map-caption'));
  const body=el('div',undefined,'review-map-body');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('review-connectors');svg.setAttribute('aria-hidden','true');body.append(svg);
  const cards=new Map();
  const labels=new Map(route.rows.flat().map(node=>[node.id,node.title]));
  for(const [rowIndex,data] of route.rows.entries()){
   const row=el('div',undefined,'review-map-row');
   if(rowIndex)row.classList.add('review-map-lower');
   for(const [index,node] of data.entries()){
    const card=el('div',undefined,'review-map-node');
    const heading=el('h4',node.title,'cr-heading-icon');
    if(icons[node.id])heading.prepend(icon(icons[node.id]));
    card.append(heading);cards.set(node.id,card);
    if(worked)card.append(el('p',node.model));
    else{
     if(values[node.id]===undefined)values[node.id]=guided&&(rowIndex+index)%3!==1?node.model:'';
     card.append(input('Write '+node.title,values[node.id],value=>{values[node.id]=value;persist()},{multiline:true}));
    }
    row.append(card);
   }
   body.append(row);
  }
  function draw(){
   if(!body.isConnected){observer.disconnect();return}
   const area=body.getBoundingClientRect();
   const wires=[];
   for(const edge of route.edges){
    const from=cards.get(edge.from).getBoundingClientRect(),to=cards.get(edge.to).getBoundingClientRect();
    const x1=from.left+from.width/2-area.left,x2=to.left+to.width/2-area.left;
    const y1=from.bottom-area.top,y2=to.top-area.top;
    const middle=(y1+y2)/2;
    const line=document.createElementNS(svg.namespaceURI,'path');
    line.setAttribute('d','M '+x1+' '+y1+' V '+middle+' H '+x2+' V '+y2);
    wires.push(line);
    const arrow=document.createElementNS(svg.namespaceURI,'path');
    arrow.setAttribute('d','M '+(x2-4)+' '+(y2-7)+' L '+x2+' '+(y2-1)+' L '+(x2+4)+' '+(y2-7));
    wires.push(arrow);
   }
   svg.replaceChildren(...wires);
  }
  const observer=new ResizeObserver(draw);observer.observe(body);requestAnimationFrame(draw);
  graph.append(body);section.append(graph);
  const connections=el('details',undefined,'cr-detail');
  connections.open=worked;
  connections.append(el('summary','Read the connections'));
  const list=el('ul');
  for(const edge of route.edges)list.append(el('li',labels.get(edge.from)+' → '+edge.label+' → '+labels.get(edge.to)));
  connections.append(list);section.append(connections);
  const check=el('details',undefined,'cr-detail');
  check.append(el('summary','Check a common mistake'),el('p',route.error));
  check.ontoggle=()=>{if(check.open)reveal()};
  section.append(check);
  return section;
 }

 function compare(content,stage,draft,persist,redraw,reveal){
  const worked=['learn','model'].includes(stage),guided=stage==='practice';
  const state=worked?{topics:content.subjects,chosen:Object.keys(content.sample),cells:content.sample,show:stage==='model'}
   :draft({topics:guided?[...content.subjects]:['',''],chosen:[],cells:{},show:false,comparisonQuestion:guided?content.question:''});
  state.cells??={};state.chosen??=[];state.topics??=['',''];
  const result=el('div');
  if(worked||guided){
   const source=el('div',undefined,'cr-card');
   content.subjects.forEach((text,i)=>source.append(el('h4',text),el('p',content.texts[i])));
   result.append(source);
  }
  if(worked)result.append(el('h4',content.question),el('p','Useful dimensions here: '+state.chosen.join(' and ')+'.'));
  else {
   result.append(input('Question this comparison should answer',state.comparisonQuestion,value=>{state.comparisonQuestion=value;persist()}));
   state.topics.forEach((title,i)=>result.append(input('Subject '+(i+1),title,value=>{state.topics[i]=value;persist();const th=result.querySelector('[data-comparison-subject="'+i+'"]');if(th)th.textContent=value||'Subject '+(i+1)})));
   const add=action('Add another subject',()=>{state.topics.push('');persist();redraw()});add.disabled=state.topics.length>=6;result.append(add);
   const choices=el('fieldset',undefined,'review-dimensions');
   choices.append(el('legend','Choose dimensions that answer your question'));
   for(const dim of content.dimensions){
    const label=el('label',dim,'cr-checkbox'),box=el('input');box.type='checkbox';box.checked=state.chosen.includes(dim);
    box.onchange=()=>{state.chosen=box.checked?[...state.chosen,dim]:state.chosen.filter(d=>d!==dim);state.show=false;persist();redraw()};
    label.prepend(box);choices.append(label);
   }
   const build=action('Build comparison matrix',()=>{state.show=true;persist();redraw()},primary);build.disabled=!state.chosen.length;
   result.append(choices,build);
  }
  if(state.show&&state.chosen.length){
   const wrapper=el('div',undefined,'table-wrap review-matrix');
   const table=el('table');
   const header=el('thead'),head=el('tr');
   head.append(el('th','Dimension'));
   state.topics.forEach((name,i)=>{const th=el('th',name||'Subject '+(i+1));th.scope='col';th.dataset.comparisonSubject=i;head.append(th)});
   header.append(head);table.append(header);
   const rows=el('tbody');
   for(const dimension of state.chosen){
    const row=el('tr');
    const label=el('th',dimension);label.scope='row';row.append(label);
    const line=state.cells[dimension]??=[];
    for(const [i,title] of state.topics.entries()){
     const cell=el('td'),value=line[i]??={};
     for(const [key,name] of [['attribute','Attribute'],['example','Example'],['evidence','Evidence']]){
      if(worked)cell.append(el('p',name+': '+(value[key]||'')));
      else cell.append(input(name+' · '+dimension+' · subject '+(i+1),value[key],text=>{value[key]=text;persist()}));
     }
     row.append(cell);
    }
    rows.append(row);
   }
   table.append(rows);wrapper.append(table);result.append(wrapper);
   if(!worked){
    for(const [key,label] of [['relevance','Why did you choose these dimensions?'],['similar','What is similar?'],['different','What is different?'],['significance','Why does it matter for this question?']]){
     result.append(input(label,state[key],value=>{state[key]=value;persist()},{multiline:true}));
    }
   }else result.append(el('p',content.good,'cr-rule'));
  }
  const check=el('details',undefined,'cr-detail');check.append(el('summary','Check a comparison that mixes dimensions'),el('p',content.mismatch));
  check.ontoggle=()=>{if(check.open)reveal()};
  result.append(check);
  return result;
 }
 return {map,compare};
})();
