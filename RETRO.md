# RETRO.md

## 1. The hardest bug and how I found it
My share-link feature returned "429 too many requests" on the very first click, with no error message anywhere. I suspected the rate limiter first. I had written it to "fail closed": if anything goes wrong, deny the request. That is the safe choice for protecting spend, but it hid the real cause. I ran the database function directly in the Supabase SQL editor and it returned true, so the database logic was fine and the problem was somewhere between my app and Supabase.

I added a log line that printed the reason every time the limiter denied a request. That revealed one problem at a time. First: "Invalid supabaseUrl", because my environment file still held placeholder text. Second: "Invalid path specified in request URL", because I had pasted a URL ending in a path, so I changed the code to keep only the base address. Third: "permission denied for table rate_limits", because the server role needed explicit table grants. After each fix the next message appeared, until a share link finally came back.

What worked was making failures visible instead of guessing. Next time I will log the reason for every denied request from the first version, and I will check the environment file before suspecting the code.

## 2. A decision I reversed during the week
I first wrote the AI intake against a paid Anthropic model. Midway through, I realised I did not want to pay for an API key to run a free tool. I looked at the options and moved the intake to Groq's free plan, which needs no credit card and offers an open-weight model with JSON output.

The change was small because the intake sits behind one route: I replaced the request and response handling, while the schema validation, the fallback to the manual form, the rate limit and the daily cap stayed the same. The cost is a smaller model and tighter free-plan limits, so I kept the daily cap and the manual form. The benefit is that the worst-case daily LLM bill is now zero, which also made the "$5 a day" requirement easy to meet.

I also changed my mind about the quality tiers. My first results showed a flagship model replaced by an open-weight one for a 99% saving, which I could not defend with a source. I made the code and agentic tiers more conservative and marked every placement without a benchmark as judgement, so the savings I show are ones I can explain.

## 3. How my intake prompt evolved
The prompt started as a request to return the workload as JSON. I then needed the output to be safe to calculate with, so I added a closed list of allowed provider and model names, built in code from my price table. I added explicit rules for nightly jobs (batchable) and long system prompts (cacheable), and an `inferred` list so the form can highlight every value the model guessed. Everything it returns is then checked by a Zod schema and a unit-tested parser.

To test it, I typed: "We spent like 3K a month on OpenAI". The sentence gave no request counts, token sizes or task type, so the model had to guess the volumes. It chose openai / gpt-6.2-sol for a chat workload and marked the guessed fields as inferred, which is the behaviour I wanted. But after I pressed Calculate, the page showed a current spend of $50.00, about sixty times less than the roughly $3,000 the sentence implied. Language models are unreliable at turning a dollar amount into volumes, and the invented numbers did not reproduce the spend I stated.

That also exposed a product problem. The page told me "Your setup already looks efficient" because the dollar savings were small ($48.02 a month), even though the optimised cost of $1.98 was 96% lower than the current $50.00. A small bill and an efficient setup are different things. The review step stays as the safeguard, since the user must confirm every field before anything is calculated. The better fix, which I did not have time to build, is to extract only the stated spend with the model and scale the request counts in code so the total matches it.

I kept the review step as the safety net, because the user must confirm every field before anything is calculated, and I documented the limitation in PROMPTS.md. The better fix, which I did not have time to build, is to do that conversion in code: extract only the stated spend from the text and compute request counts from the price table. The design choice I am sure about is that the model never touches the maths. It proposes values, code validates them, and the user reviews them.

## 4. How I used AI coding tools
I used Claude in a chat window as my main coding partner. It helped me choose the stack, write the cost engine and its tests, the form and results page, the SQL, the share link, email and preview image, and it drafted the documentation, including a first draft of this retrospective, which I reviewed and edited. I typed or pasted the code into my own project, ran it, and fixed it when it broke.

Things I did not rely on it for: prices and benchmark claims, which I checked against official pages and left marked as unverified until I did; the customer conversations, which have to be real people I contact myself; and decisions about my own priorities.

One time the generated setup was wrong and I caught it. My first CI run failed with "Cannot find name 'LayoutProps'". The type check passed on my laptop because Next.js had already generated its route types there, but on GitHub's clean machine they did not exist yet. I read the failed run's annotation, understood why local and CI differed, and changed the type-check script to generate the types first. Later I also found that my engine tests were in a file called test.ts, so the test runner was skipping them. After I renamed it to engine.test.ts, all 14 tests ran and passed.

## 5. Self-rating (1 to 10)
- **Discipline: 6.** I started late, with five days instead of six, but I worked and committed every day and kept the build log current.
- **Code quality: 7.** The cost engine is typed and tested, and I kept the AI out of the maths, but some parts are rough and a few edge cases are untested.
- **Design sense: 6.** The pages are clean, readable and accessible (Lighthouse 100 for accessibility), but I did not spend time on visual polish.
- **Problem-solving: 7.** I worked through a chain of hidden configuration errors by adding logging and fixing one cause at a time.
- **Product thinking: 6.** I designed honest outputs for tiny and huge savings and a share loop, but I had little time for user conversations and did not validate the tiers with real users.