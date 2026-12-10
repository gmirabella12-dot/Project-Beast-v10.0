{
/* ================= UTIL ================= */
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ds=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const pd=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const today=()=>ds(new Date());
const monday=s=>add(s,-((pd(s).getDay()+6)%7));
const wd=s=>(pd(s).getDay()+6)%7;
const dayDiff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const fdate=s=>{const [y,m,d]=s.split("-");return d+"/"+m+"/"+y.slice(2)};
const num=v=>{const x=parseFloat(String(v??"").replace(",","."));return isFinite(x)?x:null};
const fmt=(x,d=1)=>x==null||!isFinite(x)?"–":(Math.round(x*10**d)/10**d).toLocaleString(lang==="en"?"en-GB":lang,{maximumFractionDigits:d});
const mmss=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,"0");return h?h+":"+String(m).padStart(2,"0")+":"+x:m+":"+x};
const parseDur=v=>{const p=String(v||"").trim().split(/[:.,]/).map(Number);if(p.some(isNaN)||!p.length)return null;let s=0;for(const x of p)s=s*60+x;if(p.length===1)s=p[0]*60;return s>0?s:null};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const toast=t=>{const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),2600)};

/* ================= LINGUA ================= */
const LANGS={it:"Italiano",en:"English",fr:"Français",es:"Español"},LI={it:0,en:1,fr:2,es:3};
let lang=ls.get("bc_lang",null)||(()=>{const l=(navigator.language||"it").slice(0,2);return l in LI?l:"it"})();
function T(k,v){const a=S[k];let s=a?(a[LI[lang]]||a[0]):k;if(v)for(const x in v)s=s.split("{"+x+"}").join(v[x]);return s}
const GL={it:"IT",en:"US",fr:"FR",es:"ES"},ytURL=q=>"https://www.youtube.com/results?search_query="+encodeURIComponent(q)+"&hl="+lang+"&gl="+GL[lang]+"&persist_hl=1&persist_gl=1";
const XN=id=>{const a=EXN[id];return a?(a[LI[lang]]||a[0]):id};
const DN=()=>T("days").split(",");
const name2id={};for(const id in EXN)for(const n of EXN[id])name2id[n]=id;
function applyStatic(){document.documentElement.lang=lang;document.querySelectorAll("[data-t]").forEach(e=>{const t=e.querySelector(".tl");(t||e).textContent=T(e.dataset.t)})}

let items=ls.get("bc_cache",{}),draft=ls.get("bc_draft",null),prof=ls.get("bc_profile",null),PROG=ls.get("bc_program",null),wk=monday(today()),selDay=null;

/* ================= CATALOGHI ================= */
const SPORT={calcio:["CAL",2],calcio_all:["ALL",1],gara:["RACE",2],hyrox:["HY",2],crossfit:["CF",2],corsa:["RUN",2],padel:["PAD",1],bici:["BIKE",1],nuoto:["SWIM",0],altro:["SP",1],riposo:["IMP",0]};
const SN=k=>T("sp_"+k);
const GOALS=["dimagrire","definizione","massa","forza","salute","performance"],LEVELS=["principiante","intermedio","avanzato"],EQUIPS=["gym","home","body"],INJS=["spalla","gomito","polso","collo","schiena","ginocchio","anca","caviglia"];
const CTYPE={run:["km",1],walk:["km",1],tread:["km",1],bike:["kmh",0],spin:["kmh",0],row:["500",0],swim:["100",0],ellip:["kmh",0],ski:["500",0]};
/* flag: b bilanciere, g presa, e gomito, s spalla, w corpo libero, t a tempo, p pressa */
const LIB={
squat:{gym:["squat_bb","b"],home:["goblet",""],body:["bw_squat","w"],ginocchio:["box_squat",""],schiena:["legpress","p"]},
hinge:{gym:["rdl_bb","bg"],home:["rdl_db","g"],body:["glute_sl","w"],schiena:["hipthrust","b"]},
lunge:{gym:["bulgarian","g"],home:["bulgarian","g"],body:["rev_lunge","w"],ginocchio:["stepup",""],anca:null,caviglia:["legext",""]},
press:{gym:["legpress","p"],home:["goblet_pause",""],body:["wallsit","wt"],ginocchio:["hipthrust","b"]},
hamc:{gym:["legcurl",""],home:["ham_bridge","w"],body:["ham_bridge","w"]},
calf:{gym:["calf",""],home:["calf_db",""],body:["calf_bw","w"],caviglia:null},
hipthr:{gym:["hipthrust","b"],home:["glute_bridge_db",""],body:["glute_sl","w"]},
abd:{gym:["abduct",""],home:["band_abd","w"],body:["band_abd","w"]},
gkb:{gym:["kickback_cable",""],home:["donkey","w"],body:["donkey","w"]},
lext:{gym:["legext",""],home:["wallsit","wt"],body:["wallsit","wt"],ginocchio:null},
bench:{gym:["bench_bb","bs"],home:["bench_db","s"],body:["pushup","w"],spalla:["bench_neutral",""]},
incl:{gym:["incl_db","s"],home:["incl_db","s"],body:["pushup_decl","w"],spalla:["chest_press",""]},
ohp:{gym:["ohp_db","s"],home:["ohp_db_home","s"],body:["pike","ws"],spalla:["landmine","b"]},
vpull:{gym:["lat_wide",""],home:["pullup","w"],body:["pullup","w"]},
vpull2:{gym:["lat_neutral",""],home:["row_db","g"],body:["inv_row","w"]},
row:{gym:["cable_row",""],home:["row_db","g"],body:["inv_row","w"]},
row2:{gym:["row_chest","g"],home:["row_chest","g"],body:["superman","w"]},
fly:{gym:["pecdeck",""],home:["fly_db","s"],body:["pushup_wide","w"]},
lat:{gym:["lat_cable",""],home:["lat_db","g"],body:["lat_band","w"],gomito:["lat_cuff",""]},
rear:{gym:["revpec",""],home:["rear_db",""],body:["yt","w"]},
face:{gym:["facepull",""],home:["facepull_band","w"],body:["facepull_band","w"]},
tri:{gym:["pushdown",""],home:["french_db","e"],body:["pushup_close","w"]},
tri2:{gym:["french_cable","e"],home:["kickback",""],body:["dips_chair","ws"]},
bi:{gym:["curl_incl","e"],home:["curl_db","e"],body:["curl_band","we"],gomito:["curl_rope",""]},
core:{gym:["pallof",""],home:["deadbug","w"],body:["deadbug","w"]},
core2:{gym:["abwheel","w"],home:["sideplank","wt"],body:["plank","wt"],schiena:["birddog","w"]}};
const TPL={
FBA:[1,[["squat","M"],["bench","M"],["row","S"],["hamc","A"],["lat","A"],["core","A"],["calf","A"]]],
FBB:[1,[["hinge","M"],["ohp","M"],["vpull","S"],["lunge","S"],["fly","A"],["tri","A"],["core2","A"]]],
FBC:[1,[["press","M"],["incl","S"],["vpull2","S"],["hamc","A"],["rear","A"],["bi","A"],["calf","A"]]],
UPF:[0,[["bench","M"],["vpull2","M"],["ohp","S"],["row2","S"],["incl","S"],["lat","A"],["face","A"],["tri","A"]]],
UPH:[0,[["vpull","S"],["incl","S"],["row","S"],["fly","A"],["lat","A"],["rear","A"],["tri","A"],["tri2","A"],["bi","A"]]],
LOW:[2,[["squat","M"],["hinge","S"],["lunge","S"],["press","A"],["hamc","A"],["calf","A"],["core","A"],["core2","A"]]],
LOW2:[2,[["hinge","M"],["press","S"],["lunge","S"],["hamc","A"],["calf","A"],["core","A"]]],
PUSH:[0,[["bench","M"],["ohp","S"],["incl","S"],["fly","A"],["lat","A"],["tri","A"],["tri2","A"]]],
PULL:[0,[["vpull","M"],["row","S"],["row2","S"],["face","A"],["rear","A"],["bi","A"],["core","A"]]],
UPC:[0,[["bench","S"],["row","S"],["ohp","S"],["vpull","S"],["lat","A"],["bi","A"],["core","A"],["core2","A"]]],
GLU:[2,[["hipthr","M"],["hinge","S"],["lunge","S"],["abd","A"],["hamc","A"],["gkb","A"],["core","A"]]],
QUAD:[2,[["squat","M"],["press","S"],["lunge","S"],["lext","A"],["calf","A"],["abd","A"],["core2","A"]]],
UPW:[0,[["vpull","S"],["incl","S"],["row","S"],["lat","A"],["face","A"],["tri","A"],["bi","A"],["core","A"]]],
UPW2:[0,[["vpull2","S"],["ohp","S"],["row2","S"],["fly","A"],["rear","A"],["tri2","A"],["core2","A"]]],
FWA:[1,[["squat","M"],["hipthr","M"],["row","S"],["incl","S"],["abd","A"],["lat","A"],["core","A"]]],
FWB:[1,[["hinge","M"],["lunge","S"],["vpull","S"],["ohp","S"],["gkb","A"],["hamc","A"],["core2","A"]]]};
const SR={
forza:{M:[4,3,5,"1-2",180],S:[3,5,8,"2",150],A:[3,8,12,"1-2",75]},
massa:{M:[4,6,8,"1-2",150],S:[3,8,12,"1",120],A:[3,10,15,"0-1",60]},
definizione:{M:[4,5,6,"1-2",180],S:[3,8,10,"1-2",120],A:[3,12,15,"0-1",60]},
dimagrire:{M:[3,8,10,"2",120],S:[3,10,12,"2",90],A:[3,12,15,"1",60]},
salute:{M:[3,8,10,"2-3",120],S:[3,10,12,"2",90],A:[2,12,15,"2",60]},
performance:{M:[4,4,6,"2",150],S:[3,6,10,"2",120],A:[2,10,15,"1-2",60]}};

/* ================= GENERATORE ================= */
const age=p=>{const b=pd(p.birth),t=new Date();let a=t.getFullYear()-b.getFullYear();if(t<new Date(t.getFullYear(),b.getMonth(),b.getDate()))a--;return a};
const legSports=p=>(p.sports||[]).filter(s=>SPORT[s.t]&&SPORT[s.t][1]>=2).length;
function pickEx(pat,p){if(p.sex==="F"&&pat==="bench")pat="incl";const L=LIB[pat];let e=L[p.equip]||L.gym;
  for(const j of p.inj||[]){if(j in L){if(L[j]===null)return null;if(p.equip==="gym"||j==="ginocchio"||j==="schiena"||j==="gomito")e=L[j]}}
  const f=e[1]||"";if((p.inj||[]).includes("gomito")&&f.includes("e"))return null;if((p.inj||[]).includes("spalla")&&f.includes("s")&&!L.spalla)return null;return e}
function buildBase(p){const n=+p.days,adv=p.level==="avanzato",heavy=legSports(p)>=2;let keys;
  if(p.sex==="F"){keys=n<=2?["FWA","FWB"]:n===3?(p.level==="principiante"?["FWA","FWB","GLU"]:["GLU","UPW","QUAD"]):n===4?["GLU","UPW","QUAD","UPW2"]:n===5?["GLU","UPW","QUAD","UPW2",heavy?"UPC":"GLU"]:["GLU","UPW","QUAD","UPW2","GLU","UPW"]}
  else if(n<=2)keys=["FBA","FBB"];else if(n===3)keys=adv||heavy?["UPF","LOW","UPH"]:["FBA","FBB","FBC"];
  else if(n===4)keys=["UPF","LOW","UPH",heavy?"UPC":"LOW2"];else if(n===5)keys=["UPF","LOW","PUSH","PULL",heavy?"UPC":"LOW2"];else keys=["PUSH","PULL","LOW","PUSH","PULL",heavy?"UPC":"LOW2"];
  const cap={principiante:5,intermedio:7,avanzato:9}[p.level]+({45:-1,60:0,75:1}[p.minutes]||0);
  return keys.map((tk,i)=>{const [legs,pats]=TPL[tk],seen=new Set(),ex=[];
    for(const [pat,role] of pats){if(ex.length>=cap)break;const e=pickEx(pat,p);if(!e||seen.has(e[0]))continue;seen.add(e[0]);
      let [s,lo,hi,rir,rest]=SR[p.goal][role];const f=e[1];
      if(p.level==="principiante"){if(role==="M")s=Math.max(3,s-1);rir=rir==="0-1"?"1-2":"2-3"}
      if(f.includes("t")){lo=30;hi=45}
      ex.push({id:e[0],pat,role,s,lo,hi,rir,rest,inc:f.includes("w")?0:f.includes("p")?10:f.includes("b")?2.5:2,bar:f.includes("b"),grip:f.includes("g"),timed:f.includes("t")})}
    return{k:String.fromCharCode(65+i),tk,legs,ex,v:4}})}

/* ================= PUNTI DEBOLI (body check) ================= */
const FOCUS=["petto_alto","petto","spalle","spalle_post","dorsali","bicipiti","tricipiti","quadricipiti","femorali","glutei","polpacci","core","postura","fianchi"];
const FMAP={petto_alto:[["incl"],"S",0],petto:[["bench","fly","incl"],"S",0],spalle:[["lat"],"A",0],spalle_post:[["rear","face"],"A",0],dorsali:[["vpull","vpull2"],"S",0],bicipiti:[["bi"],"A",0],tricipiti:[["tri","tri2"],"A",0],
 quadricipiti:[["squat","lext","press"],"S",2],femorali:[["hamc","hinge"],"S",2],glutei:[["hipthr","gkb","lunge"],"S",2],polpacci:[["calf"],"A",2],core:[["core","core2"],"A",-1],postura:[["face","row","rear"],"A",0]};
function buildProgram(p){const P=buildBase(p),F=(p.focus||[]).filter(f=>FMAP[f]);if(!F.length)return P;
  F.forEach((f,fi)=>{const [pats,role,zone]=FMAP[f];let hits=0;
    for(const s of P){if(hits>=2)break;const fit=zone===-1||(zone===0?s.legs<=1:s.legs>=1);if(!fit)continue;let i=s.ex.findIndex(e=>pats.includes(e.pat));
      if(i<0){let e=null,pat=null;for(const pt of pats){e=pickEx(pt,p);if(e&&!s.ex.some(x=>x.id===e[0])){pat=pt;break}e=null}if(!e)continue;
        let [ss,lo,hi,rir,rest]=SR[p.goal][role];const fl=e[1];if(p.level==="principiante")rir=rir==="0-1"?"1-2":"2-3";if(fl.includes("t")){lo=30;hi=45}
        s.ex.push({id:e[0],pat,role,s:ss,lo,hi,rir,rest,inc:fl.includes("w")?0:fl.includes("p")?10:fl.includes("b")?2.5:2,bar:fl.includes("b"),grip:fl.includes("g"),timed:fl.includes("t")});i=s.ex.length-1}
      const ex=s.ex.splice(i,1)[0];ex.focus=f;ex.s=Math.min(5,ex.s+1);
      let pos=0;if(!(fi===0&&zone!==-1)){s.ex.forEach((x,j)=>{if(x.role==="M"||x.focus)pos=j+1})}s.ex.splice(pos,0,ex);hits++}});
  return P}
function lastW(){return(bios().find(b=>b.peso!=null)||{}).peso||+prof.weight}
function nutrition(p,w){const a=age(p);w=w||+p.weight;const h=+p.height;let bmr=10*w+6.25*h-5*a+(p.sex==="F"?-161:5);
  if(p.bf){const lbm=w*(1-p.bf/100);bmr=Math.round((bmr+370+21.6*lbm)/2)}
  const act=Math.min(1.75,1.35+0.05*(+p.days+(p.sports||[]).length)),tdee=Math.round(bmr*act/10)*10;
  const d={dimagrire:-500,definizione:-400,massa:250,forza:150,salute:0,performance:0}[p.goal];
  const pk={dimagrire:2,definizione:2,massa:1.8,forza:1.8,salute:1.6,performance:1.8}[p.goal];
  const kcal=Math.round((tdee+d)/50)*50,prot=Math.round(w*pk/5)*5,fat=Math.round(w*0.9/5)*5,carb=Math.max(0,Math.round((kcal-prot*4-fat*9)/4/5)*5);return{tdee,kcal,prot,fat,carb}}
function hrZones(p){const a=age(p),max=Math.round(208-0.7*a),r=+p.hr||null,b=[.5,.6,.7,.8,.9,1];
  const f=x=>Math.round(r?r+x*(max-r):x*max);return{max,rest:r,b:b.map(f),z2:[f(.6),f(.7)]}}
const zoneOf=(hr,Z)=>{if(!hr)return null;for(let i=4;i>=0;i--)if(hr>=Z.b[i])return i+1;return 1};

/* ================= CONFIGURAZIONE GUIDATA ================= */
let st=0,tmp={};
const opts=(key,list,pre)=>`<div class="opts">${list.map(k=>`<button class="opt ${tmp[key]===k?"on":""}" data-o="${key}" data-k="${k}"><b>${esc(T(pre+k))}</b><span>${esc(T(pre+k+"_d"))}</span></button>`).join("")}</div>`;
const STEPS=[
 {t:"s1_t",r:()=>`<div class="chips" style="margin-bottom:14px">${Object.entries(LANGS).map(([k,v])=>`<button data-lang="${k}" class="${lang===k?"on":""}">${v}</button>`).join("")}</div>
  <div class="form"><label class="full">${T("name")}<input id="f_name" value="${esc(tmp.name||"")}" autocomplete="given-name"></label>
  <label>${T("sex")}<select id="f_sex"><option value="M" ${tmp.sex!=="F"?"selected":""}>${T("male")}</option><option value="F" ${tmp.sex==="F"?"selected":""}>${T("female")}</option></select></label>
  <label>${T("birth")}<input type="date" id="f_birth" value="${esc(tmp.birth||"")}"></label></div><p class="mut">${T("s1_note")}</p>`,
  v:()=>{tmp.name=$("#f_name").value.trim();tmp.sex=$("#f_sex").value;tmp.birth=$("#f_birth").value;if(!tmp.name)return T("e_name");if(!tmp.birth)return T("e_birth");const a=age(tmp);if(a<10||a>95)return T("e_birth")}},
 {t:"s2_t",r:()=>`<div class="form"><label>${T("height")} (cm)<input inputmode="decimal" id="f_height" value="${esc(tmp.height||"")}"></label><label>${T("weight")} (kg)<input inputmode="decimal" id="f_weight" value="${esc(tmp.weight||"")}"></label>
  <label>${T("fat")} (%)<input inputmode="decimal" id="f_bf" value="${esc(tmp.bf??"")}" placeholder="${T("optional")}"></label><label>${T("muscle")} (%)<input inputmode="decimal" id="f_mm" value="${esc(tmp.mm??"")}" placeholder="${T("optional")}"></label>
  <label class="full">${T("rhr")} (bpm)<input inputmode="numeric" id="f_hr" value="${esc(tmp.hr??"")}" placeholder="${T("rhr_ph")}"></label></div><p class="mut">${T("s2_note")}</p>`,
  v:()=>{tmp.height=num($("#f_height").value);tmp.weight=num($("#f_weight").value);tmp.bf=num($("#f_bf").value);tmp.mm=num($("#f_mm").value);tmp.hr=num($("#f_hr").value);
   if(!tmp.height||tmp.height<120||tmp.height>230)return T("e_height");if(!tmp.weight||tmp.weight<30||tmp.weight>250)return T("e_weight");if(tmp.bf!=null&&(tmp.bf<3||tmp.bf>60))return T("e_bf")}},
 {t:"s3_t",r:()=>opts("goal",GOALS,"g_"),v:()=>tmp.goal?null:T("e_goal")},
 {t:"s4_t",r:()=>opts("level",LEVELS,"l_"),v:()=>tmp.level?null:T("e_level")},
 {t:"sf_t",r:()=>`<p class="mut" style="margin-top:0">${T("sf_note")}</p><div class="chips">${FOCUS.map(k=>`<button data-fc="${k}" class="${(tmp.focus||[]).includes(k)?"on":""}">${T("f_"+k)}</button>`).join("")}</div>
  <div class="hint" style="margin-top:12px">📸 ${T("sf_photo")}</div><p class="mut" id="fcFat" style="display:${(tmp.focus||[]).includes("fianchi")?"block":"none"}">${T("f_fianchi_d")}</p>`,v:()=>null},
 {t:"s5_t",r:()=>`<div class="form"><label>${T("days_week")}<select id="f_days">${[2,3,4,5,6].map(n=>`<option ${+tmp.days===n||(!tmp.days&&n===3)?"selected":""}>${n}</option>`).join("")}</select></label>
  <label>${T("duration")}<select id="f_min">${[45,60,75].map(n=>`<option value="${n}" ${+tmp.minutes===n||(!tmp.minutes&&n===60)?"selected":""}>${n} min</option>`).join("")}</select></label></div>
  <h3 style="margin-top:16px">${T("where")}</h3>${opts("equip",EQUIPS,"q_")}`,
  v:()=>{tmp.days=+$("#f_days").value;tmp.minutes=+$("#f_min").value;return tmp.equip?null:T("e_equip")}},
 {t:"s6_t",r:()=>`<p class="mut" style="margin-top:0">${T("s6_note")}</p><div id="spl"></div><button id="spAdd" style="margin-top:10px">+ ${T("add_sport")}</button>`,after:()=>renderSp(),v:()=>{readSp()}},
 {t:"s7_t",r:()=>`<p class="mut" style="margin-top:0">${T("s7_note")}</p><div class="chips">${INJS.map(k=>`<button data-inj="${k}" class="${(tmp.inj||[]).includes(k)?"on":""}">${T("i_"+k)}</button>`).join("")}<button data-inj="altro" class="${(tmp.inj||[]).includes("altro")?"on":""}">${T("i_altro")}</button></div>
  <label class="mut" id="injOW" style="display:${(tmp.inj||[]).includes("altro")?"grid":"none"};gap:4px;margin-top:8px">${T("inj_other")}<input id="f_injo" value="${esc(tmp.injOther||"")}" placeholder="${T("inj_other_ph")}"></label>
  <h3 style="margin-top:18px">${T("health_q_t")}</h3><p class="mut" style="margin-top:0">${T("health_q")}</p>
  <div class="opts"><button class="opt ${tmp.health===false?"on":""}" data-h="0"><b>${T("no")}</b></button><button class="opt ${tmp.health===true?"on":""}" data-h="1"><b>${T("yes_one")}</b></button></div>`,
  v:()=>{const o=$("#f_injo");if(o)tmp.injOther=o.value.trim();if((tmp.inj||[]).includes("altro")&&!tmp.injOther)return T("e_injo");return tmp.health==null?T("e_health"):null}},
 {t:"s8_t",r:()=>{const p=tmp,n=nutrition(p),h=hrZones(p),pr=buildProgram(p),a=age(p),bmi=p.weight/((p.height/100)**2);
  return `<div class="sum"><div><small>${T("age")}</small><span class="num">${a}</span></div><div><small>${T("bmi")}</small><span class="num">${fmt(bmi)}</span></div>
  <div><small>${T("kcal_day")}</small><span class="num">~${n.kcal}</span></div><div><small>${T("protein")}</small><span class="num">${n.prot} g</span></div>
  <div><small>${T("hr_z2")}</small><span class="num">${h.z2[0]}-${h.z2[1]}</span></div><div><small>${T("hr_max")}</small><span class="num">${h.max}</span></div></div>
  ${p.health?`<div class="flag" style="margin-top:12px">${T("health_flag")}</div>`:""}${a<16?`<div class="flag" style="margin-top:12px">${T("young_flag")}</div>`:""}
  <h3 style="margin-top:16px">${T("sessions_week",{n:pr.length})}</h3>${pr.map(s=>`<div class="card"><b>${T("sheet")} ${s.k} · ${T("t_"+s.tk)}</b><p class="mut" style="margin:4px 0 0">${s.ex.map(e=>(e.focus?"🎯 ":"")+esc(XN(e.id))+" "+e.s+"×"+(e.timed?e.lo+"-"+e.hi+" s":e.lo===e.hi?e.lo:e.lo+"-"+e.hi)).join(" · ")}</p></div>`).join("")}
  <p class="mut">${T("s8_note")}</p>`},v:()=>null}];
function renderSp(){const L=tmp.sports||[];$("#spl").innerHTML=L.map((s,i)=>`<div class="sp"><select data-sp="${i}" data-f="t">${Object.keys(SPORT).filter(k=>k!=="riposo").map(k=>`<option value="${k}" ${s.t===k?"selected":""}>${SN(k)}</option>`).join("")}</select>
  <select data-sp="${i}" data-f="d"><option value="-1" ${s.d==-1?"selected":""}>${T("variable")}</option>${DN().map((d,j)=>`<option value="${j}" ${+s.d===j?"selected":""}>${d}</option>`).join("")}</select><button data-sprm="${i}" aria-label="×">×</button></div>`).join("")||`<p class="mut">${T("no_sport")}</p>`}
