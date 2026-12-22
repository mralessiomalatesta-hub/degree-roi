// Each row closes one full year. Amounts are in constant dollars.
function project(plan, years) {
  let debt = 0, cash = 0, earned = 0, fees = 0, paid = 0, interest = 0;
  const rows = [{year:0, net:0, debt:0, cash:0, income:0, payment:0, fee:0, charge:0}];
  for (let year=1; year<=years; year++) {
    const studying = year <= plan.duration;
    const income = studying ? plan.student :
      plan.salary * (1 + plan.growth/100) ** (year-plan.duration-1);
    const fee = studying ? plan.fee : 0;
    const borrowed = fee * plan.loan/100;
    const charge = (debt + borrowed) * plan.rate/100;
    debt += borrowed + charge;
    const payment = studying ? 0 : Math.min(debt, income * plan.pay/100);
    debt -= payment;
    cash += income - plan.living - (fee - borrowed) - payment;
    earned += income;
    fees += fee;
    paid += payment;
    interest += charge;
    rows.push({year, income, fee, charge, payment, cash, debt, net:cash-debt});
  }
  return {rows, earned, fees, paid, interest, end:rows[years]};
}

// A crossing must last to the end of the selected window.
function catchUp(path, baseline, duration) {
  let first = null;
  for (let i=path.rows.length-1; i>duration; i--) {
    if (path.rows[i].net < baseline.rows[i].net - 1e-7) break;
    first = i;
  }
  return first;
}
