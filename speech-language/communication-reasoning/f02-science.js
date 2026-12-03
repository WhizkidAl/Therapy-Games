/* F02 visual reference activity. Uses fictional workspace data only. */
window.mountF02Science = function ({ root, participant, openClinician, openToolkit }) {
  const phases = ['Learn', 'Model', 'Practice', 'Apply'];
  const topics = {
    periodic: {
      title: 'Elements on the periodic table',
      rule: 'Sort by the column number, called a group.',
      groups: [['Group 1', [['Lithium (Li)', '3'], ['Sodium (Na)', '11'], ['Potassium (K)', '19']]],
               ['Group 18', [['Helium (He)', '2'], ['Neon (Ne)', '10'], ['Argon (Ar)', '18']]]],
      word: 'Group', definition: 'A vertical column in the periodic table.',
      question: 'Why are helium and neon in the same column if they’re different elements?',
      known: 'Helium and neon have different symbols and atomic numbers. Both are in Group 18.',
      next: 'Use the class table or textbook to check what elements in Group 18 have in common.',
      model: 'I check the column first. Lithium and sodium have different symbols, but both are in Group 1. Helium and neon go together under Group 18. The group number tells me where they belong in this tree.',
      source: ['Open the IUPAC periodic table', 'https://iupac.org/what-we-do/periodic-table-of-elements/']
    },
    forces: {
      title: 'Forces',
      rule: 'Sort by whether the objects need to touch for the force to act.',
      groups: [['Contact forces', [['Friction', 'Surfaces touch'], ['A push by hand', 'Hand touches object'], ['Tension in a rope', 'Rope pulls where attached']]],
               ['Non-contact forces', [['Gravity', 'Objects can be apart'], ['Magnetic force', 'A magnet can pull at a distance'], ['Electrostatic force', 'Charges can act at a distance']]]],
      word: 'Friction', definition: 'A contact force that resists sliding or attempted sliding between surfaces.',
      question: 'Why does the same block stop sooner on a mat than on a smooth board?',
      known: 'The block touched both surfaces. In this example it stopped sooner on the mat.',
      next: 'Find out whether the starting conditions were the same and how friction affected the block.',
      model: 'Friction goes under contact forces because the surfaces touch. Gravity goes under non-contact forces because objects can attract each other while apart.',
      source: ['Open the WA Science syllabus', 'https://k10outline.scsa.wa.edu.au/home/wa-curriculum/learning-areas/science/p-10-science-curriculum/pre-primary-to-year-10-science-syllabus']
    }
  };
  const key = () => 'wk-f02-science-v1-' + participant();
  function read() {
    try {
      const data = JSON.parse(sessionStorage.getItem(key()) || '{}');
      return {words: data.words || [], questions: data.questions || []};
    } catch {
      return {words: [], questions: []};
    }
  }
  const persist = data => { try {sessionStorage.setItem(key(), JSON.stringify(data)); return true;} catch {return false;} };
  let data = read(), topicId = 'periodic', phase = 0, view = 'toolkit';
  let feedback = '', revealed = false, modelSeen = false;
  let placement = '', usedHelp = false;

  function node(tag, text, className) {
    const child = document.createElement(tag);
    if (text) child.textContent = text;
    if (className) child.className = className;
    return child;
  }
  function button(label, callback, active) {
    const el = node('button', label, 'secondary');
    el.type = 'button';
    if (active !== undefined) el.setAttribute('aria-pressed', String(active));
    el.addEventListener('click', callback);
    return el;
  }
  function changeView(next) { view = next; render(); }
  function addField(form, label, value, name) {
    const input = node('input');
    input.id = 'f02-' + name;
    input.value = value;
    input.maxLength = 220;
    const labelNode = node('label', label);
    labelNode.htmlFor = input.id;
    form.append(labelNode, input);
    return input;
  }
  function tree(topic, leaves) {
    const figure = node('figure', '', 'f02-tree');
    const title = node('figcaption', topic.title, 'f02-tree-root');
    const list = node('ul', '', 'f02-branches');
    topic.groups.forEach(([group, examples], index) => {
      const branch = node('li', '', 'f02-branch');
      const heading = node('strong', group, 'f02-category');
      const items = node('ul', '', 'f02-leaves');
      for (const [name] of examples.slice(0, leaves ? 2 : 0)) items.append(node('li', name));
      if (phase === 2 && placement === String(index)) items.append(node('li', topic.groups[1][1][2][0]));
      if (!leaves) items.append(node('li', 'Examples of this group'));
      branch.append(heading, items);
      list.append(branch);
    });
    figure.append(title, list);
    return figure;
  }
  function saveQuestion(topic, panel) {
    const form = node('form', '', 'f02-card');
    form.append(node('h3', 'Find the gap'),node('p','Edit these starters to show what you already know and what you want to find out.'));
    const question = addField(form, 'My question', topic.question, 'question');
    const known = addField(form, 'What I already know', topic.known, 'known');
    const next = addField(form, 'Where I could look next', topic.next, 'next');
    const save = node('button', 'Save to My questions');
    const result = node('p');
    result.setAttribute('role','status');
    question.required = true;
    form.append(save, result);
    form.onsubmit = event => {
      event.preventDefault();
      if (!question.value.trim()) return;
      data.questions.push({topicId, text:question.value.trim(), known:known.value.trim(), next:next.value.trim()});
      const stored = persist(data);
      changeView('questions');
      if (!stored) root.querySelector('.f02-main').prepend(node('p','Saved for this visit. Browser storage is unavailable.'));
    };
    panel.append(form);
  }
  function render() {
    const topic = topics[topicId];
    const layout = node('div', '', 'f02-layout');
    const nav = node('nav', '', 'f02-nav');
    nav.setAttribute('aria-label', 'F02 workspace');
    nav.append(button('My toolkit', () => changeView('toolkit'), view==='toolkit'),
      button('My words', () => changeView('words'), view==='words'),
      button('My questions', () => changeView('questions'), view==='questions'),
      button('Clinician record', () => openClinician({topicId, phase, modelSeen, usedHelp})),
      button('All frameworks', openToolkit));
    const panel = node('div', '', 'f02-main');
    layout.append(nav,panel);
    if (view==='words') {
      panel.append(node('h2','My words'),node('p','Keep a meaning you can use when you sort ideas or explain them.'));
      const form = node('form','', 'f02-card');
      const term=addField(form,'Word',topic.word,'word'), meaning=addField(form,'In my own words',topic.definition,'meaning');
      term.required=true;meaning.required=true;
      const save=node('button','Save word');
      form.append(save);
      form.onsubmit=event=>{
        event.preventDefault();
        if(!term.value.trim()||!meaning.value.trim())return;
        data.words.push({topicId,term:term.value.trim(),meaning:meaning.value.trim()});
        persist(data);render();
      };
      panel.append(form);
      for (const word of data.words) {
        const card=node('div','','f02-card');
        card.append(node('strong',word.term),node('p',word.meaning),
          button('Use in this tree',()=>{topicId=word.topicId;phase=0;placement='';changeView('toolkit')}));
        panel.append(card);
      }
    } else if (view==='questions') {
      panel.append(node('h2','My questions'),node('p','Keep what you know beside what you want to find out.'));
      if (!data.questions.length) panel.append(node('p','Your questions appear here after you save one in Apply.'));
      for (const q of data.questions) {
        const card=node('div','','f02-card');
        card.append(node('h3',q.text),node('p',q.known?'I know: '+q.known:''),
          node('p',q.next?'Next step: '+q.next:''),
          button('Open the linked tree',()=>{topicId=q.topicId;phase=0;placement='';changeView('toolkit')}));
        panel.append(card);
      }
      panel.append(button('Write a question',()=>{phase=3;changeView('toolkit')}));
    } else {
      panel.append(node('h2','F02 · Organise my ideas'));
      const chooser=node('select');chooser.id='f02-topic';
      const label=node('label','What are we studying?');label.htmlFor=chooser.id;
      for (const [id, t] of Object.entries(topics)) {
        const option=node('option',t.title);option.value=id;chooser.append(option);
      }
      chooser.value=topicId;chooser.onchange=()=>{topicId=chooser.value;feedback='';placement='';revealed=false;render()};
      const tabs=node('div','','f02-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Teaching stage');
      phases.forEach((name,index)=>tabs.append(button(name,()=>{phase=index;if(index===1)modelSeen=true;render()},phase===index)));
      panel.append(label,chooser,tabs);
      panel.append(node('p', [
        'Start with the topic. Branches group ideas by one rule. Each example belongs under a branch.',
        topic.model,
        'Choose a branch and check it against the sorting rule.',
        'Use the tree to say what you know. Then write one thing the tree helps you ask about.'
      ][phase]));
      panel.append(tree(topic, phase!==0));
      panel.append(node('p',topic.rule,'f02-rule'));
      const linkedWords=data.words.filter(word=>word.topicId===topicId);
      if(linkedWords.length) {
        const saved=node('details','','f02-card');
        saved.append(node('summary','Words linked to this tree'));
        for(const word of linkedWords) saved.append(node('p',word.term+' — '+word.meaning));
        panel.append(saved);
      }
      if (phase===0) panel.append(button('Add a word to My words',()=>changeView('words')));
      if (phase===2) {
        const card=node('div','','f02-card');
        const item=topic.groups[1][1][2][0];
        const status=node('p',feedback);status.setAttribute('role','status');
        card.append(node('h3','Where would '+item+' go?'));
        topic.groups.forEach(([name],i)=>card.append(button(name,()=>{
          placement=String(i);
          feedback=i===1?'It belongs here. Tell your listener what you checked.':'Check the sorting rule, then try the other branch if it fits.';
          render();
          root.querySelectorAll('.f02-card button')[i]?.focus();
        })));
        card.append(button('Show a clue',()=>{revealed=true;usedHelp=true;render()}));
        if (revealed) card.append(node('p',topicId==='periodic'?'Look for Ar in column 18. Its atomic number is 18 as well, but the column is what decides the branch.':'The objects can be apart when this force acts.'));
        card.append(status);panel.append(card);
      }
      if (phase===3) saveQuestion(topic,panel);
      const link=node('a',topic.source[0]);link.href=topic.source[1];link.target='_blank';link.rel='noopener noreferrer';
      panel.append(link);
    }
    root.replaceChildren(node('h1','Communication Toolkit'),layout);
  }
  return {render, reset(){data=read();phase=0;view='toolkit';feedback='';placement='';revealed=false;usedHelp=false;modelSeen=false;}};
};