function readSp(){document.querySelectorAll("[data-sp]").forEach(e=>{const s=tmp.sports[+e.dataset.sp];if(e.dataset.f==="t")s.t=e.value;else s.d=+e.value})}
function showStep(){const S0=STEPS[st];applyStatic();$("#sTitle").textContent=T(S0.t);$("#sProg").style.width=((st+1)/STEPS.length*100)+"%";$("#sBody").innerHTML=S0.r();S0.after&&S0.after();
  $("#sBack").style.visibility=st===0&&!prof?"hidden":"visible";$("#sBack").textContent=st===0?T("cancel"):T("back");$("#sNext").textContent=st===STEPS.length-1?(prof?T("update_prog"):T("start_train")):T("next");window.scrollTo(0,0)}
$("#sBody").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;if(b.dataset.fc){const k=b.dataset.fc;tmp.focus=tmp.focus||[];tmp.focus=tmp.focus.includes(k)?tmp.focus.filter(x=>x!==k):tmp.focus.concat([k]);b.classList.toggle("on");const ff=$("#fcFat");if(ff)ff.style.display=tmp.focus.includes("fianchi")?"block":"none";return}
  if(b.dataset.lang){tmp.name=$("#f_name").value;tmp.birth=$("#f_birth").value;tmp.sex=$("#f_sex").value;lang=b.dataset.lang;ls.set("bc_lang",lang);showStep();return}
  if(b.dataset.o){tmp[b.dataset.o]=b.dataset.k;b.parentElement.querySelectorAll(".opt").forEach(x=>x.classList.toggle("on",x===b));return}
  if(b.dataset.inj){const L=new Set(tmp.inj||[]);L.has(b.dataset.inj)?L.delete(b.dataset.inj):L.add(b.dataset.inj);tmp.inj=[...L];b.classList.toggle("on");if(b.dataset.inj==="altro")$("#injOW").style.display=L.has("altro")?"grid":"none";return}
  if(b.dataset.h){tmp.health=b.dataset.h==="1";b.parentElement.querySelectorAll(".opt").forEach(x=>x.classList.toggle("on",x===b));return}
  if(b.id==="spAdd"){readSp();(tmp.sports=tmp.sports||[]).push({t:"calcio",d:-1});renderSp();return}
  if(b.dataset.sprm){readSp();tmp.sports.splice(+b.dataset.sprm,1);renderSp()}});
$("#sNext").onclick=()=>{const err=STEPS[st].v();if(err){toast(err);return}if(st<STEPS.length-1){st++;showStep();return}finishSetup()};
$("#sBack").onclick=()=>{if(st===0){if(prof)openApp();return}if(st===5)readSp();st--;showStep()};
function startSetup(){tmp=prof?JSON.parse(JSON.stringify(prof)):{sports:[]};tmp.sports=tmp.sports||[];st=0;$("#app").style.display="none";$("#dock").style.display="none";$("#setup").classList.add("on");showStep()}
function finishSetup(){const first=!prof;prof={...tmp,updated:today(),created:tmp.created||today()};ls.set("bc_profile",prof);PROG=buildProgram(prof);ls.set("bc_program",PROG);
  if(first){const o={id:"b_"+today(),kind:"bio",date:today(),peso:prof.weight};if(prof.bf!=null)o.grasso=prof.bf;if(prof.mm!=null)o.muscolo=prof.mm;if(prof.hr!=null)o.fc=prof.hr;save(o)}
  openApp();toast(first?T("prog_ready"):T("prog_updated"))}
async function renderAvatar(){const el=$("#avatar");if(!el)return;let u=null;try{const b=await idb("get","avatar");if(b)u=URL.createObjectURL(b)}catch(e){}
  el.innerHTML=u?`<img src="${u}" alt="">`:`<span>${esc((prof.name||"?").slice(0,1).toUpperCase())}</span>`}
const ALT={squat_bb:"box_squat",box_squat:"squat_bb",bench_bb:"bench_db",bench_db:"bench_bb",incl_db:"chest_press",chest_press:"incl_db",lat_wide:"lat_neutral",lat_neutral:"lat_wide",cable_row:"row_chest",row_chest:"cable_row",rdl_bb:"rdl_db",rdl_db:"rdl_bb",ohp_db:"landmine",landmine:"ohp_db",pecdeck:"fly_db",fly_db:"pecdeck",pushdown:"french_cable",hipthrust:"glute_bridge_db",glute_bridge_db:"hipthrust",bulgarian:"rev_lunge",rev_lunge:"bulgarian",curl_incl:"curl_db",curl_db:"curl_incl",lat_cable:"lat_db",lat_db:"lat_cable"};
const FLAG={};for(const p in LIB)for(const k in LIB[p]){const v=LIB[p][k];if(v)FLAG[v[0]]=v[1]}
function evolve(){if(!gymS().length)return;const bl=blockInfo(today()),E=ls.get("bc_evo",{block:0,log:[]});if(bl.block<=E.block)return;
  const lg=[],inj=prof.inj||[];
  if(prof.level==="principiante"&&bl.block>=3&&gymS().length>=24){prof.level="intermedio";ls.set("bc_profile",prof);PROG=buildProgram(prof);lg.push(T("evo_level",{l:T("l_intermedio")}))}
  else if(prof.level==="intermedio"&&bl.block>=10&&gymS().length>=110){prof.level="avanzato";ls.set("bc_profile",prof);PROG=buildProgram(prof);lg.push(T("evo_level",{l:T("l_avanzato")}))}
  else if(prof.equip==="gym")for(const s of PROG)for(const e of s.ex){const H=histFor(e.id);if(H.length<3)continue;const b=H.slice(0,3).map(x=>bestE1(x.e));
    if(b[0]<=b[2]&&b[1]<=b[2]){const nid=ALT[e.id],f=FLAG[nid]||"";if(!nid||s.ex.some(x=>x.id===nid))continue;if(inj.includes("gomito")&&f.includes("e"))continue;if(inj.includes("spalla")&&f.includes("s"))continue;if(prof.sex==="F"&&nid==="bench_bb")continue;
      lg.push(T("evo_swap",{a:XN(e.id),b:XN(nid)}));e.id=nid;e.bar=f.includes("b");e.grip=f.includes("g");e.inc=f.includes("p")?10:f.includes("b")?2.5:2}}
  const ph=phaseFor(bl);lg.unshift(T("evo_block",{b:bl.block+1,p:T("ph_"+ph)}));
  ls.set("bc_program",PROG);ls.set("bc_evo",{block:bl.block,log:E.log.concat(lg.map(x=>fdate(today())+" · "+x))});toast(T("evo_toast"))}
document.addEventListener("click",ev=>{const g=ev.target.closest("[data-go]");if(!g)return;ev.preventDefault();if(g.dataset.go==="bodycheck"){go("corpo");setTimeout(()=>{const c=$("#bcCard");if(c)c.scrollIntoView({behavior:"smooth"})},80)}});
function openApp(){evolve();setTimeout(syncAllCals,800);$("#setup").classList.remove("on");$("#app").style.display="block";$("#dock").style.display="block";applyStatic();$("#hello").textContent=T("hello",{n:prof.name});renderAvatar();
  go(cur||"oggi")}
$("#avFile").onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const b=await shrink(f,400);await idb("put","avatar",b);await renderAvatar();if($("#pSheet").classList.contains("on"))openProfile();toast(T("saved"))}catch(e){toast(T("photo_fail"))}ev.target.value=""};
function openProfile(){const p=prof,lw=lastW(),sp=(p.sports||[]).map(s=>SN(s.t)+(s.d>=0?" ("+DN()[s.d]+")":"")).join(", ");
  $("#pPanel").innerHTML=`<div class="row"><h2 class="grow" style="margin:0">${T("profile")}</h2><button id="pX" aria-label="${T("close")}">✕</button></div>
  <button class="pbig" id="pPhoto">${$("#avatar").innerHTML}</button><div style="text-align:center"><h3 style="margin:0">${esc(p.name||"")}</h3><p class="mut" style="margin:2px 0">${T("p_line",{a:age(p),h:p.height,w:fmt(lw)})}</p>
  <p class="mut" style="margin:0">${T("g_"+p.goal)} · ${T("l_"+p.level)}${sp?" · "+esc(sp):""}</p></div>
  <div class="pmenu"><button id="pPhoto2">📷 ${T("prof_photo")}</button><button id="pEdit" class="pri">✎ ${T("edit_prof")}</button>
  <label class="mut" style="display:grid;gap:4px"><span>🌐 ${T("language")}</span><select id="langSel">${Object.entries(LANGS).map(([k,v])=>`<option value="${k}" ${k===lang?"selected":""}>${v}</option>`).join("")}</select></label>
  <button id="pCoach">🤖 ${T("cl_title")}</button><div class="aiset" id="aiSet"><b>🤖 ${T("ai_set_t")}</b><span class="mut">${T("ai_set_d")}</span>
   <label class="aiopt"><input type="radio" name="aim" value="free" ${inApp()||AI.mode.startsWith("api_")?"":"checked"}><span><b>${T("ai_o_free")}</b><br><span class="mut">${T("ai_o_free_d")}</span></span></label>
   <label class="aiopt"><input type="radio" name="aim" value="api_gemini" ${AI.mode==="api_gemini"?"checked":""}><span><b>${T("ai_o_gem")}</b><br><span class="mut">${T("ai_o_gem_d")}</span></span></label>
   <label class="aiopt"><input type="radio" name="aim" value="api_claude" ${AI.mode==="api_claude"?"checked":""}><span><b>${T("ai_o_cl")}</b><br><span class="mut">${T("ai_o_cl_d")}</span></span></label>
   <div id="aiKeyBox"></div><span class="mut" style="font-size:12px">${T("ai_keynote")}</span></div>
  <div class="aiset"><b>📅 ${T("cal_title")}</b><span class="mut">${T("cal_intro")}</span><div id="calBox"></div></div>
  <button id="pLoc">📍 ${T("wx_title")}: ${esc(p.loc?p.loc.name:T("wx_set"))}</button><button id="pBk">💾 ${T("export")}</button></div>
  <p class="mut" style="margin-top:14px;font-size:13px">${T("data_local")}</p>`;
  $("#pSheet").classList.add("on");aiKeyBox();renderCals()}
function aiKeyBox(){const el=$("#aiKeyBox");if(!el)return;const r=document.querySelector('input[name=aim]:checked'),m=r?r.value:"free";
  if(m==="free"){el.innerHTML=`<div class="rchips">${["chatgpt","claude","gemini"].map(k=>`<button data-aim2="${k}" class="${(AIP[AI.mode]?AI.mode:"chatgpt")===k?"pri":""}">${AIP[k].n}</button>`).join("")}</div>`;return}
  const g=m==="api_gemini",key=g?AI.gkey:AI.key;
  el.innerHTML=`<ol>${(g?["ai_g1","ai_g2","ai_g3"]:["ai_k1","ai_k2","ai_k3"]).map(k=>`<li>${T(k)}</li>`).join("")}</ol>
   <a href="${g?"https://aistudio.google.com/apikey":"https://console.anthropic.com/settings/keys"}" target="_blank" rel="noopener" style="color:var(--acc);font-weight:600">→ ${T(g?"ai_studio":"ai_console")}</a>
   ${g?`<p class="hint w" style="margin:4px 0">${T("ai_g_eu")}</p>`:""}
   <input id="aiKey" type="password" autocomplete="off" placeholder="${g?"AIza…":"sk-ant-…"}" value="${esc(key)}">${g?"":`<select id="aiModel">${[["claude-sonnet-5-5",T("ai_m_s")],["claude-haiku-5-5",T("ai_m_h")]].map(([v,l])=>`<option value="${v}" ${AI.model===v?"selected":""}>${l}</option>`).join("")}</select>`}
   <div class="row"><button id="aiSave" data-m="${m}" class="pri">${T("ai_save")}</button>${key?`<button id="aiDel" data-m="${m}">${T("ai_remove")}</button>`:""}</div>`}
const closeProfile=()=>$("#pSheet").classList.remove("on");
$("#avatar").onclick=openProfile;$("#menuBtn").onclick=openProfile;$("#pClose").onclick=closeProfile;
$("#pPanel").addEventListener("click",async ev=>{const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.aim2){ls.set("bc_ai_mode",b.dataset.aim2);aiKeyBox();$("#coachCard").dataset.l="";toast("✓ "+AIP[b.dataset.aim2].n);return}
  if(b.dataset.calsync){b.disabled=true;b.textContent="…";await syncCal(b.dataset.calsync);return}
  if(b.dataset.calpx){const L=CALS(),c=L.find(x=>x.id===b.dataset.calpx);if(c){c.proxy=true;ls.set("bc_cals",L);await syncCal(c.id)}return}
  if(b.dataset.caldel){const L=CALS().filter(x=>x.id!==b.dataset.caldel);for(const id in items)if(items[id].kind==="event"&&items[id].cal===b.dataset.caldel)del(id);ls.set("bc_cals",L);if(!L.length)ls.set("bc_cal_cover",{});renderCals();return}
  if(b.id==="calAdd"){const url=$("#calUrl").value.trim();if(!/^(webcal|https?):\/\//i.test(url)){toast(T("cal_bad"));return}const L=CALS(),c={id:"c"+Date.now(),name:$("#calName").value.trim()||(/sporteasy/i.test(url)?"SportEasy":/google/i.test(url)?"Google":"Calendario"),url,kind:$("#calKind").value};
    L.push(c);ls.set("bc_cals",L);b.disabled=true;b.textContent="…";await syncCal(c.id);const c2=CALS().find(x=>x.id===c.id);toast(c2&&!c2.err?T("cal_added",{n:c2.n}):T("cal_cors"));return}
  if(b.id==="pX")closeProfile();if(b.id==="pPhoto"||b.id==="pPhoto2")$("#avFile").click();
  if(b.id==="pEdit"){closeProfile();startSetup()}
  if(b.id==="pLoc"){closeProfile();go("oggi");setTimeout(()=>{$("#wxLoc").click();$("#wx").scrollIntoView({behavior:"smooth",block:"center"})},50)}
  if(b.id==="pCoach"){closeProfile();go("oggi");setTimeout(()=>$("#coachCard").scrollIntoView({behavior:"smooth"}),50)}
  if(b.id==="aiSave"){const m=b.dataset.m,k=$("#aiKey").value.trim();if(m==="api_claude"&&!/^sk-ant-/.test(k)){toast(T("ai_badkey"));return}if(m==="api_gemini"&&k.length<20){toast(T("ai_badkey_g"));return}
    const prevMode=AI.mode,kk=m==="api_gemini"?"bc_gem_key":"bc_ai_key",prevKey=ls.get(kk,"");ls.set(kk,k);ls.set("bc_ai_mode",m);if(m==="api_claude")ls.set("bc_ai_model",$("#aiModel").value);
    b.disabled=true;b.textContent="…";try{await callAI({text:T("ai_ping")},[], "Reply OK.");toast(T("ai_ok"));closeProfile();$("#coachCard").dataset.l="";go("oggi");setTimeout(()=>$("#coachCard").scrollIntoView({behavior:"smooth"}),80)}
    catch(e){ls.set(kk,prevKey);ls.set("bc_ai_mode",prevMode);toast(aiErr(e));b.disabled=false;b.textContent=T("ai_save")}}
  if(b.id==="aiDel"){const m=b.dataset.m;ls.set(m==="api_gemini"?"bc_gem_key":"bc_ai_key","");ls.set("bc_ai_mode","chatgpt");ls.set("bc_chat",[]);$("#coachCard").dataset.l="";openProfile();toast(T("ai_removed"))}
  if(b.id==="pBk"){closeProfile();go("storico");setTimeout(()=>{const x=$("#backup");if(x)x.scrollIntoView({behavior:"smooth",block:"center"})},50)}});
$("#pPanel").addEventListener("change",async e=>{if(e.target.id==="calFile"){const f=e.target.files[0];if(!f)return;const t=await f.text();if(!/BEGIN:VCALENDAR/.test(t)){toast(T("cal_bad"));return}
    const L=CALS(),c={id:"c"+Date.now(),name:$("#calName").value.trim()||f.name.replace(/\.ics$/i,""),url:"",kind:$("#calKind").value};const n=applyIcs(c,t);L.push(c);ls.set("bc_cals",L);renderCals();toast(T("cal_added",{n}));return}
  if(e.target.name==="aim"){if(e.target.value==="free"&&AI.mode.startsWith("api_"))ls.set("bc_ai_mode","chatgpt");aiKeyBox();$("#coachCard").dataset.l="";return}if(e.target.id==="langSel"){lang=e.target.value;ls.set("bc_lang",lang);closeProfile();openApp()}});


/* ================= DATI ================= */
const all=k=>Object.values(items).filter(x=>x.kind===k);
const sessions=()=>all("session").sort((a,b)=>(b.date+(b.start||"")).localeCompare(a.date+(a.start||"")));
const gymS=()=>sessions().filter(s=>s.type!=="box"&&s.type!=="cardio");
const cardioS=()=>sessions().filter(s=>s.type==="cardio");
const bios=()=>all("bio").sort((a,b)=>b.date.localeCompare(a.date));
const dayDoc=d=>items["d_"+d]||{id:"d_"+d,kind:"day",date:d};
function save(o){items[o.id]=o;ls.set("bc_cache",items)}
function del(id){delete items[id];ls.set("bc_cache",items)}
const exId=e=>e.id||name2id[e.n]||e.n;
function lastFor(id){for(const s of gymS()){const e=(s.ex||[]).find(x=>exId(x)===id);if(e&&e.sets.length)return e}return null}
const e1=(kg,r)=>kg>0&&r>0?kg*(1+r/30):0;
const bestE1=e=>Math.max(0,...e.sets.map(t=>e1(num(t.kg),num(t.r))));
const plates=kg=>{let s=(kg-20)/2;if(s<=0)return"";const o=[];for(const p of [25,20,15,10,5,2.5,1.25])while(s>=p-1e-6){o.push(fmt(p,2));s-=p}return T("per_side")+": "+o.join(" + ")};
const sess=k=>PROG.find(s=>s.k===k);
const sessName=k=>{const s=sess(k);return s?T("t_"+s.tk):""};
const spec=id=>{for(const s of PROG){const e=s.ex.find(x=>x.id===id);if(e)return e}return null};

/* ================= CARICHI CONSIGLIATI ================= */
const RATIO={squat_bb:1,box_squat:.9,goblet:.3,legpress:3.5,rdl_bb:1,rdl_db:.32,hipthrust:1.3,glute_bridge_db:.35,bulgarian:.2,goblet_pause:.26,legcurl:.5,calf:1,calf_db:.22,bench_bb:1,bench_db:.32,bench_neutral:.3,incl_db:.28,chest_press:.8,ohp_db:.22,ohp_db_home:.22,landmine:.35,
 lat_wide:.8,lat_neutral:.85,row_db:.35,cable_row:.8,row_chest:.3,pecdeck:.8,fly_db:.13,lat_cable:.07,lat_db:.1,lat_cuff:.06,revpec:.45,rear_db:.08,facepull:.25,pushdown:.35,french_db:.18,french_cable:.25,kickback:.07,curl_incl:.13,curl_db:.15,curl_rope:.18,pallof:.15,abduct:.8,kickback_cable:.12,legext:.7};
const PERHAND=new Set(["rdl_db","bulgarian","calf_db","bench_db","bench_neutral","incl_db","ohp_db","ohp_db_home","row_db","row_chest","fly_db","lat_db","rear_db","kickback","curl_incl","curl_db"]);
const LOWER=new Set(["squat_bb","box_squat","goblet","legpress","rdl_bb","rdl_db","hipthrust","glute_bridge_db","bulgarian","goblet_pause","legcurl","calf","calf_db","abduct","kickback_cable","legext"]);
const MACHINE=new Set(["legpress","legcurl","calf","chest_press","lat_wide","lat_neutral","cable_row","pecdeck","lat_cable","lat_cuff","revpec","facepull","pushdown","french_cable","curl_rope","pallof","abduct","kickback_cable","legext"]);
const stepOf=e=>e.id==="legpress"?5:PERHAND.has(e.id)?1:e.bar?2.5:MACHINE.has(e.id)?2.5:2;
const rnd=(kg,e)=>{const s=stepOf(e);return Math.max(s,Math.round(kg/s)*s)};
const rirN=r=>{const p=String(r).split("-").map(Number);return p.length>1?(p[0]+p[1])/2:p[0]||2};
function est1RM(id){const r=RATIO[id];if(!r)return null;const f=prof.sex==="F"?(LOWER.has(id)?.7:.55):1,l={principiante:.6,intermedio:.85,avanzato:1.15}[prof.level]||.85;return r*lastW()*f*l}
function histFor(id){return gymS().map(s=>({d:s.date,e:(s.ex||[]).find(x=>exId(x)===id)})).filter(x=>x.e&&x.e.sets.length)}
function recommend(e,mode){const L=lastFor(e.id),H=histFor(e.id);
  if(!e.inc){if(!L)return{kg:null,why:T("rec_bw"),cls:""};const ok=L.sets.length>=e.s&&L.sets.every(t=>(num(t.r)||0)>=e.hi);return{kg:null,why:T(ok?"rec_bw_up":"rec_bw_same",{n:e.hi}),cls:ok?"up":""}}
  let kg,why,cls="";
  if(!L){const m=est1RM(e.id);if(!m)return{kg:null,why:T("rec_find"),cls:""};kg=rnd(m/(1+(e.hi+rirN(e.rir))/30),e);why=T("rec_est")+(MACHINE.has(e.id)?" "+T("rec_machine"):"")}
  else{const last=Math.max(...L.sets.map(t=>num(t.kg)||0)),reps=L.sets.map(t=>num(t.r)||0),avg=reps.reduce((x,y)=>x+y,0)/reps.length;
    const h3=H.slice(0,3).map(x=>bestE1(x.e));
    if(H.length>=3&&h3[0]<=h3[2]&&h3[1]<=h3[2]&&last>0){kg=rnd(last*.9,e);why=T("rec_reset");cls="w"}
    else if(L.sets.length>=e.s&&reps.every(r=>r>=e.hi)){kg=last+e.inc;why=T("rec_up",{n:fmt(e.inc)});cls="up"}
    else if(avg<e.lo){kg=Math.max(stepOf(e),rnd(last-e.inc,e));why=T("rec_down",{n:e.lo});cls="w"}
    else{kg=last;why=T("rec_same",{n:e.hi})}}
  if(mode==="heavy"&&kg){kg=rnd(kg*.9,e);why+=" "+T("rec_light")}
  return{kg,why,cls}}

/* ================= METEO ================= */
let WX=ls.get("bc_wx",null);
const wxText=c=>T(c===0?"wx_clear":c<=3?"wx_cloud":c<=48?"wx_fog":c<=67?"wx_rain":c<=77?"wx_snow":c<=82?"wx_showers":"wx_storm");
async function wxFetch(force){const L=prof.loc;if(!L)return;if(!force&&WX&&WX.lat===L.lat&&WX.d&&WX.d.sunrise&&Date.now()-WX.t<3600e3)return;
  try{const u="https://api.open-meteo.com/v1/forecast?latitude="+L.lat+"&longitude="+L.lon+"&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max,sunrise,sunset,sunshine_duration&timezone=auto&forecast_days=1";
    const r=await fetch(u);if(!r.ok)throw 0;const j=await r.json();WX={t:Date.now(),lat:L.lat,c:j.current,h:j.hourly,d:j.daily};ls.set("bc_wx",WX);if(cur==="oggi")renderOggi()}catch(e){}}
