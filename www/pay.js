/* حقوق و فیش حقوقی – مبالغ به تومان */
const RATES={
1404:{min:346366,house:900000,bon:2200000,marry:500000,sen:9400,exempt:24e6,br:"30000000:10,38000000:15,50000000:20,66666667:25,0:30"},
1405:{min:554185,house:3000000,bon:2200000,marry:500000,sen:16667,exempt:40e6,br:"80000000:10,100000000:15,120000000:20,140000000:25,0:30"}};
S.rates=Object.assign({},RATES,S.rates);S.co=S.co||[];S.emp=S.emp||[];S.pv=S.pv||"list";
const num=v=>+fa(String(v??"")).replace(/[^\d.]/g,"")||0;
const R=n=>Math.round(n),M=n=>pn(R(n).toLocaleString("en-US")).replace(/,/g,"٬");
const days=v=>fa(String(v||"")).split(/[,،\s]+/).map(Number).filter(Boolean);
const CAL={1404:["1,2,3,4,11,12,13","4","14,15,16,24","14,15","23,31","2,10,19","","","3","13,27","15,22","20,29"],
1405:["1,2,3,4,12,13,25","","6,14,15","3,4","13,21,22,30","8","","22","","2,16","4,22","9,19,20,29"]};
const SOLAR={1:"1,2,3,4,12,13",3:"14,15",11:"22",12:"29"};
const holidays=(y,m)=>days(CAL[y]?CAL[y][m-1]:SOLAR[m]);
const SH={office:"روزکار اداری","A12":"شیفت A ۱۲-۲۴","B12":"شیفت B ۱۲-۲۴","C12":"شیفت C ۱۲-۲۴","A24":"شیفت A ۲۴-۴۸","B24":"شیفت B ۲۴-۴۸","C24":"شیفت C ۲۴-۴۸"};
const mlen=(y,m)=>m<=6?31:m<=11?30:(j2d(y+1,1,1)-j2d(y,1,1)==366?30:29);
const OPT=[["house","حق مسکن"],["bon","بن خواربار"],["marry","حق تأهل (متأهل)"],["child","حق اولاد"],["sen","پایه سنوات (سابقه یک سال)"],["shiftp","حق نوبت‌کاری (ماده ۵۶)"],["night","شب‌کاری ۳۵٪ (ماده ۵۸، غیرنوبتی)"],["ot","اضافه‌کاری ۱۴۰٪ (ماده ۵۹)"],["fri","جمعه‌کاری ۴۰٪ (ماده ۶۲)"],["hol","تعطیل‌کاری ۱۴۰٪"],["eidi","عیدی و پاداش (ماهانه)"],["sev","سنوات پایان خدمت (ماهانه)"],["ins","کسر بیمه ۷٪"],["tax","کسر مالیات"]];

