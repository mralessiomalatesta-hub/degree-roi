const $ = id => document.getElementById(id);
const defaults = [
  {name:'Commerce', duration:3, fee:11000, student:18000, salary:65000, growth:3, living:24000, loan:80, rate:2, pay:10},
  {name:'Engineering', duration:4, fee:13000, student:14000, salary:76000, growth:3, living:24000, loan:80, rate:2, pay:10},
  {name:'Work now', duration:0, fee:0, student:0, salary:47000, growth:2, living:24000, loan:0, rate:0, pay:0}
];
const colours = ['#007762','#6948ba','#ae5007'];
const labels = ['Degree A','Degree B','Work now'];
const specs = {
 duration:['Study years',1,9], fee:['Annual tuition ($)',0,500000],
 student:['Annual pay during study ($)',0,500000], salary:['First full-time annual pay ($)',0,1000000],
 growth:['Annual real pay growth (%)',-10,15], living:['Annual living costs ($)',0,500000],
 loan:['Tuition borrowed (%)',0,100],rate:['Real loan interest (%)',0,20],pay:['Pay towards loan (%)',0,100]
};
const money = n => (Math.round(n)<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-AU');
const escapeText = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let plans, active, target, scenario, exportRows;
function buttons(id,items,index,action){
 $(id).innerHTML=items.map((t,i)=>'<button aria-pressed="'+(i===index)+'">'+t+'</button>').join('');
 Array.from($(id).children).forEach((button,i)=>button.onclick=()=>{
   action(i); $(id).children[i].focus();
 });
}
function edit(i){
 active=i;
 if(i!==2) target=i;
 buttons('paths',labels,i,edit);
 const p=plans[i];
 $('fields').innerHTML='<label>Path name<input maxlength="22" name="name"></label>';
 $('fields').querySelector('input').value=p.name;
 for(const [key,[title,min,max]] of Object.entries(specs)){
   if(i===2 && !['salary','growth','living'].includes(key)) continue;
   $('fields').insertAdjacentHTML('beforeend','<label>'+title+'<input name="'+key+'" type="number" required min="'+min+'" max="'+max+'" step="'+(key==='duration'?1:'any')+'" value="'+p[key]+'"></label>');
 }
 render();
}
$('fields').onsubmit=e=>e.preventDefault();
$('fields').oninput=e=>{
 const el=e.target;
 if(!el.checkValidity()){
   el.reportValidity();
   $('warning').textContent='Showing last valid values. Enter '+el.min+' to '+el.max+(el.step==='1'?' in whole years.':'.');
   return;
 }
 plans[active][el.name]=el.type==='number'?el.valueAsNumber:el.value.trim()||labels[active];
 render();
};
function render(){
 $('warning').textContent=$('fields').checkValidity()?'':'Invalid inputs use their last valid values.';
 const years=+$('years').value;
 $('period').textContent=years+' years';
 $('focusYear').max=years;
 const year=+$('focusYear').value;
 $('cursor').textContent=year;
 const paths=plans.map(p=>({...p}));
 const changed=paths[target];
 const original=project(changed,years);
 if(scenario===1) changed.duration++;
 if(scenario===2) changed.salary*=.9;
 const names=paths.map((p,i)=>escapeText(p.name)+(plans.filter(x=>x.name===p.name).length>1?' ('+labels[i]+')':''));
 const data=paths.map(p=>project(p,years));
 const base=data[2];
 const blocks=fn=>data.map((d,i)=>'<div style="--color:'+colours[i]+'">'+fn(d,i)+'</div>').join('');
 $('cards').innerHTML=blocks((d,i)=>{
  const cross=catchUp(d,base,paths[i].duration);
  return '<span>'+names[i]+'</span><b>'+money(d.end.net)+'</b><p>Net at year '+years+'</p><p>'+(i===2?'Baseline':cross?'Catches up in year '+cross:'No catch-up by '+years)+'</p>';
 }).replaceAll('<div style','<div class="card" style');
 const metric=$('metric').value;
 $('heading').textContent=$('metric').selectedOptions[0].text;
 $('definition').textContent=({net:'Cumulative cash minus outstanding student debt.',cash:'Income left after expenses and repayments. Negative values show funding gaps.',debt:'Outstanding tuition loan including interest.',income:'Annual pay after tax, before living costs and loan payments.'})[metric];
 draw(data,metric,years,year);
 $('legend').innerHTML=names.map((n,i)=>'<span style="color:'+colours[i]+'">'+['━━ ','┅┅ ','··· '][i]+n+'</span>').join('');
 $('snapshot').innerHTML=blocks((d,i)=>'<span>'+names[i]+'</span><b>'+money(d.rows[year][metric])+'</b>');
 $('target').textContent='Test one change to '+changed.name+'. All results reflect the selection.';
 buttons('options',['Original','+1 study year','−10% starting pay'],scenario,i=>{scenario=i;render()});
 $('effect').textContent=scenario?'Year '+years+' net change from original: '+money(data[target].end.net-original.end.net)+'. '+(scenario===1?'Includes another year of tuition and student pay.':'Future raises start from the lower salary.'):'Select a degree above to choose which path to test.';
 const gap=(d,i)=>base.rows[paths[i].duration].net-d.rows[paths[i].duration].net;
 const totals={'Take-home earnings':d=>d.earned,'Tuition':d=>d.fees,'Loan interest':d=>d.interest,'Repayments':d=>d.paid,'Living costs':(_,i)=>paths[i].living*years,'Work lead at graduation':gap,'Lowest cash balance (incl. start)':d=>Math.min(...d.rows.map(r=>r.cash)),'Ending cash':d=>d.end.cash,'Unpaid debt':d=>d.end.debt,'Net vs work now':d=>d.end.net-base.end.net};
 $('summary').innerHTML=table(['Through year '+years,...names],Object.entries(totals).map(([k,f])=>[k,...data.map((d,i)=>i===2&&f===gap?'—':money(f(d,i)))]));
 const keys=['income','fee','charge','payment','cash','debt','net'];
 exportRows=[['Path','Year','Pay','Fees','Interest','Repayment','Cash','Debt','Net']];
 const rows=[];
 for(let y=1;y<=years;y++) data.forEach((d,i)=>{
   const values=keys.map(k=>d.rows[y][k]);
   rows.push([names[i],y,...values.map(money)]);
   exportRows.push([labels[i]+' - '+paths[i].name,y,...values.map(v=>v.toFixed(2))]);
 });
 $('annual').innerHTML=table(exportRows[0],rows);
}
function table(headers,rows){
 return '<div class="scroll" tabindex="0"><table><thead><tr>'+headers.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([k,...r])=>'<tr><th scope="row">'+k+'</th>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function draw(data,key,years,year){
 const width=Math.max(295,$('plot').clientWidth), height=265;
 const values=data.flatMap(d=>d.rows.map(r=>r[key]));
 const low=Math.min(...values), high=Math.max(...values);
 const unit=10**Math.floor(Math.log10((high-low||4)/4));
 const step=[1,2,2.5,5,10].find(n=>n*unit>=(high-low)/4)*unit;
 const min=Math.floor(low/step)*step, max=Math.ceil(high/step)*step||(!low?step:0);
 const x=t=>68+(width-84)*t/years, y=v=>18+(max-v)/(max-min)*208;
 const fmt=new Intl.NumberFormat('en-AU',{notation:'compact',maximumFractionDigits:2,style:'currency',currency:'AUD'});
 let svg='<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'" font-size="12" fill="#506574">';
 for(let v=min;v<=max+step/100;v+=step){
   svg+='<path d="M68 '+y(v)+'H'+x(years)+'" stroke="'+(Math.abs(v)<step/100?'#92a5ac':'#e3e9ea')+'"/><text x="62" y="'+(y(v)+4)+'" text-anchor="end">'+fmt.format(v)+'</text>';
 }
 for(let i=0;i<=4;i++){
   const t=Math.round(i*years/4);
   svg+='<text x="'+x(t)+'" y="250" text-anchor="middle">'+(t||'Start')+'</text>';
 }
 svg+='<path stroke="#70858d" stroke-dasharray="3 4" d="M'+x(year)+' 14V230"/>';
 data.forEach((d,i)=>{
   svg+='<polyline fill="none" stroke="'+colours[i]+'" stroke-width="3" stroke-linecap="round" stroke-dasharray="'+['none','8 6','1 6'][i]+'" points="'+d.rows.map(r=>x(r.year)+','+y(r[key])).join(' ')+'"/><circle cx="'+x(year)+'" cy="'+y(d.rows[year][key])+'" r="5" fill="'+colours[i]+'" stroke="white" stroke-width="2"/>';
 });
 $('plot').innerHTML=svg+'</svg>';
}
$('csv').onclick=()=>{
 const csv=exportRows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
 link.download='DegreeROI-'+['original','extra-year','lower-pay'][scenario]+'.csv';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),2000);
};
$('help').onclick=()=>$('guide').showModal();
function reset(){
 plans=defaults.map(p=>({...p}));
 scenario=0;
 $('years').value=20;
 $('focusYear').max=20;
 $('focusYear').value=10;
 $('metric').value='net';
 edit(0);
}
$('reset').onclick=reset;
for(const id of ['years','metric','focusYear']) $(id).oninput=render;
window.onresize=render;
reset();
