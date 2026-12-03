/* Review 04 draft data, compiled once into the editable 1.1 authoring package. */
module.exports = function (packageV1) {
 const copy=structuredClone(packageV1);
 copy.schemaVersion='1.1.0';
 const [tree,board,web]=copy.modules;
 for(const item of copy.modules)item.contentVersion='1.1.0-draft.1';
 tree.lessons.practice='Name the topic and the sorting rule. Find a misplaced example, then move it and explain your decision. An attribute describes something; a category groups examples.';
 tree.lessons.transfer='Re-sort the same examples using a different rule or choose an abstract topic. Explain why both groupings can be useful. If an example fits twice, give the reason for each placement.';
 tree.examples[0].practiceOmit=['boat'];
 tree.examples[0].practiceMoves={ferry:'air'};
 tree.examples[0].feedback='Ferry belongs under Water using the first rule. A bus can have wheels, but number of wheels is an attribute. A seaplane might fit both Water and Air if you change the rule to where it operates.';
 tree.examples[0].alternatives=[{title:'By whether it runs on rails',rule:'Group by whether normal travel uses fixed rails.',nodes:[
   {id:'rails',label:'Runs on rails',kind:'category',parent:null},{id:'no-rails',label:'Does not run on rails',kind:'category',parent:null},
   ...tree.examples[0].nodes.filter(node=>node.kind==='example').map(node=>({...node,parent:node.id==='train'?'rails':'no-rails'}))
 ]}];
 tree.examples.push({id:'school-change',topic:'Reasons for changing a school rule',rule:'Group by whom the reason mainly concerns.',nodes:[
   {id:'students',label:'Students',kind:'category',parent:null},{id:'staff',label:'Staff',kind:'category',parent:null},
   {id:'access',label:'Access',kind:'subcategory',parent:'students'},{id:'later-bus',label:'Later buses make it easier to stay',kind:'example',parent:'access'},
   {id:'supervise',label:'A later finish requires more supervision',kind:'example',parent:'staff'}
 ],practiceOmit:['later-bus'],feedback:'A change can affect more than one group. State the rule and explain each connection rather than forcing every reason into one branch.',model:'I can group reasons by who is affected or by what matters, such as access, fairness and effort. A later bus can belong in both discussion maps for different reasons.'});
 board.lessons.learn='A necessary feature has to be present. A sufficient set of features is enough to decide membership under your definition. An associated feature may be common without deciding membership. A triangle needs straight sides, but straight sides alone are not enough. Together, flat, closed and exactly three straight sides are enough for this definition. Looking pointy or being large does not decide membership.';
 const sets=[
  ['functional','Functional · Refillable drink container','A portable container designed to hold a drink and be filled again after normal use.',['Holds a drink','Can be filled again','Designed for repeated use'],'A screw-top reusable drink bottle','A disposable sealed pouch with no opening for refilling','An unlabelled container whose lid cannot be seen','A refillable flask','A single-use foil sachet','A refillable sports cup with a lid','A container sold without a description'],
  ['scientific','Scientific · Chemical element','A chemical element is defined by atoms having the same number of protons.',['Identify the kind of atoms','The atoms of one element have the same proton number'],'A sample containing only helium atoms','Water made of hydrogen and oxygen atoms','An unlabelled gas sample','A sample containing only neon atoms','A mixture of helium and neon','A sample containing only argon atoms','A gas labelled only “sample A”'],
  ['linguistic','Linguistic · Adjective in context','In this activity, identify words used to describe a noun. Use the whole sentence to establish their role.',['Identify the noun','Check how the word relates to the noun in this sentence'],'“Quiet” in “a quiet room”','“Quietly” in “they spoke quietly”','“Light” shown without a sentence','“Heavy” in “a heavy bag”','“Slowly” in “it moved slowly”','“Bright” in “a bright screen”','“Clean” shown without a sentence'],
  ['abstract','Abstract · Fair turn-taking','For this discussion, fair turn-taking means each person has a reasonable opportunity to participate under a rule they can understand.',['A meaningful chance to participate','The rule can be understood'],'Everyone can take a turn and extra time is available when needed','One person takes every turn and never opens the activity to others','Everyone gets one minute but it is unclear whether all can use the equipment','Each person gets a chance to speak in a way they can access','A new member is skipped without a reason or way to join','Each player gets a turn under a rule the group can understand','The group changed the rule, but we do not know whether everyone could use it'],
  ['contested','Contested · What counts as a team sport?','Working definition A: participants cooperate as a team and their coordinated performance counts towards the result.',['More than one teammate','Coordination contributes to a shared result'],'A relay in which teammates pass the baton','A runner timing a solo practice lap','A club’s individual times are added into one score','A doubles match with two teammates working together','A solo climb with no team result','A team rowing race','A school scores teams by adding individually played matches']
 ];
 const reasons={
  functional:['It holds drinks and is designed to be filled again.','The pouch has no refill opening and is intended for one use.','Check whether it holds drinks and has a refill opening.'],
  scientific:['Only one element is specified.','Water contains two different elements and the sample is a compound.','Check which atoms or molecules are in the gas.'],
  linguistic:['It describes the noun in this sentence.','It describes how the action was done, not the noun.','Check the whole sentence to see the word’s role.'],
  abstract:['Each person has a meaningful opportunity under an understandable arrangement.','Other people are denied an opportunity to join under this rule.','Check whether the rule provides a usable opportunity for each person.'],
  contested:['Teammates coordinate and their performance counts towards a shared result.','It has no coordinated team performance or team result.','Check which definition applies and whether coordination is part of the result.']
 };
 board.concepts=sets.map(([id,title,definition,characteristics,...texts])=>({
  id,title,definition,characteristics,
  ...(id==='contested'?{alternative:'Working definition B: individual performances count if they contribute to a named team result. A coordinated performance is optional.'}:{}),
  items:texts.map((text,i)=>{
    const kind=[0,1,2,0,1,0,2][i];
    return {id:id+'-'+i,text,answer:['examples','non-examples','uncertain'][kind],reason:id==='scientific'&&i===4?'The mixture contains atoms of two elements with different proton numbers.':reasons[id][kind],set:i<3?'model':i<5?'practice':'apply'}
  })
 }));
 web.exercises=[
  {id:'missing',title:'Notice a missing attribute',prompt:'Find an attribute that would help the listener recognise the target. Add it to the web before you speak.'},
  {id:'vague',title:'Make a vague description specific',example:'“It’s a thing you use.”',prompt:'Choose a useful attribute. Replace the vague word with a detail a listener could picture.'},
  {id:'irrelevant',title:'Leave out irrelevant information',example:'“I saw it on a Tuesday.”',prompt:'Would that detail help identify the target or answer the question? Select one detail you would keep instead.'},
  {id:'distinguish',title:'Choose what sets it apart',prompt:'Imagine the listener already knows the category. What would help them tell this item from a similar one?'},
  {id:'discourse',title:'Put the description together',prompt:'Start with what it is, then add two connected details. Finish with one distinction or a detail suited to the listener.'}
 ];
 const make=(id,title,purpose,organiser,lookFor,language,lessons,extra)=>({id,title,purpose,organiser,lookFor,language,lessons,reviewStatus:'draft',contentVersion:'1.0.0-draft.1',...extra});
 const route=(id,title,intention,rows,edges,error)=>({id,title,intention,rows,edges,error});
 const n=(id,title,model)=>({id,title,model});
 const e=(from,to,label)=>({from,to,label});
 const path=(...ids)=>ids.slice(1).map((id,i)=>e(ids[i],id,'leads to'));
 const explaining=[
   route('procedure','Procedural','How do I do it?',[
     [n('goal','Goal','Make a paper bookmark.')],[n('materials','Materials and starting point','Start with a strip of card and a ruler.')],
     [n('first','First','Measure the length you want.')],[n('next','Next','Mark it and trim the card.')],[n('check','Check the result','Check that the bookmark fits inside the book without covering the text.')]],path('goal','materials','first','next','check'),'“Cut the card” alone misses the materials, order and check.'),
   route('mechanism','Mechanistic','How does it work?',[
     [n('parts','Parts','The drive gear and the driven gear have teeth that mesh.'),n('input','Input','Turn the handle attached to the drive gear.')],
     [n('process','Interaction','The teeth push on the other gear as they mesh.')],
     [n('output','Result','The other gear turns in the opposite direction.')]],
     [e('parts','process','makes contact possible'),e('input','process','sets it in motion'),e('process','output','produces')],'Naming the gears without describing the contact does not explain how motion passes between them.'),
   route('cause','Causal','Why did it happen?',[
     [n('observed','Observed outcome','The paper was wet after the bag sat under a window.')],
     [n('cause','Possible cause','Rain may have blown through the open window.'),n('alternative','Alternative cause','A water bottle may have leaked in the bag.')],
     [n('check','Check with evidence','Check where the bag is wet and whether the bottle is leaking.')],
     [n('conclusion','Qualified conclusion','Wet marks on the outside, with a dry bottle, would support rain as a cause.')]], 
     [e('observed','cause','might be explained by'),e('observed','alternative','might also be explained by'),e('cause','check','test'),e('alternative','check','test'),e('check','conclusion','supports or weakens')],'An event that happened earlier is not automatically the cause.'),
   route('intent','Intentional','Why might someone do it?',[
     [n('seen','Observed action','A student moved their chair further from the group.')],
     [n('intent-a','One possible purpose','They may want less noise.'),n('intent-b','Another possible purpose','They may be making room for someone to pass.')],
     [n('unknown','What remains unknown','The movement alone does not tell us what they intended.'),n('ask','How I could clarify','Ask if the new spot works better for them, if it is useful to know.')]],
     [e('seen','intent-a','could reflect'),e('seen','intent-b','could reflect'),e('intent-a','unknown','inference'),e('intent-b','unknown','inference'),e('intent-b','ask','can check')],'“They moved because they dislike us” turns a possibility into a certainty.'),
   route('relationship','Relational','Why do these work together?',[
     [n('thing-a','Thing A · characteristics','A microphone produces an electrical audio signal.'),n('thing-b','Thing B · requirements','A compatible powered speaker accepts that type of signal as an input.')],
     [n('link','Specific relationship','The microphone output connects to the matching speaker input.')],
     [n('why','Why it works','The speaker can amplify and play an accepted signal.')],
     [n('outcome','Outcome','Listeners can hear the voice more clearly when the equipment is set up correctly.')]],
     [e('thing-a','link','offers'),e('thing-b','link','accepts'),e('link','why','allows'),e('why','outcome','can lead to')],'“They fit” names the relationship vaguely. Say which characteristic meets which requirement and why that changes the outcome.'),
   route('classify','Classification and justification','Why does it qualify?',[
     [n('definition','Definition','For this activity, a refillable drink container holds drinks and is designed to be filled again.')],
     [n('criteria','Defining features','It must hold liquid for drinking and be designed for refilling.'),n('evidence','Evidence in this example','The bottle holds water and has a removable lid for repeated refills.')],
     [n('decision','Decision and reason','It qualifies under this definition because the example has both features.')]],
     [e('definition','criteria','sets'),e('criteria','decision','test membership'),e('evidence','decision','supports the decision')],'Its colour is an attribute, but it does not determine whether it qualifies.'),
   route('action-technique','Action and technique','How did the technique produce an effect?',[
     [n('action','Action','The presenter slowed down at the key instruction.')],
     [n('mechanism','Mechanism','The pause separated the instruction from what came before it.')],
     [n('purpose','Purpose','They may have wanted the group to notice the instruction.')],
     [n('effect','Effect','Two listeners accurately repeated the instruction afterwards.')],
     [n('connection','Connection','The pause could have made the instruction easier to notice, but other factors could have helped.')]],
     path('action','mechanism','purpose','effect','connection'),'The listener’s response is an observation. The presenter’s purpose is an inference unless there is evidence for it.')
 ];
 const argument=route('school-break','School break proposal','Does the evidence support the claim?',[
   [n('claim','Claim','The school should trial a quieter lunchtime area.')],
   [n('reason','Reason','Some learners want somewhere with less noise.'),n('evidence','Evidence','In this fictional example, a short sign-up recorded 18 interested learners.')],
   [n('warrant','Warrant · why this evidence matters','Interest supports trying a small trial, because some learners say they would use the option.')],
   [n('counter','Counterexample or alternative','A sign-up does not show how often learners will attend or who was left out.'),n('test','What would strengthen the evidence?','Ask who has not been reached and count use during a short trial.')],
   [n('conclusion','Revised or qualified conclusion','Trial a small space, then review participation and access before making it permanent.')]],
   [e('claim','reason','supported by'),e('claim','evidence','tested with'),e('reason','warrant','connects'),e('evidence','warrant','connects'),e('warrant','counter','challenge'),e('warrant','test','check'),e('counter','conclusion','qualifies'),e('test','conclusion','strengthens')],'“I think it is a good idea” is another claim, not evidence. Explain how a specific observation supports the proposal.');
 const questionRoutes=[
   route('understand','Understand and answer','Work out the response the question calls for.',[
    [n('ask','Question','Why did the block stop sooner on the mat?')],
    [n('word','Instruction word','Why'),n('topic','Topic and limits','The same block on two surfaces.')],
    [n('demand','Response needed','Give a possible cause and connect it to the result.')],
    [n('answer','Answer','More friction on the mat could slow the block more quickly if the starting conditions matched.')]],
    [e('ask','word','look for'),e('ask','topic','look for'),e('word','demand','signals'),e('topic','demand','limits'),e('demand','answer','guides')],'Repeating that it stopped sooner describes the outcome, but leaves the cause unexplained.'),
   route('formulate','Formulate a question','Turn curiosity into a question someone can investigate.',[
    [n('notice','Notice something','The same block stopped at different places.')],
    [n('gap','Name what you want to find out','I want to know whether the surface made a difference.'),n('kind','Choose a kind of question','Causation: what caused the difference?')],
    [n('question','Ask one question','Does changing the surface change how far the same block slides?')],
    [n('test','How I could check','Use the same block and starting position. Change the surface and compare distances.')]],
    [e('notice','gap','raises'),e('notice','kind','leads to'),e('gap','question','focuses'),e('kind','question','shapes'),e('question','test','can be investigated by')],'“Why is science confusing?” expresses a feeling but does not yet identify what you want to investigate.'),
   route('unexpected','Respond to an unexpected question','Find a workable response, including a repair.',[
    [n('understand','Understand','“Are you asking what changed, or why it changed?”')],
    [n('demand','Identify the demand','They want a cause.')],
    [n('retrieve','Retrieve useful knowledge','The block touched both surfaces. I need to check whether the starting positions matched.')],
    [n('framework','Select a framework','Use the causal explanation map.')],
    [n('respond','Formulate','Friction could explain it if the trial conditions were the same.')],
    [n('repair','Clarify or repair','“Can I have a moment to think?” or “I don’t know that detail yet.”')]],
    [e('understand','demand','identify'),e('demand','retrieve','look for'),e('retrieve','framework','choose using what you know'),e('framework','respond','structure'),e('respond','repair','check or clarify')],'Guessing is optional. Asking for time or naming what you do not know can be a useful response.')
 ];
 const standard={
   learn:'Read the title of each card. Follow the labelled connections to see how one idea supports or changes another.',
   model:'Follow the completed map. Explain one connection in your own words.',
   practice:'Fill the missing part together. Check why that idea belongs there and what would make the connection stronger.',
   apply:'Bring a fresh situation. Build your own version, then explain or write the whole response.',
   transfer:'Use the structure with a different audience, question or subject. Say what stayed useful and what you changed.'
 };
 copy.modules.push(
  make('F04','Explain it','Choose the kind of explanation the question needs.','reasoning-map','Connects the relevant parts of an explanation and says how they lead to the outcome.',['First … then …','This works because …','One possible reason is …','We can see …; we still need to check …'],standard,{routes:explaining.slice(0,6)}),
  make('F04.3','Explain actions, techniques and relationships','Show how a technique or a relationship produces an outcome.','reasoning-map','Explains why a named feature or action contributes to the observed or predicted outcome.',['The action was …','The intended purpose may have been …','The observed effect was …','It works because …'],standard,{routes:[explaining[6],explaining[4]]}),
  make('F06','Build and test an argument','Connect a claim to evidence, test it and revise it as needed.','reasoning-map','Uses relevant evidence and a warrant, then qualifies the claim in response to a counterexample.', ['I think … because …','The evidence shows …','That matters because …','However …','Given this, my claim is …'],standard,{routes:[argument]}),
  make('F07','Compare two or more subjects','Choose a useful dimension before looking for similarities and differences.','comparison-matrix','Uses the same relevant dimension across subjects and explains a supported comparison.',['Both …','Similarly …','Whereas …','Although …','Despite …','Tends to …','However …'],{
    learn:'Start with what you need to decide. A dimension is the feature you compare across every subject.',
    model:'If the question is which notice is more welcoming, compare wording across both. Comparing Notice A’s wording against Notice B’s date mixes dimensions.',
    practice:'Choose a comparison dimension, find a matching detail for each subject, then say why it matters.',
    apply:'Choose two or more subjects and compare them using shared dimensions and evidence.',
    transfer:'Give the same comparison to a new listener. Change the dimensions if the question or purpose changes.'
  },{comparison:{question:'Which notice is more welcoming to a new student?',subjects:['Notice A','Notice B'],
    texts:['Bring a friend and try a quick game. No experience needed.','The lunchtime games club runs on Thursdays. Staff can send students to Room 12.'],
    good:'Both announce the same club. A welcomes beginners directly, whereas B gives staff practical directions.',
    mismatch:'“A says you can bring a friend; B lists Room 12.” Those are different features. Compare wording with wording, or directions with directions.',
    dimensions:['Category','Appearance','Components','Function','Mechanism','Context','Purpose','Effect','Distinctiveness','Audience','Language'],
    sample:{Audience:[{attribute:'Students who may want to join',example:'Invites a friend',evidence:'Direct address: Bring a friend'},{attribute:'Staff giving directions',example:'Tells staff where to send students',evidence:'Staff can send students to Room 12'}],
            Language:[{attribute:'Friendly invitation',example:'Reassures new players',evidence:'No experience needed'},{attribute:'Practical directions',example:'Names the day and room',evidence:'Thursdays; Room 12'}]}}}),
  make('F01','Understand the question','Identify what the question calls for before you respond.','reasoning-map','Identifies the demand and uses a response structure that fits it.',['Are you asking me to …?','The key word is …','A useful way to answer is …'],standard,{routes:[questionRoutes[0]],questionTypes:true}),
  make('F01.2','Formulate my question','Make an interest or uncertainty into a clear, investigable question.','reasoning-map','Forms a question that names what is unknown and a way to check it.',['I noticed …','I wonder whether …','I could find out by …'],standard,{routes:[questionRoutes[1]],questionTypes:true}),
  make('F01.3','Respond to unexpected questions','Understand the demand, select a tool and respond or clarify.','reasoning-map','Gives a relevant response, requests thinking time, or identifies the detail needed to proceed.',['Can I have a moment to think?','Are you asking what or why?','I’m not sure about … yet.'],standard,{routes:[questionRoutes[2]],questionTypes:true})
 );
 const demands=[
   ['Define','What is it?','Name its category, then state what makes it that kind of thing.'],
   ['Describe','What is it like?','Name the subject and choose relevant, specific attributes.'],
   ['Explain how','How does it work?','Name the parts, link their actions, and show the result.'],
   ['Explain why','Why did it happen?','Name a possible cause and link it to the effect. Say what would check it.'],
   ['Interpret purpose','Why might someone do it?','Describe the action and offer a plausible purpose with reasons and uncertainty.'],
   ['Compare','How are these alike or different?','Select the same feature for each subject, then compare evidence.'],
   ['Predict','What would happen if?','State the condition, a likely outcome, and the reasoning that connects them.'],
   ['Support with evidence','How do we know?','State the claim, evidence and why the evidence matters.'],
   ['Qualify or make an exception','Is this always true?','State when the idea holds, then name a limit or counterexample.']
 ];
 for(const module of copy.modules.filter(item=>item.questionTypes))module.questionDemands=demands.map(([word,question,structure])=>({word,question,structure}));
 return copy;
};