function calc(e,y,m,p){
 const rt=S.rates[y];if(!rt)return null;
 const on=k=>p.on[k],len=mlen(y,m),first=j2d(y,m,1),hol=[...new Set([...holidays(y,m),...days(p.hol)])],leave=days(p.leave),abs=days(p.abs);
 const office=e.shift=="office",g=e.shift[0],md=+e.shift.slice(1);
 let worked=0,night=0,fri=0,holh=0,req=0,nD=0,nN=0;
 const sj=fa(String(e.start||"")).split(/[\/\-.]/).map(Number),hired=sj.length==3&&sj[0]>1300?j2d(...sj):0;
 const isF=j=>mod(j+2,7)==6,before=[];
 const add=(d,h,nh)=>{if(d<1||d>len)return;const j=first+d-1;if(hired&&j<hired)return;worked+=h;night+=nh;if(isF(j))fri+=h;else if(hol.includes(d))holh+=h};
 for(let d=0;d<=len;d++){
  const j=first+d-1,off=leave.includes(d)||abs.includes(d);
  if(d){if(hired&&j<hired)before.push(d);else if(!isF(j)&&!hol.includes(d)&&!off)req+=44/6}
  if(off||(hired&&j<hired))continue;
  if(office){if(d&&!isF(j)&&!hol.includes(d))add(d,44/6,0);continue}
  const i=mod(j-j2d(1405,1,1+SOFF[g]),3);
  if(md==12){if(i==0){add(d,12,0);if(d)nD++}else if(i==1){add(d,5,2);add(d+1,7,6);if(d)nN++}}
  else if(i==0){add(d,17,2);add(d+1,7,6);if(d)nD++}
 }
 const ov=(k,a)=>p[k]===""||p[k]==null?a:num(p[k]);
 const ot=ov("oth",Math.max(0,worked-holh-req));night=ov("nh",night);fri=ov("fh",fri);holh=ov("hh",holh);
 const paid=Math.max(0,len-before.length-abs.filter(d=>!before.includes(d)).length),daily=num(e.wage)||rt.min,sen=on("sen")&&(!hired||first-hired>=365)?rt.sen:0,f=paid/len;
 const base=daily*paid,senM=sen*paid,hr=(daily+sen)/(44/6);
 const E=[["مزد پایه ("+pn(paid)+" روز)",base]],A=(k,l,v)=>{if((!k||on(k))&&v>0)E.push([l,R(v),k])};
 A("sen","پایه سنوات",senM);A("house","حق مسکن",rt.house*f);A("bon","بن خواربار",rt.bon*f);
 if(e.married)A("marry","حق تأهل",rt.marry*f);
 A("child","حق اولاد ("+pn(e.children||0)+" فرزند)",3*rt.min*num(e.children)*f);
 const sp=office?0:num(p.sp);
 A("shiftp","نوبت‌کاری "+pn(sp)+"٪",(base+senM)*sp/100);
 A("night","شب‌کاری ("+pn(R(night))+" ساعت)",night*hr*.35);
 A("ot","اضافه‌کاری ("+pn(+ot.toFixed(1))+" ساعت)",ot*hr*1.4);
 A("fri","جمعه‌کاری ("+pn(R(fri))+" ساعت)",fri*hr*.4);
 A("hol","تعطیل‌کاری ۱۴۰٪ ("+pn(R(holh))+" ساعت)",holh*hr*1.4);
 const yr=y&&mlen(y,12)==30?366:365;
 A("eidi","عیدی و پاداش",Math.min(daily*60,rt.min*90)*paid/yr);
 A("sev","سنوات پایان خدمت",(daily+sen)*30*paid/yr);
 A("","مأموریت",num(p.mission));A("","پاداش",num(p.bonus));A("","سایر مزایا",num(p.other));
 E[0][1]=R(E[0][1]);
 const sum=fn=>E.filter(fn).reduce((a,x)=>a+x[1],0),gross=sum(()=>1);
 const insBase=Math.min(sum(x=>!["child","marry","eidi","sev"].includes(x[2])&&x[0]!="مأموریت"),7*rt.min*paid);
 const ins=on("ins")?R(insBase*.07):0;
 const eidi=sum(x=>x[2]=="eidi"),taxable=Math.max(0,gross-sum(x=>x[2]=="sev"||x[0]=="مأموریت")-Math.min(eidi,rt.exempt/12)-ins);
 let tax=0,lo=rt.exempt;
 if(on("tax"))for(const s of rt.br.split(",")){let[hi,r]=s.split(":").map(Number);hi=hi||Infinity;if(taxable>lo)tax+=(Math.min(taxable,hi)-lo)*r/100;lo=Math.max(lo,hi)}
 const D=[];for(const[l,v]of[["بیمه سهم کارگر ۷٪",ins],["مالیات حقوق",R(tax)],["مساعده",num(p.adv)],["قسط وام",num(p.loan)],["سایر کسورات",num(p.ded)]])if(v>0)D.push([l,v]);
 const td=D.reduce((a,x)=>a+x[1],0);
 return{E,D,gross,td,net:gross-td,taxable,insBase,emp:on("ins")?R(insBase*.23):0,info:{len,paid,worked,req,ot,night,fri,holh,nD,nN,leave:leave.length,abs:abs.length,daily}}}

/* ---------- رابط ---------- */
const F=(id,l,v="",t="text")=>`<label class="fl"><span>${l}</span><input id="${id}" value="${esc(v??"")}" ${t=="n"?'inputmode="decimal"':""}></label>`;
const SEL=(id,l,o,v)=>`<label class="fl"><span>${l}</span><select id="${id}">${o.map(([k,t])=>`<option value="${esc(k)}" ${k==v?"selected":""}>${esc(t)}</option>`).join("")}</select></label>`;
const val=id=>$("#"+id).value.trim();
function pgo(v,i){closePre();S.ci=null;S.pv=v;S.pi=i;S.res=null;save();render()}
function vPay(){
 const tabs=`<div class="row">${[["list","👤 کارمندان"],["co","🏢 شرکت"],["rate","⚖️ نرخ‌های قانون"]].map(([k,t])=>`<button class="${S.pv==k?"":"s"}" style="flex:1" onclick="pgo('${k}')">${t}</button>`).join("")}</div>`;
 return tabs+({list:pList,co:pCo,emp:pEmp,slip:pSlip,rate:pRate}[S.pv]||pList)()}