async function geoCity(q){const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language="+lang+"&name="+encodeURIComponent(q));const j=await r.json();const x=j.results&&j.results[0];if(!x)throw 0;return{lat:+x.latitude.toFixed(3),lon:+x.longitude.toFixed(3),name:x.name}}
function setLoc(L){prof.loc=L;ls.set("bc_profile",prof);WX=null;wxFetch(true);renderOggi()}
$("#wxLoc").onclick=()=>{$("#wx").innerHTML=`<div class="row"><button class="pri" id="wxGeo">${T("wx_use_pos")}</button></div><div class="row" style="margin-top:8px"><input id="wxCity" placeholder="${T("wx_city")}" class="grow" style="width:auto"><button id="wxGo">OK</button></div>`};
$("#wx").addEventListener("click",async ev=>{const b=ev.target.closest("button");if(!b)return;
  if(b.id==="wxGeo"){if(!navigator.geolocation){toast(T("wx_nogeo"));return}navigator.geolocation.getCurrentPosition(p=>setLoc({lat:+p.coords.latitude.toFixed(3),lon:+p.coords.longitude.toFixed(3),name:T("wx_here")}),()=>toast(T("wx_nogeo")),{timeout:15000})}
  if(b.id==="wxGo"){const q=$("#wxCity").value.trim();if(!q)return;try{setLoc(await geoCity(q))}catch(e){toast(T("wx_notfound"))}}});
function wxAdvice(){if(!WX||!WX.c)return[];const c=WX.c,d=WX.d||{},a=[],tmin=d.temperature_2m_min?d.temperature_2m_min[0]:c.temperature_2m,tmax=d.temperature_2m_max?d.temperature_2m_max[0]:c.temperature_2m,ag=age(prof);
  const td=plan(monday(today())).find(x=>x.d===today());
  if(c.apparent_temperature<5)a.push([T("wa_cold",{m:ag>=40?15:12}),"w"]);else if(c.apparent_temperature<10)a.push([T("wa_cool"),""]);
  if(tmax>=28||(c.temperature_2m>=24&&c.relative_humidity_2m>=70))a.push([T("wa_hot"),"w"]);
  const pp=d.precipitation_probability_max?d.precipitation_probability_max[0]:0;
  if(pp>=60){const H=WX.h;let best=null;if(H&&H.time)H.time.forEach((t,i)=>{const hr=+t.slice(11,13);if(hr>=7&&hr<=21&&(best==null||H.precipitation_probability[i]<H.precipitation_probability[best]))best=i});
    a.push([T("wa_rain",{p:pp})+(best!=null&&H.precipitation_probability[best]<40?" "+T("wa_best",{h:H.time[best].slice(11,16),p:H.precipitation_probability[best]}):""),""])}
  if(c.wind_speed_10m>=30)a.push([T("wa_wind"),""]);
  const uv=d.uv_index_max?d.uv_index_max[0]:0;if(uv>=8)a.push([T("wa_uv_vh"),"w"]);else if(uv>=6)a.push([T("wa_uv"),""]);else if(uv>=3)a.push([T("wa_uv_mod"),""]);
  if(c.relative_humidity_2m>=80&&c.temperature_2m>=20)a.push([T("wa_humid"),"w"]);else if(c.relative_humidity_2m<=30)a.push([T("wa_dry"),""]);
  if(d.sunset){const ss=d.sunset[0].slice(11,16),outd=td&&(td.kind==="z2"||(td.kind==="ev"&&td.ev!=="riposo"));if(outd&&+ss.slice(0,2)<18)a.push([T("wa_dark",{h:ss}),""])}
  if(d.sunshine_duration&&d.sunshine_duration[0]<3600*2&&new Date().getMonth()%11<3)a.push([T("wa_sun_low"),""]);
  if(td&&td.ev==="calcio"&&c.apparent_temperature<10)a.push([T("wa_match_cold"),"w"]);
  if(!a.length)a.push([T("wa_ok"),"g"]);return a}

/* ================= IDRATAZIONE E CARBURANTE ================= */
function waterTarget(){const w=lastW(),t=today(),td=plan(monday(t)).find(x=>x.d===t);let ml=35*w,why=[];
  const min=td&&td.kind==="gym"?+prof.minutes||60:td&&td.kind==="ev"&&td.ev!=="riposo"?(td.ev==="calcio"?90:60):td&&td.kind==="z2"?40:0;
  if(min){ml+=min/60*600;why.push(T("w_train"))}
  const d=WX&&WX.d,tmax=d&&d.temperature_2m_max?d.temperature_2m_max[0]:null,rh=WX&&WX.c?WX.c.relative_humidity_2m:null;
  if(tmax!=null&&tmax>=28){ml+=500;why.push(T("w_heat"))}else if(tmax!=null&&tmax>=24){ml+=250;why.push(T("w_warm"))}
  if(rh!=null&&rh>=75&&tmax>=24)ml+=250;
  return{ml:Math.round(ml/50)*50,why,min}}
function renderFuel(){const t=today(),D=dayDoc(t),W=waterTarget(),n=nutrition(prof,lastW()),wv=D.water||0,pv=D.prot||0,gl=Math.ceil(W.ml/250),gf=Math.floor(wv/250),left=Math.max(0,W.ml-wv),pl=Math.max(0,n.prot-pv);
  const kc=n.prot*4+n.fat*9+n.carb*4||1,pc=n.prot*4/kc*100,fc=n.fat*9/kc*100,cc=100-pc-fc;
  $("#fuel").innerHTML=`<div class="fsec"><div class="row"><b class="grow" style="color:#2f80ed">${T("water")}</b><span>${fmt(wv/1000)} / ${fmt(W.ml/1000)} L</span></div>
  <div class="glasses">${[...Array(gl)].map((_,i)=>`<i class="${i<gf?"on":""}"></i>`).join("")}</div>
  <p class="fmsg">${left?T("w_left",{g:Math.ceil(left/250),l:fmt(left/1000)}):T("w_done")}</p><div class="row"><button data-wat="-250">−</button><button class="wbtn" data-wat="250">+1 ${T("glass")} (250 ml)</button></div>
  <details class="why"><summary>${T("how_calc")}</summary><p>${T("w_base",{kg:fmt(lastW())})}${W.why.length?" "+W.why.join(" "):""}${W.min?" "+T("w_pre"):""}</p></details></div>
  <div class="fsec"><div class="row"><b class="grow" style="color:var(--ok)">${T("protein")}</b><span>${pv} / ${n.prot} g</span></div><div class="bar" style="margin:6px 0"><i style="width:${Math.min(100,pv/n.prot*100)}%;background:var(--ok)"></i></div>
  <p class="fmsg">${pl?T("p_left",{g:pl}):T("p_done")}</p><div class="row"><button data-pr="-10">−</button><button data-pr="20">+20 g</button><button data-pr="30">+30 g</button></div>
  <details class="why"><summary>${T("p_examples_t")}</summary><p>${T("p_examples")}</p></details></div>
  <div class="fsec"><div class="row"><b class="grow">${T("kcal_day")}</b><span class="num" style="font-size:24px">~${n.kcal}</span></div>
  <div class="mbar"><i style="width:${pc}%;background:var(--ok)"></i><i style="width:${fc}%;background:#f0b443"></i><i style="width:${cc}%;background:#2f80ed"></i></div>
  <div class="mleg"><span><i style="background:var(--ok)"></i>${T("prot_s")} ${n.prot} g</span><span><i style="background:#f0b443"></i>${T("fat_s")} ${n.fat} g</span><span><i style="background:#2f80ed"></i>${T("carb_s")} ${n.carb} g</span></div>
  <p class="fmsg">${T(W.min?"nut_train":"nut_rest")}</p><details class="why"><summary>${T("how_calc")}</summary><p>${T("kcal_expl",{goal:T("g_"+prof.goal).toLowerCase()})}</p></details></div>`}
$("#fuel").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const D={...dayDoc(today())};
  if(b.dataset.wat)D.water=Math.max(0,(D.water||0)+ +b.dataset.wat);if(b.dataset.pr)D.prot=Math.max(0,(D.prot||0)+ +b.dataset.pr);save(D);renderFuel()});

/* ================= CARICO (ACWR) ================= */
const ZRPE=[0,2,3,5,7,9];
function loadOf(s){const m=s.dur||(s.type==="box"||s.type==="cardio"?45:60);const r=s.type==="cardio"?(s.rpe||ZRPE[s.zone||2]):s.type==="box"?(s.box&&s.box.rpe)||7:(s.rpe||7);return m*r}
function loadStats(){const t=today(),L=d=>sessions().filter(s=>s.date===d).reduce((a,s)=>a+loadOf(s),0);
  const days=[...Array(28)].map((_,i)=>L(add(t,-i)));const acute=days.slice(0,7).reduce((a,b)=>a+b,0),chronic=days.reduce((a,b)=>a+b,0)/4;
  const first=sessions().length?sessions()[sessions().length-1].date:t,span=dayDiff(first,t);
  return{acute,chronic,acwr:span>=21&&chronic>0?acute/chronic:null,last7:days.slice(0,7).reverse()}}
function renderLoad(){const L=loadStats(),mx=Math.max(1,...L.last7),first=sessions().length?sessions()[sessions().length-1].date:today(),span=Math.min(21,dayDiff(first,today()));
  const z=L.acwr==null?null:L.acwr>1.5?"red":L.acwr>1.3?"amb":L.acwr<0.8?"blu":"grn",col={red:"var(--bad)",amb:"#f0b443",blu:"#2f80ed",grn:"var(--ok)"};
  const pos=L.acwr==null?null:Math.max(2,Math.min(98,(L.acwr-0.4)/(1.9-0.4)*100));
  const dayCol=v=>!v?"var(--line)":v<250?"#7fd1a3":v<500?"#f0b443":"#ff7a6b";
  $("#load").innerHTML=`<p style="margin:0 0 10px">${T("ld_intro")}</p>
  ${L.acwr==null?`<div class="fsec"><b>${T("ld_calib")}</b><div class="bar" style="margin:6px 0"><i style="width:${span/21*100}%"></i></div><p class="fmsg">${T("ld_calib_d",{n:span})}</p></div>`:
  `<div class="gauge"><div class="gz"><i style="flex:.4;background:#2f80ed"></i><i style="flex:.5;background:var(--ok)"></i><i style="flex:.2;background:#f0b443"></i><i style="flex:.4;background:var(--bad)"></i></div><b class="gm" style="left:${pos}%"></b></div>
  <div class="gl"><span>${T("ld_z_blu")}</span><span>${T("ld_z_grn")}</span><span>${T("ld_z_amb")}</span><span>${T("ld_z_red")}</span></div>
  <p class="fmsg" style="color:${col[z]};font-weight:600">${T("ld_m_"+z)}</p>`}
  <b style="font-size:14px">${T("ld_days")}</b><div class="lbars">${L.last7.map(v=>`<i style="height:${Math.max(3,v/mx*100)}%;background:${dayCol(v)}"></i>`).join("")}</div><div class="lbx">${[...Array(7)].map((_,i)=>`<span>${DN()[wd(add(today(),i-6))].slice(0,2)}</span>`).join("")}</div>
  <div class="mleg" style="margin-top:6px"><span><i style="background:#7fd1a3"></i>${T("ld_light")}</span><span><i style="background:#f0b443"></i>${T("ld_mid")}</span><span><i style="background:#ff7a6b"></i>${T("ld_hard")}</span></div>
  <details class="why"><summary>${T("how_calc")}</summary><p>${T("ld_expl",{a:Math.round(L.acute),c:Math.round(L.chronic),r:L.acwr==null?"–":fmt(L.acwr,2)})}</p></details>`}

/* ================= RECUPERO (READINESS) ================= */
const RQ=[["sonno","q_sleep",["<5","5-6","6-7","7-8","8+"]],["energia","q_energy",["1","2","3","4","5"]],["dolori","q_sore",["0","1","2","3","4"]],["dolore","q_pain",["0","2","4","6","8+"]]];
function rhrBase(){const R=all("ready").filter(r=>r.rhr).sort((a,b)=>b.date.localeCompare(a.date)).slice(1,15);return R.length>=3?R.reduce((a,r)=>a+r.rhr,0)/R.length:(+prof.hr||null)}
function readiness(d){const r=items["r_"+d];if(!r)return null;let s=100;const msgs=[];
  if(r.sonno!=null){s-=[30,18,8,0,0][r.sonno];if(r.sonno<=1)msgs.push(T("m_sleep"))}
  if(r.energia!=null){s-=[20,12,5,0,0][r.energia];if(r.energia<=1)msgs.push(T("m_energy"))}
  if(r.dolori!=null){s-=[0,0,5,12,20][r.dolori];if(r.dolori>=3)msgs.push(T("m_sore"))}
  if(r.dolore!=null)s-=[0,5,10,15,20][r.dolore];
  const b=rhrBase();if(r.rhr&&b){const dv=r.rhr-b;if(dv>=8){s-=18;msgs.push(T("m_rhr",{d:Math.round(dv)}))}else if(dv>=5){s-=10;msgs.push(T("m_rhr",{d:Math.round(dv)}))}}
  const L=loadStats();if(L.acwr&&L.acwr>1.5)s-=10;s=Math.max(5,Math.min(100,Math.round(s)));
  return{score:s,light:s<75,heavy:s<55,pain:r.dolore!=null&&r.dolore>=2,msgs}}
function renderReady(){const r=items["r_"+today()]||{},D=dayDoc(today());
  $("#ready").innerHTML=RQ.map(([k,l,o])=>`<div style="margin:6px 0"><div class="mut">${T(l)}</div><div class="scale">${o.map((x,i)=>`<button data-rk="${k}" data-rv="${i}" class="${r[k]===i?"on":""}">${x}</button>`).join("")}</div></div>`).join("")+
  `<div class="form" style="margin-top:10px"><label>${T("q_rhr")}<input inputmode="numeric" id="rRhr" value="${esc(r.rhr||"")}" placeholder="bpm"></label><label>${T("q_steps")}<input inputmode="numeric" id="rSteps" value="${esc(D.steps||"")}" placeholder="8000"></label></div>`}
$("#ready").addEventListener("click",ev=>{const b=ev.target.closest("[data-rk]");if(!b)return;const id="r_"+today(),o={...(items[id]||{id,kind:"ready",date:today()})};o[b.dataset.rk]=+b.dataset.rv;save(o);renderOggi()});
$("#ready").addEventListener("change",ev=>{if(ev.target.id==="rRhr"){const id="r_"+today(),o={...(items[id]||{id,kind:"ready",date:today()})};o.rhr=num(ev.target.value);save(o);renderOggi()}
  if(ev.target.id==="rSteps"){const D={...dayDoc(today()),steps:num(ev.target.value)};save(D);renderOggi()}});

/* ================= PIANO SETTIMANALE ================= */
const CGRP=t=>t==="crossfit"||t==="hyrox"?"box":t==="calcio"?"calcio":null;
function covered(t,d){const C=ls.get("bc_cal_cover",{}),g=CGRP(t),c=g&&C[g];return!!(c&&d>=c[0]&&d<=c[1])}
function eventOn(d){const o=items["e_"+d];if(o)return o.type;const s=(prof.sports||[]).find(s=>+s.d===wd(d)&&!covered(s.t,d));return s?s.t:null}
function blockInfo(d){const S0=gymS();if(!S0.length)return{w:1,deload:false,block:0};const n=Math.max(0,Math.floor(dayDiff(monday(S0[S0.length-1].date),monday(d))/7)),w=n%5+1;return{w,deload:w===5,block:Math.floor(n/5)}}
const LG=e=>e&&SPORT[e]?SPORT[e][1]:0;
const COMP=e=>e==="calcio"||e==="gara";
function recov(){const a=age(prof),lv=prof.level;return{gap:a<30?1:a<45?2:3,maxRun:Math.max(2,{principiante:2,intermedio:3,avanzato:4}[lv]-(a>=50?1:0)),hours:a<30?48:a<45?60:72,activate:a<40&&lv!=="principiante",fullRest:a>=45||lv==="principiante"}}
function plan(ws){
  const t=today(),D=[...Array(7)].map((_,i)=>add(ws,i)),S0=sessions();
  const done=D.map(d=>S0.filter(s=>s.date===d)),ev=D.map(d=>{const e=eventOn(d);return e==="nessuno"?null:e});
  const gymDone=new Set(done.flat().filter(s=>s.type!=="box"&&s.type!=="cardio").map(s=>s.type));
  let need=PROG.map(s=>s.k).filter(k=>!gymDone.has(k));
  const cand=D.map((d,i)=>i).filter(i=>D[i]>=t&&!ev[i]&&!done[i].some(s=>s.type!=="cardio"));
  if(prof.created&&monday(prof.created)===ws&&!gymS().length){const left=D.filter(d=>d>=t).length;need=need.slice(0,Math.max(1,Math.round(PROG.length*left/7)))}
  const evAt=i=>{const e=i<0||i>6?eventOn(add(ws,i)):ev[i];return e==="nessuno"?null:e};
  const pref=need.map((_,j)=>Math.round(j*6/Math.max(1,PROG.length)));let best=null;const RC=recov();
  function score(asg){let p=0;const hard=D.map((d,i)=>(!!ev[i]&&ev[i]!=="riposo")||done[i].length>0||!!asg[i]);
    for(const [is,k] of Object.entries(asg)){const i=+is,L=sess(k).legs,nx=evAt(i+1),n2=evAt(i+2),pv=evAt(i-1);
      if(L>=2){if(LG(nx)>=2)p+=COMP(nx)?12:9;else if(LG(nx)===1)p+=3;if(LG(n2)>=2)p+=COMP(n2)?5:2;for(let d=1;d<=RC.gap;d++){const e=evAt(i-d);if(LG(e)>=2)p+=(COMP(e)?8:4)*(1-(d-1)/RC.gap)}}
      else if(L===1){if(LG(nx)>=2)p+=nx==="calcio"?6:4;if(LG(pv)>=2)p+=2}else{if(COMP(nx))p+=2;if(COMP(pv))p+=RC.fullRest?3:.5}
      const nk=asg[i+1];if(nk){const L2=sess(nk).legs;if(L>=1&&L2>=1)p+=5;else if(L===0&&L2===0)p+=1.5}
      if(i===6)p+=1.2;p+=Math.abs(i-pref[need.indexOf(k)])*.12}
    let run=0;for(const h of hard){run=h?run+1:0;if(run>RC.maxRun)p+=4}if(hard.filter(Boolean).length>=7)p+=6;return p}
  function rec(k,used,asg){if(k===need.length){const s=score(asg);if(!best||s<best.s)best={s,asg:{...asg}};return}
    for(const i of cand){if(used.has(i))continue;used.add(i);asg[i]=need[k];rec(k+1,used,asg);delete asg[i];used.delete(i)}
    if(cand.length-used.size<need.length-k)rec(k+1,used,asg)}
  rec(0,new Set(),{});const asg=best?best.asg:{},skip=need.filter(k=>!Object.values(asg).includes(k));
  const CP=cardioPlan(D[0]),cdone=S0.filter(s=>s.type==="cardio"&&s.date>=D[0]&&s.date<=D[6]).length;let cq=CP.list.slice(Math.min(cdone,CP.list.length));
  const R=D.map((d,i)=>{
    const dn=done[i].filter(s=>s.type!=="cardio"),dc=done[i].filter(s=>s.type==="cardio");
    if(dn.length){const s=dn[0];return{d,kind:"done",lab:s.type==="box"?(SPORT[s.box.t]?SPORT[s.box.t][0]:"•"):s.type,full:s.type==="box"?SN(s.box.t):T("sheet")+" "+s.type,why:T("done")}}
    if(d<t)return dc.length?{d,kind:"done",lab:"C",full:T("cardio"),why:T("done")}:{d,kind:"past",lab:"–",why:T("rest")};
    if(ev[i]){const e=ev[i],eo=items["e_"+d];return{d,kind:"ev",ev:e,lab:(SPORT[e]||["IMP"])[0],full:SN(e)+(eo&&eo.title?" · "+(eo.time?eo.time+" · ":"")+eo.title:""),why:COMP(e)?T("why_match"):e==="riposo"?T("why_busy"):T("why_sport",{s:SN(e)})}}
    if(asg[i]){const k=asg[i],s=sess(k),nx=evAt(i+1),pv=evAt(i-1);let why=s.legs>=2?T("why_legs"):s.legs===1?T("why_full"):T("why_upper");
      if(s.legs===0&&COMP(nx))why=T("why_upper_pre");if(s.legs===0&&COMP(pv))why=T("why_upper_post");return{d,kind:"gym",k,lab:k,why}}
    if(COMP(evAt(i+1)))return RC.activate?{d,kind:"pre",lab:"ATT",why:T("why_activate",{s:SN(evAt(i+1)).toLowerCase()})}:{d,kind:"rest",lab:"R",why:T("why_pre_rest",{s:SN(evAt(i+1)).toLowerCase()})};
    if(LG(evAt(i-1))>=2&&!dc.length)return RC.fullRest?{d,kind:"rest",lab:"R",why:T("why_post_rest",{h:RC.hours})}:{d,kind:"post",lab:"REC",why:T("why_post_active",{h:RC.hours})};
    if(dc.length)return{d,kind:"done",lab:"C",full:T("cardio"),why:T("done")};
    if(cq.length&&LG(evAt(i+1))<2&&!COMP(evAt(i+1))){const c=cq.shift();return{d,kind:"z2",ct:c.t,lab:c.t==="int"?"INT":c.t==="long"?"LNG":"Z2",why:c.desc}}
    return{d,kind:"rest",lab:"R",why:LG(evAt(i+1))>=2?T("why_rest_pre",{s:SN(evAt(i+1)).toLowerCase()}):T("why_rest")}});
  if(cq.length){const g=R.filter(x=>x.kind==="gym"&&x.d>=t);cq.forEach((c,j)=>{const x=g[g.length-1-j];if(x)x.why+=" "+T("cp_after",{m:Math.min(25,c.min)})})}
  R.skip=skip;return R}

/* ================= PIANO CARDIO ================= */
const CARDIO_SP=["calcio","hyrox","crossfit","corsa","bici","nuoto","padel","gara"];
function cardioPlan(d){d=d||today();const sp=(prof.sports||[]).filter(s=>CARDIO_SP.includes(s.t)).length,g=prof.goal,bl=blockInfo(d),w=bl.deload?0:bl.w,beg=prof.level==="principiante",Z=hrZones(prof);
  const want={dimagrire:3,definizione:2,salute:3,performance:2,massa:1,forza:1}[g]+((prof.focus||[]).includes("fianchi")&&g!=="massa"&&g!=="forza"?1:0),n=Math.max(0,want-sp-((g==="massa"||g==="forza")&&sp>=1?1:0));
  if(!n)return{optional:true,sp,list:[]};
  const base=(beg?20:30)+Math.min(3,Math.max(0,w-1))*5,L=[];
  for(let i=0;i<n;i++){
    if(i===0&&g==="performance"&&!beg)L.push({t:"int",min:35,desc:T("cp_int",{n:[4,5,6,5][Math.max(0,w-1)]||4,m:w===4?4:3,z:Z.b[3]})});
    else if(i===2&&g==="dimagrire")L.push({t:"long",min:base+20,desc:T("cp_long",{m:base+20,a:Z.z2[0],b:Z.z2[1]})});
    else L.push({t:"z2",min:bl.deload?Math.max(20,base-10):base,desc:T("cp_z2",{m:bl.deload?Math.max(20,base-10):base,a:Z.z2[0],b:Z.z2[1]})})}
  return{optional:false,sp,list:L}}

/* ================= PROTOCOLLO PARTITA ================= */
function renderProto(){const t=today(),y=eventOn(add(t,-1)),n=eventOn(t),tm=eventOn(add(t,1)),c=$("#protoCard");let k=null;
  if(COMP(n))k="pm_day";else if(COMP(tm))k="pm_pre";else if(LG(y)>=2)k="pm_post";
  if(!k){c.style.display="none";return}c.style.display="block";$("#protoTitle").textContent=T(k);
  $("#proto").innerHTML=T(k+"_l").split("|").map(x=>`<li>${esc(x)}</li>`).join("")}

