/* Optional criterion-sampling record. Existing response records remain valid. */
window.ToolkitPilot = (() => {
  const byId = id => document.getElementById(id);
  const targets = {
    'F02.2': ['Classify using a defining feature', 'Correct decision (or justified uncertainty) with a relevant defining feature.'],
    'F04.3': ['Explain the relationship', 'Name the relevant features on both sides and explain how their relationship produces or could produce the stated outcome.'],
    F07: ['Compare on a relevant dimension', 'Choose a dimension relevant to the question and accurately compare both subjects on that dimension.'],
    'F01.3': ['Respond to an unexpected demand', 'Give a relevant answer or use a clarification, thinking-time or uncertainty repair that fits the question.'],
    'F09.1': ['Explain a figurative expression in context', 'Give a plausible nonliteral meaning and link it to a clue in the utterance or situation.'],
    'F09.2': ['Explain a contextual inference', 'Link an explicit clue and relevant background knowledge to a plausible interpretation, or identify the missing knowledge and give a justified conditional interpretation.']
  };
  const phases = {baseline:'first', practice:'teaching', transfer:'transfer', maintenance:'transfer'};
  const validCode = /^[a-z][a-z0-9-]{0,31}$/;

  function reset(moduleId) {
    const target = targets[moduleId];
    byId('pilotPanel').hidden = !target;
    byId('pilotPanel').open = false;
    byId('pilotAnchor').textContent = target ? 'Skill to look for: '+target[0]+'. What you could see or hear: '+target[1] : '';
  }

  function collect(moduleId, conditions) {
    const phase = byId('pilotPhase').value;
    const result = byId('pilotResult').value;
    const series = byId('pilotSeries').value.trim();
    const item = byId('pilotItem').value.trim();
    const exposure = byId('pilotExposure').value;
    if (![phase, result, series, item, exposure].some(Boolean)) return null;
    if (!targets[moduleId] || !phase || !result || !validCode.test(series) || !validCode.test(item) || !exposure) {
      throw Error('Finish the pilot card. Use short codes beginning with a lowercase letter, for example compare-a and probe-02.');
    }
    if (conditions.phase !== phases[phase]) throw Error('The pilot phase and response phase must agree. Choose the pilot phase again.');
    if (result !== 'not-sampled' && ['baseline','transfer'].includes(phase) && exposure !== 'unseen') throw Error('For baseline or transfer, use an unpracticed item and record its exposure.');
    if (result !== 'not-sampled' && (conditions.performance === 'not-observed' || conditions.visual === 'not-observed')) {
      throw Error('For a sampled outcome, record performance and whether a visual scaffold was used.');
    }
    if (result === 'not-sampled' && conditions.performance !== 'not-observed') throw Error('Use Not observed for a pilot opportunity that was not sampled.');
    if (phase !== 'practice' && (conditions.teachingRevealed || conditions.performance === 'supported' || conditions.prompted)) {
      throw Error('Pilot probes are taken before teaching or prompting on that item. Record this attempt as supported practice.');
    }
    return {version:'1', series, item, phase, exposure, result};
  }

  function row(attempt) {
    const p = attempt.payload, v = p.pilot;
    return [p.sessionDate,p.moduleId,p.contentVersion,p.rubricVersion,p.activityVersion,v.version,v.series,v.item,v.phase,v.exposure,
      v.result,p.mode,p.measures?.complexity,p.measures?.presentation,p.measures?.familiarity,p.performance,
      p.support.visual,p.support.verbal,p.support.specific,p.support.modelling];
  }

  const headings = ['Date','Module','Content version','Rubric version','Activity version','Pilot version','Series','Item','Visit phase','Exposure','Outcome',
    'Mode','Complexity','Response format','Topic familiarity','Performance','Visual scaffold','Verbal prompts','Specific cues','Models'];
  const samples = attempts => attempts.filter(a => a.payload.pilot && a.payload.entryType !== 'wonder')
    .sort((a,b) => a.payload.sessionDate.localeCompare(b.payload.sessionDate) || a.created_at.localeCompare(b.created_at));
  function render(attempts, moduleId) {
    const rows = samples(attempts).filter(a=>a.payload.moduleId===moduleId);
    const panel = byId('pilotHistory');
    panel.hidden = rows.length === 0;
    const list = document.createElement('ul');
    for (const a of rows) {
      const p = a.payload, v = p.pilot;
      const li = document.createElement('li');
      li.textContent = [p.sessionDate,v.series,v.item,v.phase,v.exposure,v.result,p.performance,
        'visual '+p.support.visual,[p.support.verbal,p.support.specific,p.support.modelling].join('/')+' verbal/specific/model',
        p.measures?.presentation,p.measures?.complexity,p.measures?.familiarity,p.mode,'content v'+p.contentVersion,'pilot v'+v.version].join(' · ');
      list.append(li);
    }
    byId('pilotRows').replaceChildren(list);
  }
  function csv(attempts) {
    const quote = value => {
      let text = String(value ?? '');
      if (/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'"+text;
      return '"'+text.replaceAll('"','""')+'"';
    };
    return [headings,...samples(attempts).map(row)].map(fields=>fields.map(quote).join(',')).join('\r\n');
  }
  function bind() {
    byId('pilotPhase').addEventListener('change', event => {
      if (event.target.value) byId('phase').value = phases[event.target.value];
    });
  }
  return {reset,collect,render,csv,bind};
})();
