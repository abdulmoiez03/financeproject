const $=i=>document.getElementById(i),N=v=>parseFloat(v)||0;
const F=(n,d=2)=>isFinite(n)?n.toLocaleString('en-IN',{maximumFractionDigits:d,minimumFractionDigits:d}):'n/a';
const R=n=>'₹ '+F(n,0),P=n=>F(n)+'%';
const inp=(id,l,v,c='')=>`<label>${l}<input type="number" step="any" id="${id}" class="${c}" value="${v}"></label>`;
const badge=(ok,t)=>`<span class="b ${ok?'ok':'bad'}">${t}</span>`;
let lastWacc=null;
/* tabs */
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.tab').forEach(x=>x.setAttribute('aria-selected',x===b));
 document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===b.dataset.t));});
/* charts */
const C=v=>Math.abs(v)>=1e7?F(v/1e7,1)+' Cr':Math.abs(v)>=1e5?F(v/1e5,1)+' L':F(v,0);
const cum=(a,I)=>a.reduce((o,x)=>(o.push(o[o.length-1]+x),o),[-I]);
const lg=a=>'<div class="lg">'+a.map(x=>`<span><i style="background:${x[1]}"></i>${x[0]}</span>`).join('')+'</div>';
function hbars(items,mark){const W=640,rh=36,H=items.length*rh+(mark?30:6),mx=Math.max(...items.map(i=>i.v),mark||0,1)*1.18,x=v=>200+v/mx*(W-260);
 return`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img">`+items.map((it,i)=>`<text x="0" y="${i*rh+23}">${it.l.slice(0,28)}</text><rect x="200" y="${i*rh+8}" width="${Math.max(3,x(it.v)-200)}" height="22" rx="4" style="fill:${it.c}"/><text x="${x(it.v)+6}" y="${i*rh+24}" font-weight="700">${F(it.v)}%</text>`).join('')+(mark?`<line x1="${x(mark)}" x2="${x(mark)}" y1="0" y2="${H-26}" style="stroke:var(--bad)" stroke-width="2" stroke-dasharray="5 4"/><text x="${x(mark)}" y="${H-8}" text-anchor="middle" style="fill:var(--bad)" font-weight="700">WACC ${F(mark)}%</text>`:'')+'</svg>'}
