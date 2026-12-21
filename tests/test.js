const assert=require('node:assert/strict');
const base=require('../finds.json'),national=require('../national-finds.json');
const {select,nearby,merge,identity}=require('../selection');
const commons=require('../commons');
const locations=[['Doncaster',53.5228,-1.1285,55],['Truro',50.263,-5.052,55],['Cardiff',51.48,-3.18,55],['Edinburgh',55.95,-3.19,49],['Belfast',54.598,-5.93,55],['Aberdeen',57.15,-2.1,24],['London',51.507,-.128,55]];
assert.equal(national.length,14809);
assert.equal(new Set(national.map(identity)).size,national.length);
assert.equal(national.filter(f=>f.provider==='pas').length,3646);
assert.equal(national.filter(f=>f.provider==='bai').length,11163);
assert(national.every(f=>f.locationApproximate&&f.dataCredit&&f.dataLicense&&!f.image&&!f.gridRef));
for(const [name,lat,lon,count] of locations) {
 const f=select(base,national,lat,lon,55,55);
 assert(f.length>=count&&f.length<=55,name);
 assert(f.every(x=>x.distance<=55),name);
 assert.equal(new Set(f.map(identity)).size,f.length,name);
 assert(f.some(x=>x.provider),name);
 assert(f.length<=nearby([...base,...national],lat,lon,55).length);
 assert.equal(select(base,national,lat,lon,55,0).length,0);
 console.log(name+': '+f.length+' records within 55 km');
}
const duplicate={name:'A known object',lat:53,lon:-1,sourceUrl:'one'};
assert.equal(merge([duplicate,{...duplicate,sourceUrl:'two',imageFile:'object.jpg',name:'A KNOWN OBJECT'}]).length,1);
assert.equal(merge([duplicate,{...duplicate,sourceUrl:'two',imageFile:'object.jpg'}])[0].imageFile,'object.jpg');
assert.equal(merge([{...duplicate,id:'pas:1',provider:'pas'},{...duplicate,id:'pas:2',provider:'pas'}]).length,2);
async function imageTest(){
 const f=national.find(x=>x.id==='pas:50325');
 assert(f.pasImageFiles.includes('Nlm07253 (FindID 50325).jpg'));
 const original=global.fetch;
 global.fetch=async url=>{
 const params=new URL(url).searchParams;
 assert.equal(params.get('prop'),'imageinfo');
 assert(params.get('titles').includes('Nlm07253 (FindID 50325).jpg'));
 const info={thumburl:'https://thumb.wikimedia.org/example.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:Example.jpg',extmetadata:{Attribution:{value:'The Portable Antiquities Scheme'},LicenseShortName:{value:'CC BY-SA 2.0'},LicenseUrl:{value:'https://creativecommons.org/licenses/by-sa/2.0/'}}};
 return new Response(JSON.stringify({query:{redirects:[{from:'File:Wrong (FindID 999).jpg',to:'File:Wrong (FindID 123).jpg'}],pages:[{title:'File:Nlm07253 (FindID 50325).jpg',imageinfo:[info]},{title:'File:Wrong (FindID 123).jpg',imageinfo:[info]}]}}),{status:200});
 };
 try{
 const images=await commons.pasBatch([f,{id:'pas:999',pasImageFiles:['Wrong (FindID 999).jpg']}]);
 assert.equal(images.size,1);
 assert.equal(images.get(f.id).imageCredit,'The Portable Antiquities Scheme');
 assert.equal(images.get(f.id).imageLicense,'CC BY-SA 2.0');
 assert(!images.has('pas:999'));
 }finally{global.fetch=original;}
 console.log('Exact PAS photo match and mismatched ID rejection passed.');
}
imageTest().catch(e=>{console.error(e);process.exitCode=1;});