/* ================= INSIGHTS ================= */
function insights(){const out=[],B=bios().slice().reverse(),kc=nutrition(prof,lastW()).kcal,g=prof.goal,W=B.filter(b=>b.peso!=null);
  if(W.length>=2){const last=W[W.length-1],ref=W.filter(b=>dayDiff(b.date,last.date)>=10&&dayDiff(b.date,last.date)<=35).pop()||W[0],days=dayDiff(ref.date,last.date);
    if(days>=7){const r=(last.peso-ref.peso)/days*7,rs=fmt(r,2);
      if(g==="dimagrire"||g==="definizione")out.push(r>-0.25?[T("in_slow",{r:rs,k:kc-175}),"w"]:r<-1?[T("in_fast",{r:fmt(-r,2),k:kc+175}),"w"]:[T("in_ok",{r:rs}),"g"]);
      else if(g==="massa")out.push(r<0.1?[T("in_m_slow",{r:rs,k:kc+200}),"w"]:r>0.5?[T("in_m_fast",{r:rs,k:kc-150}),"w"]:[T("in_m_ok",{r:rs}),"g"]);
      else out.push([T("in_w",{r:rs}),Math.abs(r)<0.3?"g":"w"])}
    out.push([T("in_from",{a:fmt(W[0].peso),b:fmt(last.peso),d:fdate(W[0].date)}),""])}else out.push([T("in_noweight"),""]);
  const V=B.filter(b=>b.vita!=null);if(V.length>=2){const dv=V[V.length-1].vita-V[0].vita;out.push([T("in_waist",{d:(dv>0?"+":"")+fmt(dv)}),dv<0?"g":""])}
  const mains=[...new Set(PROG.flatMap(s=>s.ex.filter(e=>e.s>=4||e.bar).map(e=>e.id)))].slice(0,4);
  for(const id of mains){const pts=gymS().slice().reverse().map(s=>(s.ex||[]).find(e=>exId(e)===id)).filter(Boolean).map(bestE1);
    if(pts.length>=2&&pts[0]>0){const d=(pts[pts.length-1]-pts[0])/pts[0]*100;out.push([T("in_1rm",{n:XN(id),v:fmt(pts[pts.length-1]),d:(d>=0?"+":"")+fmt(d)}),d>=0?"g":"w"])}
    if(pts.length>=4){const l=pts.slice(-4);if(l[3]<=l[0]&&l[2]<=l[0])out.push([T("in_stall",{n:XN(id)}),"w"])}}
  const n7=sessions().filter(s=>dayDiff(s.date,today())<7&&dayDiff(s.date,today())>=0).length,tgt=PROG.length+(prof.sports||[]).filter(s=>+s.d>=0).length;
  out.push([T("in_7d",{n:n7,t:tgt}),n7>=tgt-1?"g":""]);
  const St=all("day").filter(d=>d.steps&&dayDiff(d.date,today())<7).map(d=>d.steps);if(St.length>=3){const a=St.reduce((x,y)=>x+y,0)/St.length;out.push([T(a<7000?"in_steps_low":"in_steps",{n:Math.round(a).toLocaleString()}),a<7000?"w":"g"])}
  const Sl=all("ready").filter(r=>r.sonno!=null).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);if(Sl.length>=2&&Sl.slice(0,2).every(r=>r.sonno<=1))out.push([T("in_sleep"),"w"]);
  const G=all("ready").filter(r=>r.dolore!=null).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);if(G.length>=3&&G.every(r=>r.dolore>=2))out.push([T("in_pain"),"w"]);
  return out}

/* ================= OGGI ================= */
function ring(sc){const c=sc>=75?"var(--ok)":sc>=55?"var(--warn)":"var(--bad)",C=2*Math.PI*36;return`<div class="ring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="8"/><circle cx="42" cy="42" r="36" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C*sc/100} ${C}"/></svg><b>${sc}</b><small>${T(sc>=75?"r_ready":sc>=55?"r_mod":"r_rec")}</small></div>`}
function renderOggi(){const cc=$("#coachCard"),ck=lang+PROG.length+(prof.updated||"")+AI.mode+inApp();if(cc.dataset.l!==ck){renderCoach();cc.dataset.l=ck}const t=today(),P7=plan(monday(t)),td=P7.find(x=>x.d===t),R=readiness(t),bl=blockInfo(t);
  let h=`<div><div class="k">${T("today")} · ${DN()[wd(t)]} ${fdate(t)} · ${T("block")} ${bl.w}/5 · ${T("ph_"+phaseFor(bl))}${bl.deload?" ("+T("deload")+")":""}</div>`;
  if(draft)h+=`<div class="big">${T("in_progress")}</div><p class="why">${T("sheet")} ${draft.type} · ${draft.start}</p><button class="pri" data-go="pesi">${T("resume")}</button>`;
  else if(td.kind==="gym"&&R&&(R.score<45||(loadStats().acwr||0)>1.5))h+=`<div class="big">${T("ov_title")}</div><p class="why">${esc(T("ov_why",{s:R.score}))}</p><div class="row"><button class="pri" data-go="cardio">${T("ov_active")}</button><button data-start="${td.k}">${T("ov_anyway")}</button></div>`;
  else if(td.kind==="pre"||td.kind==="post")h+=`<div class="big">${T(td.kind==="pre"?"k_pre":"k_post")}</div><p class="why">${esc(td.why)}</p>`;
  else if(td.kind==="gym")h+=`<div class="big">${T("sheet")} ${td.k} · ${esc(sessName(td.k))}</div><p class="why">${esc(td.why)}</p><div class="row"><button class="pri" data-start="${td.k}">${T("start")}</button><button data-go="pesi">${T("choose_other")}</button></div>`;
  else if(td.kind==="ev"&&td.ev!=="riposo")h+=`<div class="big">${esc(td.full)}</div><p class="why">${esc(td.why)}</p><button class="pri" data-box="${td.ev}">${T("log_after")}</button>`;
  else if(td.kind==="done")h+=`<div class="big">${T("done")}: ${esc(td.full)}</div><p class="why">${T("recover_tip")}</p>`;
  else h+=`<div class="big">${td.kind==="z2"?T("zone2"):T("rest")}</div><p class="why">${esc(td.why)}</p>`+(td.kind==="z2"?`<button class="pri" data-go="cardio">${T("go_cardio")}</button>`:"");
  h+=`</div>`+(R?ring(R.score):"");$("#hero").innerHTML=h;
  const f=[];if(prof.health)f.push(T("health_flag"));if(P7.skip.length)f.push(T("f_skip",{k:P7.skip.join(", ")}));if(bl.deload)f.push(T("f_deload"));
  if(R&&td.kind==="gym"){if(R.heavy)f.push(T("f_heavy",{m:R.msgs.join(", ")||T("m_low")}));else if(R.light)f.push(T("f_light",{m:R.msgs.join(", ")||T("m_low")}))}
  if(R&&R.pain)f.push(T("f_pain"));if(!items["r_"+t])f.push(T("f_checkin"));
  $("#flags").innerHTML=f.map(x=>`<div class="flag">${esc(x)}</div>`).join("");
  renderReady();renderWx();renderFuel();renderLoad();renderWeek();renderProto();
  $("#ins").innerHTML=insights().map(([x,c])=>`<li class="${c}">${esc(x)}</li>`).join("");
  const n=nutrition(prof,lastW()),hz=hrZones(prof);
  $("#prof").innerHTML=`<div><small>${T("goal")}</small><span class="num">${T("g_"+prof.goal)}</span></div><div><small>${T("level")}</small><span class="num">${T("l_"+prof.level)}</span></div>
   <div><small>${T("kcal_day")}</small><span class="num">~${n.kcal}</span></div><div><small>${T("protein")}</small><span class="num">${n.prot} g</span></div>
   <div><small>${T("hr_z2")}</small><span class="num">${hz.z2[0]}-${hz.z2[1]}</span></div><div><small>${T("gym_sessions")}</small><span class="num">${PROG.length}/${T("wk")}</span></div>`;
  $("#profNote").textContent=T("kcal_note")+((prof.inj||[]).length?" "+T("adapted_for",{l:prof.inj.map(i=>i==="altro"?(prof.injOther||T("i_altro")):T("i_"+i).toLowerCase()).join(", ")}):"")}
function renderWx(){$("#wxLoc").textContent=prof.loc?prof.loc.name:T("wx_set");
  if(!prof.loc){$("#wx").innerHTML=`<p class="mut" style="margin:0">${T("wx_intro")}</p>`;return}
  if(!WX||!WX.c){$("#wx").innerHTML=`<p class="mut" style="margin:0">${T("wx_loading")}</p>`;wxFetch();return}
  const c=WX.c,d=WX.d||{},uv=d.uv_index_max?d.uv_index_max[0]:null,uvl=uv==null?0:uv<3?1:uv<6?2:uv<8?3:uv<11?4:5,hm=s=>s?s.slice(11,16):"–",sh=d.sunshine_duration?d.sunshine_duration[0]/3600:null;
  $("#wx").innerHTML=`<div class="wx"><span class="t">${Math.round(c.temperature_2m)}°</span><div><b>${wxText(c.weather_code)}</b><div class="mut">${T("wx_feels")} ${Math.round(c.apparent_temperature)}°${d.temperature_2m_min?" · min "+Math.round(d.temperature_2m_min[0])+"° / max "+Math.round(d.temperature_2m_max[0])+"°":""}</div></div></div>
   <div class="wxg"><div><small>💧 ${T("wx_hum")}</small><b>${c.relative_humidity_2m}%</b><i>${T(c.relative_humidity_2m>=75?"hum_hi":c.relative_humidity_2m<=30?"hum_lo":"hum_ok")}</i></div>
   <div><small>☀️ ${T("wx_sun")}</small><b>${sh==null?"–":fmt(sh,1)+" h"}</b><i>${hm(d.sunrise&&d.sunrise[0])} → ${hm(d.sunset&&d.sunset[0])}</i></div>
   <div><small>🌧 ${T("wx_prec")}</small><b>${d.precipitation_probability_max?d.precipitation_probability_max[0]:0}%</b><i>${fmt(d.precipitation_sum?d.precipitation_sum[0]:0)} mm</i></div>
   <div><small>🕶 ${T("wx_uv")}</small><b class="uv${uvl}">${uv==null?"–":fmt(uv,0)}</b><i>${uv==null?"":T("uv_"+uvl)}</i></div>
   <div><small>💨 ${T("wx_wind")}</small><b>${Math.round(c.wind_speed_10m)}</b><i>km/h</i></div>
   <div><small>🌡 ${T("wx_feels")}</small><b>${Math.round(c.apparent_temperature)}°</b><i>${Math.round(c.temperature_2m)}° ${T("wx_real")}</i></div></div>
   <ul class="ins" style="margin-top:8px">${wxAdvice().map(([x,cl])=>`<li class="${cl}">${esc(x)}</li>`).join("")}</ul>`;wxFetch()}
function renderWeek(){const P7=plan(wk),t=today();$("#wkTitle").textContent=wk===monday(t)?T("this_week"):T("week_from",{d:fdate(wk)});$("#wkToday").classList.toggle("pri",wk!==monday(t));
  $("#week").innerHTML=P7.map((x,i)=>`<button class="day ${x.d===t?"today":""} ${x.d<t?"past":""} ${x.kind}" data-day="${x.d}"><small>${DN()[i]} ${+x.d.slice(8)}</small><b>${esc(x.lab)}</b><i>${x.kind==="gym"?esc(sessName(x.k).split(" ")[0]):x.kind==="ev"?esc(x.full):x.kind==="z2"?"cardio":x.kind==="done"?"✓":x.kind==="pre"?T("d_pre"):x.kind==="post"?T("d_post"):""}</i></button>`).join("");
  if(selDay){const x=P7.find(p=>p.d===selDay);if(!x){selDay=null;$("#dayEd").innerHTML="";return}const cu=items["e_"+selDay]?items["e_"+selDay].type:"";
    $("#dayEd").innerHTML=`<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px"><b>${DN()[wd(selDay)]} ${fdate(selDay)}</b><p class="mut" style="margin:2px 0 8px">${esc(x.why)}</p><div class="row">${Object.keys(SPORT).map(k=>`<button data-ev="${k}" class="${cu===k?"pri":""}">${SN(k)}</button>`).join("")}<button data-ev="nessuno" class="${cu==="nessuno"?"pri":""}">${T("no_event")}</button>${cu?`<button data-ev="">${T("default")}</button>`:""}</div>${x.kind==="gym"&&selDay>=t?`<button class="pri" data-start="${x.k}" style="margin-top:8px">${T("start")} ${T("sheet")} ${x.k}</button>`:""}</div>`}else $("#dayEd").innerHTML=""}
$("#v-oggi").addEventListener("click",async ev=>{const b=ev.target.closest("button");if(!b||b.closest("#wx")||b.closest("#fuel")||b.closest("#ready"))return;
  if(b.dataset.day){selDay=selDay===b.dataset.day?null:b.dataset.day;renderWeek();return}
  if(b.dataset.ev!==undefined){const id="e_"+selDay;if(b.dataset.ev)save({id,kind:"event",date:selDay,type:b.dataset.ev});else del(id);renderOggi();toast(T("plan_upd"));return}
  if(b.dataset.start){startSession(b.dataset.start);go("pesi");return}
  if(b.dataset.go){go(b.dataset.go);return}
  if(b.dataset.box){go("pesi");setTimeout(()=>{const s=$("#bxT");if(s){s.value=b.dataset.box;s.scrollIntoView({block:"center"})}},0);return}
  if(b.id==="wkToday"){wk=monday(today());selDay=today();renderWeek();return}if(b.id==="wkPrev"){wk=add(wk,-7);selDay=null;renderWeek()}if(b.id==="wkNext"){wk=add(wk,7);selDay=null;renderWeek()}
  if(b.id==="editProf")startSetup();if(b.id==="openProf2")openProfile();
});

/* ================= PESI ================= */
/* ================= PERIODIZZAZIONE ================= */
function phaseFor(bl){const a=age(prof),L=prof.level,g=prof.goal,heavy=a>=35||g==="forza"?"wave":"topset",b=bl.block;
  let ph;if(L==="principiante")ph=b===0?"adapt":b===1?"base":(b%2===0?"pyramid":"base");
  else if(L==="intermedio")ph=b===0?(bl.w===1&&gymS().length<3?"adapt":"base"):["pyramid",heavy,"base"][(b-1)%3];
  else ph=["base",heavy,"pyramid"][b%3];
  if(g==="salute"&&(ph==="wave"||ph==="topset"))ph="pyramid";return ph}
const WEEK_RIR=[1,.5,0,-.5,0];
function e1For(e){const L=lastFor(e.id);return L&&bestE1(L)>0?bestE1(L):est1RM(e.id)}
function schemeFor(e,bl,mode,ph){const kgAt=(m,r,rir)=>rnd(m/(1+(r+rir)/30),e),fx=v=>String(v).replace(".",","),m=e1For(e),wr=WEEK_RIR[bl.w-1]||0;
  const rirS=x=>{const v=Math.max(0,rirN(e.rir)+x);return fmt(v,1)};
  if(mode==="deload"){const rc=recommend(e,"normal");return{lab:T("sch_deload"),sets:Array.from({length:Math.ceil(e.s/2)},()=>({tr:e.hi,kg:rc.kg})),rir:"3-4",why:T("sch_deload_d")}}
  if(ph==="adapt"&&!e.timed){const n=e.role==="A"?2:prof.level==="principiante"?2:3,kg=m&&e.inc?kgAt(m*.9,15,4):null;return{lab:T("sch_adapt"),sets:Array.from({length:n},()=>({tr:15,kg})),rir:"3-4",why:T("sch_adapt_d")}}
  if(e.role==="M"&&e.inc&&m&&!e.timed&&ph!=="base"){let sets,why;
    if(ph==="pyramid"){const R=e.s>=4?[12,10,8,6]:[12,10,8];sets=R.map(r=>({tr:r,kg:kgAt(m,r,2)}));why=T("sch_pyr_d")}
    else if(ph==="wave"){sets=[8,6,4].map(r=>({tr:r,kg:kgAt(m,r,2.5)})).concat([8,6,4].map(r=>({tr:r,kg:kgAt(m,r,1.5)})));why=T("sch_wave_d")}
    else{const top=kgAt(m,e.lo,1);sets=[{tr:e.lo,kg:top}].concat(Array.from({length:Math.max(2,e.s-1)},()=>({tr:e.lo+2,kg:rnd(top*.88,e)})));why=T("sch_top_d")}
    if(mode==="heavy"||mode==="light"){sets=sets.slice(0,Math.max(2,sets.length-1));if(mode==="heavy")sets.forEach(s=>s.kg=rnd(s.kg*.92,e))}
    return{lab:T("sch_"+ph),sets,rir:ph==="wave"?"2→1":"1-2",why}}
  const rc=recommend(e,mode);let n=e.s+(e.role==="A"&&bl.w>=3&&prof.level!=="principiante"?1:0);if(mode!=="normal")n=Math.max(2,n-1);
  return{lab:T("sch_base"),sets:Array.from({length:n},()=>({tr:e.hi,kg:rc.kg})),rir:rirS(wr),why:rc.why,cls:rc.cls}}
function startSession(k){const R=readiness(today()),bl=blockInfo(today()),mode=bl.deload?"deload":R&&R.heavy?"heavy":R&&R.light?"light":"normal";
  draft={id:"s_"+Date.now(),kind:"session",type:k,mode,date:today(),start:new Date().toTimeString().slice(0,5),t0:Date.now(),
    ph:phaseFor(bl),ex:sess(k).ex.map(e=>{const sc=schemeFor(e,bl,mode,phaseFor(bl));
      return{id:e.id,sc,rec:{kg:sc.sets[0].kg,why:sc.why,cls:sc.cls||""},sets:sc.sets.map(s=>({kg:s.kg==null?"":String(s.kg).replace(".",","),tr:s.tr,r:"",done:false}))}})};
  ls.set("bc_draft",draft);renderPesi()}
function hintFor(id){const sp=spec(id);if(!sp)return["",""];const L=lastFor(id);if(!L)return["",""];
  return[T("last_time")+": "+L.sets.map(t=>fmt(num(t.kg))+"×"+(t.r||"?")).join(", "),""]}
function warmup(k){const s=sess(k),c=WX&&WX.c?WX.c.apparent_temperature:null,cold=c!=null&&c<10,a=age(prof),m=(cold?12:8)+(a>=40?2:0),L=[];
  L.push(T("wu_cardio",{m:Math.round(m*0.5)}));L.push(T(s.legs>=1?"wu_legs":"wu_upper"));
  for(const j of prof.inj||[])if(j==="altro")L.push(T("wu_altro",{x:prof.injOther||""}));else L.push(T("wu_"+j));
  L.push(T("wu_ramp"));return{m,cold,L}}
function renderPesi(){const v=$("#v-pesi");
  if(!draft){const bl=blockInfo(today()),ph=phaseFor(bl),EV=ls.get("bc_evo",{log:[]});
    v.innerHTML=`<div class="card phase"><div class="mut">${T("block_n",{b:bl.block+1,w:bl.w})}</div>${(prof.focus||[]).length?`<div class="fcl">🎯 ${T("fc_prio")}: <b>${prof.focus.map(f=>T("f_"+f)).join(", ")}</b> · <a href="#" data-go="bodycheck">${T("fc_edit")}</a></div>`:`<div class="fcl"><a href="#" data-go="bodycheck">🎯 ${T("fc_add")}</a></div>`}<h3>${T("ph_"+ph)}</h3><p style="margin:0 0 6px">${T("phd_"+ph)}</p><p class="mut" style="margin:0">${bl.deload?T("ph_week_deload"):T("ph_week",{w:bl.w,r:["+1","+0,5","0","−0,5"][bl.w-1]||"0"})}</p>${EV.log.length?`<details class="why"><summary>${T("evo_t")}</summary>${EV.log.slice(-6).reverse().map(x=>`<p>${esc(x)}</p>`).join("")}</details>`:""}</div><h2>${T("choose_session")}</h2><div class="pick">`+PROG.map(s=>`<button class="pk" data-start="${s.k}"><span><b>${T("sheet")} ${s.k} · ${esc(T("t_"+s.tk))}</b><span class="mut">${s.ex.length} ${T("exercises")} · ${T(s.legs>=2?"legs":s.legs?"full":"upper")}</span></span><span class="tag">${s.k}</span></button>`).join("")+
    `</div><h2>${T("sport_log")}</h2><form class="form card" id="boxF"><label>${T("type")}<select id="bxT">${Object.keys(SPORT).filter(k=>k!=="riposo").map(k=>`<option value="${k}">${SN(k)}</option>`).join("")}</select></label><label>${T("duration")} (min)<input inputmode="numeric" id="bxM" placeholder="60"></label><label>${T("effort")}<input inputmode="numeric" id="bxR" placeholder="7"></label><label>${T("notes")}<input id="bxN"></label><button class="pri full">${T("save")}</button></form><p class="mut">${T("cardio_hint")}</p>`;return}
  const ML={deload:"m_deload",heavy:"m_heavy",light:"m_light",normal:""},W=warmup(draft.type);
  v.innerHTML=`<div class="card sess"><div><div class="mut">${T("sheet")} ${draft.type} · ${esc(sessName(draft.type))}</div><div class="clock" id="clock">0:00</div>${ML[draft.mode]?`<div class="mut w">${T(ML[draft.mode])}</div>`:""}</div><div class="row"><button id="cancel">${T("cancel")}</button><button class="pri" id="finish">${T("finish")}</button></div></div>
  <details class="hs wu"><summary><span class="badge">↑</span><span class="grow"><b>${T("warmup")} · ${W.m} min</b><br><span class="mut">${W.cold?T("wu_cold"):T("wu_std")}</span></span></summary><div class="body"><ol>${W.L.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div></details>`+
  draft.ex.map((e,i)=>{const sp=spec(e.id)||{s:3,lo:8,hi:12,rir:"2",rest:90,inc:2},[h,cl]=hintFor(e.id),kg=num(e.sets[0]&&e.sets[0].kg);
    const rr=draft.mode==="deload"?"3-4":draft.mode==="heavy"?"+1":sp.rir,u=sp.timed?"s":T("reps");
    const wu=i===0&&sp.bar&&kg?`<div class="hint">${T("ramp")}: 20×10, ${fmt(Math.round(kg*.5/2.5)*2.5)}×8, ${fmt(Math.round(kg*.7/2.5)*2.5)}×4, ${fmt(Math.round(kg*.85/2.5)*2.5)}×2</div>`:"";
    return `<div class="card"><div class="exh"><b>${(PROG.flatMap(s=>s.ex).find(x=>x.id===e.id)||{}).focus?"🎯 ":""}${esc(XN(e.id))}</b><span class="tgt">${e.sc?esc(e.sc.lab):e.sets.length+"×"+sp.hi} · RIR ${e.sc?e.sc.rir:rr}</span></div><div class="rec ${e.rec&&e.rec.cls||""}"><b>${T("rec_t")}: ${e.sc?e.sc.sets.map(s=>(s.kg!=null?fmt(s.kg):"")+(s.kg!=null?"×":"")+s.tr).join(" · ")+(sp.timed?" s":"")+(PERHAND.has(e.id)&&e.sc.sets[0].kg!=null?" ("+T("per_hand")+")":""):""}</b><span>${esc(e.rec?e.rec.why:"")}</span></div><div class="hint ${cl}">${esc(h)}${h?" · ":""}${T("rest_t")} ${mmss(sp.rest)}${sp.bar&&kg?" · "+plates(kg):""}</div>
<details class="guide"><summary>${T("how_to")}</summary>${illHTML(e.id,T)}<ol>${T("h_"+(ILLID[e.id]||"plank")).split("|").map(x=>`<li>${esc(x)}</li>`).join("")}</ol><p class="mut"><b>${T("mistake")}:</b> ${esc(T("x_"+(ILLID[e.id]||"plank")))}</p><div class="lbl2">${T("eq_title")}</div>${eqHTML(e.id,lang,LI,T)}<a class="vid" href="${ytURL(XN(e.id)+" "+T("yt_q"))}" target="_blank" rel="noopener">▶ ${T("video")}</a></details>${wu}${sp.grip&&(prof.inj||[]).some(j=>j==="gomito"||j==="polso")?`<div class="hint w">${T("straps")}</div>`:""}<div class="lbl"><span>#</span><span>kg</span><span>${u}</span><span></span></div>`+
    e.sets.map((t,j)=>`<div class="set ${t.done?"done":""}"><span class="n">${j+1}</span><input inputmode="decimal" data-i="${i}" data-j="${j}" data-f="kg" value="${esc(t.kg)}" placeholder="${sp.inc===0?T("load_opt"):"kg"}" aria-label="kg ${j+1}"><input inputmode="numeric" data-i="${i}" data-j="${j}" data-f="r" value="${esc(t.r)}" placeholder="${t.tr||sp.hi}" aria-label="${u} ${j+1}"><button class="chk" data-i="${i}" data-j="${j}" aria-label="✓">✓</button></div>`).join("")+
    `<div class="row" style="margin-top:8px"><button data-add="${i}">+ ${T("set")}</button></div></div>`}).join("")+
  `<div class="form card"><label>${T("session_rpe")}<input inputmode="numeric" id="srpe" value="${esc(draft.rpe||"")}" placeholder="7"></label><label class="full">${T("notes")}<textarea id="note" rows="2">${esc(draft.note||"")}</textarea></label></div>`;tick()}
