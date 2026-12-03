/* Public teaching material and short original examples. */
window.ToolkitTeaching = (() => {
  const stages = [
    ['Recognise', 'Work out what the question is asking', 'Read or watch the moment together. Give the learner the question and time to decide what kind of answer would help.', ['What are we being asked?', 'Which detail matters?', 'What will my listener need to know?']],
    ['Watch a model', 'Hear someone think it through', 'The clinician gives a brief think-aloud. The learner points out the move that made the answer clearer.', ['Notice where the answer starts.', 'Listen for the link between ideas.', 'Name one move you could borrow.']],
    ['Try together', 'Build one response together', 'The learner starts. Offer one small cue, pause, and build a response together if needed.', ['Start with one useful detail.', 'Add the link together.', 'Say or show the whole idea.']],
    ['Present', 'Teach it to a listener', 'The learner explains to a real listener, or the clinician takes the role. The listener checks what they understood.', ['What does the listener already know?', 'What do I need to explain?', 'What might they ask next?']],
    ['Use independently', 'Try a fresh example', 'Offer a comparable example and the usual access supports. Give the learner time before offering a teaching cue.', ['Read or watch the new example.', 'Choose a tool or reference if useful.', 'Give your own response.']],
    ['Transfer and reflect', 'Use the idea somewhere else', 'Change the topic, setting or audience. Afterwards, ask what the learner carried over and what they needed to adapt.', ['Where else might this help?', 'What stayed useful?', 'What did I adapt for this new setting?']]
  ];
  const englishRoot = 'https://k10outline.scsa.wa.edu.au/home/wa-curriculum/learning-areas/english/curriculum-content/year-8-english-syllabus/';
  const packs = [
    {
      module:'F04.3', id:'fawkes-relationship', domain:'Film', title:'Why did Fawkes help Harry?',
      presented:'Fawkes swoops down at the Basilisk and blinds it. Harry is still in the Chamber with the snake.',
      source:'Chamber of Secrets, Fawkes and the Basilisk.',
      link:['Film clip', 'https://www.youtube.com/watch?v=UjVNQW_cDpA'],
      clarify:'“What was dangerous about the Basilisk before Fawkes arrived?”',
      focus:'Explain how one action changes a danger faced by another character.',
      model:'“Fawkes took away the Basilisk’s sight. Its direct gaze could kill, so losing its sight took away that danger for Harry. Its bite was still dangerous.”',
      prompts:[
        ['What did Fawkes do?', 'Are we being asked what happened, or why it helped?', 'Which danger should we explain?'],
        ['Listen for the action, the danger and the effect.', 'What fact did the listener need from earlier in the story?'],
        ['Start with what Fawkes changed.', 'Why did the Basilisk’s eyes matter?', 'Finish: “This helped Harry because …”'],
        ['Tell the story to someone who has seen only this moment.', 'What would they need to know before your explanation makes sense?'],
        ['Try the later moment involving Fawkes’s tears, if it is suitable and has not been taught.', 'What happened, what mattered about the tears, and how did they help?'],
        ['Choose another story, game or film where an action removes one danger.', 'Explain the link to someone who does not know the scene. Which detail did you need to add?']
      ]
    },
    {
      module:'F04.3', id:'group-project-roles', domain:'Everyday', title:'Why did dividing up the work help?',
      presented:'A group’s slides are finished, but the claims have no sources. Lee likes checking sources. Dani is good at editing slides. They choose to work in parallel.',
      source:'Original example about a secondary school group project.',
      clarify:'“Do we know which part was holding the project up?”',
      focus:'Explain how specific contributions fit the task. Separate a predicted effect from what was observed.',
      model:'“Lee checks the sources while Dani makes the slides easier to follow. Working in parallel can help because the two jobs meet different needs and need not wait for one another. The group would still need to check that both jobs got done.”',
      prompts:[
        ['What still needs to be done?', 'Which contribution could fit each need?', 'What are we predicting rather than seeing?'],
        ['Listen for the link between a person’s action and a task need.', 'Which sentence identifies something the group would still need to check?'],
        ['Pick one job and match it to a need.', 'Say why that match helps.', 'Name one thing that could change the outcome.'],
        ['Explain the plan to a student joining the group late.', 'Check whether they can tell what each job contributes.'],
        ['A rehearsal needs someone to cue entrances and someone to move props. Explain how dividing the jobs might help.'],
        ['Choose a club, group game or class task with two jobs to do. Explain how the roles support the task and when the plan might need changing.']
      ]
    },
    {
      module:'F04.3', id:'science-friction', domain:'WA Year 7 Science', title:'Why does the block stop sooner?',
      presented:'In a classroom demonstration, the same block slides off a short ramp onto two flat surfaces. It stops sooner on the rough mat than on the smooth board.',
      source:'Original task. Supports WA7SSUP1: explaining how friction can change motion.',
      link:['SCSA Science curriculum', 'https://k10outline.scsa.wa.edu.au/home/wa-curriculum/learning-areas/science/p-10-science-curriculum/pre-primary-to-year-10-science-syllabus'],
      clarify:'“Was it the same block starting at the same height both times?”',
      focus:'Connect an observed change in motion to an unbalanced force.',
      model:'“The block stopped in a shorter distance on the mat. Friction acted against its motion, slowing it down. In this setup, more friction on the mat is a plausible explanation if the other conditions were kept the same.”',
      prompts:[
        ['What changed between the two runs?', 'What did you observe about the motion?', 'Are we describing the result or explaining it?'],
        ['Listen for the observation, the force and the link.', 'What does keeping the starting height the same help us check?'],
        ['Start with the observed distance.', 'Which way did friction act relative to movement?', 'Explain how that changes the motion.'],
        ['Explain the result to a classmate who missed the demonstration.', 'Make it clear which part is an observation and which part is your explanation.'],
        ['Consider the same eraser sliding across a desk and a sheet of felt. Explain what could make it stop sooner on one surface.'],
        ['Pick a familiar activity where grip or sliding matters. Explain when changing friction helps and how you might check your explanation.']
      ]
    },
    {
      module:'F07', id:'english-audience', domain:'WA Year 8 English', title:'Same event, different audiences',
      presented:'Two original notices announce a lunchtime games club. Notice A: “Bring a friend and try a quick game. No experience needed.” Notice B: “The lunchtime games club runs on Thursdays. Staff can send students to Room 12.”',
      source:'Original texts. Supports WA8ELYA1: analysing language choices for audience and purpose.',
      link:['SCSA WA8ELYA1', englishRoot+'y8-strand-literacy/analysing%2C-interpreting%2C-and-evaluating/wa8elya1'],
      clarify:'“Are we choosing which notice is more inviting or which gives clearer directions?”',
      focus:'Choose a comparison dimension that helps explain how language fits its audience.',
      model:'“Both notices announce the same club. A addresses students directly and reassures beginners, whereas B gives staff a day and room. Audience and language are useful dimensions because the question asks who each notice is written for.”',
      prompts:[
        ['What comparison question are we answering?', 'Which dimension would help: audience, language, or something else?', 'What is different from just listing features?'],
        ['Listen for the dimension chosen before the comparison.', 'Which words are used as evidence from each notice?'],
        ['Choose one relevant dimension in the matrix.', 'Add one detail from each notice.', 'Make one sentence using “both” or “whereas”.'],
        ['Tell a student which notice is written for them and why.', 'Use a detail from each notice so the listener can follow the comparison.'],
        ['Compare a student invitation to a school concert with a short logistical notice to staff. Choose one useful dimension and justify it.'],
        ['Find two messages about the same event in another setting. Explain how their audience changes the language, using evidence from each.']
      ]
    },
    {
      module:'F09.2', id:'english-imagery', domain:'WA Year 8 English', title:'How does the writer make the room feel tense?',
      presented:'Original sentence: “The classroom clock hammered each second into the silence.” The class is waiting for an announcement.',
      source:'Original text. Supports WA8ELIEX2: analysing how imagery shapes meaning and effect.',
      link:['SCSA WA8ELIEX2', englishRoot+'y8-strand-literature/examining-literature/wa8eliex2'],
      clarify:'“Does ‘hammered’ describe a real object here, or the way the clock sounds to someone waiting?”',
      focus:'Use a word from the text and the situation to support a plausible inference.',
      model:'“Hammered makes the ticking sound heavy and intrusive. Because the class is silently waiting, each second seems hard to ignore. That makes the moment feel tense.”',
      prompts:[
        ['Which word stands out?', 'What does the text tell us about the situation?', 'Does the question ask what happened or what effect the wording creates?'],
        ['Listen for the word, the context and the inferred effect.', 'Which part is visible in the text and which part is an interpretation?'],
        ['Choose a word as a clue.', 'Link it to what the class is doing.', 'Suggest an effect and say what supports your idea.'],
        ['Explain your reading to someone who heard the sentence differently.', 'What clue supports your reading? What might support theirs?'],
        ['New sentence: “The silence settled over the room like a heavy blanket.” The group has just received unexpected news. Explain one effect using the wording and context.'],
        ['Choose a line from a book, lyric or film you can refer to. Explain to a new listener how a word or image shapes the feeling.']
      ]
    }
  ];
  return {stages,packs};
})();
