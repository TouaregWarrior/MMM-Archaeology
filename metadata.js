// Improve sparse named-find metadata without inventing dates, or replacing specific source fields.
const genericType = value => !value || /^(?:archaeological (?:artefact|artifact|find|object|discovery)|(?:artefact|artifact|object|find|physical object)|Q\d+)$/i.test(String(value).trim());
const periods = [
  ['Palaeolithic', /\b(?:palaeolithic|paleolithic)\b/i],
  ['Mesolithic', /\bmesolithic\b/i],
  ['Neolithic', /\bneolithic\b/i],
  ['Bronze Age', /\bbronze age\b/i],
  ['Iron Age', /\biron age\b/i],
  ['Roman', /\b(?:romano[- ]british|roman(?!esque))\b/i],
  ['Anglo-Saxon', /\banglo[- ]saxon\b/i],
  ['Viking', /\bviking\b/i],
  ['Post-medieval', /\bpost[- ]medieval\b/i],
  ['Medieval', /(?<!post[- ])\bmedieval\b/i]
];
const periodOf = text => {
  const matches=periods.filter(([,pattern])=>pattern.test(text||''));
  return matches.length===1?matches[0][0]:'';
};
const typeRules=[
  ['Coin mould', /\bcoin[- ]mou?lds?$/i],
  ['Coin hoard', /\bcoin hoard$/i],
  ['Coin', /\bcoins?$/i],
  ['Brooch', /\bbrooch(?:es)?$/i],
  ['Axehead', /\baxe[- ]?heads?$/i],
  ['Spearhead', /\bspear[- ]?heads?$/i],
  ['Arrowhead', /\barrow[- ]?heads?$/i],
  ['Helmet', /\bhelmets?$/i],
  ['Sword', /\bswords?$/i],
  ['Dagger', /\bdaggers?$/i],
  ['Shield', /\bshields?$/i],
  ['Ring', /\b(?:finger )?rings?$/i],
  ['Bracelet', /\bbracelets?$/i],
  ['Necklace', /\bnecklaces?$/i],
  ['Pendant', /\bpendants?$/i],
  ['Writing tablet', /\b(?:writing )?tablets?$/i],
  ['Pottery', /\bpottery$/i],
  ['Vessel', /\bvessels?$/i],
  ['Bowl', /\bbowls?$/i],
  ['Hoard', /\bhoard$/i]
];
function enrich(record) {
  const f={...record};
  // Only infer the period from an explicit name or the start of an object description.
  // A location mentioned later in the description is not evidence of the object's age.
  if(!f.period||/^Q\d+$|^unknown$/i.test(f.period)) {
    const lead=String(f.description||'').trim().replace(/^(?:(?:a|an|the|one|two|three|four|several)\s+)?(?:(?:group|collection|set|assemblage|pair|fragment)\s+of\s+)?(?:(?:a|an|the)\s+)?/i,'');
    const first=lead.match(/^(?:early |middle |late )?(?:palaeolithic|paleolithic|mesolithic|neolithic|bronze age|iron age|romano[- ]british|roman|anglo[- ]saxon|viking|post[- ]medieval|medieval)\b/i)?.[0]||'';
    const fromTitle=periodOf(f.name), fromDescription=periodOf(first);
    // Conflicting or multi-period titles must not be assigned one period.
    const titleMentions=periods.filter(([,pattern])=>pattern.test(f.name||'')).length;
    if(titleMentions<2&&(!fromTitle||!fromDescription||fromTitle===fromDescription)) {
      const period=fromTitle||fromDescription;if(period)f.period=period;
    }
  }
  if(genericType(f.type)) {
    const name=String(f.name||'').trim().replace(/[.!?]+$/,'');
    const type=typeRules.find(([,pattern])=>pattern.test(name))?.[0];
    if(type)f.type=type;
  }
  return f;
}
module.exports={enrich,genericType};