function pCo(){const c=S.co[S.ci]||{};return `<div class="card"><h3>${S.ci!=null?"ویرایش شرکت":"ثبت شرکت"}</h3>${F("cn","نام شرکت / کارگاه",c.name)}${F("cid","شناسه ملی",c.nid,"n")}${F("cw","کد کارگاه بیمه",c.work,"n")}${F("ca","نشانی و تلفن",c.addr)}<button onclick="addCo()">${S.ci!=null?"ذخیره تغییرات":"ثبت شرکت"}</button></div>`+S.co.map((c,i)=>`<div class="card"><b>${esc(c.name)}</b><div class="mut">${esc([c.nid,c.work,c.addr].filter(Boolean).join(" - "))}</div><div class="row"><button class="s" onclick="S.ci=${i};render();scrollTo(0,0)">✏️ ویرایش</button><button class="d" onclick="if(confirm('حذف شود؟')){S.ci=null;S.co.splice(${i},1);save();render()}">حذف</button></div></div>`).join("")}
function addCo(){if(!val("cn"))return alert("نام شرکت را بنویسید");const o={id:S.co[S.ci]?.id||Date.now(),name:val("cn"),nid:val("cid"),work:val("cw"),addr:val("ca")};S.ci!=null?S.co[S.ci]=o:S.co.push(o);S.ci=null;save();render()}
function pList(){return `<button onclick="pgo('emp',-1)" style="width:100%;margin-bottom:10px">ثبت کارمند جدید</button>`+(S.emp.map((e,i)=>`<div class="card"><b>${esc(e.name)}</b> <span class="mut">${esc(e.job)} - ${SH[e.shift]}</span><div class="row" style="margin-top:8px"><button onclick="pgo('slip',${i})">🧾 فیش حقوقی</button><button class="s" onclick="pgo('emp',${i})">ویرایش</button><button class="d" onclick="if(confirm('حذف شود؟')){S.emp.splice(${i},1);save();render()}">حذف</button></div></div>`).join("")||'<div class="card mut">هنوز کارمندی ثبت نشده. اول شرکت و بعد کارمند را ثبت کنید.</div>')}
const EF=[["name","نام و نام خانوادگی"],["father","نام پدر"],["nid","کد ملی"],["code","کد پرسنلی"],["insno","شماره بیمه"],["job","سمت"],["start","تاریخ استخدام"],["bank","شماره حساب / شبا"],["phone","تلفن"]];
const MAIN=["name","nid","code","job","start"];
function pEmp(){const e=S.emp[S.pi]||{shift:"A12"};
 return `<div class="card"><h3>مشخصات کارمند</h3>${EF.filter(x=>MAIN.includes(x[0])).map(([k,l])=>F("e_"+k,k=="start"?l+" (مثل 1403/05/01)":l,e[k])).join("")}
 ${SEL("e_co","شرکت",[["","انتخاب کنید"],...S.co.map(c=>[c.id,c.name])],e.co)}
 ${SEL("e_shift","شیفت (مطابق تب شیفت)",Object.entries(SH),e.shift)}
 ${SEL("e_married","وضعیت تأهل",[["","مجرد"],["1","متأهل"]],e.married)}
 ${F("e_children","تعداد فرزند مشمول (۷۲۰ روز سابقه بیمه)",e.children,"n")}
 ${F("e_wage","مزد روزانه، تومان (خالی = حداقل قانونی سال)",e.wage,"n")}
 <details><summary>مشخصات تکمیلی (اختیاری)</summary>${EF.filter(x=>!MAIN.includes(x[0])).map(([k,l])=>F("e_"+k,l,e[k])).join("")}</details>
 <button onclick="addEmp()">ذخیره کارمند</button></div>`}
