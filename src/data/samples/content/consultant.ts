import type { Written } from "../build";

/** Claire’s posts, by position in the plan. */
export const consultantContent: Record<number, Written> = {
  0: {
    alt: ["Nobody has ever searched for ‘innovative solutions’.", "Your homepage says ‘solutions’. The buyer typed ‘M12 flange bolt’."],
    caption: `‘We deliver innovative solutions for demanding industries.’

Fine. Which ones? Made of what? How big?

A buyer with a broken line and a part number doesn’t have time to decode you.

Try it this way:

What it is. What it’s made of. What size it comes in. What people use it for.

‘Stainless hose clamps, 8 to 200 mm, for food and drink lines.’

Eleven words or so. You already know if you need one.

That’s what a first line is for.`,
    cta: "What does the first line of your website say?",
    tags: "#manufacturing #industrialmarketing #copywriting",
    comment: "The clamps are made up. The sentence on your homepage probably isn’t, sadly.",
    design: ["contrast", "Say the part", "Innovative solutions\nHose clamps, 8 to 200 mm"],
  },
  1: {
    alt: ["Four hundred part numbers and not one reason to ring you.", "A product list is a warehouse. A buyer wants a counter."],
    caption: `Your catalogue is online. All of it. Every size, every finish.

And next to each one: nothing.

A buyer is trying to answer four questions.

Can I get it by the date I need?
Is there a minimum order?
Can you change it if I need it changed?
Who do I speak to, by name?

You answer all four on the phone every day. They’re just not on the page.

Add them to your ten most viewed products. Leave the rest for later. Nobody’s looking at the rest.`,
    cta: "Which of the four is missing from yours?",
    tags: "#manufacturing #b2bmarketing #websites",
    comment: "Not sure which ten? Ask whoever answers the phone. They’ll know without opening a report.",
  },
  2: {
    alt: ["Your trade show starts on the Friday before it.", "Eight jobs to finish before anyone packs the van."],
    caption: `Most stands are planned down to the last bowl of mints.

Then somebody asks who’s following up, and everyone looks at the carpet.

Here’s the list I’d settle by the Friday before. Eight things. None of them is the banner.`,
    cta: "Which one always gets left until the morning?",
    tags: "#tradeshows #manufacturing #sales",
    comment: "If you only do one, do number eight. Put a name and a day next to it, and tell that person.",
    slides: [
      ["cover", "Before the trade show: eight things to settle by Friday", ""],
      ["statement", "The banner is not on this list.", ""],
      ["list", "Know who you’re there for", "1. Ten people you want to meet\n2. A message to each of them\n3. One product to lead with"],
      ["list", "Know what you’ll say", "4. What you make, in one sentence\n5. The first question to ask\n6. Prices you’re allowed to give"],
      ["point", "7. How you’ll take notes", "A card with three lines beats a scanner with none."],
      ["point", "8. Who follows up, and when", "A name and a day. ‘The team’ is not a name."],
      ["contrast", "On Monday morning", "Sixty badge scans\nNine conversations, written down"],
      ["end", "Settle it on Friday. Argue about the mints on Saturday.", "Send this to whoever is packing the van."],
    ],
  },
  3: {
    alt: ["I never start with the homepage. Here’s where I go first.", "Four pages tell me most of what I need to know."],
    caption: `When I open a new client’s website, I go straight past the homepage.

I read the contact page first. It tells me how much the company wants to be contacted.

Then a product page, because that’s where buyers land.

Then ‘About us’, to see whether anybody actually works there.

In the video I go through what each one gives away.`,
    cta: "What would your contact page tell me?",
    tags: "#websites #manufacturing #b2bmarketing",
    comment: "Do it to a competitor first. It’s easier to be rude about somebody else’s.",
    script: [
      ["The contact page", "I read this first. If there’s a form, no name and no phone number, I know how the company feels about being contacted."],
      ["One product page", "Then a product page, because that’s where buyers land. I’m looking for size, material, delivery, and a person to ask."],
      ["The About page", "Last, the About page. If it’s all history and no faces, I still don’t know who’s going to pick up the phone."],
      "Open your own contact page now. Would you ring you?",
    ],
  },
  4: {
    alt: ["Your oldest customer has your best headline. Go and get it.", "Three questions, one long-standing customer, no tidying up."],
    caption: `You’ve got a customer who’s been with you for years.

You’ve got a theory about why. It’s probably ‘quality’.

Ring them and ask.

What was going on when you first came to us?
What would you do if we shut tomorrow?
How would you describe us to somebody in your trade?

Then write down exactly what they say. The grumbling. The odd phrase. The thing about the driver.

Don’t correct it. Don’t make it sound better.

‘They pick up the phone’ will beat anything you or I could write.`,
    cta: "Who would you ring first?",
    tags: "#customerresearch #manufacturing #copywriting",
    comment: "Ask before you quote them in public. Most people are pleased. Some would rather their competitors didn’t know.",
  },
  5: {
    alt: ["A datasheet answers engineers. It doesn’t answer buyers.", "Two people visit your homepage. You’re writing for one."],
    caption: `An engineer lands on your site and wants tolerances.

A buyer lands on your site and wants to know if you can deliver by the fourteenth.

If the first thing they both see is a table of tolerances, one of them is happy.

You don’t have to choose. Give the first screen to the buyer, in plain words. Put the datasheet one click away, clearly labelled, for the person who came for it.

Engineers are good at finding things. Buyers are good at leaving.`,
    cta: "Who does your first screen talk to?",
    tags: "#manufacturing #websites #industrialmarketing",
    comment: "Keep the datasheet. Please. Just don’t make it answer the door.",
    design: ["contrast", "The first screen", "Tolerances, table 4\nIn stock. Ships Thursday."],
  },
  6: {
    alt: ["The best copy in your company is in somebody’s sent folder.", "Stop briefing writers. Read your sales team’s emails."],
    caption: `Somewhere in your sales team’s sent folder there’s an email that explains your product perfectly.

It was written at ten to five, to a real person, who’d asked a real question.

There’s no ‘leading provider’ in it. There wasn’t time.

Find five of those. The ones that got a reply.

Take out the customer’s name and the ‘hope you’re well’. Put the question at the top as a heading.

That’s a web page. It’s better than the one you’ve got, and it’s already been tested.`,
    cta: "Who writes the clearest emails in your company?",
    tags: "#sales #manufacturing #contentmarketing",
    comment: "Ask for ‘emails you’ve sent more than once’. That’s where the good ones are.",
  },
  7: {
    alt: ["Four weeks, one website, at least one argument.", "What you’re actually paying for in a messaging project."],
    caption: `People ask what happens in a messaging project. Fair question. It sounds like something you’d pay for and then not find.

So here it is, week by week, including the uncomfortable one.

It takes four weeks. You’ll need to give me some of your customers’ phone numbers and roughly half a day of your own time each week.`,
    cta: "Anything here you’d want to know more about?",
    tags: "#b2bmarketing #consulting #manufacturing",
    comment: "If you want one, send me a message with your website and one sentence on what you make. I’ll tell you if it’s worth doing.",
    slides: [
      ["cover", "How a messaging project runs, week by week", ""],
      ["point", "I ring your customers", "You give me names. I ask why they buy, and why they nearly didn’t."],
      ["point", "I write, you wince", "A first draft in plain words. It will feel too simple. That’s the point."],
      ["point", "We argue", "Sales, the works and the boss in one room. We leave with one sentence."],
      ["point", "The website gets rewritten", "The pages buyers use, in the words your customers used."],
      ["list", "What you do", "Share some phone numbers\nTurn up to the argument\nSay yes to one sentence"],
      ["statement", "No logo. No mood board. No launch party.", ""],
      ["end", "Four weeks, then your buyers can tell what you make.", "Send me your website and I’ll say if you need one."],
    ],
  },
  8: {
    alt: ["Take the adjectives out. Is there anything left?", "You have one breath. Tell me what you make."],
    caption: `Tell me what you make. One sentence, no adjectives.

No ‘leading’. No ‘bespoke’. No ‘high-quality’.

It’s harder than it sounds, which is why most companies don’t do it and the homepage says ‘solutions’.

In the video I fix three practice sentences. They’re invented, but you’ll recognise them.`,
    cta: "Put yours in the comments. I’ll take out the adjectives.",
    tags: "#copywriting #manufacturing #messaging",
    comment: "If you can’t do it without ‘bespoke’, try saying what changes from one order to the next.",
    script: [
      ["Sentence one", "‘We provide high-quality bespoke fabrication.’ Take out the adjectives and you’ve got fabrication. Of what? Try: we weld steel frames for bakery ovens."],
      ["Sentence two", "‘A leading supplier of fluid solutions.’ That’s a drink. Try: we make pumps that move sauce without crushing the vegetables."],
      ["Sentence three", "‘Your trusted packaging partner.’ Try: we print cardboard boxes, from five hundred up, in ten days. Now I know whether to ring."],
      "Write yours below, and I’ll take the adjectives out for you.",
    ],
  },
  9: {
    alt: ["Name, email, company, fax. Nobody wants to fill that in.", "Your contact form is an interview. The buyer just wants a price."],
    caption: `Nine fields. One of them is ‘How did you hear about us?’

The buyer has one question, and it’s usually ‘Can you make this, and when?’

So ask for three things.

What do you need?
When do you need it?
How do we reach you?

And a box to attach a drawing.

Job title, company size and annual spend can wait for the phone call, where a person will simply tell you.

Every field you add is for you. The buyer notices.`,
    cta: "How many fields does yours have? Go and count.",
    tags: "#websites #manufacturing #leadgeneration",
    comment: "If somebody in the building insists on ‘How did you hear about us?’, have them ask it on the phone. You’ll get a better answer.",
  },
  10: {
    alt: ["You scanned sixty badges. You met nine people.", "The scanner beeps. That isn’t interest."],
    caption: `The scanner goes beep, and everyone feels productive.

On Monday you’ve got a spreadsheet of names and no idea who any of them were.

After each proper conversation, write three lines.

What are they making?
What’s annoying them about how they do it now?
What did you say you’d send?

That’s it. Your Monday call now starts with ‘You said the seals keep failing’, and not with ‘Just following up’.

Nobody has ever been pleased to be just followed up.`,
    cta: "What do you write down on the stand?",
    tags: "#tradeshows #sales #manufacturing",
    comment: "Index cards and a pen. Print the three questions on them and you’re done.",
    design: ["tips", "Write three lines after every conversation", "What are they making?\nWhat annoys them now?\nWhat did you promise to send?"],
  },
  11: {
    alt: ["I say no to these three jobs. You’ll save a proposal.", "Not a good fit? I’d rather say so in the first email."],
    caption: `I turn down three kinds of work.

‘We need a new logo.’ You might. I’m not a designer, and I’ll send you to one.

‘Just make it sound more professional.’ That usually means adding the words I’d spend four weeks taking out.

‘We need more leads by the end of the month.’ I can’t do that honestly. An ads specialist might.

If you’re one of those, I’m happy to point you to somebody good.

If your problem is that buyers don’t understand what you make, that one’s mine.

[add your real example]`,
    cta: "What do you always say no to?",
    tags: "#consulting #manufacturing #b2bmarketing",
    comment: "Saying no in the first email is quicker for everyone, and people do remember it.",
  },
  12: {
    alt: ["Your About page is about you. That’s the first problem.", "Five passes, one page, no ‘passionate team’."],
    caption: `Don’t rewrite the About page in one go. You’ll end up with the same page and a new photo.

Go through it five times, and only fix one thing each time.

It takes about an hour. Have the current version open and a coffee you don’t mind going cold.`,
    cta: "Which pass will hurt the most?",
    tags: "#copywriting #manufacturing #websites",
    comment: "Do the ‘proof’ pass with somebody from the works. They know the good facts, and nobody ever asks them.",
    slides: [
      ["cover", "Rewrite your ‘About’ page in five passes", ""],
      ["point", "Facts", "Underline everything a stranger could check. Delete the rest for now."],
      ["point", "Order", "What you make goes first. The founder’s garage can wait."],
      ["contrast", "3. Verbs", "Committed to the provision of\nWe cut, bend and weld"],
      ["point", "4. Proof", "Machines, standards, tolerances, names. Only ones that are true today."],
      ["statement", "Fifth pass: cut a third of it.", "Then read it out loud to somebody in sales."],
      ["end", "If a buyer can repeat it, it’s finished.", "Save this and try one pass today."],
    ],
  },
  13: {
    alt: ["Page title: ‘Product 4471-B’. Good luck finding it.", "This valve is invisible. Let’s fix it in under a minute."],
    caption: `Here’s a product page I made up, so nobody gets upset.

Title: ‘4471-B’. Description: ‘High performance valve’. Photo: a grey thing on a grey floor.

The valve might be excellent. No one will ever know.

In the video I fix it from the top down: the title, the first line, then the photo.`,
    cta: "Got a page you’re brave enough to show me?",
    tags: "#manufacturing #websites #seo",
    comment: "Keep the part number on the page. People who already have one will search for it. Just don’t make it the title.",
    script: [
      ["The title", "It says 4471-B. Nobody types that unless they already own one. So: brass ball valve, half inch, for hot water."],
      ["The first line", "It says high performance. Compared with what? Say the pressure, the temperature and the thread. That’s what the buyer came to check."],
      ["The photo", "Then the photo. Put it in a hand, or next to a ruler. Now I know how big it is before I read anything."],
      "Pick your most viewed product and fix the title today. Start there.",
    ],
  },
  14: {
    alt: ["Stop handing out brochures at the start. Try the end.", "Bin the brochure? No. Move it."],
    caption: `The brochure gets handed over in the first ten seconds, like a shield.

The visitor says thank you, looks at the cover and stops looking at you.

Try it the other way round.

Talk first. Find out what they make. Then open the brochure at the one page that matters, write your name on it and hand it over.

Now it’s a reminder of a conversation.

Same brochure. Same print run. It just turns up later.`,
    cta: "When do you hand yours over?",
    tags: "#tradeshows #sales #manufacturing",
    comment: "If there’s no page worth opening it at, that’s a different post.",
  },
  15: {
    alt: ["Stop spending until you can say what you make.", "You don’t need a bigger budget. You need one clear sentence."],
    caption: `Before you spend more, stop a few things.

Pause the ads that lead to a page nobody understands.
Pause the newsletter that everyone in the building is sick of writing.
Pause the video. You don’t know what it’s about yet.

Then get the message straight. What you make, who it’s for, why they’d pick you.

After that, turn things back on one at a time and see which ones you missed.

I realise a consultant telling you to spend less is unusual. You can check it for yourself, which is rather the idea.`,
    cta: "What would you switch off first?",
    tags: "#marketingbudget #manufacturing #b2bmarketing",
    comment: "Leave the phone line on.",
    design: ["quote", "I’d rather cut your budget than spend it on guesswork.", ""],
  },
  16: {
    alt: ["Everyone in your industry says ‘quality’. Say how you check.", "‘Quality’ is a claim. ‘We test every tenth one’ is a fact."],
    caption: `Open the websites of your three nearest competitors.

Count the word ‘quality’.

Now you can’t use it either.

But you do something they don’t say. Maybe you inspect every tenth part. Maybe you hold a tolerance other people quote extra for. Maybe someone signs the crate.

Say that.

Swap the claim for the thing that makes it true. Only if it’s true, obviously. Your works manager will tell you, at length.`,
    cta: "What do you do that you’ve never written down?",
    tags: "#manufacturing #messaging #quality",
    comment: "A good test: could a competitor copy the sentence without changing anything on the shop floor? If so, keep going.",
  },
  17: {
    alt: ["Your website needs seven pages. You have ninety.", "Build these seven. Leave the news section alone."],
    caption: `You don’t need a news section. The last item is from a trade show in the spring, and it’s about parking.

Here are the seven pages an industrial website needs, and the one question each has to answer.

If a page doesn’t answer a buyer’s question, it can wait.`,
    cta: "Which of the seven are you missing?",
    tags: "#websites #manufacturing #industrialmarketing",
    comment: "Got ninety pages already? Don’t delete them yet. Fix these seven first, then see which of the others anyone visits.",
    slides: [
      ["cover", "The seven pages an industrial website needs", "The rest can wait."],
      ["point", "Home", "What do you make, and is it for me?"],
      ["point", "Products", "Do you have the one I need, in my size?"],
      ["point", "Industries", "Have you done this for a company like mine?"],
      ["list", "Then these three", "4. Capabilities: can you make it?\n5. Quality: how do you check it?\n6. About: who am I dealing with?"],
      ["point", "7. Contact", "Who picks up, and how soon do I hear back?"],
      ["statement", "Seven pages. Seven questions. No sliders.", ""],
      ["end", "Can a buyer get all seven answers today?", "Go and check. Then send this to whoever runs the website."],
    ],
  },
  18: {
    alt: ["‘Just following up’ is not a follow-up. Send this.", "Your follow-up email is too long. So was mine."],
    caption: `Monday after the show. You’ve got a stack of cards and an email to write.

Please don’t send the one that begins ‘It was great to connect’.

Say where you met. Say what they told you. Send what you promised. Ask one question.

Four lines. I read it out in the video, so you can hear how short it is.`,
    cta: "How long was your last one?",
    tags: "#tradeshows #sales #manufacturing",
    comment: "Send it before lunch on Monday. By Wednesday they’ve had eleven others.",
    script: [
      ["Line one: where", "You stopped at our stand on Thursday, just before lunch. That’s enough. They met a lot of people, so help them out."],
      ["Line two: what they said", "You mentioned the seals on your filling line keep failing. Now they know you listened, and it isn’t the email everyone else got."],
      ["Lines three and four", "Here’s the drawing I promised. Would Tuesday or Wednesday suit you for ten minutes? Then your name and your number. Stop there."],
      "Four lines. Write yours before the van’s unpacked.",
    ],
  },
  19: {
    alt: ["Show me the last five quotes you lost.", "Your lost quotes know more than your logo does."],
    caption: `New clients often want to begin with the logo.

I ask for the last five quotes they lost.

Then I ask what happened with each. Too expensive? Too slow? Or, quite often, ‘they went quiet’.

Quiet is interesting. It can mean they never understood why you cost more. That’s a message problem, and it’s cheaper to fix than a price problem.

So before anybody picks a colour, ring one of those five and ask. Be polite and brief. Most will tell you.

[add your real example]`,
    cta: "Do you know why you lost the last one?",
    tags: "#sales #manufacturing #messaging",
    comment: "‘You were more expensive’ is the polite answer. Ask what made the other quote easier to say yes to.",
  },
  20: {
    alt: ["The buyer checks your lead time before your price.", "‘Contact us for lead times’ is how you lose the order."],
    caption: `Think about why someone’s looking for you on a Tuesday afternoon.

Something broke, or somebody forgot to order.

They want to know when. Then they want to know how much.

If your page says ‘Contact us for lead times’, they’ll contact the company whose page says ‘Three weeks’.

Put it at the top of the product page. Give a range if you have to. Update it when it changes.

An honest ‘six weeks’ beats a mystery. At least they can plan.`,
    cta: "Is your lead time on your website?",
    tags: "#manufacturing #supplychain #websites",
    comment: "Worried it’ll be out of date? Give someone the job of checking it on the first of the month.",
    design: ["story", "Three weeks.", "The machine is down.\nThe buyer has four tabs open.\nOnly one says when."],
  },
  21: {
    alt: ["Nobody has ever waited for slide three.", "Your homepage slider exists because nobody could agree."],
    caption: `A homepage slider is what happens when five departments each want the top spot and nobody wants the argument.

So everyone gets a turn, and visitors see whichever one was up when they left.

Have the argument.

Pick one thing: what you make and who it’s for. Give it the whole space. Let it sit still.

The other four can have pages of their own, where the people who want them will find them.

I’ll wait while you ring the person who built it.`,
    cta: "What’s on your slide four? Do you even know?",
    tags: "#websites #manufacturing #ux",
    comment: "If someone objects, ask them to recite slide three from memory.",
  },
};
