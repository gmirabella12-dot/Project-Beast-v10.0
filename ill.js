/* Illustrazioni degli esercizi: omino stilizzato, vista di lato, posizione iniziale e finale */
const S0={H:[50,13],N:[50,23],P:[50,52],K:[50,73],A:[50,94]};
const POSE={
squat:[{...S0,E:[42,28],W:[46,22],bar:"W"},{H:[54,32],N:[50,41],E:[42,44],W:[46,38],P:[34,66],K:[58,68],A:[50,94],bar:"W"}],
hinge:[{...S0,E:[50,38],W:[50,54],bar:"W"},{H:[78,34],N:[70,40],E:[70,52],W:[70,64],P:[44,54],K:[48,74],A:[50,94],bar:"W"}],
lunge:[{H:[50,11],N:[50,21],E:[50,35],W:[50,48],P:[50,50],K:[58,71],A:[60,94],K2:[43,72],A2:[34,94],db:"W"},{H:[49,25],N:[49,35],E:[49,49],W:[49,62],P:[48,64],K:[62,66],A:[62,94],K2:[40,82],A2:[26,92],db:"W"}],
press:[{H:[14,40],N:[20,48],E:[26,60],W:[32,66],P:[32,72],K:[44,52],A:[62,60],plate:"A",seat:"press"},{H:[14,40],N:[20,48],E:[26,60],W:[32,66],P:[32,72],K:[54,58],A:[76,52],plate:"A",seat:"press"}],
hamc:[{H:[38,26],N:[38,36],E:[40,50],W:[44,60],P:[40,62],K:[64,62],A:[84,68],seat:"chair"},{H:[38,26],N:[38,36],E:[40,50],W:[44,60],P:[40,62],K:[64,62],A:[64,86],seat:"chair"}],
calf:[{...S0,E:[50,38],W:[50,52],A:[48,95],T:[58,95]},{H:[50,7],N:[50,17],E:[50,32],W:[50,46],P:[50,46],K:[50,67],A:[48,89],T:[58,95]}],
bench:[{H:[18,62],N:[28,64],E:[30,50],W:[30,36],P:[60,64],K:[74,70],A:[80,94],bar:"W",bench:"flat"},{H:[18,62],N:[28,64],E:[20,72],W:[30,58],P:[60,64],K:[74,70],A:[80,94],bar:"W",bench:"flat"}],
incl:[{H:[28,42],N:[34,50],E:[42,36],W:[46,22],P:[58,72],K:[72,72],A:[76,94],db:"W",bench:"incl"},{H:[28,42],N:[34,50],E:[28,60],W:[38,46],P:[58,72],K:[72,72],A:[76,94],db:"W",bench:"incl"}],
ohp:[{H:[50,22],N:[50,32],E:[40,40],W:[42,30],P:[50,62],K:[66,62],A:[66,90],db:"W",seat:"chair"},{H:[50,22],N:[50,32],E:[46,18],W:[48,6],P:[50,62],K:[66,62],A:[66,90],db:"W",seat:"chair"}],
vpull:[{H:[50,30],N:[50,40],E:[46,22],W:[44,8],P:[50,66],K:[66,66],A:[66,90],barH:"W",seat:"chair"},{H:[50,30],N:[50,40],E:[38,52],W:[44,34],P:[50,66],K:[66,66],A:[66,90],barH:"W",seat:"chair"}],
row:[{H:[34,38],N:[36,48],E:[54,50],W:[70,50],P:[36,74],K:[58,66],A:[76,74],handle:"W"},{H:[34,38],N:[36,48],E:[22,56],W:[44,54],P:[36,74],K:[58,66],A:[76,74],handle:"W"}],
row2:[{H:[70,40],N:[62,46],E:[62,60],W:[62,74],P:[40,70],K:[40,88],A:[30,94],db:"W",bench:"incl2"},{H:[70,40],N:[62,46],E:[48,48],W:[56,58],P:[40,70],K:[40,88],A:[30,94],db:"W",bench:"incl2"}],
fly:[{H:[50,22],N:[50,32],E:[32,36],W:[22,38],P:[50,62],K:[66,62],A:[66,90],handle:"W",seat:"chair"},{H:[50,22],N:[50,32],E:[66,36],W:[76,38],P:[50,62],K:[66,62],A:[66,90],handle:"W",seat:"chair"}],
lat:[{...S0,E:[44,38],W:[42,52],db:"W"},{...S0,E:[64,26],W:[76,24],db:"W"}],
rear:[{H:[76,30],N:[68,36],E:[68,48],W:[68,60],P:[44,52],K:[48,74],A:[50,94],db:"W"},{H:[76,30],N:[68,36],E:[58,30],W:[50,26],P:[44,52],K:[48,74],A:[50,94],db:"W"}],
face:[{...S0,E:[64,26],W:[78,26],handle:"W"},{...S0,E:[40,18],W:[56,16],handle:"W"}],
tri:[{...S0,E:[50,40],W:[62,32],handle:"W"},{...S0,E:[50,40],W:[54,58],handle:"W"}],
tri2:[{...S0,E:[56,12],W:[44,24],db:"W"},{...S0,E:[56,12],W:[58,2],db:"W"}],
bi:[{...S0,E:[50,40],W:[52,56],db:"W"},{...S0,E:[50,40],W:[58,28],db:"W"}],
pallof:[{...S0,E:[56,36],W:[56,30],handle:"W"},{...S0,E:[64,32],W:[78,32],handle:"W"}],
deadbug:[{H:[16,82],N:[26,82],E:[28,70],W:[28,58],P:[56,82],K:[56,64],A:[70,64]},{H:[16,82],N:[26,82],E:[14,74],W:[4,70],P:[56,82],K:[72,74],A:[88,80]}],
plank:[{H:[18,66],N:[26,70],E:[26,86],W:[38,86],P:[56,74],K:[72,80],A:[88,88]}],
hipthr:[{H:[18,62],N:[28,66],E:[36,74],W:[46,80],P:[48,84],K:[66,72],A:[70,94],bar:"P",bench:"low"},{H:[18,62],N:[28,64],E:[36,62],W:[46,62],P:[48,62],K:[66,62],A:[70,94],bar:"P",bench:"low"}],
abd:[{...S0,E:[44,38],W:[42,52],K2:[50,73],A2:[50,94]},{...S0,E:[44,38],W:[42,52],K2:[58,72],A2:[68,90]}],
gkb:[{...S0,E:[58,30],W:[64,30],K2:[50,73],A2:[50,94]},{...S0,E:[58,30],W:[64,30],K2:[40,68],A2:[24,72]}],
lext:[{H:[38,26],N:[38,36],E:[40,50],W:[44,60],P:[40,62],K:[64,62],A:[64,86],seat:"chair"},{H:[38,26],N:[38,36],E:[40,50],W:[44,60],P:[40,62],K:[64,62],A:[86,58],seat:"chair"}],
pushup:[{H:[20,58],N:[28,62],E:[28,74],W:[28,86],P:[56,72],K:[72,79],A:[88,86]},{H:[20,74],N:[28,78],E:[40,72],W:[28,86],P:[56,82],K:[72,84],A:[88,88]}]};
const ILLID={squat_bb:"squat",box_squat:"squat",goblet:"squat",bw_squat:"squat",goblet_pause:"squat",wallsit:"squat",legpress:"press",rdl_bb:"hinge",rdl_db:"hinge",hipthrust:"hipthr",glute_bridge_db:"hipthr",glute_sl:"hipthr",ham_bridge:"hipthr",
bulgarian:"lunge",rev_lunge:"lunge",stepup:"lunge",legcurl:"hamc",legext:"lext",calf:"calf",calf_db:"calf",calf_bw:"calf",bench_bb:"bench",bench_db:"bench",bench_neutral:"bench",pushup:"pushup",pushup_wide:"pushup",pushup_close:"pushup",pushup_decl:"pushup",
incl_db:"incl",chest_press:"incl",ohp_db:"ohp",ohp_db_home:"ohp",landmine:"ohp",pike:"pushup",lat_wide:"vpull",lat_neutral:"vpull",pullup:"vpull",row_db:"row2",inv_row:"row",cable_row:"row",row_chest:"row2",superman:"plank",
pecdeck:"fly",fly_db:"fly",lat_cable:"lat",lat_db:"lat",lat_band:"lat",lat_cuff:"lat",revpec:"rear",rear_db:"rear",yt:"rear",facepull:"face",facepull_band:"face",pushdown:"tri",french_db:"tri2",french_cable:"tri2",kickback:"tri",dips_chair:"tri",
curl_incl:"bi",curl_db:"bi",curl_band:"bi",curl_rope:"bi",pallof:"pallof",deadbug:"deadbug",abwheel:"plank",sideplank:"plank",plank:"plank",birddog:"deadbug",abduct:"abd",band_abd:"abd",kickback_cable:"gkb",donkey:"gkb"};
function drawPose(p){const L=(a,b,w,o)=>p[a]&&p[b]?`<line x1="${p[a][0]}" y1="${p[a][1]}" x2="${p[b][0]}" y2="${p[b][1]}" stroke="currentColor" stroke-width="${w||4}" stroke-linecap="round" opacity="${o||1}"/>`:"";
  let s=`<line x1="2" y1="97" x2="98" y2="97" stroke="currentColor" stroke-width="1.5" opacity=".3"/>`;
  const eq="#ff5a1f",gr="currentColor";
  if(p.bench==="flat")s+=`<rect x="12" y="68" width="58" height="5" rx="2" fill="${gr}" opacity=".3"/><line x1="20" y1="73" x2="20" y2="96" stroke="${gr}" stroke-width="3" opacity=".3"/><line x1="62" y1="73" x2="62" y2="96" stroke="${gr}" stroke-width="3" opacity=".3"/>`;
  if(p.bench==="incl")s+=`<line x1="26" y1="50" x2="60" y2="78" stroke="${gr}" stroke-width="6" stroke-linecap="round" opacity=".3"/><line x1="56" y1="78" x2="56" y2="96" stroke="${gr}" stroke-width="3" opacity=".3"/>`;
  if(p.bench==="incl2")s+=`<line x1="40" y1="76" x2="70" y2="42" stroke="${gr}" stroke-width="6" stroke-linecap="round" opacity=".3"/><line x1="46" y1="76" x2="46" y2="96" stroke="${gr}" stroke-width="3" opacity=".3"/>`;
  if(p.bench==="low")s+=`<rect x="6" y="68" width="26" height="5" rx="2" fill="${gr}" opacity=".3"/><line x1="18" y1="73" x2="18" y2="96" stroke="${gr}" stroke-width="3" opacity=".3"/>`;
  if(p.seat==="chair")s+=`<rect x="34" y="64" width="26" height="5" rx="2" fill="${gr}" opacity=".3"/><line x1="46" y1="69" x2="46" y2="96" stroke="${gr}" stroke-width="3" opacity=".3"/>`;
  if(p.seat==="press")s+=`<line x1="10" y1="40" x2="36" y2="78" stroke="${gr}" stroke-width="6" stroke-linecap="round" opacity=".3"/>`;
  s+=L("K2","A2",6,.35)+L("P","K2",7,.35)+L("N","P",9)+L("P","K",7)+L("K","A",6)+L("A","T",4)+L("N","E",5.5)+L("E","W",5);
  if(p.handle&&!p.db){const c=p[p.handle];s+=`<line x1="${c[0]}" y1="${c[1]}" x2="${c[0]>50?98:2}" y2="${c[1]<40?2:c[1]}" stroke="#ff5a1f" stroke-width="1.2" stroke-dasharray="2 2" opacity=".7"/>`}
  s+=`<circle cx="${p.H[0]}" cy="${p.H[1]}" r="7.5" fill="currentColor"/>`;
  const at=k=>p[p[k]];
  if(p.bar){const c=at("bar");s+=`<circle cx="${c[0]}" cy="${c[1]}" r="7" fill="none" stroke="${eq}" stroke-width="3"/><circle cx="${c[0]}" cy="${c[1]}" r="2" fill="${eq}"/>`}
  if(p.db){const c=at("db");s+=`<rect x="${c[0]-6}" y="${c[1]-2.5}" width="12" height="5" rx="1.5" fill="${eq}"/>`}
  if(p.barH){const c=at("barH");s+=`<line x1="${c[0]-13}" y1="${c[1]}" x2="${c[0]+13}" y2="${c[1]}" stroke="${eq}" stroke-width="3.5" stroke-linecap="round"/><line x1="${c[0]}" y1="${c[1]}" x2="${c[0]}" y2="0" stroke="${eq}" stroke-width="1.2" opacity=".6"/>`}
  if(p.handle){const c=at("handle");s+=`<circle cx="${c[0]}" cy="${c[1]}" r="3.5" fill="${eq}"/>`}
  if(p.plate){const c=at("plate");s+=`<line x1="${c[0]+5}" y1="${c[1]-14}" x2="${c[0]+5}" y2="${c[1]+12}" stroke="${eq}" stroke-width="4" stroke-linecap="round"/>`}
  return`<svg viewBox="0 0 100 100" role="img" style="width:100%;height:auto;display:block">${s}</svg>`}