function addEmp(){if(!val("e_name"))return alert("نام کارمند را بنویسید");const e={...(S.emp[S.pi]||{})};[...EF.map(x=>x[0]),"co","shift","married","children","wage"].forEach(k=>e[k]=val("e_"+k));S.pi>=0?S.emp[S.pi]=e:S.emp.push(e);pgo("list")}
function defs(e,y,m){const o={};OPT.forEach(([k])=>o[k]=!["night","eidi","sev"].includes(k));
 if(e.shift=="office"){o.shiftp=false;o.night=true}
 return{on:o,sp:"15",hol:"",leave:"",abs:"",oth:"",nh:"",fh:"",hh:"",mission:"",bonus:"",other:"",adv:"",loan:"",ded:""}}
function slipData(){const e=S.emp[S.pi],t=today();S.py=S.py||t.y;S.pm=S.pm||t.m;e.slips=e.slips||{};const k=S.py+"-"+S.pm;return[e,e.slips[k]=e.slips[k]||defs(e,S.py,S.pm)]}
function pSlip(){if(!S.emp[S.pi])return pList();const[e,p]=slipData();
 const inp=(k,l)=>`<label class="fl"><span>${l}</span><input value="${esc(p[k])}" onchange="setP('${k}',this.value)"></label>`;
 let h=`<div class="card"><h3>فیش ${esc(e.name)}</h3><div class="row"><span class="mut" style="flex:1">${SH[e.shift]}</span><button class="s" onclick="pgo('emp',S.pi)">✏️ ویرایش کارمند</button></div><div class="row"><select style="flex:1" onchange="S.pm=+this.value;S.res=null;save();render()">${MN.map((n,i)=>`<option value="${i+1}" ${S.pm==i+1?"selected":""}>${n}</option>`).join("")}</select><select style="flex:1" onchange="S.py=+this.value;S.res=null;save();render()">${Object.keys(S.rates).map(y=>`<option ${S.py==y?"selected":""}>${y}</option>`).join("")}</select></div>
 <p class="mut">تعطیلات رسمی (خودکار): ${holidays(S.py,S.pm).map(pn).join("، ")||"فقط جمعه‌ها"}${CAL[S.py]?"":" - ⚠️ برای این سال تعطیلات قمری ثبت نشده"}</p>${inp("hol","تعطیلی اضافه اعلام‌شده (اختیاری)")}${inp("leave","روزهای مرخصی (مثل 3,4)")}${inp("abs","روزهای غیبت / بدون حقوق")}</div>
 <div class="card"><h3>موارد قانون کار</h3>${OPT.map(([k,l])=>`<label class="ck"><input type="checkbox" ${p.on[k]?"checked":""} onchange="S.emp[S.pi].slips[S.py+'-'+S.pm].on.${k}=this.checked;save();render()">${l}</label>`).join("")}
 ${SEL("sp","درصد نوبت‌کاری",[["10","۱۰٪ صبح و عصر"],["15","۱۵٪ صبح، عصر و شب"],["22.5","۲۲٫۵٪ صبح و شب / عصر و شب"]],p.sp).replace("<select","<select onchange=\"setP('sp',this.value)\"")}
 <p class="mut">قانون، شب‌کاری ۳۵٪ را فقط برای غیرنوبتی‌ها می‌داند. برای نوبتی‌ها درصد نوبت‌کاری پرداخت می‌شود.</p></div>
 <details class="card"><summary>ساعت‌ها (خالی = خودکار)، مزایا و کسورات</summary>${inp("oth","ساعت اضافه‌کاری")}${inp("nh","ساعت شب‌کاری")}${inp("fh","ساعت جمعه‌کاری")}${inp("hh","ساعت تعطیل‌کاری")}${inp("mission","مأموریت (تومان)")}${inp("bonus","پاداش")}${inp("other","سایر مزایا")}${inp("adv","مساعده")}${inp("loan","قسط وام")}${inp("ded","سایر کسورات")}</details>`;
 const r=calc(e,S.py,S.pm,p);if(!r)return h;const i=r.info;
 h+=`<div class="card"><div class="mut">کارکرد ${pn(R(i.worked))} ساعت، موظفی ${pn(R(i.req))} ساعت</div>${r.E.map(x=>line(x[0],x[1])).join("")}<hr>${r.D.map(x=>line(x[0],-x[1])).join("")}<h3>خالص پرداختی: ${M(r.net)} تومان</h3>
 <button onclick="preview()" style="width:100%;margin-bottom:8px">👁 پیش‌نمایش فیش</button><div class="row"><button onclick="out('png')">🖼 خروجی عکس</button><button onclick="out('pdf')">📄 خروجی PDF</button></div></div>`;return h}
