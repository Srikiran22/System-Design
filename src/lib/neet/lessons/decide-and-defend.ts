import type { LessonBody } from "../types";
import { h2, note, ol, p, pause, program, run, table, ul, yourTurn } from "./blocks";

const lessons: Record<string, LessonBody> = {
  "choose-between-options": {
    keep: [
      "Write down what matters before you look at the options, and give it numbers.",
      "Then shake the numbers. If a small change flips the result, you do not have a winner yet.",
    ],
    cards: [
      {
        q: "Why set the weights before you score the options?",
        a: "Otherwise you choose the weights that make your favourite win.",
      },
      {
        q: "What is a sensitivity check?",
        a: "Changing a weight or a score to see whether the decision changes with it.",
      },
    ],
    blocks: [
      p(
        "The clinic’s text messages need a home. Send them during the booking, keep them in a table in your own database, or pay for a managed queue. Everybody has a favourite. You could argue all afternoon.",
      ),
      p(
        "Write down first what matters and how much, in points that add up to 100. Then score each option from 0 to 10 for each point.",
      ),
      program(
        "options.py",
        `weights = {
    "works when texts are down": 40,
    "quick to build": 25,
    "easy to run": 25,
    "cheap": 10,
}

scores = {
    "send during booking": [0, 10, 9, 10],
    "table in our database": [9, 7, 8, 9],
    "managed queue": [10, 4, 6, 6],
}


def total(option):
    points = 0
    for weight, score in zip(weights.values(), scores[option]):
        points += weight * score
    return points / sum(weights.values())


for option in sorted(scores, key=total, reverse=True):
    print(f"{total(option):.2f}  {option}")`,
      ),
      run(
        "python options.py",
        `8.25  table in our database
7.10  managed queue
5.75  send during booking`,
      ),
      p(
        "Notice that the winner is not the best at anything. It is good enough at everything. The queue is the most reliable, and sending directly is the quickest to build, and both are weak where it counts.",
      ),
      h2("Shake it"),
      p(
        "The numbers are opinions. So change them and see whether the answer holds. If you believe that the managed queue is quicker to build, give it an 8 instead of a 4. It reaches 8.10 and is still second.",
      ),
      p(
        "What would have to be true for “send during booking” to win? Its weak point is reliability. You have to lower that weight from 40 to 12 before it comes out ahead. Nobody at the clinic thinks that reliability matters that little, so the decision is solid.",
      ),
      h2("Write it down"),
      p("Half a page is enough, and it saves the same argument next year:"),
      ul(
        "What you decided, and when.",
        "What the other options were, and why you did not choose them.",
        "What would make you change your mind. Here: “when we send more than 100,000 texts a day, look at the queue again.”",
      ),
      yourTurn(
        "Set the weight of “works when texts are down” to 20 and then to 12. At which one does the winner change? What does that tell you?",
        "At 20 the table still leads, 8.06 to 7.19. At 12, sending directly wins by a hair, 7.99 to 7.96. Two options that close are a tie. Then choose the one that is easier to change later.",
      ),
      pause({
        id: "choose-between-options-1",
        skillId: "sd-trade-studies",
        q: "Your favourite option comes second. You notice that it wins if “modern technology” gets a weight of 30. What should you do?",
        options: [
          "Add the weight, because the table should show what you really think",
          "Ask what “modern” does for the users. If nobody can say, leave it out and accept the result",
          "Throw the table away and trust your feeling",
        ],
        answer: 1,
        why: "If it stands for something real, such as “easy to find people who know it”, write that down and weigh it openly. If you only add it to make your favourite win, you are fooling yourself.",
      }),
    ],
  },

  "nothing-broke": {
    keep: [
      "People can be harmed although every part works as designed.",
      "Ask what each command or message does when it is missing, wrong, too early or too late.",
    ],
    cards: [
      {
        q: "How can a system cause harm without a fault?",
        a: "Its parts do what they were told, and what they were told does not fit the situation.",
      },
      {
        q: "Which four questions do you ask about every signal?",
        a: "What if it is missing? Wrong? Too early or too late? Stopped too soon or kept on too long?",
      },
    ],
    blocks: [
      p(
        "The clinic keeps vaccines in a fridge. They spoil above 8 degrees. A sensor reports the temperature and a screen at the desk shows it. One morning the vaccines are warm, and the screen says “fine”.",
      ),
      program(
        "fridge.py",
        `last_reading = {"degrees": 4, "minute": 10}


def screen(reading, now):
    if 2 <= reading["degrees"] <= 8:
        return "fine"
    return "ALARM: too warm or too cold"


def safer_screen(reading, now):
    if now - reading["minute"] > 15:
        return "ALARM: no news from the fridge"
    return screen(reading, now)


# The office Wi-Fi went off for the night at minute 10. It is now minute 200.
print("screen:      ", screen(last_reading, now=200))
print("safer screen:", safer_screen(last_reading, now=200))`,
      ),
      run("python fridge.py", "screen:       fine\nsafer screen: ALARM: no news from the fridge"),
      p(
        "Notice that nothing in this story is broken. The sensor works. The screen shows the last value it received, as it was told to. The Wi-Fi was switched off at night to save power, which somebody had asked for. Each part does its job, and the vaccines are ruined.",
      ),
      p(
        "If you only search for broken parts, you will never find this. The mistake lies in how the parts work together: the screen treats “no news” as “good news”.",
      ),
      h2("Four questions"),
      p("Take every signal and every command in your design and ask what happens if it is"),
      ol(
        "**missing.** The reading never comes.",
        "**wrong.** It shows the kitchen fridge.",
        "**too early or too late.** The alarm sounds three hours after the vaccines are spoilt.",
        "**stopped too soon or kept on too long.** The alarm switches itself off after a minute, and nobody was in the room.",
      ),
      p(
        "For each answer that would hurt somebody, write a rule that prevents it: “If there has been no reading for 15 minutes, raise the alarm.” Then find out who hears that alarm at three in the morning, and whether they have a key.",
      ),
      note(
        "Where this comes from",
        "Nancy Leveson at MIT developed this way of thinking for aircraft and medical devices. Her method is called STPA. The four questions above are a short version of one of its steps.",
      ),
      yourTurn(
        "Asha’s reminder says “Your appointment is tomorrow”. Go through the four questions. Which answer worries you the most?",
        "Too late, perhaps: if it was held up and arrives on the day itself, “tomorrow” sends her a day after her appointment. Every part has worked. Write the date into the text, and throw away reminders that are older than a few hours.",
      ),
      pause({
        id: "nothing-broke-1",
        skillId: "en-safety-stpa",
        q: "A pump gives a patient medicine. A nurse presses “stop”, and the message is delayed for 40 seconds by a busy network. Each part meets its specification. What is the right conclusion?",
        options: [
          "It is safe, because nothing failed",
          "The nurse should press the button twice",
          "The design needs a rule for a stop that arrives late, such as a pump that stops by itself when it loses contact",
        ],
        answer: 2,
        why: "Meeting the specification does not help the patient if the specification forgot this case. The danger lies between the parts, so the rule has to cover the whole.",
      }),
    ],
  },

  "make-the-case": {
    keep: [
      "Say what you claim, why, and what evidence you have. Then look for the gap yourself.",
      "Evidence shows something about the conditions you tested. Say which those were.",
    ],
    cards: [
      {
        q: "What are the three parts of a safety or quality case?",
        a: "A claim, the reasons that support it, and the evidence for each reason.",
      },
      {
        q: "What makes a case honest?",
        a: "It names its own gaps before somebody else finds them.",
      },
    ],
    blocks: [
      p(
        "The clinic’s director asks one question: “Is it safe to switch this on?” You could answer “we tested everything”. Nobody has ever tested everything. Show her instead what you claim, why you believe it, and where you are not sure.",
      ),
      p(
        "Start with the claim and break it down until each piece can be backed by something you can show. This program walks through such a tree and lists what has no evidence.",
      ),
      program(
        "case.py",
        `case = {
    "booking is safe to use": ["no slot is given twice", "urgent patients go first"],
    "no slot is given twice": ["database rule", "model check"],
    "urgent patients go first": [],
}
evidence = ["database rule", "model check"]


def unsupported(claim):
    if claim in evidence:
        return []
    if not case.get(claim):
        return [claim]
    holes = []
    for reason in case[claim]:
        holes += unsupported(reason)
    return holes


print("no evidence for:", unsupported("booking is safe to use"))`,
      ),
      run("python case.py", "no evidence for: ['urgent patients go first']"),
      p(
        "Notice what the program found. The part about slots is well covered: the database refuses doubles, and you tried every order in phase 3. Nobody ever checked that an urgent patient gets the next free slot. That is the first thing the director should hear.",
      ),
      h2("What counts as evidence?"),
      table(
        ["You have", "It shows", "It does not show"],
        [
          ["A test", "It worked in this case", "That it works in the cases you did not try"],
          [
            "A model check",
            "Every order of these steps is fine",
            "That the program follows the model",
          ],
          ["A load test with 200 people", "It held for 200", "That it holds for 2,000"],
          [
            "A year without trouble",
            "It fits the year you had",
            "That it survives the year you did not have",
          ],
        ],
      ),
      p(
        "Every piece is useful, and every piece has a limit. Say it together with the evidence: “tested with 200 people at once, on the test server, last Tuesday”. Whoever has to decide can then judge whether that is enough.",
      ),
      h2("Your answer to the director"),
      ol(
        "What we claim.",
        "Why we believe it, with the evidence for each reason.",
        "What we do not know, and what we suggest until we do. Here: “Until the rule for urgent patients is tested, the reception goes through the list by hand each morning.”",
      ),
      p(
        "That is a stronger answer than “yes”. She can decide, and she can trust you next time as well.",
      ),
      yourTurn(
        'Add a reason for the missing claim: `"urgent patients go first": ["rule in the queue"]`. Is the hole gone?',
        "No. It now says “no evidence for: rule in the queue”. Naming a reason moves the question one step further. The hole closes only when you add something to `evidence`, and for that you must have run the test.",
      ),
      pause({
        id: "make-the-case-1",
        skillId: "en-assurance-gsn",
        q: "Your service has run for a year without an outage. A customer with ten times as many users asks whether it will hold for them. What is the honest answer?",
        options: [
          "“Yes, we have not had an outage in a year.”",
          "“We know it holds at our current size. For ten times as many we have no evidence yet, and here is the test we will run.”",
          "“No, we cannot promise anything.”",
        ],
        answer: 1,
        why: "It says what you know, where that ends, and how you will find out. The first answer stretches the evidence. The last throws away the evidence you have.",
      }),
    ],
  },

  "architecture-styles": {
    keep: [
      "Every network hop adds latency and a new way to fail.",
      "Start with a modular monolith; split into services only when team size or scaling forces you to.",
    ],
    cards: [
      {
        q: "When is a modular monolith better than microservices?",
        a: "When the team is small, boundaries are still shifting, and you want fast local calls and simple deployments.",
      },
      {
        q: "What cost do microservices always introduce?",
        a: "Network latency, partial failures, distributed tracing, and harder data consistency across service boundaries.",
      },
    ],
    blocks: [
      p(
        "A **layered monolith** keeps everything in one process: UI, business rules, and database access. A **modular monolith** keeps that single deployment while enforcing clean internal boundaries. **Event-driven** systems decouple work through queues. **Microservices** split modules across the network so teams can deploy and scale independently.",
      ),
      p(
        "Every split across the network has a real price. Compare one in-process call with a chain of six network calls:",
      ),
      program(
        "styles.py",
        `def cost(calls, per_hop_ms, failure_rate):
    latency = calls * per_hop_ms
    all_ok = (1 - failure_rate) ** calls
    return latency, all_ok

for name, hops, hop_ms in [("modular monolith", 1, 0.2), ("microservices", 6, 4.0)]:
    ms, ok = cost(hops, hop_ms, 0.01)
    print(f"{name:17s}: {ms:4.1f} ms, {ok:.1%} succeed")`,
      ),
      run(
        "python styles.py",
        `modular monolith :  0.2 ms, 99.0% succeed
microservices    : 24.0 ms, 94.1% succeed`,
      ),
      p(
        "Even when each hop succeeds 99% of the time, chaining six of them fails nearly 6% of the time. Choose microservices for organizational independence or sharply different scaling needs, never as a default starting point.",
      ),
      pause({
        id: "arch-styles-1",
        skillId: "sd-trade-studies",
        q: "A four-person team is building the first version of a clinic booking app. Which style fits best?",
        options: [
          "Twelve microservices with separate databases and a service mesh",
          "A modular monolith with clear internal folders and one database",
          "Pure event sourcing across three regions",
        ],
        answer: 1,
        why: "A modular monolith keeps development fast, debugging simple, and lets the team split out a bottleneck later once real load appears.",
      }),
    ],
  },
  "cost-trade-offs": {
    keep: [
      "Always count engineer time alongside server bills when comparing managed and self-hosted options.",
      "A technically ideal design can still be wrong if it costs more than the problem is worth.",
    ],
    cards: [
      {
        q: "What cost do teams most often forget when self-hosting a database?",
        a: "On-call hours, upgrades, backups, and recovery drills — which frequently exceed the raw server bill.",
      },
    ],
    blocks: [
      p(
        "A self-hosted cluster often looks cheaper on a pricing page than a managed service. The comparison changes quickly once you include the hours your team spends patching, monitoring, and fixing outages.",
      ),
      program(
        "cost.py",
        `requests_per_month = 10_000_000
managed_fixed = 120
managed_per_million = 4
self_host_servers = 3
server_cost = 60
on_call_hours = 6
engineer_rate = 50
managed_total = managed_fixed + (requests_per_month / 1_000_000) * managed_per_million
self_total = self_host_servers * server_cost + on_call_hours * engineer_rate
print(f"managed total   : \${managed_total:.0f}/mo")
print(f"self-host total : \${self_total:.0f}/mo")`,
      ),
      run(
        "python cost.py",
        `managed total   : $160/mo
self-host total : $480/mo`,
      ),
      p(
        "Raw servers are $180/mo, only $20 above the managed bill. Six hours of engineering time flip the real total to three times as expensive.",
      ),
      pause({
        id: "cost-1",
        skillId: "sd-trade-studies",
        q: "When does self-hosting a database usually start to beat a managed service?",
        options: [
          "When you have 1,000 requests a month and a two-person team",
          "At high scale where raw infrastructure savings clearly exceed the dedicated operations cost",
          "Always, because open-source software has zero cost",
        ],
        answer: 1,
        why: "Open-source software still costs time to run. Self-hosting pays off when scale is large enough to justify that operational work.",
      }),
    ],
  },
};

export default lessons;
