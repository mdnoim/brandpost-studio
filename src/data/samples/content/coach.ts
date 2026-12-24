import type { Written } from "../build";

/** Renata’s posts, by position in the plan. */
export const coachContent: Record<number, Written> = {
  0: {
    alt: ["Leave your phone in the van tomorrow. See what stops.", "How long could your team go without ringing you?"],
    caption: `Picture it. Tuesday, nine in the morning, your phone is dead.

Who approves the quote?
Who tells the customer it’ll be late?
Who opens the van?

If every answer is you, that’s useful to know. It isn’t a failing. You built it that way because at the start there was nobody else.

But one of those answers can change this month.

Pick the smallest. Write down how you decide it. Then let somebody else decide it, badly at first.`,
    cta: "Which one would you hand over first?",
    tags: "#smallbusiness #leadership #delegation",
    comment: "If you’re stuck choosing, start with the thing you get rung about most. It’s usually worth far less than your worry about it.",
  },
  1: {
    alt: ["You may not need a manager yet. Hand these over first.", "Before you pay a manager, try giving these seven jobs away."],
    caption: `Hiring a manager feels like the answer when you’re tired.

Sometimes it is. Often the team you already have could take on more, and nobody has asked them properly.

Here are seven things to hand over first, from easiest to hardest.

Go in order. Stop where it gets uncomfortable. That’s the one to talk about.`,
    cta: "How far down the list did you get?",
    tags: "#smallbusiness #delegation #teamleadership #trades",
    comment: "Number six is where most owners go quiet. If that’s you, you’re in good company.",
    slides: [
      ["cover", "Seven things to hand over before you hire a manager", ""],
      ["point", "Ordering supplies", "Set a monthly limit. Anything under it doesn’t need you."],
      ["point", "The weekly rota", "Whoever fixes the gaps on Monday should be the one who writes it."],
      ["point", "Booking confirmations", "One message, written once. Anyone can send it."],
      ["list", "Then the harder ones", "Chasing late payments\nThe first call with a new enquiry"],
      ["statement", "Number six: small quotes.", "Agree a price list and a ceiling. Then stay out of it."],
      ["contrast", "Number seven: complaints", "Send them to me\nPut it right, then tell me"],
      ["end", "Pick one. Hand it over by Friday.", "Which one are you holding on to?"],
    ],
  },
  2: {
    alt: ["Busy all month and still nervous about the bank balance?", "You can be booked solid and still be underpaid."],
    caption: `You can be booked for six weeks and still dread checking the account.

When that happens, more work won’t fix it. More of the same work makes it worse.

Take your last finished job. Write down what you charged. Take off materials, wages and the hours nobody billed.

Including yours. Especially yours.

What’s left is what the job was for.

Do that for one job today. You don’t need a spreadsheet. The back of an invoice will do.`,
    cta: "When did you last cost a job after it was finished?",
    tags: "#pricing #smallbusiness #profit",
    comment: "Put an hourly rate on your own time, even a modest one. Leaving it out is how a job that loses money looks fine.",
    design: ["contrast", "One cause", "Fully booked\nFully paid"],
  },
  3: {
    alt: ["There’s a quiet hour before payroll that owners rarely mention.", "Payroll week feels different when it’s your name on the account."],
    caption: `Your team sees the money arrive.

They don’t see you on Wednesday night, moving numbers about to make sure it does.

You don’t mention it because you don’t want to worry them. You don’t mention it at home because you said it would be easier by now.

So you carry it by yourself, and it gets heavier than it needs to be.

You could tell one person. An accountant, another owner, somebody who won’t panic and won’t try to cheer you up.

Say the number out loud. It’s usually smaller out there than it is in your head.`,
    cta: "Who do you talk to in payroll week?",
    tags: "#smallbusinessowner #leadership #cashflow",
    comment: "If the worry comes round every single month, that’s a cash flow question and it can be worked on. Your accountant would rather hear it early.",
  },
  4: {
    alt: ["One rule for Monday that will annoy everyone, including you.", "Spend one day refusing to answer the same question twice."],
    caption: `One day. One rule.

If somebody asks something you’ve answered before, don’t answer it.

Show them where it’s written down. If it isn’t written down anywhere, sit together for two minutes and write it.

By lunch you’ll be irritated. By four you’ll have a page of answers that used to live only in your head.

I walk through it in the video.`,
    cta: "What’s the question you’ll hear first?",
    tags: "#delegation #smallbusiness #teamwork",
    comment: "A shared note on everyone’s phone is enough. Please don’t buy software for this.",
    script: [
      ["The rule", "For one day, if someone asks you a question you’ve answered before, you don’t answer it. You show them where it’s written down."],
      ["When there’s nothing written", "Most of the time there won’t be anything written. So take two minutes and write it together. Their words, not yours."],
      ["What you’ll have by four", "You’ll have been slower all day. You’ll also have a page of answers that used to live only in your head."],
      "Try it this Monday, then tell me which question came up first.",
    ],
  },
  5: {
    alt: ["Being great with a boiler doesn’t make you great with people.", "The promotion that loses you a good technician and a good team."],
    caption: `It feels fair. Best at the job, first in line for the bigger one.

Then six months later they’re doing everybody’s work again, because it’s quicker than explaining it.

You haven’t gained a team lead. You’ve lost your best pair of hands.

Before you offer it, watch for three things.

Who do people already go to when you’re out?
Who can explain something twice without sighing?
Who tells you bad news early?

It may still be your best technician. Just check that it’s the job they want. A pay rise without a team is a perfectly good offer too.`,
    cta: "Who does your team go to when you’re not there?",
    tags: "#hiring #leadership #trades",
    comment: "Ask them first: ‘What would you miss about the work you do now?’ The length of the answer tells you a lot.",
  },
  6: {
    alt: ["Your price rise doesn’t need three paragraphs of sorry.", "Raising prices? Leave out the word ‘unfortunately’."],
    caption: `Most price rise emails are written by someone hoping not to be noticed.

They start with an apology, wander through the cost of fuel and put the number in the last line.

Your customer reads the last line first.

These slides cover who to tell, what to say and what to take out. Borrow any of it.`,
    cta: "What’s stopping you from sending yours?",
    tags: "#pricing #smallbusiness #customerservice",
    comment: "Send it to one customer you get on with before it goes to everybody. You’ll hear at once if a line sounds off.",
    slides: [
      ["cover", "How to raise prices without writing an apology email", ""],
      ["statement", "You’re telling them a price. You aren’t confessing.", ""],
      ["list", "Tell people in this order", "Your team\nRegulars, by phone\nEveryone else, by email"],
      ["contrast", "The first line", "Unfortunately, due to rising costs\nFrom 1 March our prices will change"],
      ["list", "What goes in", "The date\nThe new price\nWhat stays the same\nWho to call"],
      ["list", "What comes out", "Fuel, rent and the news\nThe word ‘unfortunately’\nA discount nobody asked for"],
      ["end", "Say it once. Say it plainly. Then stop typing.", "Save this for the day you write yours."],
    ],
  },
  7: {
    alt: ["Part of you likes it when the phone rings.", "Letting go is harder when being needed is the best bit."],
    caption: `We talk about letting go as if it’s a skill.

Often it’s a feeling.

The phone rings, somebody’s stuck, you fix it in ninety seconds. You were useful. That’s a lovely thing to feel at eleven in the morning.

Now imagine they didn’t ring. They sorted it.

If there’s a small drop in your stomach, that’s worth noticing. It explains why the handover list never gets finished.

You’ll still be needed. For different things, and less often. It takes a while to like that.`,
    cta: "What would you miss if nobody rang you for a week?",
    tags: "#leadership #smallbusinessowner #delegation",
    comment: "I had this too, and I still catch it. Noticing it is most of the work.",
    design: ["quote", "Being needed feels good. That’s the problem.", ""],
  },
  8: {
    alt: ["Your training manual is already being written. By interruptions.", "Keep a tally of questions this week. It’s worth the paper."],
    caption: `Keep a sheet of paper next to you from Monday.

Every time someone asks you something, write the question. Just the question.

On Friday, sort them into three.

Asked once: leave it.
Asked twice: write the answer down.
Asked by three different people: that’s a gap in how you train people, and now you know where it is.

You’ve just written a training plan, and it took you no extra time at all.`,
    cta: "What do you think will be top of your list?",
    tags: "#training #smallbusiness #delegation",
    comment: "Don’t tell the team it’s a tally of who asks most. It isn’t about them, and they’ll stop asking.",
  },
  9: {
    alt: ["‘They just don’t get it.’ Did anyone tell them what ‘it’ is?", "Before you let the new person go, check what you handed over."],
    caption: `‘I’ll just do it myself’ is often the end of a handover that never finished.

A full one has four parts.

The task: what to do.
The standard: what good looks like.
The deadline: when, exactly.
The decision: what they can settle without asking.

New people often get the first and have to guess the rest. Then we call it attitude.

In the video I take one ordinary job and hand it over properly.`,
    cta: "Which of the four do you forget?",
    tags: "#hiring #delegation #leadership",
    comment: "If you only fix one, fix the last. ‘You decide up to this point’ saves more phone calls than any other sentence.",
    script: [
      ["The task", "Say you ask someone to sort out the van. You know what that means. They’ve heard four words and they’re guessing."],
      ["The standard and the deadline", "So show them what sorted looks like. Tools back, floor swept, stock list done. And say when. By four on Friday, not soon."],
      ["The decision", "Then say what’s theirs to decide. If something needs replacing and it’s cheap, buy it. Otherwise ring me."],
      "Which part do you forget? Go and check the last thing you handed over.",
    ],
  },
  10: {
    alt: ["You gave a discount once. When does it end?", "The kindest price you ever gave may be the hardest to change."],
    caption: `They were having a hard month, so you took a bit off.

That was a decent thing to do.

Then the next invoice went out at the same price. And the one after. Nobody decided it. It just became what they pay.

You can end it and stay on good terms. Something like:

‘Last year we took some off to help you through a rough patch. I’m glad we could. From next month we’re back to the usual price.’

No blame, no long story.

[add your real example]`,
    cta: "Is there one still sitting on your invoices?",
    tags: "#pricing #smallbusiness #cashflow",
    comment: "Next time, write the end date on the invoice itself. ‘Reduced until June’ saves you this whole conversation.",
  },
  11: {
    alt: ["Five questions I ask before we talk about your business.", "The second question I ask usually gets a long pause."],
    caption: `People expect a first session to start with the numbers.

I start with last Tuesday.

Asking about an ordinary day gets a more honest answer than asking about goals. Goals come out polished. Tuesday doesn’t.

Here are the questions, and what I’m listening for. You can ask them of yourself with a cup of tea.`,
    cta: "Which one would you rather not answer?",
    tags: "#businesscoaching #smallbusinessowner #leadership",
    comment: "If you’d like to answer them with someone, that’s what a first call with me is. No homework beforehand.",
    slides: [
      ["cover", "What I ask owners in the first hour, and why it gets quiet", ""],
      ["point", "What did last Tuesday look like?", "An ordinary day is harder to dress up than a goal."],
      ["point", "Which part did only you do?", "This is where it goes quiet. The list is longer than people expect."],
      ["point", "Who could have done it?", "Not who should have. Who could, with one good explanation."],
      ["point", "What are you worried they’d get wrong?", "The honest answer is usually one thing, and it can be written down."],
      ["statement", "What would you do with the time?", "If there’s no answer, we start here."],
      ["end", "Ask yourself the second one tonight.", "Then tell me how long the list was."],
    ],
  },
  12: {
    alt: ["If ‘process’ makes you yawn, call it ‘the answer’.", "You already have processes. They’re just stuck in your head."],
    caption: `The word ‘process’ makes people think of binders.

Forget the binder.

You’ve explained how to close up at night, what, forty times? Write that explanation down once, in the words you’d use to a new starter.

That’s it. That’s a process.

One page. Five or six lines. Stuck on the wall where it’s used.

If somebody can follow it on their second day, it’s finished. If they can’t, they’ll tell you which line is missing.`,
    cta: "Which answer are you most tired of giving?",
    tags: "#smallbusiness #systems #delegation",
    comment: "Let the newest person write the first draft. They still notice the steps everyone else has stopped seeing.",
    design: ["story", "A process is just an answer you only give once.", "You’ve explained it before.\nThis time, write it down.\nOne page. Your words."],
  },
  13: {
    alt: ["‘Can you handle this?’ gets a yes. That’s the trouble with it.", "One question that tells you if they’re ready to decide alone."],
    caption: `‘Can you handle this?’

Nobody says no to that. They say yes, walk away and worry.

Try this one:

‘What would you need to decide this without me?’

Now you’ll hear something you can use.

‘I’d need to know the budget.’
‘I’d need to know if we’ve promised them a date.’
‘Honestly, I’d need to know you won’t be cross if it goes wrong.’

That last one is worth waiting for.`,
    cta: "What do you think your team would say?",
    tags: "#leadership #delegation #management",
    comment: "Ask it, then count to ten in your head. The first answer is polite. The second one is real.",
  },
  14: {
    alt: ["Ten minutes, five old invoices, one uncomfortable pattern.", "Some of your regular work is costing you money. Which?"],
    caption: `Most owners can name their biggest customer.

Fewer can name the job that lost them money last month.

You can find out in about ten minutes. Get your last five finished jobs and give each one three numbers: what you charged, what it cost, and how many hours you’d rather not mention.

I go through it step by step in the video. Bring a pen.`,
    cta: "Did one of the five surprise you?",
    tags: "#profit #pricing #smallbusiness",
    comment: "Look at the type of job as well as the customer. It’s often one kind of work that never pays.",
    script: [
      ["Five finished jobs", "Get out your last five finished jobs. Not the best ones. The last five, whatever they were."],
      ["Three numbers each", "Next to each one, write what you charged, what it cost you, and the hours nobody billed. Your hours count too."],
      ["Look for the repeat", "Now look for what the worst two have in common. Same customer, same kind of job, same distance. That’s your pattern."],
      "Ten minutes. Do it before you write your next quote.",
    ],
  },
  15: {
    alt: ["You love the work. You’re allowed to be sick of the business.", "Nobody warned you it would be two jobs."],
    caption: `You started because you were good at something.

Then came the wages, the insurance, the rota, the person who’s upset with the other person.

None of that is the thing you were good at.

So when an owner tells me they’ve fallen out of love with it, I ask: with which part?

Usually the work is still there, and they still like it. They just haven’t done any for a year.

You don’t have to love both. You do have to decide who does the one you don’t.`,
    cta: "Which of the two jobs did you do this week?",
    tags: "#smallbusinessowner #leadership #trades",
    comment: "Put one half-day of the work you like back in your diary. It isn’t a treat. It reminds you what the rest is for.",
  },
  16: {
    alt: ["Plan a week with a hole in it. You’ll need the hole.", "If Friday is always a rescue, look at Monday."],
    caption: `A full week looks efficient until somebody rings in sick.

Then Thursday’s job moves to Friday, Friday’s moves to Saturday, and you spend the weekend catching up with a plan that never had room in it.

Try one page, with space left open on purpose.

Slides show how to set it up. It takes about fifteen minutes on a Friday.`,
    cta: "What does your Friday usually look like?",
    tags: "#planning #smallbusiness #productivity",
    comment: "The open space will feel lazy for the first two weeks. Leave it alone.",
    slides: [
      ["cover", "The one-page week", "How to plan so Friday isn’t a rescue."],
      ["statement", "A full week has nowhere to put a bad day.", ""],
      ["point", "Write the three jobs that must happen", "Three. If there are nine, none of them is a must."],
      ["point", "Give each one a day and a name", "The name shouldn’t be yours three times."],
      ["point", "Leave one half-day empty", "Wednesday afternoon works well. Something will turn up to fill it."],
      ["contrast", "If nothing goes wrong", "Fill the gap with more jobs\nFinish early, or fix something small"],
      ["end", "Fifteen minutes on Friday buys you a calmer one next week.", "Try it once and tell me what filled the gap."],
    ],
  },
  17: {
    alt: ["‘Run it past me first’ means you still have the job.", "You gave them the work. Did you give them the decision?"],
    caption: `There are three ways to hand something over, and they sound almost the same.

‘Look into it and tell me what you find.’
‘Decide, but check with me first.’
‘Decide, and tell me on Friday.’

All three are fine. The trouble starts when you say the third and act like the second.

People learn quickly. If you overrule them twice, they’ll go back to asking, and you’ll wonder why nobody uses their initiative.

So say which one you mean. Out loud, at the start.`,
    cta: "Which of the three do you say most?",
    tags: "#delegation #leadership #management",
    comment: "Move one job up one level this month. Going from the first straight to the third is a shock for everyone.",
    design: ["framework", "Say which one you mean", "Look into it\nDecide, then check\nDecide, tell me Friday"],
  },
  18: {
    alt: ["Count the phone calls before you call them a good customer.", "The smallest invoice on your list may be taking up your week."],
    caption: `Take the customer who pays you least.

Now count.

How many calls before the job?
How many changes during it?
How many reminders to get paid?

Put an hourly rate against that and see what’s left.

It isn’t always the small ones. But it’s often someone you’ve been meaning to have a word with for a year.

You’ve got three choices. Raise the price, change how you work with them, or let them go kindly.

[add your real example]`,
    cta: "Whose name came to mind first?",
    tags: "#pricing #customers #smallbusiness",
    comment: "Try raising the price first. Some will pay it without blinking, and then they’re a good customer.",
  },
  19: {
    alt: ["Imagine a Wednesday with nothing in it. What do you do?", "Before we fix your diary, tell me what it’s for."],
    caption: `Everybody tells me they want more time.

So I ask what they’d do with a free Wednesday.

There’s often a pause, and then something small. Pick the kids up. Walk the dog somewhere different. Sit in the workshop and make something nobody ordered.

That’s the goal, right there. It’s a better one than ‘work less’, because you’ll know when you’ve got it.

In the video, I explain how to work back from it.`,
    cta: "So, what would you do with yours?",
    tags: "#worklifebalance #smallbusinessowner #leadership",
    comment: "Write your answer somewhere you’ll see it on a bad day. You’ll need reminding what the handing over is for.",
    script: [
      ["Name the day", "Pick a Wednesday, about two months from now. Put a line through it in the diary. It isn’t free yet. It’s just marked."],
      ["List what would stop", "Now write down everything that would go wrong if you weren’t there that day. Be honest. It’s probably shorter than you think."],
      ["Hand over that list", "That list is what you hand over, one thing a week, until the day comes. Then take the day, even if it’s raining."],
      "What would you do with a free Wednesday? Tell me. I’d like to know.",
    ],
  },
  20: {
    alt: ["Thinking of selling one day? Go on holiday first.", "A buyer will ask what happens without you. Find out early."],
    caption: `You might sell the business one day. You might not.

Either way, take a week off and don’t check in.

When you get back, make two lists.

What carried on without you.
What stopped.

A buyer cares a great deal about the second list. If the customers, the prices and the passwords are all in your head, they’re buying you, and you were hoping to leave.

Fix one thing from the list. Book another week. Repeat.

Worst case, you’ve had a holiday.`,
    cta: "When did you last take a full week away?",
    tags: "#smallbusiness #exitplanning #leadership",
    comment: "This is worth doing years before you want to sell. For the tax and legal side, talk to someone qualified. I do the people side.",
  },
  21: {
    alt: ["Your new starter’s first month, on a single sheet of paper.", "Week one: watch. Week four: decide. Here’s the middle."],
    caption: `The first day usually gets a plan. Somebody buys biscuits.

Then on day two everyone’s busy, and the new person spends a week trying to look useful.

One page fixes most of that. Four weeks, one verb each.

Watch. Do it together. Do it alone. Decide.

Slides have what goes in each week, and a question to ask every Friday.`,
    cta: "What do you wish you’d been told in your first week?",
    tags: "#onboarding #hiring #smallbusiness",
    comment: "Give them the page on day one. It’s less nerve-racking when you can see what’s coming.",
    slides: [
      ["cover", "The first 30 days of a new hire, on one page", ""],
      ["point", "Watch", "They follow someone good. Their only job is to write down questions."],
      ["point", "Do it together", "Same work, two people. You talk through the decisions out loud."],
      ["point", "Do it alone", "You check at the end of the day, not in the middle of it."],
      ["point", "Decide", "Pick one thing that’s now theirs. Say so in front of the team."],
      ["statement", "Every Friday, ask: what didn’t make sense this week?", ""],
      ["end", "Four weeks. Four verbs. One sheet of paper.", "Save this for your next new starter."],
    ],
  },
};
