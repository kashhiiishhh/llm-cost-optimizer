# METRICS.md

## North Star: qualified reports per week
A completed report that shows at least $1,000 a month in savings **and** has an email attached. It counts the thing that becomes revenue, a team with a large, inefficient workload that is willing to talk, and it ignores raw traffic. People use a tool like this a few times a year, so daily active users would mostly measure the news cycle. A weekly count of qualified reports works at low volume.

## Three input metrics
1. **Report completion rate:** visitors who press Calculate ÷ unique visitors. Low means the form is too hard.
2. **Qualified share:** reports with at least $1,000/month savings ÷ all reports. It shows whether we attract the right audience.
3. **Email capture rate on qualified reports:** qualified reports that leave an email ÷ qualified reports. It shows whether the offer and the page convince people.

North Star ≈ visitors × completion × qualified share × capture rate, so each input moves it directly.

## What I'd instrument first
The database already records reports (with savings), leads (with interest and spend band), and timestamps. I would add a tiny server-side `events` table with: page view, calculate pressed, AI intake used or failed, report created, lead submitted, and share link opened (with the referring report id). No cookies and no third-party tracker, which keeps the "no login, private" promise. A weekly SQL query over these gives the North Star and all three inputs.

I would also track **share-link visits per shared report** as a diagnostic for the growth loop.

## What number would change my direction
After the first 500 visitors:
- Completion under 20%: the form is the problem, so I'd simplify the input or lean harder on the AI intake.
- Qualified share under 3%: I'm reaching the wrong audience, so I'd change channels rather than the product.
- Capture under 5% on qualified reports: the offer is wrong, so I'd test a different call-to-action, such as sending a one-page action plan.
- Under 0.1 external visits per shared report: the loop isn't working, so I'd stop polishing sharing and focus on direct outreach.