function lines(ser){const W=640,H=300,l=70,r=18,t=16,b=40,n=ser[0].d.length,all=ser.flatMap(s=>s.d),mn=Math.min(0,...all),mx=Math.max(0,...all)||1,X=i=>l+i*(W-l-r)/(n-1||1),Y=v=>t+(mx-v)/(mx-mn||1)*(H-t-b);
 let s=`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img">`;
 for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4;s+=`<line class="g" x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${C(v)}</text>`}
 s+=`<line x1="${l}" x2="${W-r}" y1="${Y(0)}" y2="${Y(0)}" style="stroke:var(--tx)" stroke-width="2"/>`;
 for(let i=0;i<n;i++)s+=`<text x="${X(i)}" y="${H-18}" text-anchor="middle">${i}</text>`;
 s+=`<text x="${(l+W-r)/2}" y="${H-2}" text-anchor="middle">Year</text>`;
 ser.forEach(q=>{s+=`<polyline fill="none" stroke-width="3" style="stroke:${q.c}" points="${q.d.map((v,i)=>X(i)+','+Y(v)).join(' ')}"/>`+q.d.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" style="fill:${q.c}"/>`).join('')});
 return s+'</svg>'}
function cyc(d){const W=640,tot=Math.max(d[0]+d[1]+d[2]+d[3],d[4],1),s=v=>v/tot*(W-4),nm=['Raw material','WIP','Finished goods','Debtors'],cl=['var(--ac)','var(--wr)','var(--bad)','#7a5cc2'];let x=2,o=`<svg class="ch" viewBox="0 0 ${W} 120" role="img"><text x="2" y="16" font-weight="700">Money goes out, then comes back</text>`;
 d.slice(0,4).forEach((v,i)=>{o+=`<rect x="${x}" y="26" width="${Math.max(s(v),1)}" height="34" style="fill:${cl[i]}"/>`+(s(v)>46?`<text x="${x+s(v)/2}" y="48" text-anchor="middle" style="fill:#fff" font-weight="700">${F(v,0)}d</text>`:'');x+=s(v)});
 o+=`<text x="2" y="84" font-weight="700">Suppliers wait this long</text><rect x="2" y="92" width="${Math.max(s(d[4]),1)}" height="22" style="fill:var(--ok)"/><text x="${2+s(d[4])+6}" y="108" font-weight="700">${F(d[4],0)}d</text></svg>`;
 return o+lg(nm.map((n,i)=>[n,cl[i]]).concat([['Creditors','var(--ok)']]))}
/* ---------- TAB 1 ---------- */
const L={D0:'Last dividend D₀ (₹)',g:'Growth g (%)',P0:'Market price (₹)',fl:'Flotation cost (%)',rf:'Risk-free Rf (%)',beta:'Beta β',rm:'Market return Rm (%)',Dp:'Dividend per share (₹)',F:'Face value (₹)',n:'Years to maturity',cr:'Coupon rate (%)',t:'Tax rate (%)',r:'Interest rate (%)'};
const SRC={
 ddm:{n:'Equity shares: dividend growth',c:'Equity',d:{D0:5,g:6,P0:100,fl:2}},
 capm:{n:'Equity shares: CAPM',c:'Equity',d:{rf:7,beta:1.1,rm:13}},
 re:{n:'Retained earnings',c:'Equity',m:'ddm',d:{D0:5,g:6,P0:100,fl:0}},
 pref:{n:'Preference shares: irredeemable',c:'Preference',d:{Dp:9,P0:100,fl:2}},
 prefr:{n:'Preference shares: redeemable',c:'Preference',d:{Dp:9,F:100,P0:98,n:10,fl:2}},
 bond:{n:'Debentures or bonds',c:'Debt',d:{cr:10,F:1000,P0:980,n:8,fl:1,t:25}},
 loan:{n:'Term loan from bank',c:'Debt',d:{r:9.5,t:25}}};
function cost(m,v){switch(m){
 case'ddm':return v.D0*(1+v.g/100)/(v.P0*(1-v.fl/100))*100+v.g;
 case'capm':return v.rf+v.beta*(v.rm-v.rf);
 case'pref':return v.Dp/(v.P0*(1-v.fl/100))*100;
 case'prefr':{const np=v.P0*(1-v.fl/100);return(v.Dp+(v.F-np)/v.n)/((v.F+np)/2)*100}
 case'bond':{const np=v.P0*(1-v.fl/100),i=v.cr/100*v.F;return(i+(v.F-np)/v.n)/((v.F+np)/2)*100*(1-v.t/100)}
 case'loan':return v.r*(1-v.t/100)}}
function setFields(row,key,vals){
 const d=vals||SRC[key].d;
 row.querySelector('.fl').innerHTML=Object.keys(SRC[key].d).map(k=>`<label>${L[k]}<input type="number" step="any" data-k="${k}" value="${d[k]}"></label>`).join('');}
function addRow(key='ddm',amt='',cls='',vals){
 const d=document.createElement('div');d.className='row';
 d.innerHTML=`<label>Source<select class="src">${Object.keys(SRC).map(k=>`<option value="${k}">${SRC[k].n}</option>`).join('')}</select></label>
 <label>Classify as<select class="cls"><option value="">Select…</option><option>Equity</option><option>Preference</option><option>Debt</option></select></label>
 <label>Amount (₹)<input class="amt" type="number" step="any" value="${amt}"></label><div class="fl"></div><button class="x" title="Remove" aria-label="Remove source">✕</button><div class="msg"></div>`;
 d.querySelector('.src').value=key;d.querySelector('.cls').value=cls;setFields(d,key,vals);
 d.querySelector('.src').onchange=e=>{setFields(d,e.target.value);calc1()};
 d.querySelector('.x').onclick=()=>{d.remove();calc1()};
 $('rows').appendChild(d);calc1();}
$('rows').addEventListener('input',calc1);$('rows').addEventListener('change',calc1);
$('addRow').onclick=()=>addRow();
$('clr1').onclick=()=>{$('rows').innerHTML='';calc1()};
$('ex1').onclick=()=>{$('rows').innerHTML='';
 addRow('ddm',4000000,'Equity');addRow('re',1500000,'Equity');
 addRow('prefr',1000000,'Preference');addRow('bond',2500000,'Debt');addRow('loan',1000000,'Debt');};
function calc1(){
 const rows=[...document.querySelectorAll('#rows .row')];
 const data=rows.map(r=>{const key=r.querySelector('.src').value,s=SRC[key],v={};
  r.querySelectorAll('[data-k]').forEach(i=>v[i.dataset.k]=N(i.value));
  const cls=r.querySelector('.cls').value,amt=N(r.querySelector('.amt').value),k=cost(s.m||key,v);
  const m=r.querySelector('.msg');
  m.textContent=!cls?'Choose a class for this source.':cls!==s.c?`Check the class: ${s.n} is normally treated as ${s.c}.`:'';
  return{n:s.n,cls:cls||'Unclassified',amt,k,ok:cls===s.c}});
 const tot=data.reduce((a,b)=>a+b.amt,0);
 if(!tot){$('out1').innerHTML='<p style="color:var(--mu)">Add a source and enter its amount to see the cost of capital.</p>';lastWacc=null;return}
 let w=0;const by={Equity:[0,0],Preference:[0,0],Debt:[0,0],Unclassified:[0,0]};
 const body=data.map(d=>{const wt=d.amt/tot,c=wt*d.k;w+=c;by[d.cls][0]+=d.amt;by[d.cls][1]+=c;
  return`<tr><td>${d.n}</td><td>${d.cls} ${d.ok?'':'<span class="b wr">check</span>'}</td><td>${F(d.amt,0)}</td><td>${P(wt*100)}</td><td>${P(d.k)}</td><td>${F(c,3)}%</td></tr>`}).join('');
 lastWacc=w;const col={Equity:'var(--ac)',Preference:'var(--wr)',Debt:'var(--ok)',Unclassified:'var(--mu)'};
 const kc=c=>by[c][0]?P(by[c][1]/by[c][0]*100):'n/a';
 $('out1').innerHTML=`<div class="kpis"><div class="kpi big"><div class="k">WACC</div><div class="v">${P(w)}</div></div>
 <div class="kpi"><div class="k">Total capital</div><div class="v">${R(tot)}</div></div>
 <div class="kpi"><div class="k">Cost of equity</div><div class="v">${kc('Equity')}</div></div>
 <div class="kpi"><div class="k">Cost of preference</div><div class="v">${kc('Preference')}</div></div>
 <div class="kpi"><div class="k">Cost of debt (after tax)</div><div class="v">${kc('Debt')}</div></div></div>
 <div class="mix">${Object.keys(by).filter(c=>by[c][0]).map(c=>`<i style="width:${by[c][0]/tot*100}%;background:${col[c]}" title="${c}"></i>`).join('')}</div>
 <p style="margin:0;font-size:13px;color:var(--mu)">${Object.keys(by).filter(c=>by[c][0]).map(c=>`${c} ${P(by[c][0]/tot*100)}`).join(' / ')}</p>
 <p class="say"><b>In simple words:</b> for every ₹100 the business raises, it pays about ₹${F(w)} a year to those who provided the money. A new project should earn more than this.</p>
 <div class="chart"><h4>Cost of each source compared with the overall WACC</h4>${hbars(data.map(d=>({l:d.n,v:d.k,c:col[d.cls]})),w)}${lg([['Equity','var(--ac)'],['Preference','var(--wr)'],['Debt','var(--ok)']])}</div>
 <h3>Full workings</h3><div class="scroll"><table><thead><tr><th>Source</th><th>Class</th><th>Amount (₹)</th><th>Weight</th><th>Cost</th><th>Weighted cost</th></tr></thead><tbody>${body}</tbody>
 <tfoot><tr><td>Total</td><td></td><td>${F(tot,0)}</td><td>100.00%</td><td></td><td>${F(w,3)}%</td></tr></tfoot></table></div>`;}
/* ---------- TAB 2 ---------- */
$('in2').innerHTML=inp('I0','Initial investment (₹)','')+inp('yrs','Project life (years)',5)+inp('rate','Discount rate (%)',12)+inp('salv','Salvage value at end (₹)',0)+inp('maxpb','Maximum acceptable payback (years)',3)+inp('reqarr','Required ARR (%)',15);
function cfInputs(){
 const n=Math.max(1,Math.min(30,N($('yrs').value)|0)),old=[...document.querySelectorAll('.cf')].map(e=>e.value);
 $('cfs').innerHTML=Array.from({length:n},(_,i)=>inp('cf'+i,'Year '+(i+1)+' (₹)',old[i]??'','cf')).join('');calc2();}
$('yrs').addEventListener('change',cfInputs);
$('t2').addEventListener('input',e=>{if(e.target.id!=='yrs')calc2()});
$('useW').onclick=()=>{if(lastWacc==null)return alert('Enter your sources in tab 1 first.');$('rate').value=lastWacc.toFixed(2);calc2()};
$('ex2').onclick=()=>{$('I0').value=1000000;$('yrs').value=5;$('rate').value=12;$('salv').value=100000;cfInputs();
 [250000,300000,350000,350000,300000].forEach((v,i)=>$('cf'+i).value=v);calc2()};
function irr(f){let lo=-.99,hi=10,a=f(lo),b=f(hi);if(a*b>0)return NaN;for(let i=0;i<200;i++){const m=(lo+hi)/2,v=f(m);if(a*v<=0){hi=m}else{lo=m;a=v}}return(lo+hi)/2}
function pb(arr,I){let c=0;for(let t=0;t<arr.length;t++){if(arr[t]>0&&c+arr[t]>=I)return t+(I-c)/arr[t];c+=arr[t]}return NaN}
function calc2(){
 const I=N($('I0').value),r=N($('rate').value)/100,S=N($('salv').value),n=document.querySelectorAll('.cf').length;
 const cf=[...document.querySelectorAll('.cf')].map(e=>N(e.value));
 if(!I||!n||!cf.some(x=>x)){$('out2').innerHTML='<p style="color:var(--mu)">Enter the investment and yearly cash flows to evaluate the project.</p>';return}
 const fl=cf.map((x,i)=>x+(i==n-1?S:0)),pv=fl.map((x,i)=>x/Math.pow(1+r,i+1));
 const npv=pv.reduce((a,b)=>a+b,0)-I,pi=pv.reduce((a,b)=>a+b,0)/I;
 const ir=irr(k=>fl.reduce((a,x,i)=>a+x/Math.pow(1+k,i+1),0)-I);
 const pbk=pb(fl,I),dpb=pb(pv,I),dep=(I-S)/n,arr=((cf.reduce((a,b)=>a+b,0)/n)-dep)/((I+S)/2)*100;
 const maxpb=N($('maxpb').value),req=N($('reqarr').value);
 const chk=[
  ['Payback',isFinite(pbk)?F(pbk)+' yrs':'Not recovered',isFinite(pbk)&&(!maxpb||pbk<=maxpb),maxpb?`accept if ≤ ${maxpb} yrs`:'recovered within life'],
  ['Discounted payback',isFinite(dpb)?F(dpb)+' yrs':'Not recovered',isFinite(dpb)&&(!maxpb||dpb<=maxpb),maxpb?`accept if ≤ ${maxpb} yrs`:'recovered within life'],
  ['ARR',P(arr),!req||arr>=req,req?`accept if ≥ ${req}%`:'no hurdle set'],
  ['NPV',R(npv),npv>0,'accept if > 0'],
  ['IRR',isFinite(ir)?P(ir*100):'n/a',isFinite(ir)&&ir>r,`accept if > ${P(r*100)}`],
  ['Profitability index',F(pi,3),pi>1,'accept if > 1']];
 const core=chk.slice(3).filter(c=>c[2]).length,all=chk.filter(c=>c[2]).length;
 let vc,vt;
 if(core==3){vc='ok';vt=`Feasible: accept. NPV is positive, IRR beats the ${P(r*100)} cost of capital and PI is above 1, so the project adds value for shareholders.`+(all<6?' Some payback or ARR hurdles are missed, so review the risk and liquidity.':'')}
 else if(core==0){vc='bad';vt='Not feasible: reject. The discounted measures (NPV, IRR, PI) all fail, so the project does not earn its cost of capital.'}
 else{vc='wr';vt='Mixed signals: review before deciding. The discounted measures disagree; recheck the cash flows and discount rate. NPV is the preferred tie-breaker.'}
 let c=0,cp=0;const rows=fl.map((x,i)=>{c+=x;cp+=pv[i];return`<tr><td>${i+1}</td><td>${F(x,0)}</td><td>${F(c-I,0)}</td><td>${F(1/Math.pow(1+r,i+1),4)}</td><td>${F(pv[i],0)}</td><td>${F(cp-I,0)}</td></tr>`}).join('');
 $('out2').innerHTML=`<div class="verdict ${vc}">${vt}</div>
 <div class="kpis" style="margin-top:12px">${chk.map(x=>`<div class="kpi"><div class="k">${x[0]}</div><div class="v">${x[1]}</div>${badge(x[2],x[2]?'Pass':'Fail')} <span style="font-size:12px;color:var(--mu)">${x[3]}</span></div>`).join('')}</div>
 <p class="say"><b>In simple words:</b> ${npv>=0?`after earning the required ${P(r*100)} return, the project leaves an extra ${R(npv)} in today's money.`:`the project falls short of the required ${P(r*100)} return by ${R(-npv)} in today's money.`} ${isFinite(pbk)?`You get your investment back in about ${F(pbk,1)} years.`:'You do not get your investment back within the project life.'}</p>
 <div class="chart"><h4>Money recovered over time (the line must rise above zero)</h4>${lines([{n:'Cash flow',d:cum(fl,I),c:'var(--ac)'},{n:'Discounted',d:cum(pv,I),c:'var(--wr)'}])}${lg([['Cumulative cash flow (payback)','var(--ac)'],['Cumulative present value (discounted payback)','var(--wr)']])}</div>
 <h3>Year-by-year workings (salvage added to the last year)</h3><div class="scroll"><table><thead><tr><th>Year</th><th>Cash flow</th><th>Cumulative less investment</th><th>Discount factor</th><th>Present value</th><th>Cumulative PV less investment</th></tr></thead><tbody>${rows}</tbody></table></div>`;}
/* ---------- TAB 3 ---------- */
$('in3a').innerHTML=inp('rmc','Raw material consumed (₹/yr)','')+inp('cop','Cost of production (₹/yr)','')+inp('cos','Cost of sales (₹/yr)','')+inp('cs','Credit sales (₹/yr)','')+inp('cp','Credit purchases (₹/yr)','')+inp('dy','Days in year',365);
$('in3b').innerHTML=inp('rm','Raw material stock (₹)','')+inp('wip','Work in progress (₹)','')+inp('fg','Finished goods (₹)','')+inp('deb','Debtors (₹)','')+inp('cred','Creditors / unpaid suppliers (₹)','')+inp('cash','Cash and bank (₹)',0);
$('in3c').innerHTML=inp('trm','Raw material days',30)+inp('twip','WIP days',10)+inp('tfg','Finished goods days',30)+inp('tdeb','Debtors days',45)+inp('tcred','Creditors days',60);
$('t3').addEventListener('input',calc3);
$('ex3').onclick=()=>{const v={rmc:12000000,cop:20000000,cos:21000000,cs:30000000,cp:12500000,rm:1800000,wip:900000,fg:2600000,deb:5200000,cred:1500000,cash:600000};
 for(const k in v)$(k).value=v[k];calc3()};
function calc3(){
 const g=i=>N($(i).value),dy=g('dy')||365,dd=(a,b)=>b?a/b*dy:NaN;
 if(!g('cs')&&!g('cop')){$('out3').innerHTML='<p style="color:var(--mu)">Enter your annual figures and average balances to see the cycle.</p>';return}
 const c=[['Raw material holding',dd(g('rm'),g('rmc')),g('trm'),g('rm'),g('rmc'),'in'],['Work in progress',dd(g('wip'),g('cop')),g('twip'),g('wip'),g('cop'),'in'],
  ['Finished goods holding',dd(g('fg'),g('cos')),g('tfg'),g('fg'),g('cos'),'in'],['Debtors collection',dd(g('deb'),g('cs')),g('tdeb'),g('deb'),g('cs'),'in'],
  ['Creditors payment',dd(g('cred'),g('cp')),g('tcred'),g('cred'),g('cp'),'out']];
 const d=c.map(x=>x[1]||0),oc=d[0]+d[1]+d[2]+d[3],cc=oc-d[4];
 const wc=g('rm')+g('wip')+g('fg')+g('deb')+g('cash')-g('cred');
 const tips={
  'Raw material holding':['Move to just-in-time or vendor-managed inventory, set reorder levels and economic order quantities, and negotiate smaller, more frequent deliveries.',0],
  'Work in progress':['Shorten the production cycle: remove bottlenecks, improve scheduling and plant layout, and cut rework.',0],
  'Finished goods holding':['Match production to demand forecasts, clear slow-moving stock with offers, and review the product mix.',0],
  'Debtors collection':['Tighten credit terms, offer early-payment discounts, invoice promptly, run credit checks, and follow up overdue accounts. Consider factoring for large receivables.',0],
  'Creditors payment':['Negotiate longer credit from suppliers and pay on the due date, not earlier, while weighing any cash discounts offered. Keep supplier relationships healthy.',1]};
 const sug=[];let freed=0;
 c.forEach(x=>{const [n,days,tg,bal,base,t]=x,gap=t==='in'?days-tg:tg-days;
  if(isFinite(days)&&gap>0.5){const cash=gap*base/dy;freed+=cash;
   sug.push(`<b>${n}: ${F(days,1)} days against a target of ${F(tg,0)}.</b> ${tips[n][0]} Closing the gap would release about ${R(cash)}.`)}});
 if(cc>60)sug.push(`<b>The cash cycle is long (${F(cc,0)} days).</b> Every day of delay ties up about ${R((g('cs')||g('cop'))/dy)} of funds; consider a working-capital loan only after tightening the items above.`);
 if(cc<0)sug.push('<b>The cash cycle is negative.</b> Suppliers are funding the business. Keep this advantage, but make sure payables do not become overdue.');
 if(g('cash')>wc*0.3&&wc>0)sug.push('<b>Cash balance is high.</b> Consider moving surplus into short-term deposits or liquid funds, or using it to repay costly short-term debt.');
 if(!sug.length)sug.push('<b>Every component is within your targets.</b> Keep monitoring the cycle monthly and revisit targets as sales grow.');
 const bars=c.map((x,i)=>`<div style="display:grid;grid-template-columns:150px 1fr 70px;gap:8px;align-items:center;margin:5px 0;font:13px system-ui"><span>${x[0]}</span><div style="background:var(--bg);border-radius:3px"><div style="height:12px;border-radius:3px;width:${Math.min(100,(d[i]/Math.max(...d,1))*100)}%;background:${x[5]==='out'?'var(--ok)':'var(--ac)'}"></div></div><b style="text-align:right">${F(d[i],1)} d</b></div>`).join('');
 $('out3').innerHTML=`<div class="kpis"><div class="kpi"><div class="k">Operating cycle</div><div class="v">${F(oc,1)} days</div></div>
 <div class="kpi big"><div class="k">Cash conversion cycle</div><div class="v">${F(cc,1)} days</div></div>
 <div class="kpi"><div class="k">Working capital required</div><div class="v">${R(wc)}</div></div>
 <div class="kpi"><div class="k">Cash that could be released</div><div class="v">${R(freed)}</div></div></div>
 <p class="say"><b>In simple words:</b> from the day you buy raw material to the day customers pay, cash is tied up for about ${F(oc,0)} days. Suppliers give you ${F(d[4],0)} days, so you fund the business yourself for about ${F(cc,0)} days.</p>
 <div class="chart"><h4>How long money is tied up</h4>${cyc(d)}</div>
 <h3>Days for each step</h3>${bars}
 <p style="font-size:13px;color:var(--mu);margin:4px 0">Blue bars add to the operating cycle; the green bar (creditors) shortens it.</p>
 <h3>Suggested measures</h3><ul class="s">${sug.map(s=>`<li>${s}</li>`).join('')}</ul>`;}
cfInputs();calc1();calc3();
