function runTests(){
 let count=0;
 function equal(actual,expected,message){
   if(actual!==expected && !(typeof actual==='number' && typeof expected==='number' && Math.abs(actual-expected)<0.00001))
     throw Error(message+' expected '+expected+' got '+actual);
   count++;
 }
 const example={duration:1,fee:1000,loan:50,rate:10,pay:20,student:200,living:100,salary:2000,growth:5};
 const a=project(example,4);
 equal(a.rows[1].cash,-400,'upfront amount');
 equal(a.rows[1].debt,550,'first interest');
 equal(a.rows[1].net,-950,'funding gap');
 equal(a.rows[2].income,2000,'first salary');
 equal(a.rows[2].payment,400,'payment share');
 equal(a.rows[2].debt,205,'second interest');
 equal(a.rows[3].payment,225.5,'cap payment');
 equal(a.rows[3].income,2100,'raise');
 equal(a.rows[4].payment,0,'paid off');
 equal(a.end.net,a.earned-a.fees-a.interest-400,'accounting identity');
 const loan=project({...example,loan:100,rate:0,pay:0},4);
 equal(loan.end.net,project({...example,loan:0},4).end.net,'interest-free timing');
 equal(loan.end.debt,1000,'unpaid principal');
 const work=project({...example,duration:0},4);
 equal(work.fees,0,'work immediately');
 equal(work.end.debt,0,'no study debt');
 equal(catchUp(a,work,1),null,'no crossover');
 const series=values=>({rows:values.map(net=>({net}))});
 equal(catchUp(series([0,2,3,1,4]),series([0,1,2,3,4]),1),4,'temporary crossover');
 equal(catchUp(work,work,1),2,'ties after study');
 return count+' model checks passed';
}
if(typeof document!=='undefined'){
 try{document.getElementById('result').textContent=runTests()}
 catch(error){document.getElementById('result').textContent=String(error);throw error}
}else console.log(runTests());
