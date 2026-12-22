import { rubric, type RubricDefinition } from "../rubrics";
import type { Lab } from "../types";

/** The hands-on work at the end of each phase. `PHASE_PRACTICE` in outline.ts says which goes where. */
export const LABS: (Lab & { rubric: RubricDefinition })[] = [
  {
    id: "lab-loop-map",
    title: "Map a loop you live with",
    skillId: "st-loops",
    evidenceType: "lab",
    minutes: 45,
    brief:
      "Find a feedback loop in your own life: sleep and coffee, a messy kitchen, the backlog at work. Draw it and find out what keeps it going.",
    steps: [
      "Choose one thing that fills up and drains, such as unread messages, debt or tiredness.",
      "List what adds to it and what takes away.",
      "Draw arrows from cause to effect until one of them leads back to where you started.",
      "Write next to the loop whether it balances or reinforces, and mark the place where it waits.",
    ],
    twist: "Cut one arrow. What happens to the thing that fills up, this week and in a month?",
    artifact: "A photo of the drawing, or a link to it, and two sentences about the loop.",
    rubric: rubric("rubric-loop-map-v3", 0.65, [
      {
        id: "stock_flows",
        label: "What fills and drains",
        weight: 0.3,
        levels: [
          "I drew events and feelings. Nothing in the drawing fills up.",
          "Something fills up, but I left out what drains it.",
          "One thing I can count, with everything that adds to it and takes away from it.",
          "Also the units, such as hours a week, and a note on what I left out.",
        ],
        hint: "Choose something you could count tonight. Then ask what makes the number go up and what makes it go down.",
      },
      {
        id: "loop_polarity_delays",
        label: "The loop",
        weight: 0.4,
        levels: [
          "The arrows form a chain that never comes back.",
          "They come back, but I have not said which kind of loop it is, or where it waits.",
          "At least one closed loop, named balancing or reinforcing, with its delay marked.",
          "Two loops that pull on the same thing, and a sentence on which one wins when.",
        ],
        hint: "Follow the arrows with your finger. If you cannot get back to the start, one cause is missing.",
      },
      {
        id: "link_removal_twist",
        label: "The arrow you cut",
        weight: 0.3,
        levels: [
          "I have not cut one yet.",
          "I wrote that things get better, without saying how.",
          "I followed the cut step by step and said how the number changes over time.",
          "I also found where the problem goes instead.",
        ],
        hint: "Name the arrow. Then go round the rest of the loop without it, one step at a time.",
      },
    ]),
  },
  {
    id: "lab-estimate",
    title: "Size a link shortener",
    skillId: "sd-requirements",
    evidenceType: "variant",
    minutes: 40,
    brief:
      "A service turns long addresses into short ones. Work out on one page how much traffic and storage it needs, before anybody chooses a database.",
    steps: [
      "Write down your assumptions: how many people, how many links each of them makes, how many clicks each link gets.",
      "Work out the requests per second, on average and at the busiest time.",
      "Work out how much it stores in five years.",
      "Decide whether one database could hold it, and which of your numbers decides that.",
    ],
    twist: "Tomorrow there is ten times as much traffic. What gives way first?",
    artifact: "One page with your assumptions, your sums, and the first thing to break.",
    rubric: rubric("rubric-estimate-v3", 0.65, [
      {
        id: "assumptions",
        label: "The assumptions",
        weight: 0.25,
        levels: [
          "My numbers appear from nowhere.",
          "I wrote some down, but not how large one record is or how much busier the peak is.",
          "Every number in the result can be traced to an assumption on the page.",
          "I also said which assumption I trust least, and what happens if it is wrong.",
        ],
        hint: "Go through your result backwards. For each number, ask where it came from.",
      },
      {
        id: "arithmetic",
        label: "The sums",
        weight: 0.4,
        levels: [
          "There are no sums yet, or I have not checked them.",
          "The averages are there, but the peak or the storage is missing.",
          "Average, peak and five years of storage, with the unit next to every number.",
          "I checked them a second way, and counted copies and indexes too.",
        ],
        hint: "Write the unit next to every number. Then round a day to 100,000 seconds, do it again in your head, and see whether the two agree.",
      },
      {
        id: "surge_bottleneck",
        label: "What breaks first",
        weight: 0.35,
        levels: [
          "I have not tried ten times the traffic yet.",
          "I wrote “the database gets slow”, without a number.",
          "I named the first thing to fill up and the number that shows it.",
          "I also named the second, and what it costs to fix the first.",
        ],
        hint: "Multiply the peak by ten and compare it with what one machine can do. The figures are in phase 1.",
      },
    ]),
  },
  {
    id: "lab-reading",
    title: "Map code you did not write",
    skillId: "en-reading",
    evidenceType: "lab",
    minutes: 50,
    brief:
      "Choose a small open-source program, run it, and follow one thing a user can do from the click to the place where it is saved. Then draw the map you wish you had been given.",
    steps: [
      "Choose a project with fewer than fifty files and get it running.",
      "Pick one thing a user can do, such as adding an entry.",
      "Follow it through the files until it is saved, and back to the screen.",
      "Put the map on one page: the parts, what each is for, and the way your one action takes.",
    ],
    twist:
      "Find something small that is wrong, such as a mistake in the instructions, and send the authors a correction.",
    artifact: "A link to your map, and to the correction if you sent one.",
    rubric: rubric("rubric-reading-v3", 0.65, [
      {
        id: "repo_execution",
        label: "It runs",
        weight: 0.25,
        levels: [
          "I read the code but have not run it.",
          "It runs, but I could not tell somebody else how.",
          "It runs, and I wrote down the commands and the file where it starts.",
          "I also noted what the instructions had left out, and told the authors.",
        ],
        hint: "Start again from an empty folder and write down each command as you go.",
      },
      {
        id: "end_to_end_trace",
        label: "One action, all the way",
        weight: 0.45,
        levels: [
          "I have a list of folders, but no action yet.",
          "I followed it part of the way and lost it.",
          "I can name every file it passes, to the storage and back.",
          "I also tried it with bad input and noted where it is stopped.",
        ],
        hint: "Search the code for the words on the button. Then print something in each function you suspect, and click.",
      },
      {
        id: "architecture_doc",
        label: "The map",
        weight: 0.3,
        levels: [
          "There is no map yet.",
          "It repeats the names of the folders without saying what they do.",
          "One page with the parts, what each is for, and the path of one action.",
          "Somebody who had never seen the code found their way with it.",
        ],
        hint: "Leave out everything your action does not touch. Five boxes are enough.",
      },
    ]),
  },
  {
    id: "lab-ship",
    title: "Put something online in two days",
    skillId: "en-shipping",
    evidenceType: "artifact",
    minutes: 120,
    brief:
      "Build the smallest version of an idea that is of use to one person, and put it online with two tests and a README.",
    steps: [
      "Write down in one sentence what it does.",
      "Build one thing from start to finish: a page, the program behind it, and whatever it has to remember.",
      "Write two tests that check what a user would notice.",
      "Put it online and send the address to one person.",
    ],
    twist:
      "That person finds something wrong. Fix it within a day, and write a test that would have caught it.",
    artifact: "The address of the site and a link to the code.",
    rubric: rubric("rubric-ship-v3", 0.65, [
      {
        id: "thin_slice",
        label: "One thing, finished",
        weight: 0.3,
        levels: [
          "Parts of it work on my computer.",
          "It works from start to finish, but only on my computer.",
          "It works online and does the one thing in my sentence.",
          "I also wrote down what it leaves out on purpose.",
        ],
        hint: "Take things out until the one sentence is true. Then put it online before you add anything.",
      },
      {
        id: "behavior_tests",
        label: "The tests",
        weight: 0.35,
        levels: [
          "There are none.",
          "They run, but they would pass even if the program were wrong.",
          "Two tests check something a user would notice, and I have seen each of them fail.",
          "They run with one command, and the README names it.",
        ],
        hint: "Break the program on purpose and run the tests. If they still pass, they check the wrong thing.",
      },
      {
        id: "user_bug_twist",
        label: "A real person used it",
        weight: 0.35,
        levels: [
          "I am the only one who has tried it.",
          "Somebody tried it, and I have not dealt with what they found.",
          "Somebody tried it and found something, and I fixed it within a day.",
          "A new test would now catch the same mistake.",
        ],
        hint: "Send the address to one person. Watch them use it and explain nothing.",
      },
    ]),
  },
  {
    id: "lab-double-booking",
    title: "Attack your own booking database",
    skillId: "sd-data",
    evidenceType: "lab",
    minutes: 60,
    brief:
      "Write a small booking database, and then a script that does its best to sell one slot twice. The database should win.",
    steps: [
      "Create a table for bookings in SQLite, with a rule that allows each slot only once.",
      "Write a function that looks whether the slot is free, books it, and says clearly whether that worked.",
      "Write a second script that asks for the same slot from twenty threads at once. Count how many were told yes.",
      "Take the rule away and run the script a few more times, so that you have seen it go wrong.",
    ],
    twist:
      "Asha moves from one slot to another: give up the old one, take the new one. The program is killed between the two steps. Which slot does she hold?",
    artifact:
      "A link to both scripts, and what they printed with the rule and without it.",
    rubric: rubric("rubric-double-booking-v1", 0.65, [
      {
        id: "rule",
        label: "The rule",
        weight: 0.35,
        levels: [
          "My program checks for a free slot, and the database accepts anything.",
          "The database has the rule, but the program crashes when it applies.",
          "The database refuses the second booking, and the person gets a clear answer.",
          "I also tried to get round it by changing an existing booking, and the rule held.",
        ],
        hint: "A check in the program can be overtaken. Put `UNIQUE` into the table and handle the error it raises.",
      },
      {
        id: "attack",
        label: "The attack",
        weight: 0.35,
        levels: [
          "I tried it once, by hand.",
          "I sent many requests, but one after the other.",
          "Twenty requests at the same moment, and exactly one was told yes.",
          "Without the rule the same script sold the slot more than once, so I know that it can catch the mistake.",
        ],
        hint: "Let the threads wait for each other before they ask. `threading.Barrier` does that.",
      },
      {
        id: "half_a_change",
        label: "The change that stops halfway",
        weight: 0.3,
        levels: [
          "I have not tried it yet.",
          "I saw that she can end up without any slot.",
          "Both steps are in one transaction. When the program is killed, she keeps the old slot.",
          "I killed it on purpose between the two steps and then read the table with a fresh program.",
        ],
        hint: "Save after each step first and watch it go wrong. Then save only once, after both.",
      },
    ]),
  },
  {
    id: "lab-cache",
    title: "Add a cache, then break it",
    skillId: "sd-scale",
    evidenceType: "variant",
    minutes: 60,
    brief:
      "Put a cache in front of something slow. Then find the moment when it gives a wrong answer, and decide whether you can live with it.",
    steps: [
      "Take a slow function, or make one with a pause in it. Measure a hundred calls.",
      "Add a cache that keeps each answer for a while, and measure again.",
      "Find an order of reads and writes after which the cache is wrong.",
      "Fix it, and write down what the fix costs.",
    ],
    twist:
      "The cache loses everything at the busiest moment. How many calls reach the slow part in the first second?",
    artifact:
      "A link to the code, your measurements, and one sentence on how old an answer may be.",
    rubric: rubric("rubric-cache-v3", 0.65, [
      {
        id: "implementation_latency",
        label: "Before and after",
        weight: 0.3,
        levels: [
          "There is a cache, but no measurement.",
          "I measured only with a full cache.",
          "I measured without a cache, with an empty one and with a full one.",
          "I also counted how many calls the slow part was spared.",
        ],
        hint: "Time a hundred calls, not one. Report the middle one and the slowest.",
      },
      {
        id: "stale_race",
        label: "The wrong answer",
        weight: 0.4,
        levels: [
          "I know that it could be wrong, but I have not seen it.",
          "I showed an old answer after a change, without a fix.",
          "I wrote down the exact order of steps that leaves a wrong answer, and a fix that survives it.",
          "I also said what the fix costs and how old an answer my users can live with.",
        ],
        hint: "Write the steps of a reader and of a writer on slips of paper, and shuffle them.",
      },
      {
        id: "cold_restart_twist",
        label: "The empty cache",
        weight: 0.3,
        levels: [
          "I have not tried it yet.",
          "I said that everything hits the slow part.",
          "I counted the calls, and found a way to let only one of them through.",
          "I also tried it with many different questions at once, and said what happens then.",
        ],
        hint: "When a hundred people ask for the same missing answer, one of them can fetch it while the others wait.",
      },
    ]),
  },
  {
    id: "lab-markov-availability",
    title: "How often are both down?",
    skillId: "en-dependability-markov",
    evidenceType: "artifact",
    minutes: 90,
    brief:
      "Two databases stand side by side, and either of them can do the work. Work out how many minutes a year both are down, first when they fail independently and then with something they share.",
    steps: [
      "Choose how often one of them fails and how long a repair takes. Say where your numbers come from.",
      "Write down the three situations: both work, one works, none works. Note how often the pair moves from one to the next.",
      "Let a program play a few thousand years, and count the minutes in each situation.",
      "Compare the result with `spare.py` from phase 5.",
    ],
    twist:
      "Both hang on the same power supply, which fails once in 20,000 hours. How many minutes is it now?",
    artifact:
      "The program, and a table with the minutes for one database, for two, and for two with shared power.",
    rubric: rubric("rubric-markov-v3", 0.65, [
      {
        id: "state_space_rates",
        label: "The three situations",
        weight: 0.3,
        levels: [
          "I worked with one number for everything.",
          "I listed the situations, but not how the pair moves between them.",
          "Three situations, with a rate for every failure and every repair.",
          "I also said whether both can be repaired at the same time, and what that changes.",
        ],
        hint: "Draw three circles. An arrow to the right is a failure, and an arrow to the left is a repair.",
      },
      {
        id: "steady_state_math",
        label: "The result",
        weight: 0.4,
        levels: [
          "I have no number yet.",
          "I have a number, but nothing to compare it with.",
          "My program and the formula agree, apart from chance.",
          "I ran it several times and said how far the results spread.",
        ],
        hint: "If they differ a lot, let the program run longer. Both being down is rare, so it takes many years to see it often enough.",
      },
      {
        id: "ccf_twist",
        label: "The shared cause",
        weight: 0.3,
        levels: [
          "I have not added it yet.",
          "I added it and saw the number grow.",
          "I compared all three cases and said which is worth paying to improve.",
          "I also listed what else the two share: a cable, a building, a new version installed on both.",
        ],
        hint: "Let the shared fault take the pair straight from “both work” to “none works”.",
      },
    ]),
  },
  {
    id: "lab-raft-consensus",
    title: "Five servers, one leader",
    skillId: "sd-consensus",
    evidenceType: "lab",
    minutes: 90,
    brief:
      "Write a small simulation of five servers that vote for a leader. Cut the network in two, and show that only one side can still book.",
    steps: [
      "Give each server a term, a vote and a list of bookings.",
      "Let one of them ask for votes. It leads if more than half say yes, and nobody votes twice in one term.",
      "Let the leader save three bookings, each on more than half of the servers.",
      "Cut the five into two and three. Try to book on both sides, and write down what happens.",
      "Join them again and see what the old leader does.",
    ],
    twist:
      "The old leader was on the side of two, and the other three have chosen a new one. The cable is repaired and the old leader gives an order. Show how it learns that its time is over.",
    artifact: "The program, and what it prints before, during and after the cut.",
    rubric: rubric("rubric-raft-v3", 0.65, [
      {
        id: "cluster_election",
        label: "The vote",
        weight: 0.3,
        levels: [
          "The leader is fixed in the program.",
          "They vote, but a server can vote twice in the same term.",
          "One vote for each server and term, and more than half wins.",
          "I also tried two candidates at once, and what happens when neither wins.",
        ],
        hint: "Let each server remember the last term it voted in, and refuse a second request.",
      },
      {
        id: "partition_safety",
        label: "The cut",
        weight: 0.4,
        levels: [
          "Both sides accept bookings.",
          "One side is blocked because my program tells it to be.",
          "The side of two refuses by itself, because it cannot reach more than half.",
          "I tried every way to split five servers, and never could both sides save a booking.",
        ],
        hint: "Let the leader count the answers. If fewer than three servers have the booking, it is not saved.",
      },
      {
        id: "heal_stepdown_twist",
        label: "The old leader",
        weight: 0.3,
        levels: [
          "It carries on giving orders.",
          "It stops because my program tells it to.",
          "Its order is refused for the old term, and it becomes a follower.",
          "What it wrote down alone during the cut is gone, and I can say why that is right.",
        ],
        hint: "Send the term along with every message. Whoever sees a higher one follows it.",
      },
    ]),
  },
  {
    id: "lab-mcda-trade-study",
    title: "Choose, then shake the choice",
    skillId: "sd-trade-studies",
    evidenceType: "variant",
    minutes: 60,
    brief:
      "Take a real decision with three options: a laptop, a place to live, a database for your project. Weigh it in numbers, and find out what would have to change for the answer to change.",
    steps: [
      "Write down three or four things that matter, and give them points that add up to 100.",
      "Only then look at the options, and score each from 0 to 10.",
      "Work out the totals. `options.py` from phase 7 does it for you.",
      "Raise and lower your heaviest point until another option wins.",
      "Write the decision down in half a page.",
    ],
    twist: "Your budget shrinks by 40%. Does the order change?",
    artifact:
      "The table and the half page: what you chose, what you did not, and what would change your mind.",
    rubric: rubric("rubric-mcda-v3", 0.65, [
      {
        id: "alternatives_criteria",
        label: "What matters",
        weight: 0.25,
        levels: [
          "I knew the answer and looked for reasons.",
          "I have the points, but two of them say nearly the same.",
          "Three or four different things, weighed before I scored anything.",
          "Somebody else who has to live with the decision has checked the list.",
        ],
        hint: "Cover the options and ask what you would tell a friend to look for.",
      },
      {
        id: "swing_weights_scoring",
        label: "The scores",
        weight: 0.35,
        levels: [
          "The scores are a feeling.",
          "Some of them have a reason.",
          "Each score has a reason or a number next to it.",
          "I measured or looked up the scores that decide the result.",
        ],
        hint: "For each score, write down why it is not two points higher.",
      },
      {
        id: "sensitivity_twist",
        label: "Shaking it",
        weight: 0.4,
        levels: [
          "I stopped at the total.",
          "I changed one number and looked.",
          "I know how far the heaviest point has to move before another option wins.",
          "I also wrote down what would make me decide again.",
        ],
        hint: "Change the weight in small steps until the winner changes. Then ask whether you could believe that number.",
      },
    ]),
  },
  {
    id: "lab-stpa-hazard",
    title: "Look for harm where nothing breaks",
    skillId: "en-safety-stpa",
    evidenceType: "lab",
    minutes: 80,
    brief:
      "Choose something that acts on the world: a heating system, a lift, a medicine pump, an automatic door. Find out how it could hurt somebody while every part works.",
    steps: [
      "Write down what must never happen.",
      "Draw who decides, what acts, and what reports back.",
      "Take every command and every report, and ask the four questions: missing, wrong, too early or too late, stopped too soon or kept on too long.",
      "For every answer that would hurt somebody, write a rule that prevents it.",
    ],
    twist: "The reports now arrive ten seconds late. Which of your answers change?",
    artifact:
      "The drawing, and a table with four columns: the signal, what goes wrong with it, who gets hurt, and your rule.",
    rubric: rubric("rubric-stpa-v3", 0.65, [
      {
        id: "losses_control_structure",
        label: "The drawing",
        weight: 0.3,
        levels: [
          "I listed parts that could break.",
          "I drew the parts, but not what they tell each other.",
          "It shows who decides, what acts and what reports back, and every signal has a name.",
          "People are in it as well: who hears the alarm, and who can switch it off.",
        ],
        hint: "Start with the one who decides. Ask how it knows, and how it makes something happen.",
      },
      {
        id: "uca_constraints",
        label: "The four questions",
        weight: 0.4,
        levels: [
          "I asked only what happens when something breaks.",
          "I asked some of the questions about some of the signals.",
          "All four for every signal, and a rule for each answer that hurts somebody.",
          "Each rule can be tested, and I wrote down how.",
        ],
        hint: "Make a table with a row for each signal and a column for each question. The empty cells show what you skipped.",
      },
      {
        id: "latency_twist",
        label: "When it is late",
        weight: 0.3,
        levels: [
          "I have not tried it yet.",
          "I wrote that a delay is bad.",
          "I found the signal for which a delay hurts somebody, and how long is too long.",
          "My rule also says what happens when nothing arrives at all.",
        ],
        hint: "For each signal, ask how old it may be before acting on it is worse than stopping.",
      },
    ]),
  },
  {
    id: "lab-gsn-assurance",
    title: "Convince a careful person",
    skillId: "en-assurance-gsn",
    evidenceType: "artifact",
    minutes: 75,
    brief:
      "Somebody has to decide whether other people may use your project. Give that person one page: what you claim, why you believe it, and where you are not sure.",
    steps: [
      "Write the claim in one sentence. Say for whom it holds, and for how many people.",
      "Split it into reasons until each can be backed by something you can show.",
      "Put the evidence under each reason, together with its limit.",
      "Run `case.py` from phase 7 over it, and list what has no evidence.",
      "Say what you suggest until those holes are closed.",
    ],
    twist:
      "A library you depend on gets a new version. Which evidence is no longer worth anything?",
    artifact: "One page with the claims, the evidence and the holes.",
    rubric: rubric("rubric-gsn-v3", 0.65, [
      {
        id: "goal_context",
        label: "The claim",
        weight: 0.25,
        levels: [
          "It says that the project is good.",
          "It says what the project does, but not for whom or for how many.",
          "One sentence that could turn out to be false, with its conditions.",
          "Somebody who doubts it agrees that this is the right question.",
        ],
        hint: "Add “for up to so many people, as long as…” and fill in the blanks.",
      },
      {
        id: "strategy_evidence",
        label: "Reasons and evidence",
        weight: 0.45,
        levels: [
          "There are reasons, but nothing to show.",
          "Some of the reasons have evidence.",
          "Each reason has evidence, or stands on the list of holes.",
          "Next to each piece of evidence I wrote what it does not show.",
        ],
        hint: "Ask of each reason: what could I put on the table?",
      },
      {
        id: "defeater_twist",
        label: "What would undo it",
        weight: 0.3,
        levels: [
          "I have not looked for anything.",
          "I wrote that things may change.",
          "I named the evidence that a new version takes away, and how I would get it back.",
          "I asked somebody to attack the page, and added what they found.",
        ],
        hint: "Go through the evidence and ask when you collected it, and what has changed since.",
      },
    ]),
  },
  {
    id: "lab-own-rule",
    title: "Add a rule nobody planned for",
    skillId: "en-testing",
    evidenceType: "lab",
    minutes: 60,
    brief:
      "Take one of the six designs of this phase and give it a rule that the original does not have. See how much of the program you have to touch.",
    steps: [
      "Choose a design and a rule: an electric car that needs a charger, a card game with two players, a chat message that disappears after a day.",
      "Before you write anything, guess which classes will change.",
      "Write a test for the new rule, and then make it pass.",
      "Compare your guess with what you changed.",
    ],
    twist: "Take the rule out again. How many lines do you have to touch?",
    artifact:
      "A link to the code, and two sentences on the difference between your guess and what happened.",
    rubric: rubric("rubric-own-rule-v1", 0.65, [
      {
        id: "the_rule",
        label: "The rule",
        weight: 0.35,
        levels: [
          "I changed a number.",
          "The new rule works in the one case I tried.",
          "It works, and so does everything that worked before.",
          "I also tried it together with the old rule it is most likely to clash with.",
        ],
        hint: "Run the original example after your change. It should print what it printed before.",
      },
      {
        id: "where_it_lives",
        label: "Where it lives",
        weight: 0.4,
        levels: [
          "It is spread over most of the classes.",
          "It is in one place, but other classes had to learn about it.",
          "One class knows the rule, and the others only ask it.",
          "I moved something first, so that the rule had a natural place.",
        ],
        hint: "Ask which class has the facts that the rule needs. It belongs there.",
      },
      {
        id: "guess_and_result",
        label: "Guess and result",
        weight: 0.25,
        levels: [
          "I did not write down a guess.",
          "I wrote one down and did not compare.",
          "I can say what surprised me, and why.",
          "I would now draw the classes differently, and I can say how.",
        ],
        hint: "Look at the list of files you changed. Which of them was not in your guess?",
      },
    ]),
  },
  {
    id: "lab-two-page-design",
    title: "Design one on your own",
    skillId: "sd-scale",
    evidenceType: "artifact",
    minutes: 75,
    brief:
      "Choose one of the [questions without an answer](/learn/keep-learning/more-questions-to-try) and answer it on two pages, alone, with the four steps. Then compare it with what others built.",
    steps: [
      "Choose a question and set a timer to 45 minutes.",
      "Ask what it must do, and write down the numbers you assume.",
      "Sketch the whole, and then work through its most important path.",
      "Find what gives way first as it grows, and fix that one thing.",
      "Stop when the timer rings. Read what belongs to the question, and note one thing you would change.",
    ],
    twist: "Somebody asks you to halve the cost. What do you give up?",
    artifact: "Two pages: the drawing on one, the sums and the choices on the other.",
    rubric: rubric("rubric-two-page-design-v1", 0.65, [
      {
        id: "what_it_must_do",
        label: "What it must do",
        weight: 0.25,
        levels: [
          "I began to draw straight away.",
          "I wrote down what it does, but no numbers.",
          "What it does, what I left out, and the traffic and storage that follow.",
          "One of the numbers decided something in the drawing.",
        ],
        hint: "Write three sentences that begin with “A user can”. Then guess how many users there are.",
      },
      {
        id: "the_drawing",
        label: "The drawing",
        weight: 0.35,
        levels: [
          "The boxes are there, but I cannot follow a request through them.",
          "I can follow one request until something is missing.",
          "Reading and writing each have a path I can follow with a finger.",
          "Every box is needed. I took out one that was not.",
        ],
        hint: "Take one request and say aloud what each box does with it.",
      },
      {
        id: "first_bottleneck",
        label: "What gives way first",
        weight: 0.4,
        levels: [
          "I added everything I know at once.",
          "I added a part without saying what it is for.",
          "I named the first thing to fill up, fixed that, and said what the fix costs.",
          "I also said what gives way next, and when I would deal with it.",
        ],
        hint: "Multiply the traffic by ten. Which box reaches its limit first?",
      },
    ]),
  },
];