$("#v-pesi").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.start){startSession(b.dataset.start);window.scrollTo(0,0);return}
  if(b.classList.contains("chk")){const i=+b.dataset.i,j=+b.dataset.j,t=draft.ex[i].sets[j],sp=spec(draft.ex[i].id)||{hi:10,rest:90};
    if(!t.r)t.r=String(t.tr||sp.hi);t.done=!t.done;ls.set("bc_draft",draft);b.parentElement.classList.toggle("done",t.done);b.parentElement.querySelector('[data-f="r"]').value=t.r;if(t.done)startTimer(sp.rest);return}
  if(b.dataset.add){const e=draft.ex[+b.dataset.add],l=e.sets[e.sets.length-1];e.sets.push({kg:l?l.kg:"",r:"",done:false});ls.set("bc_draft",draft);renderPesi();return}
  if(b.id==="cancel"){if(b.dataset.sure){draft=null;ls.set("bc_draft",null);stopTimer();renderPesi()}else{b.dataset.sure=1;b.textContent=T("sure")}return}
  if(b.id==="finish"){const n=draft.ex.reduce((a,e)=>a+e.sets.filter(t=>t.done).length,0);if(!n&&!b.dataset.sure){b.dataset.sure=1;b.textContent=T("save_empty");return}
    const o={...draft,end:new Date().toTimeString().slice(0,5),dur:Math.round((Date.now()-draft.t0)/60000),rpe:num(draft.rpe)||7};delete o.t0;
    o.ex=o.ex.map(e=>({id:e.id,sets:e.sets.filter(t=>t.done).map(t=>({kg:t.kg,r:t.r}))})).filter(e=>e.sets.length);
    const prs=o.ex.filter(e=>{const b1=bestE1(e);if(!b1)return false;const prev=gymS().flatMap(s=>(s.ex||[]).filter(x=>exId(x)===e.id)).map(bestE1);return prev.length&&b1>Math.max(...prev)}).map(e=>XN(e.id));
    save(o);draft=null;ls.set("bc_draft",null);stopTimer();renderPesi();toast(prs.length?T("new_pr",{n:prs.join(", ")}):T("saved"))}});
$("#v-pesi").addEventListener("input",ev=>{const t=ev.target;if(!draft)return;if(t.id==="note"){draft.note=t.value}else if(t.id==="srpe"){draft.rpe=t.value}else if(t.dataset.f){draft.ex[+t.dataset.i].sets[+t.dataset.j][t.dataset.f]=t.value}ls.set("bc_draft",draft)});
$("#v-pesi").addEventListener("submit",ev=>{if(ev.target.id!=="boxF")return;ev.preventDefault();
  save({id:"s_"+Date.now(),kind:"session",type:"box",date:today(),start:new Date().toTimeString().slice(0,5),dur:num($("#bxM").value)||60,box:{t:$("#bxT").value,rpe:num($("#bxR").value)||7,note:$("#bxN").value}});renderPesi();toast(T("saved"))});
function tick(){const c=$("#clock");if(c&&draft)c.textContent=mmss((Date.now()-draft.t0)/1000)}

/* ================= TIMER ================= */
let tEnd=0,tBeeped=false,actx=null;
function beep(){try{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+.4)}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
function startTimer(sec){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(e){}tEnd=Date.now()+sec*1000;tBeeped=false;$("#timer").classList.add("on");tTick()}
function stopTimer(){tEnd=0;$("#timer").classList.remove("on","over")}
function tTick(){if(!tEnd)return;const left=(tEnd-Date.now())/1000,el=$("#timer");
  if(left<=0){el.classList.add("over");$("#tNum").textContent="+"+mmss(-left);$("#tLbl").textContent=T("go_next");if(!tBeeped){tBeeped=true;beep()}}else{el.classList.remove("over");$("#tNum").textContent=mmss(left);$("#tLbl").textContent=T("rest_t")}}
$("#tPlus").onclick=()=>{tEnd+=15000;tBeeped=false;tTick()};$("#tMinus").onclick=()=>{tEnd-=15000;tTick()};$("#tStop").onclick=stopTimer;

/* ================= CARDIO ================= */
let live=null;
const ctName=k=>T("ct_"+k);
function paceStr(s){const u=CTYPE[s.ct]?CTYPE[s.ct][0]:"km";if(!s.km||!s.sec)return"–";
  if(u==="km")return mmss(s.sec/s.km)+" /km";if(u==="500")return mmss(s.sec/(s.km*2))+" /500m";if(u==="100")return mmss(s.sec/(s.km*10))+" /100m";return fmt(s.km/(s.sec/3600))+" km/h"}
const speed=s=>s.km&&s.sec?s.km/(s.sec/3600):null;
function cardioAdvice(){const C=cardioS(),out=[],t=today(),Z=hrZones(prof),g=prof.goal;
  const r14=C.filter(s=>dayDiff(s.date,t)<14);let zm=[0,0,0,0,0,0];
  r14.forEach(s=>{if(s.zt)s.zt.forEach((m,i)=>zm[i+1]+=m/60);else if(s.zone)zm[s.zone]+=(s.sec||0)/60});
  const tot=zm.reduce((a,b)=>a+b,0),easy=(zm[1]+zm[2])/(tot||1);
  if(tot>=60){if(easy<0.7)out.push([T("ca_polar",{p:Math.round(easy*100)}),"w"]);else out.push([T("ca_polar_ok",{p:Math.round(easy*100)}),"g"])}
  const wkm=w=>C.filter(s=>s.date>=w&&s.date<add(w,7)).reduce((a,s)=>a+(s.km||0),0),m=monday(t),k1=wkm(m),k0=wkm(add(m,-7));
  if(k0>0&&k1>k0*1.15)out.push([T("ca_10pct",{a:fmt(k0),b:fmt(k1)}),"w"]);
  const runs=C.filter(s=>s.ct==="run"&&s.km&&s.sec&&s.hr&&zoneOf(s.hr,Z)<=2).sort((a,b)=>a.date.localeCompare(b.date));
  if(runs.length>=3){const ef=s=>(s.km*1000/(s.sec/60))/s.hr,a=ef(runs[0]),b=ef(runs[runs.length-1]);out.push([T(b>=a?"ca_eff_up":"ca_eff_down",{d:fmt((b-a)/a*100)}),b>=a?"g":"w"])}
  if(!C.some(s=>dayDiff(s.date,t)<7&&(s.zone||zoneOf(s.hr,Z))<=2)&&["dimagrire","definizione","salute","performance"].includes(g))out.push([T("ca_need_z2",{a:Z.z2[0],b:Z.z2[1]}),""]);
  const longest=C.filter(s=>s.ct==="run"||s.ct==="tread").sort((a,b)=>(b.km||0)-(a.km||0))[0];
  out.push([T("ca_next_"+(g==="performance"||g==="forza"?"perf":g==="massa"?"mass":"base"),{a:Z.z2[0],b:Z.z2[1],z4:Z.b[3],k:longest&&longest.km?fmt(longest.km*1.1):"5"}),""]);
  return out}
function cardioPB(){const C=cardioS(),R=C.filter(s=>(s.ct==="run"||s.ct==="tread")&&s.km&&s.sec),o=[];
  const p5=R.filter(s=>s.km>=5).sort((a,b)=>a.sec/a.km-b.sec/b.km)[0];if(p5)o.push([T("pb_pace5"),mmss(p5.sec/p5.km)+" /km",p5.date]);
  const lg=R.sort((a,b)=>b.km-a.km)[0];if(lg)o.push([T("pb_long"),fmt(lg.km)+" km",lg.date]);
  const B=C.filter(s=>(s.ct==="bike"||s.ct==="spin")&&s.km).sort((a,b)=>b.km-a.km)[0];if(B)o.push([T("pb_bike"),fmt(B.km)+" km",B.date]);
  return o}
function zoneBars(zt,total){return[1,2,3,4,5].map(z=>{const m=zt[z-1]||0;return`<div class="zb z${z}"><b>Z${z}</b><div class="bar"><i style="width:${total?m/total*100:0}%"></i></div><span>${mmss(m)}</span></div>`}).join("")}
function renderCardio(){const v=$("#v-cardio"),Z=hrZones(prof),C=cardioS(),m=monday(today());
  const weeks=[...Array(6)].map((_,i)=>{const w=add(m,-7*(5-i));return[w,C.filter(s=>s.date>=w&&s.date<add(w,7)).reduce((a,s)=>a+(s.km||0),0)]}),mx=Math.max(1,...weeks.map(x=>x[1]));
  const bt=!!navigator.bluetooth;
  const CP=cardioPlan(),wk0=monday(today()),cd=C.filter(s=>s.date>=wk0).length;
  v.innerHTML=`<h2>${T("tab_cardio")}</h2>${CP.optional?`<div class="card optc"><h3>${T("cp_opt_t")}</h3><p style="margin:0">${T("cp_opt",{n:CP.sp})}</p></div>`:
  `<div class="card"><h3>${T("cp_title")}</h3><p class="mut" style="margin-top:0">${T("cp_intro",{n:CP.list.length,g:T("g_"+prof.goal).toLowerCase()})}</p>${CP.list.map((c,i)=>`<div class="cpl ${i<cd?"ok":""}"><span class="badge">${i<cd?"✓":c.t==="int"?"INT":c.t==="long"?"LNG":"Z2"}</span><span>${esc(c.desc)}</span></div>`).join("")}<p class="mut" style="margin-bottom:0">${T("cp_prog")}</p></div>`}
  <div class="card live" id="liveCard">${live?liveHTML():`<h3>${T("live_t")}</h3><p style="opacity:.85;margin:0 0 10px;font-size:14px">${bt?T("live_d"):T("live_nobt")}</p><div class="row"><button class="pri" id="lvStart">${T("live_start")}</button>${bt?`<button id="lvBt">${T("live_bt")}</button>`:""}</div>`}</div>
  <div class="card"><h3>${T("zones_t")}</h3><p class="mut" style="margin-top:0">${T("zones_d",{m:Z.max})}</p>${[1,2,3,4,5].map(z=>`<div class="zrow"><span class="zc zc${z}">Z${z}</span><div><b>${T("z"+z)} · ${Z.b[z-1]}-${Z.b[z]} bpm</b><div class="mut">${T("zf"+z)}</div></div></div>`).join("")}
  <details class="why"><summary>${T("wt_guide")}</summary>${["easy","long","tempo","intervals","recovery","race"].map(k=>`<p><b>${T("wt_"+k)}</b> — ${T("wtd_"+k)}</p>`).join("")}</details></div>
  <form class="form card" id="cForm"><h3 class="full">${T("c_log")}</h3>
   <label>${T("type")}<select id="c_ct">${Object.keys(CTYPE).map(k=>`<option value="${k}">${ctName(k)}</option>`).join("")}</select></label><label>${T("date")}<input type="date" id="c_date" value="${today()}"></label>
   <label>${T("distance")} (km)<input inputmode="decimal" id="c_km" placeholder="5,0"></label><label>${T("time")} (h:mm:ss)<input id="c_time" placeholder="28:30"></label>
   <label>${T("avg_hr")}<input inputmode="numeric" id="c_hr" placeholder="bpm"></label><label>${T("max_hr")}<input inputmode="numeric" id="c_hrmax" placeholder="bpm"></label>
   <label>${T("zone")}<select id="c_zone"><option value="">${T("zone_auto")}</option>${[1,2,3,4,5].map(z=>`<option value="${z}">Z${z} · ${T("z"+z)}</option>`).join("")}</select></label><label>${T("effort")}<input inputmode="numeric" id="c_rpe" placeholder="1-10"></label>
   <label class="full">${T("workout")}<select id="c_wt">${["easy","long","tempo","intervals","recovery","race"].map(k=>`<option value="${k}">${T("wt_"+k)}</option>`).join("")}</select></label><p class="full fmsg" id="c_wt_d" style="margin:0">${T("wtd_easy")}</p>
   <div class="full mut" id="c_calc"></div><button class="pri full">${T("save")}</button>
   <label class="full">${T("import")}<input type="file" accept=".gpx,.tcx,application/gpx+xml,application/xml" id="c_file"></label></form>
  <div class="card"><h3>${T("c_advice")}</h3><ul class="ins">${cardioAdvice().map(([x,c])=>`<li class="${c}">${esc(x)}</li>`).join("")}</ul></div>
  <div class="card"><h3>${T("c_weekly")}</h3>${weeks.map(([w,k])=>`<div class="zb"><span style="font-size:12px">${fdate(w).slice(0,5)}</span><div class="bar"><i style="width:${k/mx*100}%"></i></div><span>${fmt(k)} km</span></div>`).join("")}</div>
  <div class="card"><h3>${T("c_trend")}</h3><select id="cMetric"><option value="pace">${T("pace_run")}</option><option value="speed">${T("avg_speed")}</option><option value="hr">${T("avg_hr")}</option></select><div class="fig"><svg id="cChart"></svg></div></div>
  ${cardioPB().length?`<div class="card"><h3>${T("records")}</h3><ul class="ins">${cardioPB().map(([a,b,d])=>`<li><b>${a}</b>: ${b} <span class="mut">(${fdate(d)})</span></li>`).join("")}</ul></div>`:""}
  <h2>${T("c_hist")}</h2>${C.length?C.map(s=>`<details class="hs"><summary><span class="badge">Z${s.zone||"?"}</span><span class="grow"><b>${ctName(s.ct)} · ${s.km?fmt(s.km,2)+" km":""} ${s.sec?mmss(s.sec):""}</b><br><span class="mut">${fdate(s.date)} · ${paceStr(s)}${s.hr?" · ♥ "+s.hr:""} · ${T("wt_"+(s.wt||"easy"))}</span></span></summary><div class="body">${s.zt?zoneBars(s.zt,s.sec):""}${s.note?`<p>${esc(s.note)}</p>`:""}<button data-cdel="${esc(s.id)}">${T("delete")}</button></div></details>`).join(""):`<div class="empty">${T("c_empty")}</div>`}`;
  cChart();calcPreview()}
function cChart(){const k=$("#cMetric")?$("#cMetric").value:"pace",C=cardioS().slice().reverse().filter(s=>s.sec&&(k==="hr"?s.hr:s.km));
  const pts=C.filter(s=>k!=="pace"||s.ct==="run"||s.ct==="tread").map(s=>[s.date,k==="pace"?s.sec/s.km/60:k==="speed"?speed(s):s.hr]);chart($("#cChart"),pts,null,k==="pace"?"min/km":k==="speed"?"km/h":"bpm",k==="pace"?y=>mmss(y*60):null)}
function calcPreview(){const el=$("#c_calc");if(!el)return;const km=num($("#c_km").value),sec=parseDur($("#c_time").value),hr=num($("#c_hr").value),Z=hrZones(prof);
  if(!km||!sec){el.textContent="";return}const s={ct:$("#c_ct").value,km,sec};el.textContent=T("calc",{p:paceStr(s),v:fmt(speed(s))})+(hr?" · Z"+zoneOf(hr,Z):"")}
$("#v-cardio").addEventListener("input",ev=>{if(["c_km","c_time","c_hr","c_ct"].includes(ev.target.id))calcPreview()});
$("#v-cardio").addEventListener("change",ev=>{if(ev.target.id==="c_wt")$("#c_wt_d").textContent=T("wtd_"+ev.target.value)});
$("#v-cardio").addEventListener("change",async ev=>{if(ev.target.id==="cMetric")cChart();
  if(ev.target.id==="c_file"){const f=ev.target.files[0];if(!f)return;try{const r=parseTrack(await f.text(),f.name);$("#c_km").value=r.km?String(fmt(r.km,2)):"";$("#c_time").value=r.sec?mmss(r.sec):"";if(r.hr)$("#c_hr").value=r.hr;if(r.hrmax)$("#c_hrmax").value=r.hrmax;if(r.date)$("#c_date").value=r.date;if(r.ct)$("#c_ct").value=r.ct;importZT=r.zt;calcPreview();toast(T("imported"))}catch(e){toast(T("import_fail"))}}});
let importZT=null;
$("#v-cardio").addEventListener("submit",ev=>{if(ev.target.id!=="cForm")return;ev.preventDefault();const km=num($("#c_km").value),sec=parseDur($("#c_time").value),hr=num($("#c_hr").value);
  if(!sec){toast(T("e_time"));return}const Z=hrZones(prof),zone=num($("#c_zone").value)||zoneOf(hr,Z)||2;
  save({id:"c_"+Date.now(),kind:"session",type:"cardio",date:$("#c_date").value||today(),start:new Date().toTimeString().slice(0,5),ct:$("#c_ct").value,km,sec,dur:Math.round(sec/60),hr,hrmax:num($("#c_hrmax").value),zone,rpe:num($("#c_rpe").value),wt:$("#c_wt").value,zt:importZT});
  importZT=null;renderCardio();toast(T("saved"))});
$("#v-cardio").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.cdel){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=T("sure");return}del(b.dataset.cdel);renderCardio()}
  if(b.id==="lvStart"){live={t0:Date.now(),hr:null,zt:[0,0,0,0,0],last:Date.now(),hrs:[],dev:null,ct:"run"};renderCardio()}
  if(b.id==="lvBt")connectHR();
  if(b.id==="lvStop"){const L=live,sec=Math.round((Date.now()-L.t0)/1000);if(sec<60){toast(T("too_short"));return}const _x=0,km=num(($("#lvKm")||{}).value),hrs=L.hrs.filter(Boolean),Z=hrZones(prof);const hr=hrs.length?Math.round(hrs.reduce((a,b)=>a+b,0)/hrs.length):null;
    save({id:"c_"+Date.now(),kind:"session",type:"cardio",date:today(),start:new Date(L.t0).toTimeString().slice(0,5),ct:($("#lvCt")||{}).value||"run",km,sec,dur:Math.round(sec/60),hr,hrmax:hrs.length?Math.max(...hrs):null,zone:zoneOf(hr,Z)||2,zt:hrs.length?L.zt.map(Math.round):null,wt:"easy"});
    try{L.dev&&L.dev.gatt&&L.dev.gatt.disconnect()}catch(e){}live=null;renderCardio();toast(T("saved"))}
  if(b.id==="lvCancel"){try{live.dev&&live.dev.gatt.disconnect()}catch(e){}live=null;renderCardio()}});
function liveHTML(){const Z=hrZones(prof),z=zoneOf(live.hr,Z),sec=(Date.now()-live.t0)/1000;
  return`<div class="row"><div class="grow"><div style="opacity:.75;font-size:13px">${T("live_run")}${live.dev?" · ♥ "+esc(live.dev.name||"BT"):""}</div><div class="hr" id="lvHr">${live.hr||"--"}</div><div id="lvZ" style="font-size:15px">${z?"Z"+z+" · "+T("z"+z):T("live_nohr")}</div></div><div class="clock" id="lvT" style="font-size:40px">${mmss(sec)}</div></div>
  <div id="lvZB" style="margin-top:8px">${zoneBars(live.zt,sec)}</div>
  <div class="form" style="margin-top:10px"><label style="color:inherit;opacity:.85">${T("type")}<select id="lvCt">${Object.keys(CTYPE).map(k=>`<option value="${k}">${ctName(k)}</option>`).join("")}</select></label><label style="color:inherit;opacity:.85">${T("distance")} (km)<input inputmode="decimal" id="lvKm" placeholder="${T("at_end")}"></label></div>
  <div class="row" style="margin-top:10px">${navigator.bluetooth&&!live.dev?`<button id="lvBt">${T("live_bt")}</button>`:""}<button id="lvCancel">${T("cancel")}</button><button class="pri" id="lvStop">${T("finish_save")}</button></div>`}
function liveTick(){if(!live)return;const now=Date.now(),dt=(now-live.last)/1000;live.last=now;const Z=hrZones(prof),z=zoneOf(live.hr,Z);if(z){live.zt[z-1]+=dt;live.hrs.push(live.hr)}
  const sec=(now-live.t0)/1000,a=$("#lvT");if(a){a.textContent=mmss(sec);$("#lvHr").textContent=live.hr||"--";$("#lvZ").textContent=z?"Z"+z+" · "+T("z"+z):T("live_nohr");$("#lvZB").innerHTML=zoneBars(live.zt,sec)}}
async function connectHR(){try{const dev=await navigator.bluetooth.requestDevice({filters:[{services:["heart_rate"]}]});const srv=await(await dev.gatt.connect()).getPrimaryService("heart_rate");const ch=await srv.getCharacteristic("heart_rate_measurement");
  await ch.startNotifications();ch.addEventListener("characteristicvaluechanged",e=>{const v=e.target.value,f=v.getUint8(0);if(live)live.hr=f&1?v.getUint16(1,true):v.getUint8(1)});
  if(!live)live={t0:Date.now(),hr:null,zt:[0,0,0,0,0],last:Date.now(),hrs:[],dev:null};live.dev=dev;dev.addEventListener("gattserverdisconnected",()=>{if(live){live.hr=null;toast(T("bt_lost"))}});renderCardio();toast(T("bt_ok"))}catch(e){toast(T("bt_fail"))}}
