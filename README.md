# DegreeROI

A student can finish ahead over twenty years and still have a cash shortfall next semester. DegreeROI makes both questions visible to students, families and community advisers. All examples are fictional. No accounts, APIs, telemetry, external fonts, build tools or paid services.

## Run locally

Extract the ZIP first. Open index.html in a modern browser with JavaScript enabled. Keep the files together. Alternatively run `python3 -m http.server 8000 --bind 127.0.0.1` inside this folder and visit http://127.0.0.1:8000/ . Stop with Ctrl+C. Refreshing clears edits. The CSV is a snapshot of annual outputs, not an importable save.

## Plain-language walkthrough

1. Start with Work now. Enter the take-home pay you could earn immediately and the yearly cost of living. This is the alternative you give up by studying.
2. Edit Degree A and B. Enter yearly totals in today's Australian dollars. Use after-tax pay before student loan deductions. Try different costs if you would move away for study. The examples are invented to demonstrate the controls, not salary or fee data.
3. Look at year 3 in the original examples. Commerce earns $18,000 per study year against $24,000 living expenses and $2,200 upfront tuition. The annual cash gap is $8,200. After three years the cash balance is −$24,600, with a separate loan still outstanding. A family could use this to discuss housing or scholarships.
4. Switch the chart to net position. Compare the catch-up years, then drag the horizon. The result depends on how long you compare. The work lead at graduation is work net minus degree net that year. It already includes foregone earnings and costs. Do not subtract it again.
5. Select a degree and test one shock. The selected shock follows the last degree selected, including while editing Work now. Extra study adds one full year at the same fees and student pay. Lower starting pay multiplies the salary by 0.9 before growth. Original removes the shock while retaining edits. Reset restores all examples.
6. Expand the annual table for exact year comparisons or export CSV. Tables show rounded dollars and the export shows cents. Calculations keep full floating-point precision.

## How to explain the code

index.html provides labelled controls, the help dialog and the page structure. style.css handles responsive layout and focus visibility. app.js stores the inputs in memory, makes temporary copies for stress tests, then asks model.js to generate one row per year. Cards, SVG lines, tables and CSV read the same rows. The chart uses distinct line patterns and text labels. The slider selects a year without requiring a mouse. No AI runs inside the calculator.

### One simulated year

Start at zero debt and cash. Use rates as fractions. Years 1 through D are study. Work now has D = 0. Each path has constant annual living costs.

- During study income equals student pay and tuition equals annual fees. After study tuition is zero and income equals starting salary × (1 + real growth)^(year − D − 1).
- New borrowing equals tuition × borrowed share. Interest equals (opening debt + new borrowing) × real interest rate. This assumes start-of-year borrowing.
- Payment during study is zero. Afterwards pay the smaller of income × payment share and the entire balance including interest.
- Closing debt equals opening debt + borrowing + interest − payment.
- Closing cash equals opening cash + income − living costs − unborrowed tuition − payment.
- Net position equals cash − debt. Equivalently it is total pay minus living costs, all tuition and interest. This identity explains why principal is never charged twice.
- Catch-up scans backwards from the horizon until the degree is behind work or reaches graduation. The earliest year in that final unbroken stretch is reported. Ties count within a tiny rounding tolerance. No catch-up means none sustained within this window.

### Worked check

Borrow half of $1,000 at 10% real interest. Study pay of $200 and costs of $100 leave cash of −$400 after $500 upfront. Debt is $550, so net is −$950. Next year interest adds $55. Paying 20% of $2,000 leaves $205 debt. This is the first example in tests.js.

### Boundaries

Educational estimates only. Not personalised financial advice. No HELP or tax policy, inflation forecast, discounting, investment returns, unemployment, postgraduate delays beyond the selected study period, default risk or non-financial outcomes. Negative cash is an unfunded gap carried at zero interest. Annual totals hide within-year timing. Growth compounds mechanically. The 10–50 year window is a comparison horizon, not a lifetime forecast. A repeat subject may cost less than the whole extra year modelled. Input bounds are interface limits, not recommended values. Invalid edits retain the previous valid number.

## Verification

Open tests.html for 17 deterministic checks, or concatenate model.js and tests.js and run them as one script, e.g. `cat model.js tests.js | node` on macOS/Linux with Node installed. No packages required.

Manual browser checklist before recording:

- Reset. At year 20 expect Commerce $952,940, Engineering $1,050,721 and Work now $661,976. Catch-up years are 10 and 11. These are computed examples only.
- Set horizon to 10. Engineering should show no sustained catch-up. Move the year selector and compare values with the annual table.
- Try both shocks. Check Original restores values. Set borrowed share to zero and check debt stays zero. Enter an invalid duration and check the warning.
- Tab through controls, use arrow keys on sliders, open help and press Escape. Check mobile widths and 200% zoom. Review the annual table with a screen reader. Verify the CSV has 60 data rows at year 20.

## Competition handoff

See DEMO.md and AI-USE.md. This is a private source bundle. No public repository, deployment or entry has been created. Before participating, read the current official rules, review and test the code yourself, revise the disclosure to reflect actual contributions, and create the required public GitHub repository with these source files at its root. Check that judges can access the repository and demo while signed out. Do not upload private data.
