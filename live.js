const {enrich,genericType}=require('./metadata');
const endpoint='https://query.wikidata.org/sparql';
const headers={'User-Agent':'MMM-Archaeology/1.0 (https://github.com/TouaregWarrior/MMM-Archaeology)','Accept':'application/sparql-results+json'};
function query(lat,lon,radius,limit){return `PREFIX geo: <http://www.opengis.net/ont/geosparql#>
SELECT ?item ?itemLabel ?itemDescription ?placeLabel ?coord ?periodLabel ?materialLabel ?typeLabel ?image WHERE {
 { SELECT DISTINCT ?item ?place ?coord ?dist WHERE {
 SERVICE wikibase:around { ?place wdt:P625 ?coord . bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral; wikibase:radius "${radius}"; wikibase:distance ?dist . }
 ?item wdt:P189 ?place; wdt:P31/wdt:P279* ?class . VALUES ?class { wd:Q220659 wd:Q10855061 }
 } ORDER BY ?dist LIMIT ${Math.min(300,Math.max(1,limit*3))} }
 OPTIONAL { ?item wdt:P18 ?image } OPTIONAL { ?item wdt:P2348 ?period } OPTIONAL { ?item wdt:P186 ?material } OPTIONAL { ?item wdt:P31 ?type }
 SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;}
function parse(rows){const out=new Map();for(const r of rows){const v=k=>r[k]?.value||'';const m=/^Point\((-?[\d.]+) (-?[\d.]+)\)$/.exec(v('coord'));const id=v('item').split('/').pop();if(!m||!/^Q\d+$/.test(id)||!v('itemLabel')||v('itemLabel')===id)continue;const f=out.get(id)||{name:v('itemLabel'),region:v('placeLabel'),description:v('itemDescription'),lat:Number(m[2]),lon:Number(m[1]),source:'Wikidata · '+id,sourceUrl:'https://www.wikidata.org/wiki/'+id,locationApproximate:true};for(const [key,field] of [['period','periodLabel'],['material','materialLabel'],['type','typeLabel']])if((!f[key]||(key==='type'&&genericType(f[key])&&!genericType(v(field))))&&v(field)&&!/^Q\d+$/.test(v(field)))f[key]=v(field);if(!f.imageFile&&v("image"))f.imageFile=v("image");out.set(id,f);}return [...out.values()].map(enrich);}
async function load(lat,lon,radius,limit){const response=await fetch(endpoint+'?'+new URLSearchParams({query:query(lat,lon,radius,limit),format:'json'}),{headers,signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error('Wikidata HTTP '+response.status);return parse((await response.json()).results.bindings);}
module.exports={load,parse,query};