function illHTML(id,T){const k=ILLID[id]||"plank",P=POSE[k];
  return`<div style="display:grid;grid-template-columns:repeat(${P.length},minmax(0,1fr));gap:8px;max-width:${P.length*150}px">${P.map((p,i)=>`<figure style="margin:0;background:var(--bg);border-radius:12px;padding:6px;color:#3a3d44"><figcaption style="font-size:12px;color:var(--mut);text-align:center">${P.length===1?T("ill_hold"):T(i?"ill_end":"ill_start")}</figcaption>${drawPose(p)}</figure>`).join("")}</div>`}
/* ===== Attrezzi: disegno della macchina/attrezzo e nome per la ricerca foto ===== */
const EQN={rack:["Rack per squat con bilanciere","Squat rack with barbell","Cage à squat avec barre","Jaula de sentadillas con barra"],bb:["Bilanciere olimpico","Olympic barbell","Barre olympique","Barra olímpica"],db:["Manubri","Dumbbells","Haltères","Mancuernas"],
bench:["Panca piana","Flat bench","Banc plat","Banco plano"],ibench:["Panca regolabile","Adjustable bench","Banc réglable","Banco ajustable"],cable:["Stazione ai cavi","Cable station","Station à poulies","Estación de poleas"],
latpd:["Lat machine","Lat pulldown machine","Machine tirage vertical","Máquina de jalón al pecho"],crow:["Pulley basso","Seated cable row machine","Machine tirage horizontal","Máquina de remo sentado en polea"],
lpress:["Leg press 45°","45° leg press machine","Presse à cuisses 45°","Prensa de piernas 45°"],lcurl:["Leg curl seduto","Seated leg curl machine","Machine leg curl assis","Máquina de curl femoral sentado"],lext:["Leg extension","Leg extension machine","Machine leg extension","Máquina de extensión de cuádriceps"],
pdeck:["Pec deck","Pec deck machine","Machine pec deck","Máquina contractora de pecho"],cpress:["Chest press","Chest press machine","Machine développé assis","Máquina de press de pecho"],calfm:["Calf machine","Standing calf raise machine","Machine mollets debout","Máquina de gemelos de pie"],
abdm:["Abductor machine","Hip abductor machine","Machine à abducteurs","Máquina de abductores"],pullbar:["Sbarra per trazioni","Pull-up bar","Barre de traction","Barra de dominadas"],band:["Elastico fitness","Resistance band","Élastique de fitness","Banda elástica"],mat:["Tappetino","Exercise mat","Tapis de sol","Esterilla"]};
const EQ={squat_bb:["rack","bb"],box_squat:["rack","bench"],goblet:["db"],goblet_pause:["db"],bw_squat:["mat"],wallsit:["mat"],legpress:["lpress"],rdl_bb:["bb"],rdl_db:["db"],hipthrust:["bench","bb"],glute_bridge_db:["db","mat"],glute_sl:["mat"],ham_bridge:["mat"],
bulgarian:["bench","db"],rev_lunge:["db"],stepup:["bench","db"],legcurl:["lcurl"],legext:["lext"],calf:["calfm"],calf_db:["db"],calf_bw:["mat"],bench_bb:["bench","bb"],bench_db:["bench","db"],bench_neutral:["bench","db"],pushup:["mat"],pushup_wide:["mat"],pushup_close:["mat"],pushup_decl:["bench"],
incl_db:["ibench","db"],chest_press:["cpress"],ohp_db:["ibench","db"],ohp_db_home:["db"],landmine:["bb"],pike:["mat"],lat_wide:["latpd"],lat_neutral:["latpd"],pullup:["pullbar"],row_db:["bench","db"],inv_row:["rack"],cable_row:["crow"],row_chest:["ibench","db"],superman:["mat"],
pecdeck:["pdeck"],fly_db:["bench","db"],lat_cable:["cable"],lat_db:["db"],lat_band:["band"],lat_cuff:["cable"],revpec:["pdeck"],rear_db:["db"],yt:["ibench","db"],facepull:["cable"],facepull_band:["band"],pushdown:["cable"],french_db:["db"],french_cable:["cable"],kickback:["db"],dips_chair:["bench"],
curl_incl:["ibench","db"],curl_db:["db"],curl_band:["band"],curl_rope:["cable"],pallof:["cable"],deadbug:["mat"],abwheel:["mat"],sideplank:["mat"],plank:["mat"],birddog:["mat"],abduct:["abdm"],band_abd:["band"],kickback_cable:["cable"],donkey:["mat"]};
function eqSVG(k){const A="#ff5a1f",G="currentColor",f=(x,y,w,h,o,r)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r==null?2:r}" fill="${G}" opacity="${o||.55}"/>`,l=(a,b,c,d,w,col,o)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col||G}" stroke-width="${w||3}" stroke-linecap="round" opacity="${o||.7}"/>`,
 stack=(x)=>f(x,14,16,60,.18,2)+[0,1,2,3,4,5,6,7].map(i=>f(x+2,40+i*4.2,12,3.2,.6,1)).join("")+l(x+8,14,x+8,40,1.5,G,.6),
 plate=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${A}"/><circle cx="${x}" cy="${y}" r="${r*.25}" fill="#fff"/>`,
 dbell=(x,y)=>f(x-11,y-1.5,22,3,.8,1)+`<rect x="${x-13}" y="${y-7}" width="6" height="14" rx="1.5" fill="${A}"/><rect x="${x+7}" y="${y-7}" width="6" height="14" rx="1.5" fill="${A}"/>`;
 const D={
 bb:l(6,40,114,40,3)+`<rect x="18" y="22" width="9" height="36" rx="2" fill="${A}"/><rect x="28" y="28" width="6" height="24" rx="2" fill="${A}" opacity=".8"/><rect x="93" y="22" width="9" height="36" rx="2" fill="${A}"/><rect x="86" y="28" width="6" height="24" rx="2" fill="${A}" opacity=".8"/>`,
 rack:f(24,6,6,70,.5)+f(90,6,6,70,.5)+f(18,74,84,4,.4)+l(30,30,36,30,3)+l(84,30,90,30,3)+l(10,27,110,27,3)+`<rect x="14" y="17" width="7" height="20" rx="2" fill="${A}"/><rect x="99" y="17" width="7" height="20" rx="2" fill="${A}"/>`+l(30,52,90,52,2,G,.4),
 db:dbell(36,30)+dbell(82,52),
 bench:f(18,36,84,9,.7,4)+f(28,45,5,30,.5)+f(87,45,5,30,.5)+f(20,74,22,4,.45)+f(78,74,24,4,.45),
 ibench:`<g transform="rotate(-32 50 44)">${f(22,38,54,9,.7,4)}</g>`+f(58,46,34,9,.7,4)+f(70,55,5,20,.5)+f(40,56,5,19,.5)+f(30,74,60,4,.45)+l(36,56,40,40,3,G,.5),
 cable:f(52,4,16,72,.25,2)+stack(52)+f(10,4,100,5,.5)+f(10,4,5,72,.5)+f(105,4,5,72,.5)+f(6,74,108,4,.45)+l(18,10,38,46,1.5,A,.9)+l(102,10,82,46,1.5,A,.9)+`<circle cx="38" cy="47" r="4" fill="${A}"/><circle cx="82" cy="47" r="4" fill="${A}"/>`,
 latpd:stack(84)+f(80,4,24,5,.5)+l(92,9,58,12,2.5,G,.6)+l(58,12,58,34,1.5,A,.9)+l(36,34,80,34,3.5,A,1)+f(46,60,30,6,.7,3)+f(58,66,5,10,.5)+f(50,48,22,5,.55,3)+f(40,74,70,4,.45),
 crow:stack(92)+l(92,64,72,64,1.5,A,.9)+`<circle cx="70" cy="64" r="3.5" fill="${A}"/>`+f(10,56,58,6,.7,3)+f(14,62,4,12,.5)+f(58,62,4,12,.5)+f(76,52,5,22,.6)+f(6,74,108,4,.45),
 lpress:l(30,74,100,18,6,G,.35)+`<g transform="rotate(-38 80 36)">${f(66,26,30,8,.7,3)}</g>`+`<rect x="62" y="20" width="10" height="20" rx="2" fill="${A}" transform="rotate(-38 67 30)"/>`+f(14,52,28,7,.7,3)+`<g transform="rotate(-55 22 44)">${f(8,40,26,7,.7,3)}</g>`+f(10,74,100,4,.45),
 lcurl:stack(94)+f(16,48,42,8,.7,3)+f(16,18,8,32,.7,3)+f(28,59,5,15,.5)+l(58,52,72,62,3,G,.6)+`<rect x="64" y="58" width="16" height="7" rx="3.5" fill="${A}"/>`+f(54,38,10,6,.6,3)+f(10,74,100,4,.45),
 lext:stack(94)+f(16,48,42,8,.7,3)+f(16,18,8,32,.7,3)+f(28,59,5,15,.5)+l(58,52,62,70,3,G,.6)+`<rect x="55" y="68" width="16" height="7" rx="3.5" fill="${A}"/>`+f(10,74,100,4,.45),
 pdeck:stack(96)+f(44,8,6,66,.5)+f(36,48,22,7,.7,3)+f(40,16,14,30,.6,3)+l(30,18,14,30,4,A,1)+l(64,18,80,30,4,A,1)+f(10,74,100,4,.45),
 cpress:stack(96)+f(18,16,8,40,.7,3)+f(18,52,30,7,.7,3)+f(30,59,5,15,.5)+l(26,30,62,30,3,G,.6)+`<rect x="60" y="22" width="7" height="16" rx="3" fill="${A}"/>`+f(10,74,100,4,.45),
 calfm:stack(96)+f(36,8,6,66,.5)+f(28,18,30,7,.7,3)+`<rect x="30" y="12" width="10" height="7" rx="3" fill="${A}"/><rect x="46" y="12" width="10" height="7" rx="3" fill="${A}"/>`+f(26,68,26,6,.7,2)+f(10,74,100,4,.45),
 abdm:stack(96)+f(20,48,44,8,.7,3)+f(20,18,8,32,.7,3)+f(36,56,5,18,.5)+`<rect x="58" y="40" width="7" height="22" rx="3" fill="${A}"/><rect x="70" y="40" width="7" height="22" rx="3" fill="${A}" opacity=".6"/>`+f(10,74,100,4,.45),
 pullbar:f(14,4,6,72,.5)+f(100,4,6,72,.5)+l(14,14,106,14,4,A,1)+f(8,74,104,4,.45),
 band:`<path d="M20 60 C 30 10, 90 10, 100 60" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round"/>`+`<rect x="12" y="58" width="16" height="7" rx="3" fill="${G}" opacity=".6"/><rect x="92" y="58" width="16" height="7" rx="3" fill="${G}" opacity=".6"/>`,
 mat:`<rect x="10" y="56" width="100" height="8" rx="3" fill="${A}" opacity=".85"/><ellipse cx="104" cy="56" rx="8" ry="10" fill="${A}"/>`};
 return`<svg viewBox="0 0 120 80" style="width:100%;height:auto;display:block">${D[k]||D.mat}</svg>`}
function eqHTML(id,lang,LI,T){const ks=EQ[id]||["mat"];
  return`<div class="eqs">${ks.map(k=>{const n=EQN[k][LI[lang]]||EQN[k][0];
    return`<a class="eq" href="https://www.google.com/search?tbm=isch&hl=${lang}&q=${encodeURIComponent(n)}" target="_blank" rel="noopener">${eqSVG(k)}<b>${n}</b><span>📷 ${T("eq_photo")}</span></a>`}).join("")}</div>`}
