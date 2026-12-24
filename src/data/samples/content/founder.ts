import type { Written } from "../build";

/** Ishaan’s posts, by position in the plan. */
export const founderContent: Record<number, Written> = {
  5: {
    alt: ["Nine people loved the idea. None of them wanted an invoice.", "‘Great idea’ is what people say when they won’t buy it."],
    caption: `‘Great idea.’

I used to write that down as a yes.

It’s a compliment. It costs nothing to give and it tells you nothing.

Now, when somebody says it, I ask for something small.

Can I come and watch you do a count next week?
Will you show this to whoever does the ordering?
Would you pay for the first month today?

Most people say no to at least one. Good. Now we’re having a real conversation.

The ones who say yes to all three are your customers. There won’t be many. You don’t need many.`,
    cta: "What’s the best compliment you’ve had that never turned into money?",
    tags: "#startups #customerdiscovery #founders",
    comment: "Asking for time is a good first step. If they won’t give you an hour, they won’t give you a card number.",
  },
  6: {
    alt: ["Nobody reads your tooltip at 6pm with wet hands.", "Our user has thirty seconds and flour on their thumbs."],
    caption: `Six in the evening. The printer won’t stop. Someone’s shouting for more chives.

Now show them your five-step welcome tour.

We design for that moment. It rules out a lot.

Small buttons: no, their hands are wet.
Sounds: no, they won’t hear them.
‘Are you sure?’: no, they were sure.

If it can’t be done with one thumb while talking to somebody else, it goes back.

Onboarding isn’t bad. It’s just that nobody in a kitchen has ever asked for it.`,
    cta: "Where are your users standing when they open your app?",
    tags: "#productdesign #restaurants #ux",
    comment: "Best test we know: use it standing up, wearing gloves, with the radio on.",
    design: ["quote", "A kitchen at 6pm doesn’t care about your onboarding flow.", ""],
  },
  7: {
    alt: ["Nobody has heard of us. So our job posts say the awkward bits.", "You can’t hire on your name when nobody knows it."],
    caption: `Big companies can write ‘fast-paced environment’ and still get a queue.

Nobody knows our name. So the job post has to do more.

What works for us is saying the things a candidate would only find out in month two.

What’s hard. What’s unfinished. What the first month really looks like.

Some people read it and close the tab. That’s it working.

Slides have the whole structure. Take it.`,
    cta: "What’s the most honest line you’ve seen in a job post?",
    tags: "#hiring #startups #recruiting #engineering",
    comment: "Get the last person you hired to edit it. They know which bits turned out not to be true.",
    slides: [
      ["cover", "How we write a job post when nobody knows our name", ""],
      ["point", "Say what we make in one line", "Stock counts, on a phone, in a walk-in fridge. No mission yet."],
      ["point", "Say what’s hard", "Bad signal, wet hands, and users who’d rather be cooking."],
      ["point", "Say what’s unfinished", "If there’s no test suite, write ‘there’s no test suite’."],
      ["list", "Then the first month", "Week 1: count stock in a kitchen\nWeek 2: fix something small\nWeek 4: ship something you chose"],
      ["contrast", "Words we cut", "Rockstar. Family. Fast-paced.\nThe pay, and who you’d work with"],
      ["statement", "A good job post puts some people off.", "That’s it working."],
      ["end", "Write the post you’d want to read on a bad Tuesday.", "Send this to someone who’s hiring."],
    ],
  },
  8: {
    alt: ["Our next month, including everything we said no to.", "Here’s what we’re not building. It’s the longer list."],
    caption: `Next month’s list is short on purpose.

Building:
[add your real example]

Not building, for now:
A dashboard. People ask for one, then tell us they never open the last one they had.
A desktop version. Nobody has ever carried a desktop into a fridge.
Dark mode. Sorry.

Every item on the second list was asked for by somebody we like.

Saying no to them is the least fun part of this job. Saying yes to all of them is how you end up with an app nobody can use.`,
    cta: "What’s on your ‘not now’ list?",
    tags: "#buildinpublic #productmanagement #saas",
    comment: "We tell people no by name, with the reason. ‘It’s on the roadmap’ is how you lie to customers politely.",
  },
  9: {
    alt: ["I talked for the whole call. I learned nothing.", "The worst sales call I’ve done, and the question it gave me."],
    caption: `I had slides. I had a story. I had an answer for everything.

They had a question, and I found out what it was about two minutes before the end.

I’d spent the entire call answering a different one.

[add your real example]

Now I start with one question and then I stop talking. It’s in the video, along with what I got wrong.`,
    cta: "What question do you open with?",
    tags: "#sales #founders #startups",
    comment: "The hard part is the silence after you ask. Count the ceiling tiles if you have to.",
    script: [
      ["What I did", "I opened the slides and I went through all of them. I was pleased with how it was going. That should have worried me."],
      ["What I missed", "They had one problem, and they’d mentioned it in the first minute. I nodded and went back to my slide about features."],
      ["What I ask now", "So now I ask one thing. Talk me through the last time you did a stock count. Then I shut up and write."],
      "Try it on your next call. Ask about the last time, then stop talking.",
    ],
  },
  10: {
    alt: ["Nobody opens the dashboard. Everybody notices when milk runs out.", "One message at 3pm beats a page of charts at midnight."],
    caption: `A restaurant owner doesn’t want insight.

They want to not run out of milk.

Software people hear ‘I need to know what’s going on’ and build charts. I’ve done it. The charts were lovely.

But no one is looking at a chart at three in the afternoon. They’re prepping.

What helps is one line, at the right time, to the right person:

‘You’ll be short on cream by Friday. Order today.’

That’s hard to build and very dull to demo. I think it’s the whole job.`,
    cta: "What’s the last surprise that ruined your service?",
    tags: "#restauranttech #restaurants #saas",
    comment: "Yes, I know, I’ve built a dashboard too. I’m allowed to say this.",
  },
  11: {
    alt: ["It’s Friday, 3pm. Nothing is urgent. Go home.", "We have one rule about Friday afternoons, and one exception."],
    caption: `The rule: nothing that starts on a Friday afternoon is called urgent.

The exception: a kitchen can’t do its count. Then somebody picks up, whatever day it is.

Everything else can wait until Monday, and it turns out nearly everything is something else.

It changed how we plan. If you can’t use Friday to rescue the week, you notice by Wednesday that it needs rescuing.

That conversation is less pleasant and much more useful.`,
    cta: "What’s your team’s rule for Fridays?",
    tags: "#startups #teamculture #engineering",
    comment: "It only works if the founder follows it. I’m the one who had to be told.",
    design: ["contrast", "Friday, 3pm", "Can you just quickly\nMonday."],
  },
  12: {
    alt: ["Here’s our roadmap. The reasons are the interesting part.", "Now, next, not yet. And one line on why."],
    caption: `Most public roadmaps are a list of nice things with no dates.

I’d rather show the reasoning, because that’s the part you can disagree with.

Three columns: now, next, not yet. One honest line about each.

It’ll change. When it does, I’ll say what we got wrong.`,
    cta: "Which one would you move?",
    tags: "#buildinpublic #roadmap #productmanagement",
    comment: "If you run a kitchen and we’ve got the order wrong, tell me. That’s why it’s public.",
    slides: [
      ["cover", "Our roadmap, with the reasons we’d normally keep private", ""],
      ["statement", "Three columns. Now, next, not yet.", "No dates, because we’d be guessing."],
      ["point", "Now: counting with no signal", "Fridges are metal boxes. If it doesn’t work in there, it doesn’t work."],
      ["point", "Next: a warning before you run out", "One message, early enough to do something about it."],
      ["point", "Not yet: ordering inside the app", "We’d get it wrong today. Suppliers all do it differently."],
      ["contrast", "Never, probably", "A dashboard for everything\nOne number you act on"],
      ["end", "Tell me what you’d swap.", "Especially if you’ve counted stock this week."],
    ],
  },
  13: {
    alt: ["I hired someone before I could say what they’d do.", "If you can’t describe the job, you’re not ready to fill it."],
    caption: `We were busy, so I hired.

That was the whole thought.

I couldn’t have told you what a good first month looked like. So I couldn’t tell them either. They were good at their work, and I’d given them fog to do it in.

That one’s on me.

Now, before I open a role, I write one page. Three things they’ll own. One thing that’ll be hard. What we’ll both be pleased about in ninety days.

If I can’t fill the page, we don’t have a job yet. We have a bad week.`,
    cta: "What’s your test before you open a role?",
    tags: "#hiring #startups #founders",
    comment: "The page also makes the interview easier. You just talk about the page.",
  },
  14: {
    alt: ["Paper is free. The four hours after it aren’t.", "Follow one clipboard from the fridge to the spreadsheet."],
    caption: `‘We just use paper. It’s free.’

It is. So I followed one clipboard.

It gets written on in the cold. It gets carried upstairs. Someone else types it in and can’t tell a one from a seven. Then somebody walks back down to check.

By the time it’s right, it’s out of date.

Watch the video, then count the steps in your own kitchen.`,
    cta: "How many times does your count get written down?",
    tags: "#restaurants #foodcost #hospitality",
    comment: "I like paper. It never runs out of battery. It just can’t add up.",
    script: [
      ["In the fridge", "It starts here. One person, one pen, cold hands. They write the number down, lose their place, and count the shelf again."],
      ["Up the stairs", "Then the clipboard goes to the office. Someone else types it in, and they can’t tell if that’s a one or a seven."],
      ["Back down again", "So somebody walks back down to check. Meanwhile, lunch has started, and the number’s already wrong."],
      "Count the steps in your kitchen this week. Then tell me paper’s free.",
    ],
  },
  15: {
    alt: ["Want better product feedback? Sit next to support for a day.", "Our support inbox is the best product meeting we have."],
    caption: `Surveys tell you what people think they think.

Support tells you what happened at 7pm on a Saturday.

So we don’t summarise tickets in a meeting. The people who build the thing read them. The actual words, with the actual swearing.

Three habits that help:

Everyone answers tickets for a few hours a month.
Nobody’s allowed to say ‘user error’.
When we fix something, whoever fixed it writes back.

The last one matters most. You remember a bug differently when you’ve had to say sorry for it.`,
    cta: "Who reads your support tickets?",
    tags: "#customersupport #productmanagement #startups",
    comment: "‘User error’ nearly always means ‘we put the button in a silly place’.",
  },
  16: {
    alt: ["Release notes a chef would actually read.", "We fixed one thing and broke another. Here are both."],
    caption: `Our release notes used to say ‘performance improvements and bug fixes’.

That’s what you write when you hope nobody asks.

Now it’s two lines.

Fixed: [add your real example]
Broke: [add your real example]

Then what we’re doing about the second one, and by when.

People are fine with things breaking. They’ve worked in kitchens. What they hate is finding out by themselves on a Saturday night.`,
    cta: "Would you put ‘what we broke’ in your changelog?",
    tags: "#buildinpublic #changelog #saas",
    comment: "Writing the second line got easier after the first few times. People were nicer about it than I expected.",
    design: ["framework", "Release notes, in plain words", "What we fixed\nWhat we broke\nWhen it’ll be right"],
  },
  17: {
    alt: ["We ask six questions first. Two of them can kill the idea.", "Ask these before you write a line of code."],
    caption: `Building is the fun part, so we make ourselves wait.

Six questions first. They’re all about what somebody did, never about what they’d like.

‘Would you use this?’ gets you a yes and a wasted month.

‘When did this last happen?’ gets you the truth.

Each slide has the question, and the answer that makes us stop.`,
    cta: "What would you add as number seven?",
    tags: "#customerdiscovery #startups #productmanagement",
    comment: "If you can only ask one, ask the first. Half of all feature requests don’t survive it.",
    slides: [
      ["cover", "Six questions I ask a customer before we build anything", ""],
      ["point", "When did this last happen?", "We stop if: they can’t remember."],
      ["point", "What did you do about it?", "We stop if: nothing. Then it doesn’t hurt enough."],
      ["point", "Who else was involved?", "We stop if: it’s someone we’ve never spoken to."],
      ["point", "What did it cost you?", "Time counts. We stop if: they have to think of something."],
      ["point", "What have you already tried?", "We stop if: it worked."],
      ["statement", "Six: can we come and watch?", "We stop if: they’d rather we didn’t."],
      ["end", "Ask about last week. Never about ‘would you’.", "Save it for your next customer call."],
    ],
  },
  18: {
    alt: ["Your food cost was decided on a wet Tuesday.", "The month-end number is just every small shortcut, added up."],
    caption: `Food cost shows up at month end, so we treat it like a month-end problem.

By then it’s history.

It was decided on a Tuesday. A delivery nobody checked. A tray that got prepped twice. A portion that crept up because the new spoon’s bigger.

None of it felt like money at the time.

You won’t find any of that in a spreadsheet. You’ll find it standing by the back door at half past nine.

Pick one habit this week. Check one delivery, properly, against the note.`,
    cta: "Which day does it go wrong in your kitchen?",
    tags: "#foodcost #restaurants #kitchenmanagement",
    comment: "I sell stock-count software, and I’m telling you to start with a delivery note. It really is the first thing.",
  },
  19: {
    alt: ["One meeting a week. The rest is writing, mostly.", "We cancelled the meetings. Here’s what broke."],
    caption: `We have one meeting a week.

It isn’t a philosophy. We’re a small team and we were spending the good hours talking about work.

What moved to writing: updates, plans, decisions.
What didn’t: disagreements, and anything that would make someone’s stomach drop to read.
What still creaks: new people. It’s hard to overhear things in a document.

I go through a normal week in the video.`,
    cta: "Which meeting would you cancel first?",
    tags: "#remotework #startups #teamculture",
    comment: "If a thread gets to ten replies, ring each other. Writing isn’t a religion.",
    script: [
      ["Monday: the one meeting", "We meet on Monday. Everyone says what they’re stuck on. Not what they did, because that’s written down already."],
      ["The rest is written", "Plans, updates and decisions go in one shared document. If it isn’t in there, it wasn’t decided. That took some getting used to."],
      ["Where it creaks", "New people struggle, because you can’t overhear a document. So they get a daily call with someone until they ask us to stop."],
      "One meeting. Pick the one you’d keep, then look hard at the others.",
    ],
  },
  20: {
    alt: ["One support ticket moved our whole plan.", "We were sure about the plan. Then this message arrived."],
    caption: `We had a plan. It was written down and everything.

Then a customer sent this:

[add your real example]

It was one line. It wasn’t even a complaint.

But it meant that something we’d assumed since the start was wrong. We thought people counted alone. They don’t. One calls it out and the other one writes.

So we stopped what we were doing and changed the order.

I’d like to say we had research. We had a ticket, and somebody who read it twice.`,
    cta: "What’s the most useful complaint you’ve ever had?",
    tags: "#customersupport #buildinpublic #startups",
    comment: "We wrote back and told them. They were a bit surprised anyone had read it.",
  },
  21: {
    alt: ["We’re going slowly on this one. On purpose.", "‘We’ll get to it’ isn’t a decision. ‘Not this year’ is."],
    caption: `Startups are meant to be fast. Fine. Fast at what?

We’re quick with fixes. We’re quick to answer a chef.

We’re slow with anything that’s hard to undo. Pricing. Hiring. Moving a button that people press without looking.

The trick is to say so out loud. ‘We’re taking our time on this, and here’s why’ sounds like a plan.

Being slow and saying nothing sounds like you forgot.

Both take the same number of weeks.`,
    cta: "What are you being slow about on purpose?",
    tags: "#startups #founders #decisionmaking",
    comment: "Our rough test: could we reverse this by Friday? If yes, go. If no, sleep on it.",
    design: ["story", "Slow is a decision too.", "Quick to fix.\nQuick to answer.\nSlow to change what can’t be undone."],
  },
};
