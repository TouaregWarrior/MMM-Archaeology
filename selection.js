const verifiedPhotos = require('./verified-pas-photos.json');
const rad = x => x * Math.PI / 180;
function distance(a,b,c,d) {
  const h = Math.sin(rad(c-a)/2)**2 + Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(rad(d-b)/2)**2;
  return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));
}
const normal = s => String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const identity = f => f.id || f.sourceUrl+'|'+f.name;
function nearby(records,lat,lon,radius) {
  return records.filter(f=>Number.isFinite(f.lat)&&Number.isFinite(f.lon)&&Math.abs(f.lat)<=90&&Math.abs(f.lon)<=180)
    .map(f=>({...f,distance:distance(lat,lon,f.lat,f.lon)})).filter(f=>f.distance<=radius).sort((a,b)=>a.distance-b.distance);
}
// Existing named finds and live records can describe the same object.
// Generic catalogue titles are not identifiers: separate objects can share a name.
function merge(records) {
  const out=[], ids=new Map(), names=new Map();
  for(const f of records) {
    const key=identity(f), name=normal(f.name);
    let match=ids.get(key);
    if(!match&&!f.provider&&name) match=(names.get(name)||[]).find(x=>!x.provider&&distance(f.lat,f.lon,x.lat,x.lon)<=15);
    if(match) {
      for(const [k,v] of Object.entries(f)) if(!match[k]&&v) match[k]=v;
      continue;
    }
    const copy={...f};out.push(copy);ids.set(key,copy);
    if(!f.provider) {if(!names.has(name))names.set(name,[]);names.get(name).push(copy);}
  }
  return out;
}
function varied(records,count,preferImages) {
  if(!count)return [];
  const pool=[...records], result=[], groups=new Map();
  // Reserve a small share for exact photographs already confirmed in Commons.
  const verified=pool.filter(f=>verifiedPhotos[f.id]).slice(0,Math.max(1,Math.floor(count/3)));
  const verifiedIds=new Set(verified.map(f=>f.id));
  result.push(...verified);
  if(result.length>=count)return result;
  if(preferImages)pool.sort((a,b)=>Number(!!b.pasImageFiles)-Number(!!a.pasImageFiles)||a.distance-b.distance);
  for(const f of pool) {
    if(verifiedIds.has(f.id))continue;
    const type=normal(f.type),key=f.provider+'|'+type;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(f);
  }
  // One from each source/type before repeating a type.
  while(result.length<count&&groups.size) {
    for(const [key,items] of groups) {
      result.push(items.shift()); if(!items.length)groups.delete(key);
      if(result.length===count)break;
    }
  }
  return result;
}
function select(base,national,lat,lon,radius,limit,preferImages=false,nationalMerged=false) {
  if(limit<=0)return [];
  const a=nearby(merge(base),lat,lon,radius),b=nearby(nationalMerged?national:merge(national),lat,lon,radius);
  if(!b.length)return a.slice(0,limit);
  // Keep a majority of named multi-period finds, leaving room for regional archive records.
  const aCount=Math.min(a.length,Math.max(Math.ceil(limit*.6),limit-b.length));
  const chosen=varied(b,limit-aCount,preferImages);
  return [...a.slice(0,aCount),...chosen].sort((x,y)=>x.distance-y.distance);
}
module.exports={distance,identity,nearby,merge,select};
