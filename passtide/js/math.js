// Random-number math drills with step-by-step solutions.
(function(){
const R=(a,b,s=1)=>Math.round((a+Math.random()*(b-a))/s)*s;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const $=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const $0=n=>'$'+Math.round(n).toLocaleString('en-US');
const num=(n,d=2)=>n.toLocaleString('en-US',{maximumFractionDigits:d});
const r2=n=>Math.round(n*100)/100;
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DIM=[31,28,31,30,31,30,31,31,30,31,30,31];
function doy(m,d){let s=0;for(let i=0;i<m;i++)s+=DIM[i];return s+d;}
const D={
commission:{name:'Commission split',icon:'💸',desc:'Price × rate, then co-op and associate splits.',gen(){
 const p=R(180000,650000,500),rate=pick([5,5.5,6,6.5,7]),coop=pick([50,50,60]),sa=pick([50,60,65,70]);
 const tot=p*rate/100,list=tot*coop/100,ans=r2(list*sa/100);
 return{q:`A home sells for ${$0(p)} with a ${rate}% commission. The listing brokerage keeps ${coop}% of the total commission, and the listing sales associate gets ${sa}% of the brokerage's share. How much does the associate earn?`,ans,unit:'$',
 steps:[`Total commission = ${$0(p)} × ${rate}% = ${$(tot)}`,`Listing brokerage share = ${$(tot)} × ${coop}% = ${$(list)}`,`Associate's share = ${$(list)} × ${sa}% = <b>${$(ans)}</b>`],
 wrong:[r2(tot*sa/100),r2(list),r2(tot*coop/100*(100-sa)/100)]}}},
taxpro:{name:'Property tax proration',icon:'📅',desc:'365-day year, taxes paid in arrears, buyer owns closing day.',gen(){
 const tax=R(2400,9800,10),m=R(1,11),d=R(1,DIM[m]);const days=doy(m,d)-1,daily=tax/365,ans=r2(daily*days);
 return{q:`Annual property taxes of ${$(tax)} have not been paid yet. Closing is on ${MONTHS[m]} ${d} (non-leap year). Using a 365-day year with the buyer owning the day of closing, how much is the seller's share (debit seller, credit buyer)?`,ans,unit:'$',
 steps:[`Daily rate = ${$(tax)} ÷ 365 = ${$(r2(daily))} (keep the full decimal: ${daily.toFixed(5)})`,`Seller owns Jan 1 through the day before closing = ${days} days`,`${daily.toFixed(5)} × ${days} = <b>${$(ans)}</b> → debit seller, credit buyer (taxes are paid in arrears)`],
 wrong:[r2(daily*(days+1)),r2(tax-ans),r2(tax/360*days)]}}},
deedstamps:{name:'Doc stamps on the deed',icon:'📜',desc:'$0.70 per $100 or fraction thereof, rounded up.',gen(){
 const p=R(150000,900000,1)+pick([0,0,50,25,10]);const units=Math.ceil(p/100),ans=r2(units*0.70);
 return{q:`A property (not in Miami-Dade) sells for ${$0(p)}. What is the documentary stamp tax on the deed?`,ans,unit:'$',
 steps:[`Rate: $0.70 per $100 or fraction thereof`,`${$0(p)} ÷ 100 = ${num(p/100)} → round UP to ${units} units`,`${units} × $0.70 = <b>${$(ans)}</b> (customarily paid by the seller)`],
 wrong:[r2(Math.floor(p/100)*0.70),r2(units*0.35),r2(p*0.002)]}}},
notestamps:{name:'Note stamps + intangible tax',icon:'🏦',desc:'Buyer\'s taxes on a new mortgage loan.',gen(){
 const price=R(200000,600000,1000),ltv=pick([80,90,95,97]),loan=price*ltv/100;const units=Math.ceil(loan/100),st=r2(units*0.35),it=r2(loan*0.002),ans=r2(st+it);
 return{q:`A buyer purchases a home for ${$0(price)} with a ${ltv}% loan secured by a new mortgage. What is the buyer's total for documentary stamps on the note plus intangible tax?`,ans,unit:'$',
 steps:[`Loan = ${$0(price)} × ${ltv}% = ${$0(loan)}`,`Note stamps: ${$0(loan)} ÷ 100 = ${units} units (round up) × $0.35 = ${$(st)}`,`Intangible tax: ${$0(loan)} × 0.002 = ${$(it)}`,`Total = ${$(st)} + ${$(it)} = <b>${$(ans)}</b>`],
 wrong:[st,r2(units*0.70+it),r2(price/100*0.35+price*0.002)]}}},
ltv:{name:'LTV, loan & down payment',icon:'🏠',desc:'Loan amount and cash down from LTV.',gen(){
 const price=R(150000,700000,1000),apr=R(140000,700000,1000),ltv=pick([75,80,90,95,96.5]);const base=Math.min(price,apr),loan=r2(base*ltv/100),ans=r2(price-loan);
 return{q:`Sale price is ${$0(price)} and the appraisal comes in at ${$0(apr)}. The lender lends ${ltv}% of the lower of the price or appraised value. How much cash down payment does the buyer need (ignore closing costs)?`,ans,unit:'$',
 steps:[`Lenders use the LOWER of price or appraised value: ${$0(base)}`,`Loan = ${$0(base)} × ${ltv}% = ${$(loan)}`,`Down payment = price − loan = ${$0(price)} − ${$(loan)} = <b>${$(ans)}</b>`],
 wrong:[r2(price*(100-ltv)/100),r2(Math.max(price,apr)*(100-ltv)/100),loan]}}},
caprate:{name:'Cap rate & value (IRV)',icon:'📊',desc:'NOI from income and expenses, then Value = NOI ÷ Rate.',gen(){
 const units=R(6,40),rent=R(900,2200,25),vac=pick([3,5,7,10]),exp=pick([30,35,40,45]),cap=pick([6,6.5,7,7.5,8,9]);
 const pgi=units*rent*12,egi=pgi*(1-vac/100),opx=egi*exp/100,noi=egi-opx,ans=Math.round(noi/(cap/100));
 return{q:`An apartment building has ${units} units renting at ${$0(rent)}/month. Vacancy and collection loss is ${vac}%, and operating expenses are ${exp}% of effective gross income. At a ${cap}% cap rate, what is the value (nearest dollar)?`,ans,unit:'$0',
 steps:[`PGI = ${units} × ${$0(rent)} × 12 = ${$0(pgi)}`,`EGI = ${$0(pgi)} × (1 − ${vac}%) = ${$0(egi)}`,`Operating expenses = ${$0(egi)} × ${exp}% = ${$0(opx)}`,`NOI = ${$0(egi)} − ${$0(opx)} = ${$0(noi)}`,`Value = NOI ÷ rate = ${$0(noi)} ÷ ${cap/100} = <b>${$0(ans)}</b>`],
 wrong:[Math.round(pgi/(cap/100)),Math.round(egi/(cap/100)),Math.round(noi*cap/100)]}}},
acres:{name:'Area & acreage',icon:'📐',desc:'Square feet to acres and price per acre.',gen(){
 const tri=Math.random()<.35,w=R(120,900,10),l=R(200,1500,10),ppa=R(8000,90000,500);const sf=tri?w*l/2:w*l,ac=sf/43560,ans=Math.round(ac*ppa);
 return{q:`A ${tri?'triangular':'rectangular'} parcel has ${tri?'a base of':'a width of'} ${w} ft and ${tri?'a height of':'a depth of'} ${l} ft. Land sells for ${$0(ppa)} per acre. What is the price (nearest dollar)?`,ans,unit:'$0',
 steps:[tri?`Area = ½ × base × height = ½ × ${w} × ${l} = ${num(sf)} sq ft`:`Area = ${w} × ${l} = ${num(sf)} sq ft`,`Acres = ${num(sf)} ÷ 43,560 = ${num(ac,4)} acres`,`Price = ${num(ac,4)} × ${$0(ppa)} = <b>${$0(ans)}</b>`],
 wrong:[Math.round(sf/43560*ppa*(tri?2:0.5)),Math.round(sf/40000*ppa),Math.round(sf/5280*ppa)]}}},
homestead:{name:'Property tax with homestead',icon:'🧾',desc:'School vs. non-school millage with the $25K + $25K exemption.',gen(){
 const av=R(90000,450000,1000),sm=R(55,75)/10,nm=R(90,140)/10;const sch=av-25000,non=av-50000,ts=r2(sch*sm/1000),tn=r2(non*nm/1000),ans=r2(ts+tn);
 return{q:`A homesteaded property has an assessed value of ${$0(av)}. School millage is ${sm} mills and non-school millage is ${nm} mills. What is the total annual tax (Florida's $25,000 + $25,000 homestead exemption)?`,ans,unit:'$',
 steps:[`School taxes get only the first $25,000 exemption: ${$0(av)} − $25,000 = ${$0(sch)}`,`School tax = ${$0(sch)} × ${sm} ÷ 1,000 = ${$(ts)}`,`Non-school gets both exemptions: ${$0(av)} − $50,000 = ${$0(non)}`,`Non-school tax = ${$0(non)} × ${nm} ÷ 1,000 = ${$(tn)}`,`Total = <b>${$(ans)}</b>`],
 wrong:[r2((av-50000)*(sm+nm)/1000),r2((av-25000)*(sm+nm)/1000),r2(av*(sm+nm)/1000)]}}},
net:{name:'Net to seller → price',icon:'🎯',desc:'Gross up for commission and costs.',gen(){
 const net=R(150000,500000,1000),rate=pick([5,6,7]),cost=R(1500,6000,100);const ans=Math.ceil((net+cost)/(1-rate/100));
 return{q:`A seller wants to net ${$0(net)} after paying a ${rate}% commission and ${$0(cost)} in other closing costs. What is the minimum sale price (round up to the next dollar)?`,ans,unit:'$0',
 steps:[`Add fixed costs to the desired net: ${$0(net)} + ${$0(cost)} = ${$0(net+cost)}`,`The seller keeps ${100-rate}% of the price after commission`,`Price = ${$0(net+cost)} ÷ ${(1-rate/100).toFixed(2)} = <b>${$0(ans)}</b>`],
 wrong:[Math.round((net+cost)*(1+rate/100)),Math.round(net/(1-rate/100)),Math.round(net+cost+net*rate/100)]}}},
interest:{name:'Monthly interest & principal',icon:'📉',desc:'Split the first payment into interest and principal.',gen(){
 const loan=R(120000,520000,1000),rate=pick([5.25,5.5,6,6.25,6.5,6.75,7,7.25]);const i=loan*rate/100/12,n=360,rm=rate/100/12,pay=r2(loan*rm/(1-Math.pow(1+rm,-n)));const ans=r2(pay-i);
 return{q:`A ${$0(loan)} 30-year loan at ${rate}% has a monthly principal & interest payment of ${$(pay)}. How much of the FIRST payment goes to principal?`,ans,unit:'$',
 steps:[`Annual interest = ${$0(loan)} × ${rate}% = ${$(r2(loan*rate/100))}`,`First month's interest = ÷ 12 = ${$(r2(i))}`,`Principal = ${$(pay)} − ${$(r2(i))} = <b>${$(ans)}</b>`],
 wrong:[r2(i),r2(pay-loan*rate/100/365*30),r2(loan/360)]}}},
points:{name:'Discount points',icon:'🔹',desc:'1 point = 1% of the loan.',gen(){
 const price=R(200000,600000,1000),ltv=pick([80,90,95]),pts=pick([0.5,1,1.5,2,2.5,3]);const loan=price*ltv/100,ans=r2(loan*pts/100);
 return{q:`A buyer pays ${pts} discount point${pts==1?'':'s'} on an ${ltv}% loan for a ${$0(price)} home. What do the points cost?`,ans,unit:'$',
 steps:[`Loan = ${$0(price)} × ${ltv}% = ${$0(loan)}`,`Points are based on the LOAN, not the price: ${$0(loan)} × ${pts}% = <b>${$(ans)}</b>`],
 wrong:[r2(price*pts/100),r2(loan*pts/10),r2(loan*pts)]}}},
grm:{name:'Gross rent multiplier',icon:'🏘️',desc:'GRM = price ÷ monthly rent.',gen(){
 const grm=R(110,190),rent=R(1200,3200,25);const ans=grm*rent;
 return{q:`Comparable rentals sell at a gross rent multiplier of ${grm}. The subject rents for ${$0(rent)} per month. What is the estimated value?`,ans,unit:'$0',
 steps:[`Value = GRM × monthly rent`,`${grm} × ${$0(rent)} = <b>${$0(ans)}</b>`],wrong:[Math.round(grm*rent*12),Math.round(rent/grm*1000),Math.round(grm*rent/12)]}}},
depr:{name:'Straight-line depreciation',icon:'🏚️',desc:'Cost approach: land + depreciated building.',gen(){
 const land=R(40000,150000,1000),bc=R(150000,500000,1000),life=pick([25,27.5,39,40,50]),age=R(3,18);const dep=bc/life*age,ans=Math.round(land+bc-dep);
 return{q:`Land is worth ${$0(land)}. The building would cost ${$0(bc)} to build new today, has an economic life of ${life} years, and is ${age} years old. Using straight-line depreciation, what is the property value by the cost approach?`,ans,unit:'$0',
 steps:[`Annual depreciation = ${$0(bc)} ÷ ${life} = ${$(r2(bc/life))}`,`Accrued depreciation = ${$(r2(bc/life))} × ${age} = ${$0(dep)}`,`Depreciated building = ${$0(bc)} − ${$0(dep)} = ${$0(bc-dep)}`,`Value = land + building = <b>${$0(ans)}</b>`],
 wrong:[Math.round(bc-dep),Math.round(land+bc),Math.round((land+bc)-(land+bc)/life*age)]}}},
rentpro:{name:'Rent proration',icon:'🔑',desc:'The seller collected the rent; credit the buyer.',gen(){
 const rent=R(1200,4500,25),m=pick([3,4,5,6,8,9,10]),dim=DIM[m],d=R(2,dim-1);const bdays=dim-d+1,ans=r2(rent/dim*bdays);
 return{q:`The seller collected ${MONTHS[m]}'s rent of ${$0(rent)} on the 1st. Closing is ${MONTHS[m]} ${d}, and the buyer owns the day of closing. Using actual days in the month, how much rent does the seller owe the buyer?`,ans,unit:'$',
 steps:[`Daily rent = ${$0(rent)} ÷ ${dim} = ${(rent/dim).toFixed(4)}`,`Buyer's days = ${d} through ${dim} = ${bdays} days`,`${(rent/dim).toFixed(4)} × ${bdays} = <b>${$(ans)}</b> → debit seller, credit buyer`],
 wrong:[r2(rent/dim*(d-1)),r2(rent/30*bdays),r2(rent/dim*(bdays-1))]}}}
};
function fmt(v,u){return u==='$0'?$0(v):u==='$'?$(v):num(v);}
function mcq(type){const k=type||pick(Object.keys(D)),p=D[k].gen();
 let opts=[p.ans,...p.wrong].map(v=>fmt(v,p.unit));const seen=new Set();opts=opts.filter(o=>!seen.has(o)&&seen.add(o));
 while(opts.length<4){const v=fmt(p.ans*(1+(Math.random()<.5?-1:1)*(0.05+Math.random()*0.2)),p.unit);if(!seen.has(v)){seen.add(v);opts.push(v);}}
 return{id:'g-'+k+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),gen:k,t:'math',q:p.q,c:opts[0],w:opts.slice(1,4),e:p.steps.join('<br>')};}
window.MATH={D,fmt,mcq};
})();
