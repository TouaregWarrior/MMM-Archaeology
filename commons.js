const headers={'User-Agent':'MMM-Archaeology/1.0 (https://github.com/TouaregWarrior/MMM-Archaeology)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let queue=Promise.resolve(), next=0, blocked=0;
let options={imageRequestDelay:2000,imageMaxRetries:3,imageRequestTimeout:20000};
function configure(p){for(const k of Object.keys(options))if(Number.isFinite(Number(p[k])))options[k]=Math.max(k==='imageMaxRetries'?0:1000,Number(p[k]));}
function api(params,host='commons.wikimedia.org'){
 const job=queue.then(async()=>{for(let attempt=0;;attempt++){
 await sleep(Math.max(0,next-Date.now(),blocked-Date.now()));
 try{const r=await fetch('https://'+host+'/w/api.php?'+new URLSearchParams({format:'json',formatversion:2,maxlag:5,...params}),{headers,signal:AbortSignal.timeout(options.imageRequestTimeout)});const d=await r.json();if(!r.ok||d.error){const e=Error(d.error?.info||host+' HTTP '+r.status);e.retryable=r.status===429||r.status>=500||/busy|lag|rate|readonly/i.test(e.message);e.retryAfter=Number(r.headers.get('retry-after'))*1000||0;throw e;}return d.query||{};
 }catch(e){if(e.retryable===false||attempt>=Math.min(5,options.imageMaxRetries)){if(e.retryable!==false)blocked=Date.now()+60000;throw e;}blocked=Date.now()+Math.max(e.retryAfter||0,5000*2**attempt);console.warn('[MMM-Archaeology] Image API retry in '+Math.round((blocked-Date.now())/1000)+'s: '+e.message);
 }finally{next=Date.now()+options.imageRequestDelay;}
 }});queue=job.catch(()=>{});return job;
}
const clean=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim();
function photo(p){const i=p.imageinfo?.[0],m=i?.extmetadata||{},url=i?.thumburl||i?.url;if(!url||!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(url)||!m.LicenseShortName?.value)return null;return {image:url,imageCredit:clean(m.Attribution?.value)||clean(m.Artist?.value)||'Wikimedia Commons',imageLicense:clean(m.LicenseShortName.value),imageLicenseUrl:clean(m.LicenseUrl?.value),imageSource:i.descriptionurl};}
const props={prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:320};
async function lookup(file){let name=file.split('/').pop();try{name=decodeURIComponent(name);}catch{/* Keep the original filename if URI decoding fails. */}const q=await api({action:'query',titles:'File:'+name.replace(/^File:/i,''),redirects:1,...props});return photo(q.pages?.[0]||{});}
async function articles(titles){
 const result=new Map();if(!titles.length)return result;
 const q=await api({action:'query',titles:titles.join('|'),redirects:1,prop:'pageimages',piprop:'thumbnail|name',pithumbsize:320,pilicense:'free'},'en.wikipedia.org');
 const key=t=>t.replace(/_/g,' ').toLowerCase();const aliases=new Map([...(q.normalized||[]),...(q.redirects||[])].map(x=>[key(x.from),key(x.to)]));
 const pages=new Map((q.pages||[]).map(p=>[key(p.title),p]));
 for(const title of titles){let k=key(title);for(let i=0;i<5&&aliases.has(k)&&aliases.get(k)!==k;i++)k=aliases.get(k);const p=pages.get(k);if(p?.pageimage&&p.thumbnail?.source)result.set(title,{file:p.pageimage,url:p.thumbnail.source});}return result;
}
async function article(title,entry){const a=entry||(await articles([title])).get(title);if(!a)return null;const pic=await lookup(a.file);return pic&&/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(a.url)?{...pic,image:a.url}:pic;}
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
async function search(f){const q=await api({action:'query',generator:'search',gsrnamespace:6,gsrlimit:5,gsrsearch:'"'+f.name.replace(/"/g,'')+'"',...props});const name=norm(f.name);for(const p of q.pages||[]){const m=p.imageinfo?.[0]?.extmetadata||{};if(![p.title,m.ImageDescription?.value,m.ObjectName?.value].some(v=>norm(clean(v)).includes(name)))continue;const pic=photo(p);if(pic)return pic;}return null;}
// These exact filenames come from the PAS export. Match the FindID as well
// as the filename; never substitute a generic photograph of another object.
async function pasBatch(records) {
 const result=new Map(), candidates=new Map();
 const key=t=>String(t||'').replace(/^File:/i,'').replace(/_/g,' ').toLowerCase();
 for(const f of records)for(const file of f.pasImageFiles||[])candidates.set(key(file),f.id);
 if(!candidates.size)return result;
 const titles=[...new Set(records.flatMap(f=>f.pasImageFiles||[]))].map(f=>'File:'+f);
 const q=await api({action:'query',titles:titles.join('|'),redirects:1,...props});
 const aliases=new Map([...(q.normalized||[]),...(q.redirects||[])].map(x=>[key(x.from),key(x.to)]));
 const pages=new Map((q.pages||[]).map(p=>[key(p.title),p]));
 for(const [file,id] of candidates) {
   let k=file;
   for(let i=0;i<5&&aliases.has(k)&&aliases.get(k)!==k;i++)k=aliases.get(k);
   const p=pages.get(k), match=/\(FindID (\d+)\)/i.exec(p?.title||'');
   if(!match||id!=='pas:'+match[1])continue;
   const pic=photo(p);
   if(pic&&!result.has(id))result.set(id,pic);
 }
 return result;
}
module.exports={lookup,photo,article,articles,search,configure,pasBatch};