const line=(l,v)=>`<div style="display:flex;justify-content:space-between;padding:3px 0"><span>${l}</span><b>${v<0?"− ":""}${M(Math.abs(v))}</b></div>`;
function setP(k,v){slipData()[1][k]=v;save();render()}
function pRate(){const y=S.ry||Object.keys(S.rates).pop(),r=S.rates[y];
 const L=[["min","حداقل مزد روزانه"],["house","حق مسکن ماهانه"],["bon","بن خواربار"],["marry","حق تأهل"],["sen","پایه سنوات روزانه"],["exempt","معافیت مالیات ماهانه"],["br","پله‌های مالیات (سقف:درصد ، 0 یعنی بی‌سقف)"]];
 return `<div class="card"><h3>نرخ‌های سال (تومان)</h3><select onchange="S.ry=this.value;render()">${Object.keys(S.rates).map(k=>`<option ${k==y?"selected":""}>${k}</option>`).join("")}</select>${L.map(([k,l])=>F("r_"+k,l,r[k])).join("")}${F("r_y","سال (برای سال جدید عدد آن را بنویسید)",y,"n")}<button onclick="saveR()">ذخیره نرخ‌ها</button><p class="mut">پیش از پرداخت، ارقام را با بخشنامه رسمی همان سال تطبیق دهید.</p></div>`}
function saveR(){const y=num(val("r_y"));if(y<1400)return alert("سال نامعتبر است");const o={br:fa(val("r_br"))};["min","house","bon","marry","sen","exempt"].forEach(k=>o[k]=num(val("r_"+k)));S.rates[y]=o;S.ry=y;save();render()}

/* ---------- خروجی ---------- */
function draw(){const[e,p]=slipData(),r=calc(e,S.py,S.pm,p),c=S.co.find(x=>x.id==e.co)||{},i=r.info;
 const rows=Math.max(r.E.length,r.D.length),W=1240,H=Math.max(1754,900+rows*56);
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");x.direction="rtl";x.textBaseline="middle";
 const T=(s,X,Y,sz=26,col="#14222e",al="right",b="",max)=>{x.font=`${b} ${sz}px Tahoma,Vazirmatn,sans-serif`;x.fillStyle=col;x.textAlign=al;x.fillText(s,X,Y,max)};
 const box=(X,Y,w,h,f)=>{if(f){x.fillStyle=f;x.fillRect(X,Y,w,h)}x.strokeStyle="#9fb3c4";x.lineWidth=2;x.strokeRect(X,Y,w,h)};
 x.fillStyle="#fff";x.fillRect(0,0,W,H);x.fillStyle="#0b4a72";x.fillRect(40,40,W-80,150);
 T(c.name||"نام شرکت",W-70,90,40,"#fff","right","bold",800);T([c.nid&&"شناسه ملی: "+c.nid,c.work&&"کد کارگاه: "+c.work].filter(Boolean).join("   "),W-70,140,22,"#cfe6f5");
 T("فیش حقوقی",70,90,38,"#fff","left","bold");T(MN[S.pm-1]+" "+pn(S.py),70,145,28,"#cfe6f5","left");
 const info=[["نام",e.name],["نام پدر",e.father],["کد ملی",e.nid],["کد پرسنلی",e.code],["شماره بیمه",e.insno],["سمت",e.job],["تاریخ استخدام",e.start],["شیفت",SH[e.shift].replace("شیفت ","")],["تأهل / فرزند",(e.married?"متأهل":"مجرد")+" / "+pn(e.children||0)],["حساب / شبا",e.bank]];
 const inf=info.filter(x=>x[1]);box(40,210,W-80,230,"#f2f7fa");inf.forEach(([l,v],n)=>T(l+": "+v,n%2?580:W-60,235+Math.floor(n/2)*44,25,"#14222e","right","",500));
 const st=[["مزد روزانه",M(i.daily)],["روز کارکرد",pn(i.paid)],["ساعت کارکرد",pn(R(i.worked))],["ساعت موظفی",pn(R(i.req))],["مرخصی",pn(i.leave)],["غیبت",pn(i.abs)]];
 st.forEach(([l,v],n)=>{const X=W-40-(n+1)*(1160/6);box(X,460,1160/6,90);T(l,X+97,485,21,"#5a7083","center");T(v,X+97,523,28,"#14222e","center","bold")});
 const col=(X,title,list,color,total,tl)=>{box(X,580,570,60,color);T(title,X+285,611,28,"#fff","center","bold");
  for(let n=0;n<rows;n++){const Y=640+n*56;box(X,Y,570,56,n%2?"#f7fafc":"#fff");if(list[n]){T(list[n][0],X+552,Y+29,24,"#14222e","right","",370);T(M(list[n][1]),X+18,Y+29,26,"#14222e","left")}}
  const Y=640+rows*56;box(X,Y,570,66,"#e3edf4");T(tl,X+552,Y+34,26,"#14222e","right","bold");T(M(total),X+18,Y+34,28,"#14222e","left","bold")};
 col(630,"دریافتی‌ها (تومان)",r.E,"#1f7a5c",r.gross,"جمع دریافتی");col(40,"کسورات (تومان)",r.D,"#a23b3b",r.td,"جمع کسورات");
 let Y=740+rows*56;box(40,Y,W-80,100,"#0b4a72");T("خالص پرداختی",W-70,Y+50,34,"#fff","right","bold");T(M(r.net)+" تومان",70,Y+50,44,"#fff","left","bold");
 T("مشمول بیمه: "+M(r.insBase)+"    مشمول مالیات: "+M(r.taxable)+"    بیمه سهم کارفرما ۲۳٪: "+M(r.emp),W-50,Y+140,23,"#5a7083","right","",1140);
 T("امضای کارمند",W-200,H-130,26,"#14222e","center");T("مهر و امضای کارفرما",260,H-130,26,"#14222e","center");T(c.addr||"",W/2,H-45,20,"#5a7083","center","",1100);
 return cv}