function parseTrack(txt,name){const x=new DOMParser().parseFromString(txt,"application/xml"),all_=(n,tag)=>[...n.getElementsByTagNameNS("*",tag)],tx=(n,tag)=>{const e=all_(n,tag)[0];return e?e.textContent:null};
  const pts=[];const isT=/\.tcx$/i.test(name)||all_(x,"Trackpoint").length>0;
  if(isT){for(const p of all_(x,"Trackpoint")){const t=tx(p,"Time"),la=tx(p,"LatitudeDegrees"),lo=tx(p,"LongitudeDegrees"),hrE=all_(p,"HeartRateBpm")[0];pts.push({t:t?Date.parse(t):null,lat:la?+la:null,lon:lo?+lo:null,d:tx(p,"DistanceMeters")!=null?+tx(p,"DistanceMeters"):null,hr:hrE?+tx(hrE,"Value"):null})}}
  else for(const p of all_(x,"trkpt")){const t=tx(p,"time");pts.push({t:t?Date.parse(t):null,lat:+p.getAttribute("lat"),lon:+p.getAttribute("lon"),hr:tx(p,"hr")!=null?+tx(p,"hr"):null})}
  if(!pts.length)throw 0;let m=0;const hav=(a,b)=>{const R=6371e3,r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lon-a.lon)*r,h=Math.sin(dl/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
  const dd=pts.filter(p=>p.d!=null);if(dd.length)m=dd[dd.length-1].d-dd[0].d;else for(let i=1;i<pts.length;i++)if(pts[i].lat!=null&&pts[i-1].lat!=null)m+=hav(pts[i-1],pts[i]);
  let lapS=all_(x,"TotalTimeSeconds").reduce((a,e)=>a+ +e.textContent,0),lapM=all_(x,"Lap").length?all_(x,"Lap").reduce((a,l)=>{const e=[...l.children].find(c=>c.localName==="DistanceMeters");return a+(e?+e.textContent:0)},0):0;
  const ts=pts.filter(p=>p.t),sec=lapS||(ts.length>1?(ts[ts.length-1].t-ts[0].t)/1000:0);if(lapM)m=lapM;
  const H=pts.filter(p=>p.hr),Z=hrZones(prof),zt=[0,0,0,0,0];for(let i=1;i<pts.length;i++)if(pts[i].hr&&pts[i].t&&pts[i-1].t){const z=zoneOf(pts[i].hr,Z),dt=(pts[i].t-pts[i-1].t)/1000;if(dt>0&&dt<60)zt[z-1]+=dt}
  const sp=(x.querySelector("Activity")||{getAttribute:()=>null}).getAttribute("Sport"),ct=sp?/bik/i.test(sp)?"bike":/run/i.test(sp)?"run":null:null;
  const d0=ts.length?ds(new Date(ts[0].t)):null;
  return{km:m/1000,sec:Math.round(sec),hr:H.length?Math.round(H.reduce((a,p)=>a+p.hr,0)/H.length):null,hrmax:H.length?Math.max(...H.map(p=>p.hr)):null,zt:H.length?zt.map(Math.round):null,date:d0,ct}}

/* ================= CORPO ================= */
const M=[["peso","m_weight","kg"],["grasso","fat","%"],["muscolo","muscle","%"],["vita","m_waist","cm"],["fianchi","m_hips","cm"],["braccio","m_arm","cm"],["coscia","m_thigh","cm"],["fc","rhr","bpm"]];
const photos=()=>all("photo").sort((a,b)=>b.date.localeCompare(a.date));
function checkScore(){const B=bios(),a=age(prof),F=prof.sex==="F",parts=[],tips=[];
  const bfE=B.find(b=>b.grasso!=null),bf=bfE?bfE.grasso:null,g=a<40?0:a<60?1:2,good=(F?[28,31,33]:[18,21,24])[g],ok=(F?[34,37,39]:[24,27,29])[g];
  let c1=2;if(bf!=null)c1=bf<=good-6?4:bf<=good?3.2:bf<=ok?2:bf<=ok+5?1:.5;else tips.push(T("sc_tip_bf"));parts.push([T("sc_comp"),c1,4]);
  const vE=B.find(b=>b.vita!=null);let c2=1;if(vE){const r=vE.vita/prof.height;c2=r<.45?2:r<.5?1.6:r<.55?1:r<.6?.5:0;if(r>=.5)tips.push(T("sc_tip_waist",{c:Math.round(prof.height*.5)}))}else tips.push(T("sc_tip_noW"));parts.push([T("sc_waist"),c2,2]);
  let c3=1;const last=B[0];if(last){const ref=B.find(b=>dayDiff(b.date,last.date)>=14);if(ref){const cut=prof.goal==="dimagrire"||prof.goal==="definizione",bulk=prof.goal==="massa",dv=(last.vita!=null&&ref.vita!=null)?last.vita-ref.vita:null,dw=(last.peso!=null&&ref.peso!=null)?last.peso-ref.peso:null,dbf=(last.grasso!=null&&ref.grasso!=null)?last.grasso-ref.grasso:null;
    let good=0,n=0;if(cut){if(dv!=null){n++;if(dv<0)good++}if(dw!=null){n++;if(dw<0)good++}if(dbf!=null){n++;if(dbf<0)good++}}else if(bulk){if(dw!=null){n++;if(dw>0)good++}if(dv!=null){n++;if(dv<=1)good++}}else{if(dw!=null){n++;if(Math.abs(dw)<1.5)good++}if(dbf!=null){n++;if(dbf<=0)good++}}
    c3=n?2*good/n:1;if(c3<1)tips.push(T("sc_tip_trend"))}else tips.push(T("sc_tip_wait"))}parts.push([T("sc_trend"),c3,2]);
  const done=sessions().filter(s=>dayDiff(s.date,today())<14&&dayDiff(s.date,today())>=0).length,plan=2*(PROG.length+(prof.sports||[]).filter(s=>+s.d>=0).length),c4=Math.min(2,2*done/Math.max(1,plan));if(c4<1.4)tips.push(T("sc_tip_cons"));parts.push([T("sc_cons"),c4,2]);
  const tot=Math.round(parts.reduce((x,p)=>x+p[1],0)*2)/2;return{tot,parts,tips}}
function renderScore(){const S=checkScore(),c=S.tot>=7.5?"var(--ok)":S.tot>=5?"#f0b443":"var(--bad)";
  return`<div class="card"><div class="row"><div class="grow"><h3>${T("sc_title")}</h3><p class="mut" style="margin:0">${T("sc_desc")}</p></div><div class="score" style="color:${c}"><b>${fmt(S.tot)}</b><small>/10</small></div></div>
  ${S.parts.map(([l,v,m])=>`<div class="zb" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) 44px"><span style="font-size:13px">${l}</span><div class="bar"><i style="width:${v/m*100}%;background:${v/m>=.7?"var(--ok)":v/m>=.45?"#f0b443":"var(--bad)"}"></i></div><span style="font-size:13px">${fmt(v)}/${m}</span></div>`).join("")}
  ${S.tips.length?`<ul class="ins" style="margin-top:6px">${S.tips.slice(0,3).map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:`<p class="g" style="margin-bottom:0">${T("sc_great")}</p>`}</div>`}
function renderCorpo(){const v=$("#v-corpo"),B=bios(),w=lastW(),hm=prof.height/100,bf=(B.find(b=>b.grasso!=null)||{}).grasso;
  const ffmi=bf!=null?w*(1-bf/100)/(hm*hm):null;
  v.innerHTML=`<h2>${T("tab_body")}</h2><div class="kpi"><div><small>${T("bmi")}</small><span class="num">${fmt(w/(hm*hm))}</span></div><div><small>FFMI</small><span class="num">${fmt(ffmi)}</span></div><div><small>${T("lean")}</small><span class="num">${bf!=null?fmt(w*(1-bf/100))+" kg":"–"}</span></div></div>
  <p class="mut" style="margin-top:0">${T("weigh_tip")}</p>
  <form class="form card" id="bForm"><label class="full">${T("date")}<input type="date" id="bDate" value="${today()}" required></label>${M.map(([k,l,u])=>`<label>${T(l)} (${u})<input inputmode="decimal" id="b_${k}"></label>`).join("")}<button class="pri full" type="submit">${T("save")}</button></form>
  <select id="bMetric">${M.map(([k,l,u])=>`<option value="${k}">${T(l)} (${u})</option>`).join("")}<option value="steps">${T("steps")}</option></select><div class="fig"><svg id="bChart"></svg></div>
  <div class="scroll"><table id="bTable"></table></div>
  <div id="bcCard" class="card"></div><h2>${T("visual_check")}</h2>${renderScore()}<div class="card"><p class="mut" style="margin-top:0">${T("photo_tip")}</p>
  <div class="form"><label>${T("pose")}<select id="phPose">${["front","side","back"].map(p=>`<option value="${p}">${T("p_"+p)}</option>`).join("")}</select></label><label>${T("photo")}<input type="file" accept="image/*" id="phFile"></label></div>
  <div class="ph" id="phToday" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px"></div>
  <h3 style="margin-top:16px">${T("compare")}</h3><div class="form"><label>${T("before")}<select id="cmpA"></select></label><label>${T("after")}<select id="cmpB"></select></label></div><div id="cmp"></div></div>`;
  bChart();bTable();renderPhotos();renderBC()}
function bChart(){const k=$("#bMetric").value;if(k==="steps"){chart($("#bChart"),all("day").filter(d=>d.steps).sort((a,b)=>a.date.localeCompare(b.date)).map(d=>[d.date,d.steps]),null,T("steps"));return}
  chart($("#bChart"),bios().filter(b=>b[k]!=null).map(b=>[b.date,b[k]]).reverse(),null,M.find(m=>m[0]===k)[2])}
function bTable(){const B=bios();$("#bTable").innerHTML=B.length?"<tr><th>"+T("date")+"</th>"+M.map(m=>`<th>${T(m[1])}</th>`).join("")+"<th></th></tr>"+B.map(b=>`<tr><td>${fdate(b.date)}</td>`+M.map(m=>`<td>${fmt(b[m[0]])}</td>`).join("")+`<td><button data-bdel="${esc(b.id)}" aria-label="×">×</button></td></tr>`).join(""):""}
function renderPhotos(){const Ph=photos(),dates=[...new Set(Ph.map(p=>p.date))],td=Ph.filter(p=>p.date===today()),img=(p,alt)=>`<img alt="${esc(alt)}" data-pid="${esc(p.id)}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;background:var(--line);display:block">`;
  $("#phToday").innerHTML=td.map(p=>`<figure style="margin:0">${img(p,p.pose)}<figcaption class="mut" style="text-align:center">${T("p_"+p.pose)} · <button data-pdel="${esc(p.id)}" style="min-height:32px;padding:0 8px">×</button></figcaption></figure>`).join("")||`<p class="mut" style="grid-column:1/-1">${T("no_photo")}</p>`;
  const opt=dates.map(d=>`<option value="${d}">${fdate(d)}</option>`).join("");$("#cmpA").innerHTML=opt;$("#cmpB").innerHTML=opt;$("#cmpA").value=dates[dates.length-1]||"";$("#cmpB").value=dates[0]||"";cmp()}
function cmp(){const Ph=photos(),A=$("#cmpA").value,B=$("#cmpB").value;let any=false;
  $("#cmp").innerHTML=A&&B&&A!==B?["front","side","back"].map(pose=>{const x=Ph.find(p=>p.date===A&&p.pose===pose),y=Ph.find(p=>p.date===B&&p.pose===pose);if(!x||!y)return x||y?`<p class="mut">${T("p_"+pose)}: ${T("pc_missing")}</p>`:"";any=true;
    return`<div class="cmpw"><b>${T("p_"+pose)}</b><div class="cmpv" data-pose="${pose}"><img data-pid="${esc(y.id)}" alt=""><img class="cb" data-pid="${esc(x.id)}" alt="" style="clip-path:inset(0 50% 0 0)"><canvas class="dif"></canvas><div class="cbar" style="left:50%"></div>
     <span class="clab l">${fdate(A)}</span><span class="clab r">${fdate(B)}</span><input type="range" class="crng" min="0" max="100" value="50" aria-label="slider"></div>
     <div class="row" style="margin-top:6px"><button data-dif="${pose}" data-a="${esc(x.id)}" data-b="${esc(y.id)}">🔍 ${T("pc_diff")}</button></div></div>`}).join("")+(any?`<p class="mut" style="font-size:13px">${T("pc_slider")}</p>
    <div class="aibox"><button class="pri" id="pcAI" style="width:100%">🤖 ${T("pc_ai",{n:inApp()?(AI.mode==="api_gemini"?"Gemini":"Claude"):freeP().n})}</button><div id="pcOut">${(()=>{const L=ls.get("bc_pc_last",null);return L&&L.a===A&&L.b===B?`<div class="msg a" style="max-width:100%;margin-top:10px">${mdLite(L.t)}</div>`:""})()}</div></div>`:`<p class="mut">${T("pc_need2")}</p>`):`<p class="mut">${T("pc_need2")}</p>`;hydrate()}

let BCSEL=null;
function renderBC(){const el=$("#bcCard");if(!el)return;const cur0=prof.focus||[],sel=BCSEL||cur0.slice(),Ph=photos(),last=Ph.length?Ph[0].date:null,lp=last?Ph.filter(p=>p.date===last):[];
  const pn=inApp()?(AI.mode==="api_gemini"?"Gemini":"Claude"):freeP().n,same=JSON.stringify(sel.slice().sort())===JSON.stringify(cur0.slice().sort());
  el.innerHTML=`<h3 style="margin-top:0">🎯 ${T("bc_title")}</h3><p class="mut" style="margin-top:0">${T("bc_intro")}</p>
   <div class="chips">${FOCUS.map(k=>`<button data-bcf="${k}" class="${sel.includes(k)?"on":""}">${T("f_"+k)}${BCSEL&&BCSEL.includes(k)&&!cur0.includes(k)?" ✦":""}</button>`).join("")}</div>
   ${sel.includes("fianchi")?`<p class="hint" style="margin-top:8px">${T("f_fianchi_d")}</p>`:""}
   <div class="row" style="margin-top:10px"><button class="pri" id="bcApply" ${same?"disabled":""}>${T("bc_apply")}</button>${same&&cur0.length?`<span class="mut" style="align-self:center;font-size:13px">✓ ${T("bc_inprog")}</span>`:""}</div>
   <h4 style="margin:16px 0 4px">📸 ${T("bc_ai_t")}</h4><p class="mut" style="margin-top:0">${lp.length?T("bc_ai_d",{d:fdate(last),n:lp.length,ai:pn}):T("bc_nophoto")}</p>
   ${lp.length?`<button id="bcAI" style="width:100%">🤖 ${T("bc_ai_btn",{n:pn})}</button>`:""}<div id="bcOut">${(()=>{const L=ls.get("bc_bc_last",null);return L&&L.d===last?`<div class="msg a" style="max-width:100%;margin-top:10px">${mdLite(L.t)}</div>`:""})()}</div>`}
function bcPrompt(){const sp=(prof.sports||[]).map(s=>SN(s.t)).join(", ")||"–",b=bios()[0]||{};const m={...b};delete m.id;delete m.kind;
  return T("bc_prompt",{sex:prof.sex==="F"?"F":"M",age:age(prof),h:prof.height,w:fmt(lastW()),goal:T("g_"+prof.goal),lvl:T("l_"+prof.level),sp,m:JSON.stringify(m),codes:FOCUS.join(", ")})}
async function bodyCheckAI(){const Ph=photos(),last=Ph[0].date,lp=["front","side","back"].map(p=>Ph.find(x=>x.date===last&&x.pose===p)).filter(Boolean);
  const blobs=[];for(const p of lp)blobs.push(await pidBlob(p.id));const txt=bcPrompt();
  const grid=inApp()?null:await gridImage(blobs,blobs.length,lp.map(p=>T("p_"+p.pose)),420,560);
  sendAI({label:"🎯 "+T("bc_title"),text:txt,full:txt,imgs:blobs,grid,target:async imgs=>{const out=$("#bcOut");out.innerHTML=`<div class="msg a" style="margin-top:10px"><span class="typing"><i></i><i></i><i></i></span></div>`;
    try{const t=await callAI({text:txt,imgs},[]);const mm=t.match(/CODES?\s*:\s*([a-z_,\s]+)/i);if(mm){const c=mm[1].split(/[,\s]+/).map(x=>x.trim()).filter(x=>FOCUS.includes(x));if(c.length)BCSEL=[...new Set((prof.focus||[]).concat(c))]}
      const clean=t.replace(/CODES?\s*:.*$/im,"").trim();ls.set("bc_bc_last",{d:last,t:clean});renderBC();if(BCSEL)toast(T("bc_found"))}catch(e){out.innerHTML=`<div class="msg e" style="margin-top:10px">${esc(aiErr(e))}</div>`}}})}
async function pidBlob(id){try{return await idb("get",id)}catch(e){return null}}
async function diffMap(cv,ida,idb2){const [ba,bb]=await Promise.all([pidBlob(ida),pidBlob(idb2)]);if(!ba||!bb)return;const [ia,ib]=await Promise.all([blobImg(ba),blobImg(bb)]);
  const W=48,H=64,get=im=>{const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");coverDraw(g,im,0,0,W,H);const d=g.getImageData(0,0,W,H).data,o=new Float32Array(W*H);let m=0;for(let i=0;i<W*H;i++){o[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];m+=o[i]}m/=W*H;for(let i=0;i<W*H;i++)o[i]-=m;return o};
  const A=get(ia),B=get(ib),D=new Float32Array(W*H);let mx=1;for(let i=0;i<W*H;i++){D[i]=Math.abs(A[i]-B[i]);if(D[i]>mx)mx=D[i]}
  const r=cv.getBoundingClientRect();cv.width=r.width*2;cv.height=r.height*2;const g=cv.getContext("2d"),cw=cv.width/W,ch=cv.height/H;g.clearRect(0,0,cv.width,cv.height);let n=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=D[y*W+x]/mx;if(v>.35){n++;g.fillStyle=`rgba(255,40,40,${Math.min(.75,(v-.35)*1.6)})`;g.fillRect(x*cw,y*ch,cw+1,ch+1)}}
  return Math.round(n/(W*H)*100)}
async function photoAI(){const Ph=photos(),A=$("#cmpA").value,B=$("#cmpB").value,poses=["front","side","back"].filter(p=>Ph.some(x=>x.date===A&&x.pose===p)&&Ph.some(x=>x.date===B&&x.pose===p));if(!poses.length)return;
  const blobs=[],labels=[];for(const p of poses){blobs.push(await pidBlob(Ph.find(x=>x.date===A&&x.pose===p).id),await pidBlob(Ph.find(x=>x.date===B&&x.pose===p).id));labels.push(T("p_"+p)+" · "+fdate(A),T("p_"+p)+" · "+fdate(B))}
  const near=d=>{const L=bios().filter(b=>b.date<=d);const o=L[0]||bios()[bios().length-1];if(!o)return"–";const c={...o};delete c.id;delete c.kind;return JSON.stringify(c)};
  const sp=(prof.sports||[]).map(s=>SN(s.t)).join(", ")||"–",sc=checkScore().tot;
  const txt=T("pc_prompt",{sex:prof.sex==="F"?"F":"M",age:age(prof),h:prof.height,goal:T("g_"+prof.goal),lvl:T("l_"+prof.level),sp,a:fdate(A),b:fdate(B),ma:near(A),mb:near(B),poses:poses.map(p=>T("p_"+p)).join(", "),sc:sc==null?"–":fmt(sc,1)});
  const grid=inApp()?null:await gridImage(blobs,2,labels,420,560);
  sendAI({label:"📸 "+T("visual_check"),text:txt,full:txt+"\n"+T("h_grid2"),imgs:blobs,grid,target:async imgs=>{const out=$("#pcOut");out.innerHTML=`<div class="msg a" style="margin-top:10px"><span class="typing"><i></i><i></i><i></i></span></div>`;
    try{const t=await callAI({text:txt,imgs},[]);ls.set("bc_pc_last",{a:A,b:B,t});out.innerHTML=`<div class="msg a" style="max-width:100%;margin-top:10px">${mdLite(t)}</div>`}catch(e){out.innerHTML=`<div class="msg e" style="margin-top:10px">${esc(aiErr(e))}</div>`}}})}
$("#v-corpo").addEventListener("input",ev=>{if(!ev.target.classList.contains("crng"))return;const v=ev.target.value,w=ev.target.closest(".cmpv");w.querySelector(".cb").style.clipPath=`inset(0 ${100-v}% 0 0)`;w.querySelector(".cbar").style.left=v+"%"});
$("#v-corpo").addEventListener("change",async ev=>{const id=ev.target.id;if(id==="bMetric")bChart();if(id==="cmpA"||id==="cmpB")cmp();
  if(id==="phFile"){const f=ev.target.files[0];if(!f)return;try{const b=await shrink(f),pose=$("#phPose").value,pid="p_"+today()+"_"+pose;await idb("put",pid,b);delete urls[pid];save({id:pid,kind:"photo",date:today(),pose});renderPhotos();toast(T("saved"))}catch(e){toast(T("photo_fail"))}}});
$("#v-corpo").addEventListener("submit",ev=>{if(ev.target.id!=="bForm")return;ev.preventDefault();const d=$("#bDate").value,o={...(items["b_"+d]||{}),id:"b_"+d,kind:"bio",date:d};let any=false;
  M.forEach(([k])=>{const v=num($("#b_"+k).value);if(v!=null){o[k]=v;any=true}});if(!any){toast(T("e_measure"));return}save(o);renderCorpo();toast(T("saved"))});
$("#v-corpo").addEventListener("click",async ev=>{const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.bcf){const k=b.dataset.bcf;BCSEL=BCSEL||(prof.focus||[]).slice();BCSEL=BCSEL.includes(k)?BCSEL.filter(x=>x!==k):BCSEL.concat([k]);renderBC();return}
  if(b.id==="bcApply"){prof.focus=(BCSEL||[]).slice();BCSEL=null;ls.set("bc_profile",prof);PROG=buildProgram(prof);ls.set("bc_program",PROG);const E=ls.get("bc_evo",{block:0,log:[]});E.log=(E.log||[]).concat([fdate(today())+" · "+T("evo_focus",{f:prof.focus.map(f=>T("f_"+f)).join(", ")||"–"})]);ls.set("bc_evo",E);renderBC();toast(T("bc_applied"));return}
  if(b.id==="bcAI"){bodyCheckAI();return}
  if(b.id==="pcAI"){photoAI();return}
  if(b.dataset.dif){const w=b.closest(".cmpw"),cv=w.querySelector(".dif");if(cv.classList.toggle("on")){b.disabled=true;const p=await diffMap(cv,b.dataset.a,b.dataset.b);b.disabled=false;w.querySelector(".cmpv").classList.add("difon");b.textContent="✕ "+T("pc_diff_off");if(p!=null)toast(T("pc_diff_done",{p}))}else{w.querySelector(".cmpv").classList.remove("difon");b.textContent="🔍 "+T("pc_diff")}return}
  if(b.dataset.bdel){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="?";return}del(b.dataset.bdel);renderCorpo()}
  if(b.dataset.pdel){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="?";return}del(b.dataset.pdel);try{await idb("delete",b.dataset.pdel)}catch(e){}renderPhotos()}});
