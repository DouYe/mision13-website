import {test} from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {generateKeyPairSync} from "node:crypto";
import {join,address,verifySheet} from "../../launch.mjs";
import {readFileSync} from "node:fs";
import {Script} from "node:vm";

// No network, real SQLite transactions, ephemeral signing material and reserved test domains only.
const secret=JSON.stringify({
  issuer:"test@unit-test.iam.gserviceaccount.com",sheet:"s".repeat(44),pepper:"b".repeat(64),
  key:generateKeyPairSync("rsa",{modulusLength:2048}).privateKey.export({format:"der",type:"pkcs8"}).toString("base64")
});
const config=JSON.parse(secret);
const root="https://mision13.com";
const path="/api/launch/join";
const entry={email:"  Reader+new@EXAMPLE.COM ",adult:true,lang:"es",consent:"shop-opening-v1"};
const make=(body=entry,{url=root+path,method="POST",headers={}}={})=>new Request(url,{
  method,body:method==="GET"?undefined:typeof body==="string"?body:JSON.stringify(body),
  headers:{Origin:root,"Sec-Fetch-Site":"same-origin","Content-Type":"application/json","CF-Connecting-IP":"192.0.2.5",...headers}
});
function sqlite(){
  const db=new DatabaseSync(":memory:");
  return {
    db,
    prepare(sql){
      const stmt={values:[],bind(...values){this.values=values;return this},
        run(){return {results:db.prepare(sql).all(...stmt.values)}}};
      return stmt;
    },
    async batch(stmts) {
      db.exec("BEGIN");
      try {const result=stmts.map(s=>s.run());db.exec("COMMIT");return result}
      catch(e){db.exec("ROLLBACK");throw e}
    }
  };
}
function setup(){
  const rows=[], urls=[];
  const env={LAUNCH_SHEETS_AUTH:secret,DB:sqlite()};
  const state={env,rows,urls,fail:null};
  globalThis.fetch=async(url,opt)=>{
    urls.push(url);
    assert.equal(opt.redirect,"manual");
    if(url==="https://oauth2.googleapis.com/token"){
      return Response.json({access_token:"unit",expires_in:3500});
    }
    assert.ok(url.startsWith("https://sheets.googleapis.com/v4/spreadsheets/"+config.sheet+"/values"));
    assert.equal(opt.headers.Authorization,"Bearer unit");
    if(url.includes("batchGet")){
      const ranges=new URL(url).searchParams.getAll("ranges");
      assert.deepEqual(ranges,ranges.length===1?["Signups!A1:F1"]:["Signups!A1:F1","Signups!F2:F"]);
      const values=["Requested UTC","Email","Language","Status","Consent","Reference"].map(s=>[s]);
      if(state.fail==="schema")values[1]=["Moved"];
      return Response.json({spreadsheetId:config.sheet,valueRanges:[{values},{range:"Signups!F2:F1000",values:[rows.map(r=>r[5])]}]});
    }
    assert.equal(opt.method,"POST");
    assert.ok(url.includes("/Signups!A1:F:append?valueInputOption=RAW"));
    const data=JSON.parse(opt.body);
    assert.equal(data.values.length,1);
    if(state.fail==="service")return Response.json({secret:"private"},{status:403});
    if(state.fail==="redirect")return Response.redirect("https://example.net",307);
    if(state.fail==="missing")return Response.json({});
    rows.push(data.values[0]);
    if(state.fail==="after")throw Error("timeout after acceptance");
    return Response.json({spreadsheetId:config.sheet,updates:{updatedRows:1,updatedColumns:6,updatedData:data}});
  };
  return state;
}
test("homepage and catalog browser scripts compile and contain no test signup flow",()=>{
  for(const file of ["app.js","site-config.js","drop-data.js","teaser.js","opening.js","catalog/app.js","catalog/catalog-data.js"]){
    const code=readFileSync(new URL("../../"+file,import.meta.url),"utf8");
    new Script(code,{filename:file});
    assert.doesNotMatch(code,/\/api\/launch\/(?:wish|status)|test-open|buyer@example|LAUNCH_SHEETS_AUTH|sheets\.googleapis/);
  }
});
test("email normalization keeps plus tags and rejects malformed or formula-leading input",()=>{
  assert.equal(address(entry.email),"reader+new@example.com");
  for(const bad of [null,3,"=3@a.com","-a@a.co","+b@a.co","@e.com","no@email","a b@c.co","a..b@example.net","a@e..com","a@-x.com","b\n@example.com","a".repeat(65)+"@example.com","a@a.co,foo@b.co"])
    assert.equal(address(bad),null);
});
test("the recovery page and catalog links stay on the origin that owns the wishlist",()=>{
  const page=name=>readFileSync(new URL("../../"+name,import.meta.url),"utf8");
  assert.match(page("404.html"),/href="\/catalog\/"/);
  assert.match(page("404.html"),/href="\/"/);
  assert.match(page("index.html"),/data-collection href="catalog\/"/);
  assert.match(page("catalog/index.html"),/href="\/#wishlist"/);
  assert.match(page("catalog/index.html"),/href="\/#launch"/);
  assert.match(page("catalog/index.html"),/href="\/#account"/);
  assert.match(page("catalog/index.html"),/class="summary-alert" data-local-home href="\/#launch"/);
  assert.doesNotMatch(page("catalog/index.html"),/<form\b|href="(?:[^"]*shopify\.com|\/checkout)/i);
  for(const name of ["index.html","404.html","catalog/index.html"]){
    assert.doesNotMatch(page(name),/href="https?:\/\/preview\.mision13\.com/);
  }
});
test("the root and www routes share the private workbook but require their own origin",async()=>{
  const s=setup(),host="https://www.mision13.com";
  assert.equal((await join(make(entry,{url:host+path}),s.env)).status,403);
  assert.equal((await join(make(entry,{url:host+path,headers:{Origin:host}}),s.env)).status,200);
  assert.equal((await join(make(),s.env)).status,200);
  assert.equal(s.rows.length,1);
});
test("no cross-site, anonymous read, invalid consent, extra fields or oversized bodies",async()=>{
  const s=setup();
  for(const [req,status] of [
    [make(entry,{method:"GET"}),405],[make(entry,{url:root+path+"?extra=1"}),404],
    [make(entry,{url:"https://preview.mision13.com"+path}),403],
    [make(entry,{headers:{Origin:"https://example.net"}}),403],
    [make(entry,{headers:{"Sec-Fetch-Site":"cross-site"}}),403],
    [make(entry,{headers:{"Content-Type":"text/plain"}}),415],
    [make({...entry,lang:"zz"}),400],[make({...entry,adult:false}),400],[make({...entry,adult:1}),400],
    [make({...entry,consent:""}),400],[make({...entry,other:"unused"}),400],[make("["),400],
    [make(" ".repeat(1025)),400]]){
    const response=await join(req,s.env);
    assert.equal(response.status,status);assert.match(response.headers.get("Cache-Control"),/no-store/);
  }
  assert.equal(s.urls.length,0);
});
test("the deployment check reads only the approved header",async()=>{
  const s=setup();
  await verifySheet(secret);
  assert.deepEqual(new URL(s.urls.at(-1)).searchParams.getAll("ranges"),["Signups!A1:F1"]);
  assert.equal(s.rows.length,0);
});
test("a write is literal, one-off, de-duplicated and private",async()=>{
  const s=setup();
  const a=await join(make(),s.env);
  const b=await join(make({...entry,email:"reader+new@example.com",lang:"en"}),s.env);
  assert.equal(a.status,200);assert.equal(b.status,200);assert.deepEqual(await a.json(),{result:"saved"});
  assert.deepEqual(await b.json(),{result:"saved"});
  assert.equal(s.rows.length,1);
  assert.deepEqual(s.rows[0].slice(1,5),["reader+new@example.com","es","Test","18+ / shop-opening-v1"]);
  assert.match(s.rows[0][5],/^[A-Za-z0-9_-]{43}$/);
  const real=await join(make({...entry,email:"guest@store.invalid",lang:"en"}),s.env);
  assert.equal(real.status,200);assert.equal(s.rows[1][3],"Requested");
  const logs=JSON.stringify(s.env.DB.db.prepare("SELECT * FROM opening_guard").all());
  assert.doesNotMatch(logs,/192\.0\.2\.5|@|reader|guest|busy:/);
  assert.doesNotMatch(s.urls.join(" "),/reader|guest|@/);
});
test("simultaneous requests make a single entry",async()=>{
  const s=setup();
  const all=await Promise.all([join(make(),s.env),join(make(),s.env),join(make(),s.env)]);
  assert.ok(all.some(r=>r.status===200));
  assert.ok(all.every(r=>[200,409].includes(r.status)));
  assert.equal(s.rows.length,1);
});
test("failures do not look like saves. A lost response can be retried safely",async()=>{
  for(const failure of ["schema","service","redirect","missing","after"]){
    const s=setup();s.fail=failure;
    const failed=await join(make(),s.env);
    assert.equal(failed.status,503);assert.deepEqual(await failed.json(),{result:"retry"});
    assert.equal(s.urls.some(url=>url.startsWith("https://example.net")),false);
    s.fail=null;
    assert.equal((await join(make(),s.env)).status,200);
    assert.equal(s.rows.length,1);
  }
  assert.equal((await join(make(),{})).status,503);
});
test("request limits take effect before provider access and expire",async()=>{
  const s=setup();
  for(let i=0;i<8;i++) assert.equal((await join(make(),s.env)).status,200);
  const n=s.urls.length;
  assert.equal((await join(make(),s.env)).status,429);assert.equal(s.urls.length,n);
  s.env.DB.db.exec("UPDATE opening_guard SET until_s=0");
  assert.equal((await join(make(),s.env)).status,200);
});
test("aggregate rate stays below the workbook threshold",async()=>{
  const s=setup();
  for(let i=0;i<26;i++){
    assert.equal((await join(make(entry,{headers:{"CF-Connecting-IP":"192.0.2."+i}}),s.env)).status,200);
  }
  assert.equal((await join(make(),s.env)).status,429);
});