function pdfFrom(cv){const jpg=atob(cv.toDataURL("image/jpeg",.92).split(",")[1]),w=595,h=R(595*cv.height/cv.width),c=`q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
 const o=["<</Type/Catalog/Pages 2 0 R>>","<</Type/Pages/Kids[3 0 R]/Count 1>>",`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`,`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n${jpg}\nendstream`,`<</Length ${c.length}>>stream\n${c}\nendstream`];
 let s="%PDF-1.4\n",off=[];o.forEach((b,i)=>{off.push(s.length);s+=`${i+1} 0 obj\n${b}\nendobj\n`});
 const x=s.length;s+=`xref\n0 6\n0000000000 65535 f \n${off.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;return btoa(s)}
async function saveFile(name,b64,mime){const C=window.Capacitor,P=C&&C.Plugins;
 if(C&&C.isNativePlatform()){try{const f=await P.Filesystem.writeFile({path:name,data:b64,directory:"CACHE"});await P.Share.share({title:name,url:f.uri})}catch(e){if(!/cancel/i.test(e.message))alert("خطا در خروجی: "+e.message)}return}
 const a=document.createElement("a");a.href=`data:${mime};base64,${b64}`;a.download=name;a.click()}
function preview(){closePre();const d=document.createElement("div");d.id="pv";d.style.cssText="position:fixed;inset:0;z-index:50;background:#2b3138;overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 8px) 8px calc(env(safe-area-inset-bottom,0px) + 8px)";
 d.innerHTML=`<div style="display:flex;gap:6px;position:sticky;top:0;margin-bottom:8px"><button style="flex:1" onclick="closePre()">✕ بازگشت</button><button style="flex:1" onclick="out('png')">🖼 عکس</button><button style="flex:1" onclick="out('pdf')">📄 PDF</button></div><img alt="پیش‌نمایش فیش حقوقی" src="${draw().toDataURL()}" style="width:100%;display:block" onclick="this.style.width=this.style.width=='100%'?'220%':'100%'"><p style="color:#ccd;text-align:center;font-size:.8em">برای بزرگ‌نمایی روی فیش بزنید</p>`;document.body.appendChild(d)}
function closePre(){const d=document.getElementById("pv");d&&d.remove()}
function out(t){const cv=draw(),n=`fish-${S.py}-${S.pm}-${S.emp[S.pi].code||S.pi}.${t}`;
 saveFile(n,t=="pdf"?pdfFrom(cv):cv.toDataURL().split(",")[1],t=="pdf"?"application/pdf":"image/png")}