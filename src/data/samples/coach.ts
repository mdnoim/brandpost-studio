import { lookNamed } from "@/lib/looks";
import type { SampleProfile } from "./build";
import { coachContent } from "./content/coach";

export const coach: SampleProfile = {
  id: "sample-coach",
  summary: "Coaches owners of small service firms who can’t step away from daily work.",
  brand: {
    role: "coach",
    name: "Renata Solberg",
    headline: "I help owners of small service firms stop being the bottleneck",
    industry: "Business coaching for trades, agencies and local service firms",
    audiences: ["clients"],
    audienceNote: "Owners with 5 to 25 staff who still approve every quote",
    aim: "calls",
    offer: "The Step Back programme, twelve weeks of one-to-one coaching",
    tone: "warm",
    words: ["calm", "practical", "honest"],
    colors: { main: "#9E3B26", accent: "#F0B94A", background: "#F7F4F1" },
    font: "bitter",
    headshot: "/headshots/renata.jpg",
    look: lookNamed("centre"),
    examples: [
      "You don’t have a time problem.\n\nYou have a 'nobody else is allowed to decide' problem.\n\nI say that kindly. I had it too.",
      "",
      "",
    ],
  },
  strategy: {
    pillars: [
      { name: "Out of the day-to-day", description: "Small changes that let the business run without its owner in the room." },
      { name: "Hiring and handing over", description: "Choosing people, briefing them well and letting go of the decision." },
      { name: "Pricing and profit", description: "Plain talk about quotes, discounts and which jobs pay." },
      { name: "Owner honesty", description: "What running a small firm feels like on an ordinary week." },
    ],
    alternatives: [
      { name: "Questions from calls", description: "One question an owner asked, answered in public without names." },
      { name: "Selling the business one day", description: "What a buyer looks at, and why to fix it years earlier." },
    ],
    reason:
      "You want booked calls from owners who feel stuck. Two pillars solve problems they can name today, one deals with money, and one shows you understand the job.",
    rhythm: ["text", "carousel", "image", "text", null, null, "video"],
  },
  written: coachContent,
  posts: [
    ["If your phone dies for a day, does your business stop?", "A simple test for how much depends on the owner, and the first thing to hand over."],
    ["Seven things to hand over before you hire a manager.", "Work an existing team can take on now, from easiest to hardest."],
    ["A full calendar and an empty bank account usually share one cause.", "Being busy with underpriced work. One number to check per job."],
    ["Nobody tells you how lonely payroll week is.", "Naming the worry owners carry alone, and who they could share it with."],
    ["Try this on Monday: answer no question you’ve answered before.", "Send people to the written answer. If there isn’t one, write it together."],
    ["Your best technician may be your worst choice for team lead.", "Skill at the work and skill with people are different. What to look for instead."],
    ["How to raise prices without writing an apology email.", "Who to tell first, what to say and what to leave out."],
    ["Being needed feels good. That’s the problem.", "Why owners hold on to work, even when they say they want to let go."],
    ["Write down every question your team asks you this week.", "That list is your training plan. How to sort it on Friday."],
    ["You didn’t hire the wrong person. You handed over half a job.", "Task, standard, deadline, decision. New hires often get only the first."],
    ["The discount you gave to be nice is still on the invoice.", "One-off favours become the price. How to end one politely. [add your real example]"],
    ["What I ask owners in the first hour, and why it gets quiet.", "The opening questions of a first session and what each one uncovers."],
    ["A process is just an answer you only give once.", "Taking the fear out of the word 'process' with a one-page example."],
    ["Stop asking 'can you handle this?' Ask this instead.", "'What would you need to decide this without me?' and what tends to follow."],
    ["Do you know which of your jobs lose money?", "A ten-minute look back over the last few finished jobs."],
    ["You can be good at the work and tired of the business.", "They are two different jobs. It’s fine to like only one of them."],
    ["The one-page week: how to plan so Friday isn’t a rescue.", "A weekly plan with space left open on purpose, slide by slide."],
    ["Delegating the task but keeping the decision isn’t delegating.", "Three levels of handing over, and how to say which one you mean."],
    ["Your cheapest customer is probably your most expensive one.", "Count the calls, changes and late payments. [add your real example]"],
    ["What would you do with a free Wednesday?", "An invitation to picture the goal before fixing the diary."],
    ["Take one week off before you try to sell the business.", "What breaks while you’re away is what a buyer will find."],
    ["The first 30 days of a new hire, planned on one page.", "Week by week: watch, do together, do alone, decide."],
  ],
};
