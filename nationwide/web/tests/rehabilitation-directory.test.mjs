import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const ctx=vm.createContext({});
for(const f of ['hospitals.js','care-facilities.js','rehabilitation-departments.js','inpatient-specialties.js','korean-hospitals.js','inpatient-hospitals.js','hospice-directory.js'])vm.runInContext(read('public/regional/'+f),ctx);
const rows=vm.runInContext('rehabilitationDirectory',ctx);
const catalog=JSON.parse(read('lib/hospital-catalog.json'));
test('All listed rehabilitation institutions have usable hospital routes and unique IDs',()=>{
 assert.equal(new Set(rows.map(h=>h.id)).size,rows.length);
 for(const h of rows){assert.ok(catalog.some(c=>c.id===h.id&&c.name===h.name),h.id);assert.ok(h.rehabDepartment||h.rehabDesignation);}
});
const sources=JSON.parse(read('public/regional/hospital-directory-sources.json'));
test('Registered departments and official additions expand the 71 designated institutions across all regions',()=>{
 assert.equal(rows.filter(h=>h.rehabDesignation).length,71);
 assert.equal(rows.filter(h=>h.rehabDepartment).length,sources.rehabilitationDepartmentCount);
 assert.equal(rows.length,sources.rehabilitationDirectoryCount);
 for(const [region,count] of Object.entries(sources.rehabilitationRegionCounts))assert.equal(rows.filter(h=>h.region===region).length,count,region);
 assert.equal(new Set(rows.map(h=>h.region)).size,17);
 assert.ok(rows.some(h=>h.id==='snubh'&&h.rehabDepartment));
 assert.ok(rows.some(h=>h.id==='snuh'&&h.rehabDepartment));
 assert.equal(rows.filter(h=>h.rehabDepartment&&h.sourceDate==='2026-06').length,1609);
 assert.ok(rows.filter(h=>h.rehabDepartment).every(h=>h.address&&h.sourceDate));
});
test('Nationwide directory retains all rehabilitation entries without duplicate IDs',()=>{
 const all=vm.runInContext('directoryHospitals',ctx);
 assert.equal(all.length,new Set(all.map(h=>h.id)).size);
 for(const h of rows)assert.ok(all.some(a=>a.id===h.id));
});
test('Orthopedics and plastic surgery entries have positive inpatient beds and routes',()=>{
 const entries=vm.runInContext('inpatientSpecialtyDirectory',ctx);
 assert.equal(entries.length,4427);
 assert.equal(entries.length,new Set(entries.map(h=>h.id)).size);
 assert.equal(entries.filter(h=>h.inpatientSpecialties.includes('정형외과')).length,3911);
 assert.equal(entries.filter(h=>h.inpatientSpecialties.includes('성형외과')).length,1039);
 assert.ok(entries.some(h=>h.legalType==='의원'));
 for(const h of entries){assert.ok(h.inpatientBeds>0&&h.inpatientVerified);assert.equal(h.inpatientSourceDate,'2026-06');assert.ok(catalog.some(c=>c.id===h.id));}
});

test('Gangdong Samsung is searchable in both directories and links to one verified detail record',()=>{
 const id='gangdong-samsung-rehab';
 const name='강동삼성재활의학과병원';
 const address='서울특별시 강동구 천호대로 1165 (길동)';
 const entry=rows.find(h=>h.id===id);
 assert.equal(entry.name,name);
 assert.equal(entry.address,address);
 assert.equal(entry.phone,'02-488-7114');
 assert.equal(entry.legalType,'병원');
 assert.equal(entry.rehabDepartment,true);
 assert.equal(entry.rehabDesignation,undefined);
 assert.ok(entry.source.startsWith('https://data.seoul.go.kr/'));
 assert.deepEqual(catalog.filter(h=>h.id===id),[JSON.parse(JSON.stringify(entry))]);

 const elements=new Map();
 const choose=key=>{
  if(!elements.has(key))elements.set(key,{value:'',classList:{toggle(){}},setAttribute(){}});
  return elements.get(key);
 };
 const seoul=choose('[data-region="서울"]');
 seoul.dataset={region:'서울'};
 const location={hash:'#hospitals',replace(url){this.target=url;}};
 Object.assign(ctx,{location,scrollTo(){},window:{location,addEventListener(){}},
  document:{querySelector:choose,querySelectorAll:selector=>selector==='[data-region]'?[seoul]:[]}});
 vm.runInContext(read('public/regional/directory-navigation.js'),ctx);
 const input=choose('#hospitalSearch'),city=choose('#cityFilter'),grid=choose('#hospitalGrid');
 for(const hash of ['#hospitals','#rehab','#nursing']){
  location.hash=hash;
  vm.runInContext('route()',ctx);
  seoul.onclick();
  city.value='강동구';
  city.onchange();
  for(const query of [name,'강동삼성 재활의학과병원']){
   input.value=query;
   input.oninput();
   if(hash==='#nursing'){
    assert.ok(!grid.innerHTML.includes(name));
   }else{
    assert.equal((grid.innerHTML.match(/<article /g)||[]).length,1);
    assert.ok(grid.innerHTML.includes(address));
    assert.ok(grid.innerHTML.includes(entry.sourceLabel));
    assert.ok(!grid.innerHTML.includes('2026년 6월'));
    assert.ok(grid.innerHTML.includes('#hospital/'+id));
   }
  }
 }
 location.hash='#hospital/'+id;
 vm.runInContext('route()',ctx);
 assert.equal(location.target,'/hospitals/'+id);
});