function shrink(file,mx){mx=mx||1280;return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const sc=Math.min(1,mx/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*sc;c.height=im.height*sc;c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(),"image/jpeg",.85)};im.onerror=rej;im.src=u})}
function idb(op,k,v){return new Promise((res,rej)=>{try{const r=indexedDB.open("bc_photos",1);r.onupgradeneeded=()=>r.result.createObjectStore("p");
  r.onsuccess=()=>{const tx=r.result.transaction("p",op==="get"?"readonly":"readwrite"),st=tx.objectStore("p"),q=op==="put"?st.put(v,k):op==="get"?st.get(k):st.delete(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
const urls={};async function hydrate(){for(const im of document.querySelectorAll("img[data-pid]")){const id=im.dataset.pid;if(!urls[id]){try{const b=await idb("get",id);if(b)urls[id]=URL.createObjectURL(b)}catch(e){}}if(urls[id])im.src=urls[id]}}

/* ================= STORICO ================= */
const vol=s=>s.type!=="session"&&s.ex?s.ex.reduce((a,e)=>a+e.sets.reduce((b,t)=>b+(num(t.kg)||0)*(num(t.r)||0),0),0):0;
function sLabel(s){return s.type==="cardio"?ctName(s.ct)+(s.km?" · "+fmt(s.km,2)+" km":""):s.type==="box"?SN(s.box.t):T("sheet")+" "+s.type+(sess(s.type)?" · "+sessName(s.type):"")}
function renderStorico(){const v=$("#v-storico"),S0=sessions(),m=monday(today()),tw=S0.filter(s=>s.date>=m),lw=S0.filter(s=>s.date>=add(m,-7)&&s.date<m),v1=tw.reduce((a,s)=>a+vol(s),0),v0=lw.reduce((a,s)=>a+vol(s),0);
  const ids=[...new Set(PROG.flatMap(s=>s.ex.filter(e=>!e.timed).map(e=>e.id)))];
  const pr=ids.map(id=>{let best=0,d=null;for(const s of gymS())for(const e of s.ex||[])if(exId(e)===id){const b=bestE1(e);if(b>best){best=b;d=s.date}}return[id,best,d]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  v.innerHTML=`<h2>${T("tab_hist")}</h2><div class="kpi"><div><small>${T("this_week")}</small><span class="num">${tw.length}</span></div><div><small>${T("volume")}</small><span class="num">${fmt(v1/1000)} t</span></div><div><small>${T("vs_last")}</small><span class="num">${v0?(v1>=v0?"+":"")+Math.round((v1-v0)/v0*100)+"%":"–"}</span></div></div>
  <div class="card"><h3>${T("progress")}</h3><select id="pEx">${ids.map(id=>`<option value="${id}">${esc(XN(id))}</option>`).join("")}</select><div class="fig"><svg id="pChart"></svg></div><div class="kpi" id="pKpi" style="margin:0"></div><p class="mut">${T("prog_legend")}</p></div>
  <div class="card"><h3>${T("ex_table")}</h3><div class="scroll"><table id="pTab"></table></div><p class="rec" id="pNext"></p></div>
  ${strengthTable(ids)}${weeklyVol()}
  ${pr.length?`<div class="card"><h3>${T("records")}</h3><ul class="ins">${pr.slice(0,8).map(([id,b,d])=>`<li><b>${esc(XN(id))}</b>: ${fmt(b)} kg <span class="mut">(${T("est_1rm")}, ${fdate(d)})</span></li>`).join("")}</ul></div>`:""}
  ${S0.length?S0.map(s=>{const sub=fdate(s.date)+(s.dur?" · "+s.dur+" min":"")+(s.type==="cardio"?" · "+paceStr(s):s.type==="box"?(s.box.rpe?" · RPE "+s.box.rpe:""):" · "+Math.round(vol(s)).toLocaleString()+" kg");
    const body=s.type==="cardio"?`<p>${s.hr?"♥ "+s.hr+" bpm · ":""}Z${s.zone||"?"}</p>`:s.type==="box"?`<p>${esc(s.box.note||"")}</p>`:(s.ex||[]).map(e=>`<p><b>${esc(XN(exId(e)))}</b>: ${e.sets.map(t=>esc(fmt(num(t.kg)))+"×"+esc(t.r)).join(", ")}</p>`).join("")+(s.note?`<p class="mut">${esc(s.note)}</p>`:"");
    return`<details class="hs"><summary><span class="badge">${s.type==="cardio"?"C":s.type==="box"?"•":esc(s.type)}</span><span class="grow"><b>${esc(sLabel(s))}</b><br><span class="mut">${sub}</span></span></summary><div class="body">${body}<button data-del="${esc(s.id)}" style="margin-top:8px">${T("delete")}</button></div></details>`}).join(""):`<div class="empty">${T("hist_empty")}</div>`}
  <div class="row" style="margin-top:12px"><button id="backup">${T("export")}</button><label class="mut" style="display:flex;align-items:center;gap:8px">${T("import_bk")}<input type="file" accept="application/json,.json" id="restore" style="width:auto"></label></div><p class="mut">${T("backup_tip")}</p>`;renderProg()}
function renderProg(){const sel=$("#pEx");if(!sel)return;const id=sel.value,pts=[],top=[];
  gymS().slice().reverse().forEach(s=>{const e=(s.ex||[]).find(x=>exId(x)===id);if(!e)return;const b=bestE1(e),mm=Math.max(0,...e.sets.map(t=>num(t.kg)||0));if(b>0)pts.push([s.date,b]);if(mm>0)top.push([s.date,mm])});
  const c=pts.length?pts[pts.length-1][1]:null,f=pts.length?pts[0][1]:null;
  $("#pKpi").innerHTML=`<div><small>${T("est_1rm")}</small><span class="num">${fmt(c)}</span></div><div><small>${T("since_start")}</small><span class="num">${c!=null?(c>=f?"+":"")+fmt(c-f):"–"}</span></div><div><small>${T("sessions")}</small><span class="num">${pts.length}</span></div>`;chart($("#pChart"),pts,top,"kg");
  const H=histFor(id).slice(0,10);$("#pTab").innerHTML=H.length?`<tr><th>${T("date")}</th><th>${T("best_set")}</th><th>${T("est_1rm")}</th><th>${T("volume")}</th></tr>`+H.map(x=>{const bs=x.e.sets.reduce((b,t)=>e1(num(t.kg),num(t.r))>e1(num(b.kg),num(b.r))?t:b,x.e.sets[0]);return`<tr><td>${fdate(x.d)}</td><td>${fmt(num(bs.kg))}×${esc(bs.r)}</td><td>${fmt(bestE1(x.e))}</td><td>${Math.round(x.e.sets.reduce((a,t)=>a+(num(t.kg)||0)*(num(t.r)||0),0))}</td></tr>`}).join(""):`<tr><td>${T("no_data")}</td></tr>`;
  const sp=spec(id);if(sp){const rc=recommend(sp,"normal");$("#pNext").className="rec "+(rc.cls||"");$("#pNext").innerHTML=`<b>${T("next_time")}: ${rc.kg!=null?fmt(rc.kg)+" kg × "+sp.lo+"-"+sp.hi:sp.lo+"-"+sp.hi+" "+T("reps")}</b><span>${esc(rc.why)}</span>`}}
function strengthTable(ids){const rows=ids.map(id=>{const H=histFor(id);if(H.length<1)return null;const f=bestE1(H[H.length-1].e),l=bestE1(H[0].e),h3=H.slice(0,3).map(x=>bestE1(x.e));
  const st=H.length>=3&&h3[0]<=h3[2]&&h3[1]<=h3[2]?["w",T("st_stall")]:l>f?["g",T("st_up")]:H.length<2?["",T("st_new")]:["",T("st_flat")];return[id,f,l,f?(l-f)/f*100:0,st]}).filter(Boolean);
  if(!rows.length)return"";return`<div class="card"><h3>${T("strength_t")}</h3><p class="mut" style="margin-top:0">${T("strength_d")}</p><div class="scroll"><table><tr><th>${T("exercise")}</th><th>${T("start_v")}</th><th>${T("now_v")}</th><th>%</th><th></th></tr>${rows.map(([id,f,l,d,st])=>`<tr><td style="white-space:normal">${esc(XN(id))}</td><td>${fmt(f)}</td><td>${fmt(l)}</td><td class="${d>0?"g":d<0?"b":""}">${d>0?"+":""}${fmt(d)}</td><td class="${st[0]}">${st[1]}</td></tr>`).join("")}</table></div></div>`}
function weeklyVol(){const m=monday(today()),W=[...Array(8)].map((_,i)=>{const w=add(m,-7*(7-i));return[w,gymS().filter(s=>s.date>=w&&s.date<add(w,7)).reduce((a,s)=>a+vol(s),0)]}),mx=Math.max(1,...W.map(x=>x[1]));
  if(!W.some(x=>x[1]))return"";return`<div class="card"><h3>${T("weekly_vol")}</h3>${W.map(([w,v])=>`<div class="zb"><span style="font-size:12px">${fdate(w).slice(0,5)}</span><div class="bar"><i style="width:${v/mx*100}%"></i></div><span>${fmt(v/1000)} t</span></div>`).join("")}<p class="mut">${T("weekly_vol_d")}</p></div>`}
$("#v-storico").addEventListener("change",async ev=>{if(ev.target.id==="pEx")renderProg();
  if(ev.target.id==="restore"){const f=ev.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text()),arr=Array.isArray(j)?j:j.items;if(!Array.isArray(arr))throw 0;arr.forEach(o=>{if(o&&o.id&&o.kind)items[o.id]=o});ls.set("bc_cache",items);
    if(j.profile&&j.program&&j.program[0]&&j.program[0].ex&&j.program[0].ex[0]&&j.program[0].ex[0].id){prof=j.profile;PROG=j.program;ls.set("bc_profile",prof);ls.set("bc_program",PROG)}renderStorico();toast(T("imported"))}catch(e){toast(T("import_fail"))}}});
$("#v-storico").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.del){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=T("sure");return}del(b.dataset.del);renderStorico()}
  if(b.id==="backup"){const bl=new Blob([JSON.stringify({profile:prof,program:PROG,items:Object.values(items)})],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download="beast-coach-backup-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}});

/* ================= EXTRA: INTEGRATORI E MUSICA ================= */
const SUPS=[["creat",1,p=>true],["whey",1,p=>true],["vitd",2,p=>true,1],["omega",2,p=>true],["caff",1,p=>!p.health],["elect",1,p=>(p.sports||[]).length>0||["performance","dimagrire"].includes(p.goal)],["beta",2,p=>p.goal==="performance"||(p.sports||[]).some(s=>["hyrox","crossfit","calcio","gara"].includes(s.t))],["iron",2,p=>p.sex==="F",1]];
const MUSIC=[["m_hiphop","hip hop workout"],["m_rock","rock workout"],["m_metal","metal workout"],["m_edm","EDM workout"],["m_techno","techno running"],["m_pop","pop workout"],["m_latin","reggaeton workout"],["m_rapit","rap italiano palestra"],["m_rapfr","rap français muscu"],["m_80","80s workout"],["m_epic","epic motivation workout"],["m_run","running 170 bpm"],["m_lofi","lofi stretching"],["m_chill","chill cardio"]];
function renderExtra(){const v=$("#v-extra"),a=age(prof),list=SUPS.filter(s=>s[2](prof));
  const sp=q=>"https://open.spotify.com/search/"+encodeURIComponent(q),yt=q=>"https://music.youtube.com/search?q="+encodeURIComponent(q),MY=ls.get("bc_music",[]);
  v.innerHTML=`<h2>${T("sup_title")}</h2><div class="flag">${T("sup_disc")}</div><div class="card legend"><b>${T("ev_leg_t")}</b><p style="margin:6px 0 0"><span class="ev ev1">★★★</span> ${T("ev_strong_d")}</p><p style="margin:6px 0 0"><span class="ev ev2">★★☆</span> ${T("ev_mod_d")}</p></div>${prof.health?`<div class="flag">${T("sup_health")}</div>`:""}
  ${a<18?`<div class="card"><p style="margin:0">${T("sup_minor")}</p></div>`:list.map(([k,ev,,doc])=>`<details class="hs"><summary><span class="grow"><b>${T("su_"+k)}</b><br><span class="mut">${T("sd_"+k)}</span></span><span class="ev ev${ev}">${ev===1?"★★★":"★★☆"}</span></summary><div class="body"><p>${T("sw_"+k)}</p><p class="mut"><b>${T("caution")}:</b> ${T("sc_"+k)}</p>${doc||prof.health?`<p class="w"><b>${T("ask_doc")}</b></p>`:""}</div></details>`).join("")}
  <p class="mut">${T("sup_food")}</p>
  <h2>${T("mus_title")}</h2><div class="card"><p style="margin-top:0">${T("mus_intro")}</p>
  <table><tr><th>${T("mus_act")}</th><th>${T("mus_sug")}</th></tr>${["heavy","hiit","run","easy","mob"].map(k=>`<tr><td style="white-space:normal">${T("ma_"+k)}</td><td style="white-space:normal;text-align:left">${T("ms_"+k)}</td></tr>`).join("")}</table></div>
  <div class="mgrid">${MUSIC.map(([k,q])=>`<div class="card mcard"><b>${T(k)}</b><div class="row"><a class="mbtn sp" href="${sp(q)}" target="_blank" rel="noopener">Spotify</a><a class="mbtn yt" href="${yt(q)}" target="_blank" rel="noopener">YT Music</a></div></div>`).join("")}</div>
  <div class="card"><h3>${T("mus_mine")}</h3><p class="mut" style="margin-top:0">${T("mus_mine_d")}</p>${MY.map((m,i)=>`<div class="row" style="margin:6px 0"><a class="grow" href="${esc(m.u)}" target="_blank" rel="noopener" style="color:var(--acc);font-weight:600">${esc(m.n)}</a><button data-mdel="${i}" aria-label="×">×</button></div>`).join("")}
  <form class="form" id="mForm" style="margin-top:8px"><label>${T("name")}<input id="mN" placeholder="Leg day"></label><label>Link<input id="mU" inputmode="url" placeholder="https://open.spotify.com/…"></label><button class="pri full">${T("save")}</button></form></div>
  <p class="mut">${T("mus_login")}</p>
  <h2>${T("met_title")}</h2><div class="card"><p style="margin-top:0">${T("met_intro")}</p><ul class="ins">${["phase","rir","prog","vol","rotate","cardio","load","rec"].map(k=>`<li><b>${T("mt_"+k)}</b> — ${T("md_"+k)}</li>`).join("")}</ul>
  <details class="why"><summary>${T("met_refs")}</summary>${REFS.map(r=>`<p>${esc(r)}</p>`).join("")}<p>${T("met_inspired")}</p></details></div>`}
const REFS=["ACSM (2009). Progression models in resistance training for healthy adults. Medicine & Science in Sports & Exercise, 41(3), 687-708.","Schoenfeld B.J., Ogborn D., Krieger J.W. (2017). Dose-response relationship between weekly resistance training volume and increases in muscle mass. Journal of Sports Sciences, 35(11), 1073-1082.","Zourdos M.C. et al. (2016). Novel resistance training-specific RPE scale measuring repetitions in reserve. Journal of Strength and Conditioning Research, 30(1), 267-275.","Helms E.R. et al. (2016). Application of the repetitions in reserve-based RPE scale for resistance training. Strength and Conditioning Journal, 38(4), 42-49.","Williams T.D. et al. (2017). Comparison of periodized and non-periodized resistance training on maximal strength: a meta-analysis. Sports Medicine, 47(10), 2083-2100.","Seiler S. (2010). What is best practice for training intensity and duration distribution in endurance athletes? International Journal of Sports Physiology and Performance, 5(3), 276-291.","Gabbett T.J. (2016). The training-injury prevention paradox. British Journal of Sports Medicine, 50(5), 273-280.","Morton R.W. et al. (2018). A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains. British Journal of Sports Medicine, 52(6), 376-384.","Kerksick C.M. et al. (2018). ISSN exercise & sports nutrition review update: research & recommendations. Journal of the International Society of Sports Nutrition, 15, 38.","Fleck S.J., Kraemer W.J. Designing Resistance Training Programs. Human Kinetics."];
$("#v-extra").addEventListener("submit",ev=>{if(ev.target.id!=="mForm")return;ev.preventDefault();const n=$("#mN").value.trim(),u=$("#mU").value.trim();if(!n||!/^https:\/\//.test(u)){toast(T("mus_bad"));return}const M=ls.get("bc_music",[]);M.push({n,u});ls.set("bc_music",M);renderExtra()});
$("#v-extra").addEventListener("click",ev=>{const b=ev.target.closest("[data-mdel]");if(!b)return;const M=ls.get("bc_music",[]);M.splice(+b.dataset.mdel,1);ls.set("bc_music",M);renderExtra()});

/* ================= GRAFICO ================= */
function chart(svg,pts,pts2,unit,yf){if(!svg)return;const draw=()=>{const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  if(!pts.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="currentColor" opacity=".55" font-size="14">${T("no_data")}</text>`;return}
  const v=[...pts,...(pts2||[])].map(p=>p[1]),lo=Math.min(...v),hi=Math.max(...v),pad=(hi-lo)*.15||Math.max(1,hi*.05),y0=lo>=0?Math.max(0,lo-pad):lo-pad,y1=hi+pad;
  const t=pts.map(p=>+pd(p[0])),ta=Math.min(...t),tb=Math.max(...t),L=48,R=14,Tp=18,B=28;
  const X=d=>L+(tb===ta?(W-L-R)/2:(+pd(d)-ta)/(tb-ta)*(W-L-R)),Y=x=>Tp+(1-(x-y0)/(y1-y0))*(H-Tp-B);
  const line=(ps,c,w)=>ps.length?`<polyline fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" points="${ps.map(p=>X(p[0])+","+Y(p[1])).join(" ")}"/>`+ps.map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" fill="${c}"/>`).join(""):"";
  let g="";for(let i=0;i<=3;i++){const y=y0+(y1-y0)*i/3;g+=`<line x1="${L}" x2="${W-R}" y1="${Y(y)}" y2="${Y(y)}" stroke="currentColor" opacity=".1"/><text x="${L-6}" y="${Y(y)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${yf?yf(y):fmt(y,y>=100?0:1)}</text>`}
  g+=`<text x="${L}" y="${H-8}" font-size="12" fill="currentColor" opacity=".6">${fdate(pts[0][0])}</text><text x="${W-R}" y="${H-8}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${fdate(pts[pts.length-1][0])}</text><text x="${W-R}" y="${Tp-4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${esc(unit)}</text>`;
  svg.innerHTML=g+line(pts2||[],"#8a8d94",1.5)+line(pts,"#ff5a1f",2.5)};
  draw();if(svg._ro)svg._ro.disconnect();svg._ro=new ResizeObserver(draw);svg._ro.observe(svg)}

/* ================= NAV ================= */
let cur="oggi";
function go(v){cur=v;document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("on",x.dataset.v===v));document.querySelectorAll(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));renderAll();window.scrollTo(0,0)}
document.querySelector(".tabs").addEventListener("click",ev=>{const b=ev.target.closest("button");if(b)go(b.dataset.v)});
let RF={af:"all",cat:"all",veg:false},RK={},MDB={cat:null,list:null,det:{}};
const DIET=()=>prof.diet||{al:[],veg:false,vegan:false,other:""};
function recFit(m){const g=prof.goal;if(g==="dimagrire"||g==="definizione")return m[0]<=600&&m[1]>=25;if(g==="massa")return m[0]>=550&&m[1]>=30;if(g==="forza"||g==="performance")return m[1]>=30;return m[1]>=20}
const dietOn=D=>D.al.length||D.veg||D.vegan;
function dietLabel(D){return D.al.map(a=>T("al_"+a)).concat(D.vegan?[T("al_vegan")]:D.veg?[T("al_veg")]:[]).join(", ")}
function renderCucina(){const v=$("#v-cucina"),n=nutrition(prof,lastW()),meals=prof.goal==="massa"?4:3,cap=Math.round(n.kcal/meals),D=DIET(),asked=!!prof.diet;
  const A=RECIPES.map(r=>({r,ad:adaptRecipe(r,D)})),hidden=A.filter(x=>!x.ad.ok).length;
  const L=A.filter(({r,ad})=>ad.ok&&(RF.af==="all"||(RF.af==="af"?!!r.af:!r.af))&&(RF.cat==="all"||r.cat===RF.cat)&&(!RF.veg||!ad.ing.some(x=>MEAT[x[0]]))).map(x=>({...x,m:recMacroI(x.ad.ing,RK[x.r.id]||1),f:recFit(recMacroI(x.ad.ing))})).sort((x,y)=>y.f-x.f);
  const ch=(k,val,lab)=>`<button data-rf="${k}" data-val="${val}" class="${String(RF[k])===String(val)?"pri":""}">${lab}</button>`,li=LI[lang],nm=i=>ING[i][4+li];
  v.innerHTML=`<div class="card"><details class="clhow" ${asked?"":"open"} id="dietBox"><summary>🛡 ${T("al_title")}${dietOn(D)?`: <span style="color:var(--ink)">${esc(dietLabel(D))}</span>`:asked?` · ${T("al_none_s")}`:""}</summary>
   <p class="mut" style="margin:6px 0">${T("al_intro")}</p><div class="rchips" style="flex-wrap:wrap">${ALLERGENS.map(a=>`<button data-al="${a}" class="${D.al.includes(a)?"pri":""}">${T("al_"+a)}</button>`).join("")}</div>
   <div class="rchips" style="flex-wrap:wrap"><button data-al="veg" class="${D.veg&&!D.vegan?"pri":""}">🌱 ${T("al_veg")}</button><button data-al="vegan" class="${D.vegan?"pri":""}">🌿 ${T("al_vegan")}</button></div>
   <input id="alOther" placeholder="${esc(T("al_other"))}" value="${esc(D.other||"")}" style="width:100%"><div class="row" style="margin-top:8px"><button class="pri" id="alSave">${T("save")}</button><button id="alNone">${T("al_none")}</button></div>
   <p class="mut" style="font-size:12px;margin:6px 0 0">${T("al_note")}</p></details>
  <h3>${T("rc_title")}</h3><p class="mut" style="margin-top:0">${T("rc_intro",{k:n.kcal,p:n.prot,m:cap})}</p>
  ${dietOn(D)?`<div class="hint up" style="margin:0 0 8px">✓ ${T("al_active",{l:dietLabel(D)})}${hidden?" · "+T("al_hidden",{n:hidden}):""}</div>`:""}
  <div class="rchips">${ch("af","all",T("rc_all"))}${ch("af","af","♨ "+T("rc_af"))}${ch("af","no",T("rc_noaf"))}</div>
  <div class="rchips">${ch("cat","all",T("rc_allc"))}${["b","m","s","d"].map(c=>ch("cat",c,T("rc_c"+c))).join("")}${D.veg||D.vegan?"":`<button data-rf="veg" class="${RF.veg?"pri":""}">🌱 ${T("rc_veg")}</button>`}</div>
  ${L.length?L.map(({r,ad,m,f})=>{const k=RK[r.id]||1,title=r.n[li],main=(r.ing.find(x=>RMAIN[x[0]])||[])[0],q=(main?RMAIN[main][li]+" ":"")+WEBQ[lang][0].split(" ").slice(-2).join(" "),W=WEBR[lang][0];
   return`<details class="rc"><summary><div class="rhead"><span class="remo cat${r.cat}">${r.e}</span><div style="min-width:0"><h4>${esc(title)}</h4><div class="tg">${r.af?`<span class="af">♨ ${T("rc_af_s")} ${r.af[0]}°C · ${r.af[1]}'</span>`:`<span>${T("rc_noaf_s")}</span>`}<span>⏱ ${r.min}'</span>${ad.subs.length?`<span class="fit">🛡 ${T("al_adapted")}</span>`:""}${f?`<span class="fit">✓ ${T("rc_fit")}</span>`:""}</div></div></div>
   <div class="mac">${m[0]} kcal<small>${T("rc_mac",{p:m[1],c:m[2],f:m[3]})}</small></div></summary>
   <div class="row" style="margin-top:8px"><span class="mut">${T("rc_port")}</span>${[1,1.5,2].map(x=>`<button data-rk="${r.id}" data-k="${x}" class="${k===x?"pri":""}" style="min-height:32px;padding:0 10px">×${fmt(x,1)}</button>`).join("")}</div>
   <ul>${ad.ing.map(([i,g],j)=>{const o=r.ing[j][0];return`<li>${nm(i)}: <b>${Math.round(g*k)} g</b>${o!==i?` <span class="mut">↻ ${T("al_instead",{x:nm(o)})}</span>`:""}</li>`}).join("")}<li class="mut">${T("rc_spice")}</li></ul>
   ${ad.subs.length?`<div class="hint" style="margin:0 0 6px">🛡 ${T("al_subs_note")}</div>`:""}
   <ol>${r.st[li].map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
   ${r.af?`<div class="ov">${T("rc_oven",{t:r.af[0]+20,m:Math.round(r.af[1]*1.4)})}</div>`:`<div class="ov">${T("rc_noaf_d")}</div>`}
   <div class="row" style="margin-top:8px"><a class="lnk" href="https://www.google.com/search?tbm=isch&hl=${lang}&q=${encodeURIComponent(title)}" target="_blank" rel="noopener">📷 ${T("rc_photos")}</a><a class="lnk" href="${W[1].replace("{q}",encodeURIComponent(q))}" target="_blank" rel="noopener">🔗 ${T("rc_similar",{s:W[0]})}</a></div></details>`}).join(""):`<p class="mut">${T("rc_none")}</p>`}
  <p class="mut" style="font-size:13px;margin-bottom:0">${T("rc_note")}</p></div>
  <div class="card"><h3>📸 ${T("mdb_title")}</h3><p class="mut" style="margin-top:0">${T("mdb_intro")}</p>
   <div class="rchips">${MDB_CAT.filter(c=>!(D.veg||D.vegan)||c==="Vegetarian"||c==="Vegan"||c==="Breakfast").map(c=>`<button data-mdb="${c}" class="${MDB.cat===c?"pri":""}">${T("mdb_"+c)}</button>`).join("")}</div><div id="mdbList" class="mdb">${MDB.cat?"":`<p class="mut">${T("mdb_pick")}</p>`}</div>
   <p class="mut" style="font-size:12px;margin-bottom:0">${T("mdb_src")}</p></div>
  <div class="card"><h3>🔗 ${T("web_title")}</h3><p class="mut" style="margin-top:0">${T("web_intro")}</p><div class="weblinks">${WEBR[lang].flatMap(([s,u])=>WEBQ[lang].map(q=>`<a href="${u.replace("{q}",encodeURIComponent(q+(D.al.includes("glutine")?" "+T("al_gf_q"):"")+(D.vegan?" vegan":D.veg?" "+T("al_veg_q"):"")))}" target="_blank" rel="noopener"><b>${s}</b><span>${esc(q)}</span></a>`)).join("")}</div></div>`;
  if(MDB.cat)drawMdb()}
async function drawMdb(){const el=$("#mdbList");if(!el)return;const D=DIET(),cat=MDB.cat;
  if(!MDB.list||MDB.list.c!==cat){el.innerHTML=`<p class="mut">${T("wx_loading").replace(/meteo|weather|météo|tiempo/i,"…")}</p>`;
    try{const r=await fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c="+cat);const j=await r.json();MDB.list={c:cat,m:(j.meals||[]).slice(0,16)}}catch(e){el.innerHTML=`<p class="mut">${T("ai_enet")}</p>`;return}}
  const ids=MDB.list.m.map(m=>m.idMeal);await Promise.all(ids.filter(i=>!MDB.det[i]).map(async i=>{try{const r=await fetch("https://www.themealdb.com/api/json/v1/1/lookup.php?i="+i);const j=await r.json();const m=j.meals[0];const ing=[];for(let k=1;k<=20;k++){if(m["strIngredient"+k])ing.push(m["strIngredient"+k])}MDB.det[i]={src:m.strSource,yt:m.strYoutube,ing:ing.join(", ")}}catch(e){MDB.det[i]={ing:""}}}));
  if(MDB.cat!==cat)return;const other=(D.other||"").split(/[,;]/).map(x=>x.trim()).filter(x=>x.length>2);
  const ok=MDB.list.m.filter(m=>{const d=MDB.det[m.idMeal]||{ing:""};return!D.al.some(a=>MDB_AL[a]&&MDB_AL[a].test(d.ing))&&!other.some(o=>d.ing.toLowerCase().includes(o.toLowerCase()))&&!(D.vegan&&/egg|milk|cheese|butter|cream|honey|yogurt|meat|chicken|beef|fish/i.test(d.ing))}),hid=MDB.list.m.length-ok.length;
  el.innerHTML=(ok.length?ok.map(m=>{const d=MDB.det[m.idMeal]||{};return`<a class="mcard" href="${esc(d.src||"https://www.themealdb.com/meal/"+m.idMeal)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(m.strMealThumb)}/medium" alt=""><b>${esc(m.strMeal)}</b>${d.yt?`<span>▶ video</span>`:""}</a>`}).join(""):`<p class="mut">${T("rc_none")}</p>`)+(hid?`<p class="mut" style="grid-column:1/-1;font-size:12px">${T("al_hidden",{n:hid})}</p>`:"")}
$("#v-cucina").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const D=JSON.parse(JSON.stringify(DIET()));
  if(b.dataset.al){const k=b.dataset.al;if(k==="veg"){D.veg=!D.veg;if(!D.veg)D.vegan=false}else if(k==="vegan"){D.vegan=!D.vegan;D.veg=D.vegan||D.veg}else D.al=D.al.includes(k)?D.al.filter(x=>x!==k):D.al.concat([k]);
    if(k==="latte"&&D.al.includes("latte")&&!D.al.includes("lattosio"))D.al.push("lattosio");D.other=$("#alOther").value;prof.diet=D;ls.set("bc_profile",prof);MDB.list=null;const op=$("#dietBox").open;renderCucina();$("#dietBox").open=op;return}
  if(b.id==="alSave"||b.id==="alNone"){if(b.id==="alNone"){D.al=[];D.veg=false;D.vegan=false;D.other=""}else D.other=$("#alOther").value.trim();prof.diet=D;ls.set("bc_profile",prof);MDB.list=null;renderCucina();toast(T("saved"));return}
  if(b.dataset.mdb){MDB.cat=b.dataset.mdb;document.querySelectorAll("#v-cucina [data-mdb]").forEach(x=>x.classList.toggle("pri",x===b));drawMdb();return}
  if(b.dataset.rf==="veg")RF.veg=!RF.veg;else if(b.dataset.rf)RF[b.dataset.rf]=b.dataset.val;
  if(b.dataset.rk){RK[b.dataset.rk]=+b.dataset.k;const open=[...document.querySelectorAll("#v-cucina details.rc[open] h4")].map(x=>x.textContent);renderCucina();document.querySelectorAll("#v-cucina details.rc h4").forEach(h=>{if(open.includes(h.textContent))h.closest("details").open=true});return}
  if(b.dataset.rf)renderCucina()});

/* ================= CALENDARI COLLEGATI (iCal) ================= */
const CALS=()=>ls.get("bc_cals",[]);
function icsParse(txt){const L=txt.replace(/\r\n/g,"\n").replace(/\n[ \t]/g,"").split("\n"),out=[];let e=null;
  const un=s=>s.replace(/\\n/gi," ").replace(/\\([,;\\])/g,"$1").trim();
  const dt=(v,p)=>{const m=v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/);if(!m)return null;if(!m[4])return{d:new Date(+m[1],m[2]-1,+m[3]),allday:true};
    return{d:m[7]?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]),allday:false}};
  for(const line of L){if(line==="BEGIN:VEVENT"){e={};continue}if(line==="END:VEVENT"){if(e&&e.start)out.push(e);e=null;continue}if(!e)continue;
    const i=line.indexOf(":");if(i<0)continue;const k=line.slice(0,i).split(";")[0].toUpperCase(),v=line.slice(i+1);
    if(k==="DTSTART"){const x=dt(v);if(x){e.start=x.d;e.allday=x.allday}}else if(k==="SUMMARY")e.title=un(v);else if(k==="LOCATION")e.loc=un(v);else if(k==="DESCRIPTION")e.desc=un(v).slice(0,300);else if(k==="STATUS")e.status=v.trim()}
  return out.filter(x=>x.status!=="CANCELLED")}
function icsKind(ev,kind){const s=((ev.title||"")+" "+(ev.desc||"")).toLowerCase();
  if(/annul|cancel|annull/.test(ev.title||""))return null;
  if(kind==="box"||(kind==="auto"&&/crossfit|cross-fit|hyrox|\bwod\b|\bbox\b/.test(s)))return/hyrox/.test(s)?"hyrox":"crossfit";
  if(/entra[iî]nement|allenamento|training|entrenamiento|\bentra[iî]n/.test(s))return kind==="calcio"||kind==="auto"&&/foot|calcio|soccer|fútbol/.test(s)?"calcio_all":kind==="calcio"?"calcio_all":null;
  if(kind==="calcio"||/\bmatch\b|partita|\bvs\.?\b| - | – |contre|championnat|coupe|amical|tournoi|torneo|partido|derby/.test(s))return"calcio";
  return kind==="altro"?"altro":null}
const PRIO={calcio:4,gara:4,hyrox:3,crossfit:2,calcio_all:1,altro:0};
async function fetchIcs(url,proxy){const u=url.trim().replace(/^webcal:/i,"https:");
  try{const r=await fetch(u,{cache:"no-store"});if(r.ok){const t=await r.text();if(/BEGIN:VCALENDAR/.test(t))return t}}catch(e){}
  if(!proxy)throw"cors";const r=await fetch("https://api.allorigins.win/raw?url="+encodeURIComponent(u),{cache:"no-store"});if(!r.ok)throw r.status;const t=await r.text();if(!/BEGIN:VCALENDAR/.test(t))throw"fmt";return t}
function applyIcs(c,txt){const evs=icsParse(txt),from=today(),to=add(today(),60);
  for(const id in items){const o=items[id];if(o.kind==="event"&&o.cal===c.id&&o.date>=from)del(id)}
  let n=0,first=null;const grp={};
  for(const e of evs){const d=ds(e.start);if(d<from||d>to)continue;const k=icsKind(e,c.kind);if(!k)continue;const id="e_"+d,ex=items[id];
    if(ex&&!ex.cal)continue;if(ex&&ex.cal&&(PRIO[ex.type]||0)>=(PRIO[k]||0))continue;
    save({id,kind:"event",date:d,type:k,cal:c.id,title:(e.title||"").slice(0,80),time:e.allday?"":String(e.start.getHours()).padStart(2,"0")+":"+String(e.start.getMinutes()).padStart(2,"0"),loc:(e.loc||"").slice(0,80)});
    n++;const g=CGRP(k==="calcio_all"?"calcio":k);if(g)grp[g]=1;if(!first||d<first.d)first={d,t:k,title:e.title}}
  const C=ls.get("bc_cal_cover",{});for(const g in grp)C[g]=[from,to];ls.set("bc_cal_cover",C);
  c.last=Date.now();c.n=n;c.err=null;c.next=first;return n}
async function syncCal(id,quiet){const L=CALS(),c=L.find(x=>x.id===id);if(!c||!c.url)return;
  try{const t=await fetchIcs(c.url,c.proxy);applyIcs(c,t)}catch(e){c.err=e==="cors"?"cors":"net"}ls.set("bc_cals",L);if(!quiet){renderCals();if(cur==="oggi")renderOggi()}}
async function syncAllCals(){const L=CALS().filter(c=>c.url&&(!c.last||Date.now()-c.last>3*3600e3));for(const c of L)await syncCal(c.id,true);if(L.length&&cur==="oggi")renderOggi()}
function renderCals(){const el=$("#calBox");if(!el)return;const L=CALS(),K=["auto","calcio","box","altro"];
  el.innerHTML=(L.length?L.map(c=>`<div class="calrow"><div class="grow" style="min-width:0"><b>${esc(c.name)}</b> <span class="mut">· ${T("ck_"+c.kind)}</span><br>
    <span class="mut" style="font-size:12px">${c.err==="cors"?`<span style="color:var(--bad)">${T("cal_cors")}</span>`:c.err?`<span style="color:var(--bad)">${T("cal_err")}</span>`:c.last?T("cal_ok",{n:c.n,t:new Date(c.last).toLocaleString(lang,{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})})+(c.next?" · "+T("cal_next",{d:fdate(c.next.d),s:SN(c.next.t)}):""):T("cal_never")}</span>
    ${c.err==="cors"&&!c.proxy?`<br><button data-calpx="${c.id}" style="min-height:32px;margin-top:4px">${T("cal_proxy_btn")}</button>`:""}</div>
    ${c.url?`<button data-calsync="${c.id}" aria-label="sync">⟳</button>`:""}<button data-caldel="${c.id}" aria-label="×">✕</button></div>`).join(""):`<p class="mut" style="margin:4px 0">${T("cal_none")}</p>`)+
   `<div class="calf"><input id="calName" placeholder="${esc(T("cal_name_ph"))}"><input id="calUrl" placeholder="webcal://… / https://….ics" autocomplete="off"><select id="calKind">${K.map(k=>`<option value="${k}">${T("ck_"+k)}</option>`).join("")}</select>
    <div class="row"><button class="pri" id="calAdd">${T("cal_add")}</button><label class="btnl" style="cursor:pointer">📄 ${T("cal_file")}<input type="file" accept=".ics,text/calendar" id="calFile" style="display:none"></label></div></div>
   <details class="clhow"><summary>${T("cal_how_t")}</summary><p><b>SportEasy</b></p><ol><li>${T("cal_se1")}</li><li>${T("cal_se2")}</li><li>${T("cal_se3")}</li></ol>
    <p><b>Xplor Active (CrossFit / Hyrox)</b></p><ol><li>${T("cal_xp1")}</li><li>${T("cal_xp2")}</li><li>${T("cal_xp3")}</li><li>${T("cal_xp4")}</li></ol><p class="mut" style="margin:0">${T("cal_priv")}</p></details>`}

/* ================= COACH AI ================= */
function ctxData(){const t=today();return {date:t,lang,profile:{sex:prof.sex,age:age(prof),height:prof.height,goal:prof.goal,level:prof.level,injuries:prof.inj,weak_points:prof.focus||[],diet:prof.diet?{allergies:prof.diet.al,vegetarian:prof.diet.veg,vegan:prof.diet.vegan,other:prof.diet.other}:null,sports:(prof.sports||[]).map(s=>s.t+" "+(s.d>=0?DN()[s.d]:"var"))},nutrition:nutrition(prof,lastW()),water_ml:waterTarget().ml,
    program:PROG.map(s=>s.k+" "+T("t_"+s.tk)+": "+s.ex.map(e=>XN(e.id)+" "+e.s+"x"+e.lo+"-"+e.hi).join(", ")),week:plan(monday(t)).map(x=>x.d+": "+(x.full||x.lab)),readiness:readiness(t),load:loadStats(),
    sessions:sessions().slice(0,12).map(s=>s.type==="cardio"?{d:s.date,cardio:s.ct,km:s.km,min:Math.round((s.sec||0)/60),hr:s.hr,zone:s.zone}:s.type==="box"?{d:s.date,sport:s.box.t,min:s.dur,rpe:s.box.rpe}:{d:s.date,sheet:s.type,ex:(s.ex||[]).map(e=>XN(exId(e))+": "+e.sets.map(x=>x.kg+"x"+x.r).join(","))}),body:bios().slice(0,8),insights:insights().map(x=>x[0])}}
const ctxTxt=()=>JSON.stringify(ctxData(),null,1);
function ctxMini(){const d=ctxData();d.sessions=(d.sessions||[]).slice(0,6);d.body=(d.body||[]).slice(0,3).map(b=>{const o={...b};delete o.id;delete o.kind;return o});delete d.insights;return JSON.stringify(d)}
async function copyTxt(x){try{await navigator.clipboard.writeText(x);return true}catch(e){return false}}
async function vidFrames(file,n){const v=document.createElement("video");v.muted=true;v.playsInline=true;v.preload="auto";v.src=URL.createObjectURL(file);
  await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=j;setTimeout(j,15000)});const du=v.duration;if(!isFinite(du)||du<=0)throw 0;
  const sc=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement("canvas");c.width=Math.round(v.videoWidth*sc);c.height=Math.round(v.videoHeight*sc);const g=c.getContext("2d"),out=[];
  for(let i=0;i<n;i++){v.currentTime=du*(i+.5)/n;await new Promise(r=>{v.onseeked=r;setTimeout(r,3000)});g.drawImage(v,0,0,c.width,c.height);
    const bl=await new Promise(r=>c.toBlob(r,"image/jpeg",.8));out.push(new File([bl],"frame-"+(i+1)+".jpg",{type:"image/jpeg"}))}
  URL.revokeObjectURL(v.src);return out}

const AIP={chatgpt:{n:"ChatGPT",url:q=>"https://chatgpt.com/?q="+encodeURIComponent(q),home:"https://chatgpt.com/"},claude:{n:"Claude",url:q=>"https://claude.ai/new?q="+encodeURIComponent(q),home:"https://claude.ai/new"},gemini:{n:"Gemini",url:null,home:"https://gemini.google.com/app"}};
const AI={get mode(){return ls.get("bc_ai_mode","chatgpt")},get key(){return ls.get("bc_ai_key","")},get gkey(){return ls.get("bc_gem_key","")},get model(){return ls.get("bc_ai_model","claude-sonnet-5-5")},get gmodel(){return ls.get("bc_gem_model","gemini-3.5-flash")}};
const inApp=()=>(AI.mode==="api_claude"&&!!AI.key)||(AI.mode==="api_gemini"&&!!AI.gkey);
const freeP=()=>AIP[AI.mode]||AIP.chatgpt;
let VF=null,AIBUSY=false,HAND=null;const CHAT=()=>ls.get("bc_chat",[]);
function mdLite(t){return esc(t).replace(/^#{1,4} (.+)$/gm,"<b>$1</b>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").split(/\n{2,}/).map(p=>/^\s*([-•*]|\d+\.) /m.test(p)?"<ul>"+p.split("\n").map(l=>l.replace(/^\s*([-•*]|\d+\.) /,"")).filter(Boolean).map(l=>"<li>"+l+"</li>").join("")+"</ul>":"<p>"+p.replace(/\n/g,"<br>")+"</p>").join("")}
function sysPrompt(){return T("ai_sys")+"\n\nLANG: "+LANGS[lang]+"\nTODAY: "+today()+"\n\nAPP DATA (JSON):\n"+ctxTxt()}
const b64=f=>new Promise((ok,ko)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(",")[1]);fr.onerror=ko;fr.readAsDataURL(f)});
function histMsgs(hist){const H=[];for(const m of (hist||[]).filter(m=>m.r!=="e").slice(-12)){const role=m.r==="u"?"user":"assistant";if(!H.length&&role!=="user")continue;if(H.length&&H[H.length-1].role===role)H[H.length-1].content+="\n\n"+m.t;else H.push({role,content:m.t})}if(H.length&&H[H.length-1].role==="user")H.pop();return H}
/* c = {text, imgs:[base64 jpeg]} */
async function callAI(c,hist,sys){const H=histMsgs(hist);sys=sys||sysPrompt();
  if(AI.mode==="api_gemini"){const go=async model=>fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":AI.gkey},
      body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:H.map(m=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content}]})).concat([{role:"user",parts:(c.imgs||[]).map(d=>({inline_data:{mime_type:"image/jpeg",data:d}})).concat([{text:c.text}])}])})});
    let r=await go(AI.gmodel);if(r.status===404&&AI.gmodel!=="gemini-2.5-flash")r=await go("gemini-2.5-flash");
    if(!r.ok){let m="";try{m=(await r.json()).error.message}catch(e){}throw{st:/API key|API_KEY/i.test(m)?401:r.status,m}}
    const j=await r.json();const t=((j.candidates||[])[0]||{}).content;return t&&t.parts?t.parts.map(p=>p.text||"").join("").trim():T("ai_blocked")}
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"x-api-key":AI.key,"anthropic-version":"2023-06-01","content-type":"application/json","anthropic-dangerous-direct-browser-access":"true"},
    body:JSON.stringify({model:AI.model,max_tokens:1500,system:sys,messages:H.concat([{role:"user",content:(c.imgs&&c.imgs.length)?c.imgs.map(d=>({type:"image",source:{type:"base64",media_type:"image/jpeg",data:d}})).concat([{type:"text",text:c.text}]):c.text}])})});
  if(!r.ok){let m="";try{m=(await r.json()).error.message}catch(e){}throw{st:r.status,m}}
  const j=await r.json();return(j.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("\n").trim()}
