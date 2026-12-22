import { rubric, type CapstoneProject } from "../rubrics";

/** The final project: one service in six steps. Each step uses a phase of the course once more. */
export const CAPSTONE_PROJECT: CapstoneProject = {
  id: "capstone-dependable-dispatch",
  version: "3.0.0",
  title: "An ambulance dispatch service",
  summary:
    "People call for help, and a control room sends an ambulance. Design the service behind it, from the first conversation to the day it goes live. You use the whole course once more, this time on your own.",
  disclaimer:
    "You judge your own work here. For a real service, people who know the field would have to check it before anybody relies on it.",
  changeImpactChallenge: {
    id: "cap-change-surge-cut",
    title: "Then the storm comes",
    triggerAfterMilestoneId: "cap-m3-architecture-mcda",
    scenario:
      "You are halfway through when a storm hits the region. There are four times as many calls, 1,000 an hour, and a fallen tree cuts the cable to the third control room for an hour.",
    affectedMilestones: ["cap-m2-requirements", "cap-m3-architecture-mcda"],
    prompt: "Go back to what you have written. What no longer holds, and what do you change?",
    checklist: [
      "Do your sums still work with 1,000 calls an hour?",
      "What can the third control room still do during that hour?",
      "What must a person do by hand, and does that person know it?",
    ],
  },
  milestones: [
    {
      id: "cap-m1-boundary",
      order: 1,
      title: "What is it for, and where does it end?",
      upstreamMilestoneIds: [],
      skillIds: ["st-boundaries", "st-stocks"],
      evidenceType: "artifact",
      prompt:
        "Three control rooms share about 150 ambulances and answer up to 250 calls an hour. Find out what the service is for, who depends on it, and what you leave to others.",
      deliverables: [
        "One sentence on what the service is for, and a number that shows whether it works",
        "A drawing with everything you build inside a line, and everything you rely on outside it",
        "A list of the people who depend on it, with two who are easily forgotten",
      ],
      lessons: [
        "see-the-whole-system/what-comes-in-what-goes-out",
        "see-the-whole-system/where-the-problem-goes-next",
      ],
      rubric: rubric("cap-m1-rubric-v3", 0.65, [
        {
          id: "purpose",
          label: "The purpose",
          weight: 0.35,
          levels: [
            "It says what the software does.",
            "It says what the service is for, without a number.",
            "One sentence and one number that a caller would care about.",
            "I also said how that number could look good while people are badly served.",
          ],
          hint: "Ask what somebody who has just called wants to happen. Measure that.",
        },
        {
          id: "boundary",
          label: "The line",
          weight: 0.4,
          levels: [
            "I drew only what I will build.",
            "There are things outside, but not what passes between them and the service.",
            "Everything the service relies on stands outside, with what it sends and receives.",
            "For each of them I said what happens when it is not there.",
          ],
          hint: "Follow one call from the first ring to the hospital. Whatever it touches belongs on the page, inside or outside.",
        },
        {
          id: "people",
          label: "The people",
          weight: 0.25,
          levels: [
            "Callers and staff, and nobody else.",
            "A longer list, without what each of them needs.",
            "Each with what they need, including two who are easily forgotten.",
            "I found two whose needs collide, and said who decides.",
          ],
          hint: "Think of the night shift, the person who repairs the radio, and the neighbour who called.",
        },
      ]),
    },
    {
      id: "cap-m2-requirements",
      order: 2,
      title: "What must it do, in numbers?",
      upstreamMilestoneIds: ["cap-m1-boundary"],
      skillIds: ["sd-requirements", "sd-reliability"],
      evidenceType: "artifact",
      prompt:
        "Turn the purpose into sentences that a test could prove wrong. Then work out what the busiest hour asks of the machines.",
      deliverables: [
        "Ten sentences that can fail, each with the way you would test it",
        "The sums for the busiest hour: calls, position reports from the ambulances, storage",
        "How many minutes a month the service may be down, and what people do during them",
      ],
      lessons: [
        "say-what-it-must-do/a-requirement-that-can-fail",
        "say-what-it-must-do/how-much-will-arrive",
        "say-what-it-must-do/how-much-failure-is-allowed",
      ],
      rubric: rubric("cap-m2-rubric-v3", 0.65, [
        {
          id: "sentences",
          label: "Sentences that can fail",
          weight: 0.4,
          levels: [
            "They contain words such as fast, safe or easy.",
            "Some have numbers.",
            "All ten have a number, a condition and a way to test them.",
            "Each one can be traced to somebody on the list from step 1.",
          ],
          hint: "Read each sentence and describe the day on which it is broken. If you cannot, rewrite it.",
        },
        {
          id: "sums",
          label: "The sums",
          weight: 0.3,
          levels: [
            "There are none yet.",
            "I counted the calls and forgot the ambulances.",
            "Calls, position reports and storage at the busiest time, with units.",
            "I also said which of them is largest, and how sure I am of it.",
          ],
          hint: "150 ambulances that report every five seconds send more messages than 250 callers an hour.",
        },
        {
          id: "failure_budget",
          label: "The minutes it may be down",
          weight: 0.3,
          levels: [
            "I wrote that it must always work.",
            "There is a number of minutes, without a reason.",
            "A number, the reason for it, and what the control room does in the meantime.",
            "I tried the plan without computers with somebody, on paper.",
          ],
          hint: "It will be down one day. Write down what the person at the desk does in the first minute.",
        },
      ]),
    },
    {
      id: "cap-m3-architecture-mcda",
      order: 3,
      title: "Which parts, and why these?",
      upstreamMilestoneIds: ["cap-m1-boundary", "cap-m2-requirements"],
      skillIds: ["sd-data", "sd-trade-studies", "sd-consensus"],
      evidenceType: "artifact",
      prompt:
        "Draw the parts and the way a call takes through them. The hardest choice is how three control rooms keep one list of ambulances. Compare three ways to do it, and choose.",
      deliverables: [
        "A drawing of the parts, with the path of one emergency call",
        "The tables, with the rule that keeps one ambulance from being sent twice",
        "Three ways to keep the list, with scores, and half a page on your choice",
      ],
      lessons: [
        "keep-the-data-right/two-people-one-slot",
        "agree-across-machines/when-the-network-splits",
        "decide-and-defend/choose-between-options",
      ],
      rubric: rubric("cap-m3-rubric-v3", 0.65, [
        {
          id: "parts",
          label: "The drawing",
          weight: 0.3,
          levels: [
            "The boxes are there, but a call gets lost between them.",
            "I can follow a call, but not the reports from the ambulances.",
            "Both have a path I can follow with a finger.",
            "Every box is there because of a sentence from step 2.",
          ],
          hint: "Play one call through the drawing and say aloud what each box does.",
        },
        {
          id: "one_ambulance",
          label: "One ambulance, one place",
          weight: 0.3,
          levels: [
            "I trust the people at the desks.",
            "The program checks first and saves afterwards.",
            "The database refuses a second order for the same ambulance.",
            "I tried it with two orders at the same moment.",
          ],
          hint: "It is the slot from phase 3 again. Where did you put the rule there?",
        },
        {
          id: "the_choice",
          label: "The choice",
          weight: 0.4,
          levels: [
            "I took the one I know.",
            "I compared three and chose by feeling.",
            "Weights first, then scores, then half a page with the reasons.",
            "I know what would have to be true for another one to win.",
          ],
          hint: "Ask of each way what the third room can still do when its cable is cut.",
        },
      ]),
    },
    {
      id: "cap-m4-safety-security",
      order: 4,
      title: "How could it hurt somebody?",
      upstreamMilestoneIds: ["cap-m2-requirements", "cap-m3-architecture-mcda"],
      skillIds: ["en-safety-stpa", "en-assurance-gsn"],
      evidenceType: "artifact",
      prompt:
        "Assume that every part works. Find out how somebody could still come to harm, and who might want to misuse the service.",
      deliverables: [
        "A table with every order and every report, and the four questions for each",
        "Three ways in which a stranger could misuse the service, and what stops them",
        "A rule for each answer that would hurt somebody, added to your list from step 2",
      ],
      lessons: ["decide-and-defend/nothing-broke", "keep-the-data-right/security-basics"],
      rubric: rubric("cap-m4-rubric-v3", 0.65, [
        {
          id: "four_questions",
          label: "The four questions",
          weight: 0.45,
          levels: [
            "I looked for parts that could break.",
            "I asked some of the questions about some of the messages.",
            "All four for every order and every report.",
            "I asked somebody who works with such calls, and added what I had missed.",
          ],
          hint: "Begin with the position of an ambulance. What if it is ten minutes old and nobody notices?",
        },
        {
          id: "misuse",
          label: "Misuse",
          weight: 0.25,
          levels: [
            "I did not think of anybody.",
            "I listed attacks without saying what stops them.",
            "Three ways, and for each of them what stops it.",
            "I also said how we would notice.",
          ],
          hint: "Who would like to know where an ambulance is going? Who might send a false order?",
        },
        {
          id: "rules",
          label: "The rules",
          weight: 0.3,
          levels: [
            "There are none yet.",
            "They say that people should be careful.",
            "Each answer that hurts somebody has a rule that a test can check.",
            "The drawing from step 3 changed because of one of them.",
          ],
          hint: "“If there has been no position for a minute, show it in red” can be tested. “Watch out for old positions” cannot.",
        },
      ]),
    },
    {
      id: "cap-m5-markov-vv",
      order: 5,
      title: "How often is it down, and how do you know?",
      upstreamMilestoneIds: ["cap-m2-requirements", "cap-m4-safety-security"],
      skillIds: ["en-dependability-markov", "en-testing"],
      evidenceType: "artifact",
      prompt:
        "Work out how many minutes a year the whole service is down, including what its parts have in common. Then plan the tests that show whether your sums and your rules hold.",
      deliverables: [
        "The minutes a year, for your design and for the same design without spare parts",
        "A list with a test for every sentence from step 2 and every rule from step 4",
        "One exercise in which you switch something off on purpose, and what you expect to see",
      ],
      lessons: [
        "keep-going-when-parts-fail/in-a-row-and-side-by-side",
        "build-the-first-version/let-a-test-catch-it",
      ],
      rubric: rubric("cap-m5-rubric-v3", 0.65, [
        {
          id: "minutes_down",
          label: "The minutes",
          weight: 0.4,
          levels: [
            "I have no number yet.",
            "I have one, and I assumed that nothing is shared.",
            "Parts in a row, parts side by side, and what they share are all in it.",
            "I know which part costs the most minutes, and what it takes to halve them.",
          ],
          hint: "Go through the drawing and ask of every pair what could take out both.",
        },
        {
          id: "tests",
          label: "The tests",
          weight: 0.35,
          levels: [
            "I wrote that everything will be tested.",
            "Some sentences have a test.",
            "Every sentence and every rule has one, or stands on a list of what is missing.",
            "I ran one of them, and it found something.",
          ],
          hint: "Make a table with two columns: the sentence, and the test that could break it.",
        },
        {
          id: "exercise",
          label: "The exercise",
          weight: 0.25,
          levels: [
            "I have not planned one.",
            "I know what I would switch off.",
            "I know what to switch off, what should happen, and when to stop.",
            "It includes the people: who notices, who is called, what they say.",
          ],
          hint: "Choose the part that worries you most, and an hour when few people call.",
        },
      ]),
    },
    {
      id: "cap-m6-lifecycle-defense",
      order: 6,
      title: "May it go live?",
      upstreamMilestoneIds: [
        "cap-m1-boundary",
        "cap-m2-requirements",
        "cap-m3-architecture-mcda",
        "cap-m4-safety-security",
        "cap-m5-markov-vv",
      ],
      skillIds: ["en-shipping", "en-assurance-gsn"],
      evidenceType: "artifact",
      prompt:
        "The head of the ambulance service has half an hour for you. Put everything on two pages, and be ready for the question you would rather not hear.",
      deliverables: [
        "The claim, the reasons and the evidence, taken from the five steps before",
        "How you switch it on for a few people first, and how you go back",
        "What you do not know, and what would make you design it again",
      ],
      lessons: [
        "decide-and-defend/make-the-case",
        "build-the-first-version/give-it-to-a-few-people-first",
      ],
      rubric: rubric("cap-m6-rubric-v3", 0.65, [
        {
          id: "the_case",
          label: "The case",
          weight: 0.4,
          levels: [
            "I wrote a summary.",
            "There is a claim, and some of the reasons have evidence.",
            "Each reason points to something from the steps before, or is marked as a hole.",
            "Next to each piece of evidence stands what it does not show.",
          ],
          hint: "Ask of each sentence: how do you know? Point to the step that answers it.",
        },
        {
          id: "going_live",
          label: "Going live",
          weight: 0.3,
          levels: [
            "All three control rooms start on the same day.",
            "One room starts, and there is no way back.",
            "One room starts, with a way back that somebody has tried.",
            "I wrote down the number that makes us go back, and who decides.",
          ],
          hint: "What does the first control room do if it goes wrong after ten minutes?",
        },
        {
          id: "what_you_do_not_know",
          label: "What you do not know",
          weight: 0.3,
          levels: [
            "I left it out.",
            "I wrote that some risks remain.",
            "Three gaps by name, and what we do until they are closed.",
            "Somebody attacked the two pages, and I answered or changed them.",
          ],
          hint: "Which of your assumptions would you least like to be asked about? Begin with that one.",
        },
      ]),
    },
  ],
};