function aiErr(e){return e&&e.st===401||e&&e.st===403?T("ai_e401"):e&&e.st===429?T("ai_e429"):e&&(e.st===529||e.st>=500)?T("ai_e5xx"):e&&e.st===400&&/credit|balance|billing/i.test(e.m||"")?T("ai_ecredit"):e&&e.st?T("ai_err",{m:e.st+" "+(e.m||"")}):T("ai_enet")}
async function askAI(label,c){if(AIBUSY)return;AIBUSY=true;const C=CHAT(),hist=C.slice();C.push({r:"u",t:label});ls.set("bc_chat",C);drawChat(true);
  try{const ans=await callAI(c,hist);const C2=CHAT();C2.push({r:"a",t:ans||"…"});ls.set("bc_chat",C2.slice(-30))}catch(e){const C2=CHAT();C2.push({r:"e",t:aiErr(e)});ls.set("bc_chat",C2)}
  AIBUSY=false;drawChat(false)}
function drawChat(wait){const el=$("#aiChat");if(!el)return;const C=CHAT();
  el.innerHTML=(C.length?C.map(m=>`<div class="msg ${m.r}">${m.r==="a"?mdLite(m.t):esc(m.t)}</div>`).join(""):`<div class="msg a">${esc(T("ai_hello",{n:prof.name||""}))}</div>`)+(wait?`<div class="msg a"><span class="typing"><i></i><i></i><i></i></span></div>`:"");
  el.scrollTop=el.scrollHeight}
/* composizione immagini per la modalità gratuita */
async function blobImg(b){const u=URL.createObjectURL(b);const im=new Image();await new Promise((ok,ko)=>{im.onload=ok;im.onerror=ko;im.src=u});return im}
function coverDraw(g,im,x,y,w,h){const r=Math.max(w/im.width,h/im.height),sw=w/r,sh=h/r;g.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h)}
async function gridImage(blobs,cols,labels,cw,ch){const rows=Math.ceil(blobs.length/cols),c=document.createElement("canvas");c.width=cols*cw+(cols+1)*8;c.height=rows*ch+(rows+1)*8;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);
  for(let i=0;i<blobs.length;i++){if(!blobs[i])continue;const im=await blobImg(blobs[i]),x=8+(i%cols)*(cw+8),y=8+Math.floor(i/cols)*(ch+8);coverDraw(g,im,x,y,cw,ch);
    if(labels&&labels[i]){g.font="bold 22px system-ui,sans-serif";const tw=g.measureText(labels[i]).width;g.fillStyle="rgba(0,0,0,.65)";g.fillRect(x+6,y+6,tw+16,32);g.fillStyle="#fff";g.fillText(labels[i],x+14,y+30)}}
  return new Promise(r=>c.toBlob(r,"image/jpeg",.85))}
/* invio: dentro l'app oppure passaggio guidato a ChatGPT/Claude/Gemini */
async function sendAI(o){/* o={label,text,full,imgs:[blob],grid:blob,target} */
  if(inApp()){const imgs=await Promise.all((o.imgs||[]).map(b64));if(o.target){return o.target(imgs)}
    go("oggi");setTimeout(()=>$("#coachCard").scrollIntoView({behavior:"smooth"}),60);return askAI(o.label,{text:o.text,imgs})}
  const p=freeP(),full=o.full;await copyTxt(full);
  if(!o.grid){if(p.url&&full.length<6500)window.open(p.url(full),"_blank","noopener");else{window.open(p.home,"_blank","noopener");toast(T("cl_copied"))}return}
  HAND={p,full,grid:o.grid,url:URL.createObjectURL(o.grid)};const can=!!(navigator.canShare&&navigator.canShare({files:[new File([o.grid],"beast-coach.jpg",{type:"image/jpeg"})]}));
  $("#hPanel").innerHTML=`<div class="row"><h3 class="grow" style="margin:0">${T("h_title",{n:p.n})}</h3><button id="hX">✕</button></div><img src="${HAND.url}" alt="" style="width:100%;border-radius:12px;margin:10px 0;max-height:38vh;object-fit:contain;background:var(--bg)">
   <ol class="hsteps"><li><b>${T("h_s1")}</b><div class="row"><a class="btnl pri" id="hDl" href="${HAND.url}" download="beast-coach-${today()}.jpg">⬇ ${T("h_save")}</a>${can?`<button id="hSh">↗ ${T("h_share")}</button>`:""}</div></li>
   <li><b>${T(p.url?"h_s2":"h_s2g",{n:p.n})}</b><div class="row"><button class="pri" id="hOpen">${T("h_open",{n:p.n})}</button></div></li><li>${T("h_s3",{n:p.n})}</li></ol><p class="mut" style="font-size:13px;margin:0">${T(p.url?"h_note":"h_note_g")}</p>`;
  $("#hSheet").classList.add("on")}
$("#hSheet").addEventListener("click",async ev=>{const b=ev.target.closest("button,a");if(ev.target.id==="hBk"||(b&&b.id==="hX")){$("#hSheet").classList.remove("on");return}if(!b||!HAND)return;
  if(b.id==="hDl")b.classList.remove("pri");
  if(b.id==="hSh"){try{await navigator.share({files:[new File([HAND.grid],"beast-coach.jpg",{type:"image/jpeg"})]})}catch(e){}}
  if(b.id==="hOpen"){await copyTxt(HAND.full);const p=HAND.p;window.open(p.url&&HAND.full.length<6500?p.url(HAND.full):p.home,"_blank","noopener")}});
function renderCoach(){const ids=[...new Set(PROG.flatMap(s=>s.ex.map(e=>e.id)))],on=inApp(),md=AI.mode,pn=on?(md==="api_gemini"?"Gemini":"Claude"):freeP().n;
  $("#coachCard").innerHTML=`<div class="row"><h3 class="grow" style="margin:0">🤖 ${T("cl_title")}</h3><span class="badge">${on?"✓ "+T("ai_inapp")+" · "+pn:T("ai_free")}</span></div>
  <p class="mut">${on?T("ai_sub_on"):T("ai_sub_free",{n:pn})}</p>
  ${on?"":`<div class="rchips"><span class="mut" style="align-self:center;font-size:13px">${T("ai_with")}</span>${["chatgpt","claude","gemini"].map(k=>`<button data-aim="${k}" class="${(AIP[md]?md:"chatgpt")===k?"pri":""}">${AIP[k].n}</button>`).join("")}<button data-aim="set">⚙ ${T("ai_inapp")}</button></div>`}
  ${on?`<div class="chat" id="aiChat"></div>`:""}
  <textarea id="clQ" rows="2" placeholder="${esc(T("cl_ph"))}" style="width:100%"></textarea>
  <div class="row" style="margin-top:8px"><button class="pri" id="clAsk">${T("cl_ask")}</button><button id="clWeek">${T("cl_week")}</button>${on?`<button id="aiClr">${T("ai_clear")}</button><button data-aim="set">⚙</button>`:""}</div>
  <h3 style="margin-top:18px">🎥 ${T("cl_vid_t")}</h3><p class="mut" style="margin-top:0">${T("cl_vid_d2",{n:pn})}</p>
  <label class="mut" style="display:grid;gap:4px">${T("cl_ex")}<select id="clEx">${ids.map(id=>`<option value="${id}">${esc(XN(id))}</option>`).join("")}</select></label>
  <label class="mut" style="display:grid;gap:4px;margin-top:8px">${T("cl_video")}<input type="file" accept="video/*" id="clVid"></label><div class="frs" id="clFr"></div>
  <button class="pri" id="clVgo" style="margin-top:8px;width:100%">${T("cl_vid_go2",{n:pn})}</button>`;
  if(on)drawChat(AIBUSY)}
function openAISet(){openProfile();setTimeout(()=>{const k=$("#aiSet");if(k)k.scrollIntoView({behavior:"smooth",block:"start"})},300)}
$("#coachCard").addEventListener("change",async ev=>{if(ev.target.id!=="clVid")return;const f=ev.target.files[0];VF=null;$("#clFr").innerHTML="";if(!f)return;
  toast(T("cl_extracting"));try{VF=await vidFrames(f,6);$("#clFr").innerHTML=VF.map(x=>`<img src="${URL.createObjectURL(x)}" alt="">`).join("")}catch(e){toast(T("cl_vfail"))}});
$("#coachCard").addEventListener("click",async ev=>{const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.aim){if(b.dataset.aim==="set"){openAISet();return}ls.set("bc_ai_mode",b.dataset.aim);renderCoach();return}
  if(b.id==="aiClr"){ls.set("bc_chat",[]);drawChat(false);return}
  if(b.id==="clAsk"){const q=$("#clQ").value.trim();if(!q){$("#clQ").focus();toast(T("cl_noq"));return}$("#clQ").value="";sendAI({label:q,text:q,full:T("cl_ask_p",{q})+"\n\n"+ctxMini()})}
  if(b.id==="clWeek")sendAI({label:T("cl_week"),text:T("coach_prompt"),full:T("coach_prompt")+"\n\n"+ctxMini()});
  if(b.id==="clVgo"){if(!VF){toast(T("cl_novid"));return}const id=$("#clEx").value,inj=(prof.inj||[]).map(i=>i==="altro"?(prof.injOther||""):T("i_"+i)).join(", ");
    const txt=T("cl_vid_p",{e:XN(id),s:sexAge()})+(inj?"\n"+T("cl_inj",{i:inj}):"")+"\n"+T("cl_last")+" "+lastTxt(id);
    const grid=inApp()?null:await gridImage(VF,3,VF.map((x,i)=>String(i+1)),360,480);
    sendAI({label:"🎥 "+T("cl_vid_t")+": "+XN(id),text:txt,full:txt+"\n"+T("h_grid6"),imgs:VF,grid})}});
const sexAge=()=>(prof.sex==="F"?"F":"M")+", "+age(prof)+", "+prof.height+" cm, "+fmt(lastW())+" kg, "+T("l_"+prof.level);
function lastTxt(id){const e=lastFor(id);return e?e.sets.map(x=>x.kg+"×"+x.r).join(", "):"–"}
function dimTabs(){const b=document.querySelector('.tabs [data-v=cardio]');if(b&&prof)b.classList.toggle("dim",cardioPlan().optional)}
function renderAll(){dimTabs();({oggi:renderOggi,pesi:renderPesi,cardio:renderCardio,corpo:renderCorpo,storico:renderStorico,extra:renderExtra,cucina:renderCucina})[cur]()}
setInterval(()=>{tick();tTick();liveTick()},1000);
let wl=null;async function lock(){try{if((draft||live)&&navigator.wakeLock&&!wl){wl=await navigator.wakeLock.request("screen");wl.addEventListener("release",()=>{wl=null})}}catch(e){}}
document.addEventListener("click",lock);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")lock()});
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
if(prof&&PROG&&PROG[0]&&PROG[0].v===4)openApp();
else if(prof){PROG=buildProgram(prof);ls.set("bc_program",PROG);openApp()}
else startSetup();
}
