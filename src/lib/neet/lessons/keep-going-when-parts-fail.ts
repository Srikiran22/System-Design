import type { LessonBody } from "../types";
import {
  box,
  diagram,
  h2,
  lines,
  links,
  note,
  p,
  pause,
  primer,
  program,
  run,
  sample,
  table,
  ul,
  yourTurn,
} from "./blocks";

const lessons: Record<string, LessonBody> = {
  "in-a-row-and-side-by-side": {
    keep: [
      "Parts that are all needed multiply their failures. Spare parts cut them down.",
      "A spare helps only as far as it fails on its own. Look for what the two share.",
    ],
    cards: [
      {
        q: "Three parts are each up 99.9% of the time, and all three are needed. How often does the whole work?",
        a: "About 99.7% of the time. Multiply the three.",
      },
      {
        q: "What limits the benefit of a second server?",
        a: "Anything that takes out both at once, such as shared power, shared code or a shared mistake.",
      },
    ],
    blocks: [
      p(
        "A booking passes through the load balancer, the booking server and the database. Each of them promises 99.9%. Is the whole also up 99.9% of the time?",
      ),
      program(
        "row.py",
        `minutes = 30 * 24 * 60
together = 0.999 ** 3

print(f"all three up: {together:.2%} of the time")
print(f"down: {minutes * (1 - together):.0f} minutes in 30 days")`,
      ),
      run("python row.py", "all three up: 99.70% of the time\ndown: 129 minutes in 30 days"),
      p(
        "Notice that three good parts make a worse whole. If one of them fails, a booking fails, so their failures add up: 43 minutes each, 129 together. The clinic allowed 43. Every part you put **in a row** costs you some of that budget.",
      ),
      h2("Side by side"),
      p(
        "Now put two booking servers **side by side**, so that either can do the work. Each one fails about every 1,000 hours and takes 4 hours to repair. The service is down only while both are broken. You do not need to follow the formula. Look at the three results.",
      ),
      program(
        "spare.py",
        `works_for = 1000  # hours between failures
repair_takes = 4  # hours


def minutes_down(shared_failure_every=None):
    fail = 1 / works_for
    repair = 1 / repair_takes
    shared = 1 / shared_failure_every if shared_failure_every else 0

    # How likely each situation is, compared with "both servers up" = 1.
    one_up = (2 * fail + shared) / repair
    none_up = (one_up * (fail + shared) + shared) / repair

    share_of_time = none_up / (1 + one_up + none_up)
    return share_of_time * 365 * 24 * 60


alone = repair_takes / (works_for + repair_takes) * 365 * 24 * 60

print(f"one server:         {alone:5,.0f} minutes down a year")
print(f"two servers:        {minutes_down():5,.0f}")
print(f"two, shared power:  {minutes_down(20_000):5,.0f}")`,
      ),
      run(
        "python spare.py",
        `one server:         2,094 minutes down a year
two servers:           17
two, shared power:    122`,
      ),
      p(
        "The second server takes you from a day and a half to 17 minutes. Then look at the last line. Both servers hang on the same power supply, which fails once in 20,000 hours, a little less than every two years. That rare event is enough to make things seven times worse.",
      ),
      p(
        "So when somebody says “we have two of everything”, ask what the two have in common. The building? The network cable? The new version that was installed on both this morning?",
      ),
      yourTurn(
        "Repairs get quicker: set `repair_takes` to 1. How do the three lines change? Would you rather buy a third server or repair faster?",
        "525, 1 and 27 minutes. Repairing four times faster helps everywhere, even against the shared power cut, which a third server on the same supply would not.",
      ),
      pause({
        id: "in-a-row-1",
        skillId: "sd-reliability",
        q: "A team adds a second database in the same rack, with the same software and the same administrator. What will it protect them from?",
        options: [
          "From every failure, because there are now two",
          "From a broken disk or machine, but hardly from a power cut, a software bug or a wrong command",
          "From nothing, because two databases always fail together",
        ],
        answer: 1,
        why: "The copy helps against failures that hit one machine by itself. Whatever the two share can still take both.",
      }),
    ],
  },

  "try-again-carefully": {
    keep: [
      "Retry in one place, a few times, waiting longer each time and never at exactly the same moment as everybody else.",
      "Give each request a name, so that a repeated one is recognised.",
    ],
    cards: [
      {
        q: "What is exponential backoff with jitter?",
        a: "Wait twice as long after each failure, and add some chance so that callers do not all return together.",
      },
      {
        q: "What does an idempotency key do?",
        a: "It names a request, so that the receiver can recognise a repeat and answer without doing the work twice.",
      },
    ],
    blocks: [
      p(
        "A call to the database fails. The network may only have hiccuped, so trying again is reasonable. The database client tries three times. The booking app does the same, and so does the phone. Everybody means well.",
      ),
      program(
        "layers.py",
        `calls = 0


def database():
    global calls
    calls += 1
    raise TimeoutError


def three_tries(action):
    for _ in range(3):
        try:
            return action()
        except TimeoutError:
            pass
    raise TimeoutError


def app():
    return three_tries(database)


def gateway():
    return three_tries(app)


def phone():
    return three_tries(gateway)


try:
    phone()
except TimeoutError:
    print(f"one tap, {calls} calls to the database")`,
      ),
      run("python layers.py", "one tap, 27 calls to the database"),
      p(
        "Notice the multiplication: 3 × 3 × 3. The database was in trouble already, and now it gets 27 times the load. This is how a small problem becomes a long night. Retry in one place only, as close to the person as you can.",
      ),
      h2("Wait before you try again"),
      p(
        "If a thousand phones failed together and all try again after exactly one second, they come back together. So wait twice as long after every failure, and let chance move each caller a little.",
      ),
      program(
        "retry.py",
        `import random

random.seed(7)

wait = 1.0
for attempt in range(1, 5):
    actual = wait * random.uniform(0.5, 1.5)
    print(f"try {attempt} failed, next try in {actual:.1f} s")
    wait *= 2`,
      ),
      run(
        "python retry.py",
        `try 1 failed, next try in 0.8 s
try 2 failed, next try in 1.3 s
try 3 failed, next try in 4.6 s
try 4 failed, next try in 4.6 s`,
      ),
      p(
        "Doubling gives the other side time to recover. That is called **exponential backoff**. The random part is called **jitter**, and it spreads the callers out. After a few tries, stop and tell the person.",
      ),
      h2("Did it work or not?"),
      p(
        "When no answer comes back, you cannot tell whether the request was lost on the way there or the answer on the way back. If you send “text Asha” again, she may get two. Give every request a name, and let the receiver remember the names it has seen.",
      ),
      program(
        "idempotent.py",
        `sent = {}


def send_text(key, message):
    if key in sent:
        return sent[key]
    print("sending:", message)
    sent[key] = "delivered"
    return sent[key]


send_text("booking-81", "See you Monday at 10:00")
send_text("booking-81", "See you Monday at 10:00")
send_text("booking-82", "See you Monday at 10:15")`,
      ),
      run(
        "python idempotent.py",
        "sending: See you Monday at 10:00\nsending: See you Monday at 10:15",
      ),
      p(
        "Three calls, two texts. The second call got the same answer as the first and did nothing else. The name is an **idempotency key**. The sender makes it up once and uses it for every retry. In real life the receiver keeps the names in its database, in the same transaction as the work.",
      ),
      yourTurn(
        "Change `range(3)` to `range(2)` in `layers.py`. How many calls does one tap make? How many if only the phone retries, three times?",
        "8 with two tries on each level, and 3 if only the phone retries. Even “only two tries” multiplies by eight when three layers do it.",
      ),
      pause({
        id: "try-again-carefully-1",
        skillId: "sd-reliability",
        q: "A payment request timed out. What should the shop do?",
        options: [
          "Send it again with the same key",
          "Send it again with a new key",
          "Tell the customer that the payment failed",
        ],
        answer: 0,
        why: "With the same key, the bank either finds the finished payment and says so, or carries it out now. A new key could charge twice. “It failed” may simply be untrue.",
      }),
    ],
  },

  "stop-calling-what-is-broken": {
    keep: [
      "After a few failures in a row, stop calling for a while and answer at once.",
      "Decide beforehand what people get while a part is down.",
    ],
    cards: [
      {
        q: "What does a circuit breaker do?",
        a: "After several failures it stops calling the broken service for a while, then lets one call through to see whether it is back.",
      },
      {
        q: "What is graceful degradation?",
        a: "Offering less while a part is down, instead of failing completely.",
      },
    ],
    blocks: [
      p(
        "The text company is down. Each call to it waits 30 seconds and then fails. The booking server makes such a call for every booking, so soon all its threads stand there waiting, and nobody can even look at free slots. A service you hardly need has taken down the one you do.",
      ),
      p(
        "A fuse at home cuts the power before the wires burn. Do the same here: after a few failures, stop trying for a while.",
      ),
      program(
        "breaker.py",
        `class Breaker:
    def __init__(self, limit=3, rest=30):
        self.limit, self.rest = limit, rest
        self.failures = 0
        self.closed_until = 0

    def call(self, action, now):
        if now < self.closed_until:
            return "skipped"
        try:
            result = action()
            self.failures = 0
            return result
        except TimeoutError:
            self.failures += 1
            if self.failures >= self.limit:
                self.closed_until = now + self.rest
            return "failed"


def text_company_is_down():
    raise TimeoutError


breaker = Breaker()
for now in [0, 2, 4, 6, 8, 40]:
    print(f"second {now:2}: {breaker.call(text_company_is_down, now)}")`,
      ),
      run(
        "python breaker.py",
        `second  0: failed
second  2: failed
second  4: failed
second  6: skipped
second  8: skipped
second 40: failed`,
      ),
      p(
        "Notice the two skipped calls. They returned at once, without waiting for anything, so the booking server stays free for its real work. After 30 seconds one call goes through to see whether the company is back. It is not, so the breaker shuts again. This pattern is called a **circuit breaker**.",
      ),
      h2("What does the patient see?"),
      p("“Skipped” is not an answer for a person. Decide beforehand what each missing part means:"),
      table(
        ["What is down", "What people get"],
        [
          ["Text messages", "The booking works. The text waits in the outbox and arrives later."],
          ["The map", "The address as plain text."],
          ["The cache", "The page comes from the database, a little slower."],
          ["The database", "“Please ring us”, with the number of the clinic."],
        ],
      ),
      p(
        "Offering less instead of nothing is called **graceful degradation**. It is a decision about people, so make it with the clinic before the day it happens.",
      ),
      yourTurn(
        "Set `limit` to 1. What does the program print now? Why might that be too strict?",
        "One failure, then “skipped” from second 2 to 8. A single lost packet would switch the texts off for half a minute. A few failures in a row are better evidence that something is really wrong.",
      ),
      pause({
        id: "stop-calling-1",
        skillId: "sd-reliability",
        q: "A shop shows “people also bought…” next to each product. The service behind it has become very slow. What should the product page do?",
        options: [
          "Wait for it, because the page is not complete without it",
          "Show the product without the suggestions after a short time limit",
          "Show an error page",
        ],
        answer: 1,
        why: "People came for the product. A short time limit, and a breaker after several misses, keep a nice extra from costing the shop its sales.",
      }),
    ],
  },

  "undo-half-finished-work": {
    keep: [
      "When a task spans several systems, no single transaction covers it. Give each step a way to undo it.",
      "Put the step you cannot take back last.",
    ],
    cards: [
      {
        q: "What is a saga?",
        a: "A series of steps in different systems, each with a step that undoes it if a later one fails.",
      },
      {
        q: "Where in a saga does an email belong?",
        a: "At the end. It cannot be undone.",
      },
    ],
    blocks: [
      p(
        "Booking a scan takes three steps in three systems: hold the slot, reserve the scanner, take the payment. The third fails, because the card is refused. The slot and the scanner are still reserved for somebody who is not coming.",
      ),
      p(
        "Inside one database a transaction would undo everything. These systems belong to different companies, so you have to do it yourself. Give every step a partner that undoes it.",
      ),
      program(
        "saga.py",
        `def hold_slot():
    print("hold the slot")


def release_slot():
    print("undo: release the slot")


def reserve_scanner():
    print("reserve the scanner")


def free_scanner():
    print("undo: free the scanner")


def take_payment():
    raise RuntimeError("card refused")


def refund():
    print("undo: refund the payment")


def run(steps):
    finished = []
    for do, undo in steps:
        try:
            do()
            finished.append(undo)
        except RuntimeError as problem:
            print("failed:", problem)
            for undo in reversed(finished):
                undo()
            return "not booked"
    return "booked"


print(run([
    (hold_slot, release_slot),
    (reserve_scanner, free_scanner),
    (take_payment, refund),
]))`,
      ),
      run(
        "python saga.py",
        `hold the slot
reserve the scanner
failed: card refused
undo: free the scanner
undo: release the slot
not booked`,
      ),
      p(
        "Notice that the undoing runs backwards, and that no refund is made, because the payment never happened. A series of steps with a way back like this is called a **saga**.",
      ),
      h2("Undoing is not the same as never"),
      p(
        "For a second, the scanner was reserved, and somebody else may have seen it as taken. A refund shows up on the bank statement. An email cannot be called back at all. So arrange the steps by how hard they are to undo. Things that only hold something come first. The email comes last.",
      ),
      p(
        "There is one more trap. The program itself can stop between two steps. Write each finished step into the database, as you did with the outbox, so that after a restart it knows how far it got.",
      ),
      yourTurn(
        "Move the payment to the front. What is printed? Would you choose this order?",
        "“failed: card refused” and “not booked”, with nothing to undo. For a refused card that is neat. If the scanner turns out to be taken, though, you have to give money back, which is slow and annoys people. It depends on which step fails more often and which is worse to undo. Many shops avoid the choice: they only reserve the amount at first and collect it at the end.",
      ),
      pause({
        id: "undo-half-finished-1",
        skillId: "sd-reliability",
        q: "A trip consists of a flight, a hotel and a confirmation email. In which order would you do them?",
        options: [
          "Email, flight, hotel, because people like quick news",
          "Flight, hotel, email, because the first two can be cancelled and the email cannot",
          "All three at the same time, because it is faster",
        ],
        answer: 1,
        why: "If the hotel fails, you can cancel the flight, and no one has been told about a trip that does not exist.",
      }),
    ],
  },

  "how-long-things-last": {
    keep: [
      "The parts that have not failed yet are data too. Leave them out and everything looks worse than it is.",
      "Ask how things fail: early, at random, or by wearing out. The answer decides what you do about it.",
    ],
    cards: [
      {
        q: "Three disks failed and seven still run. Why not average the three?",
        a: "Because the seven that survived are left out, and they are the good news.",
      },
      {
        q: "When does it help to replace a working part on schedule?",
        a: "Only when parts of its age fail more often than new ones, that is, when it wears out.",
      },
    ],
    blocks: [
      p(
        "The clinic bought ten disks five years ago. Three have died, after 2, 3 and 4 years. How long does a disk last? Somebody has already done the sum: three years on average.",
      ),
      program(
        "lifetime.py",
        `failed_after = [2, 3, 4]
still_running = [5] * 7

wrong = sum(failed_after) / len(failed_after)
better = (sum(failed_after) + sum(still_running)) / len(failed_after)

print(f"average of the failed disks:        {wrong:.1f} years")
print(f"running time divided by failures:  {better:.1f} years")`,
      ),
      run(
        "python lifetime.py",
        `average of the failed disks:        3.0 years
running time divided by failures:  14.7 years`,
      ),
      p(
        "Notice who was left out of the first line: the seven disks that are still running. All together the disks ran for 44 years and failed three times, one failure in about 15 years of running. The survivors do not tell you how long they will last, but they do tell you that they lasted at least five years.",
      ),
      p(
        "That does not mean that a disk lives for 15 years. It is a rate, measured while the disks were at most five years old. What happens later depends on how they fail.",
      ),
      h2("Three ways to fail"),
      p(
        "Here are three kinds of part. For each, about 37% are still working after five years. The way they get there is different.",
      ),
      program(
        "wearout.py",
        `from math import exp


def still_working(years, shape, typical=5):
    return exp(-((years / typical) ** shape))


print("years     1    2    3    4    5    6")
for name, shape in [("early ", 0.6), ("random", 1.0), ("wears ", 4.0)]:
    chances = [f"{still_working(y, shape):4.0%}" for y in range(1, 7)]
    print(name, " ".join(chances))`,
      ),
      run(
        "python wearout.py",
        `years     1    2    3    4    5    6
early   68%  56%  48%  42%  37%  33%
random  82%  67%  55%  45%  37%  30%
wears  100%  97%  88%  66%  37%  13%`,
      ),
      {
        t: "plot",
        title: "Share of parts still working",
        xLabel: "Years",
        yLabel: "Percent",
        x: ["1", "2", "3", "4", "5", "6"],
        lines: [
          { name: "Fails early", values: [68, 56, 48, 42, 37, 33] },
          { name: "Fails at random", values: [82, 67, 55, 45, 37, 30] },
          { name: "Wears out", values: [100, 97, 88, 66, 37, 13] },
        ],
        alt: "All three lines meet at 37 percent in year five. The one for early failures drops fast at first and then flattens. The one for wear stays near 100 percent for two years and then falls steeply.",
      },
      ul(
        "**Early.** A third fail in the first year, and the rest hold on. Something was wrong from the start. Test new parts before you trust them.",
        "**At random.** An old one is as good as a new one. Replacing it on schedule buys nothing. Keep spares.",
        "**Wearing out.** Fine for years, then many at once. Replace them in time, and do not buy them all on the same day.",
      ),
      yourTurn(
        "Suppose the seven surviving disks had already run for ten years instead of five. Change `[5] * 7`. What is the new rate? What did you learn from disks that did nothing special?",
        "26.3 years for each failure. Running quietly is evidence. The longer the survivors last, the better the rate looks, although not one more disk has failed.",
      ),
      pause({
        id: "how-long-things-last-1",
        skillId: "en-dependability-markov",
        q: "Support looks at all the laptops that were returned broken last year and finds that they lasted 14 months on average. The manager concludes that a laptop lasts 14 months. What is missing?",
        options: [
          "The laptops that were not returned",
          "The price of the laptops",
          "A more exact average",
        ],
        answer: 0,
        why: "Only broken ones come back. Without knowing how many are still in use, and for how long, 14 months says nothing about a typical laptop.",
      }),
    ],
  },

  "take-over-when-one-dies": {
    keep: [
      "A standby listens for a heartbeat and takes over when it stops. People feel the gap in between.",
      "What the dead server had not passed on yet is lost.",
    ],
    cards: [
      {
        q: "What is active-passive fail-over?",
        a: "One server works, the other waits. When the heartbeat stops, the second takes over the address and the work.",
      },
      {
        q: "What is active-active fail-over?",
        a: "Both servers work and share the load. If one fails, the other carries on alone.",
      },
      {
        q: "Hot or cold standby?",
        a: "Hot: already running, takes over in seconds. Cold: has to start first, and that takes longer.",
      },
      {
        q: "How long may a 99.99% service be down in a year?",
        a: "About 53 minutes. At 99.9% it is almost 9 hours.",
      },
      {
        q: "What are the drawbacks of fail-over?",
        a: "More machines, more complexity, and the loss of whatever had not been copied yet.",
      },
    ],
    source: primer(
      "#availability-patterns",
      "Rewritten, with a new diagram, program and exercise. One entry in the table was corrected: 99.99% allows 1 minute 0.5 seconds a week, where the original says 1 minute 5 seconds.",
    ),
    blocks: [
      p(
        "There is one load balancer in front of the booking servers. If it dies, everything behind it is fine and nobody can reach it. So put a second one next to it. How does the second know when it is needed?",
      ),
      p(
        "The first sends it a short message every second: still here. That is a **heartbeat**. When it stops, the second takes over the address, and the phones never learn that they are talking to another machine.",
      ),
      diagram({
        title: "Active and standby",
        alt: "Phones connect to one shared address, which points to the active load balancer. The active one sends heartbeats to the standby. If they stop, the address moves to the standby. Both lead to the booking servers.",
        nodes: [
          { id: "phones", label: "Phones", kind: "client", at: [0, 0], many: true },
          { id: "active", label: "Active balancer", kind: "network", at: [1, 0] },
          { id: "standby", label: "Standby balancer", kind: "network", at: [1, 1] },
          { id: "svc", label: "Booking servers", kind: "service", at: [2, 0], many: true },
        ],
        edges: [
          { from: "phones", to: "active" },
          { from: "active", to: "standby", label: "heartbeat" },
          { from: "active", to: "svc" },
          { from: "phones", to: "standby", label: "if A is silent", dashed: true },
          { from: "standby", to: "svc", dashed: true },
        ],
      }),
      program(
        "heartbeat.py",
        `active = "server A"
last_beat = 0

for second in range(1, 10):
    a_is_alive = second < 5
    if a_is_alive:
        last_beat = second
    if active == "server A" and second - last_beat >= 3:
        active = "server B"
    answered = active == "server B" or a_is_alive
    print(f"second {second}: {active} {'answers' if answered else 'is silent'}")`,
      ),
      run(
        "python heartbeat.py",
        `second 1: server A answers
second 2: server A answers
second 3: server A answers
second 4: server A answers
second 5: server A is silent
second 6: server A is silent
second 7: server B answers
second 8: server B answers
second 9: server B answers`,
      ),
      p(
        "Notice seconds 5 and 6. Server A is dead, and B does not know it yet. For two seconds nobody answers. You can shorten the gap by reacting sooner, and then a brief hiccup in the network is enough to set off a takeover that nobody needed.",
      ),
      h2("One waits, or both work"),
      p(
        "This is **active-passive**: only the active server does any work. If the standby is already running (**hot**), it takes over in seconds. If it has to be started first (**cold**), it takes longer. You will also hear it called master-slave fail-over.",
      ),
      p(
        "In **active-active**, both servers work all the time and share the load. If they face the public, DNS must know both addresses. If they are inside your network, your programs must know both. When one fails, the other gets twice the load, so neither may be more than half busy.",
      ),
      h2("What it costs"),
      ul(
        "Twice the hardware, and more that can go wrong.",
        "Data can be lost. If the active server dies before it has passed on the last changes, the standby never hears of them. That is why fail-over and **replication**, which you met in phase 4, belong together.",
      ),
      h2("How much is it worth?"),
      p("Here is what two common targets allow:"),
      table(
        ["In one", "99.9% (three nines)", "99.99% (four nines)"],
        [
          ["Year", "8 h 45 min 57 s", "52 min 35.7 s"],
          ["Month", "43 min 49.7 s", "4 min 23 s"],
          ["Week", "10 min 4.8 s", "1 min 0.5 s"],
          ["Day", "1 min 26.4 s", "8.6 s"],
        ],
      ),
      p("And here is the arithmetic from the first lesson of this phase, as formulas:"),
      sample(
        "Two parts, A and B",
        `both needed:       A × B                      0.999 × 0.999            =  99.8%
either is enough:  1 - (1 - A) × (1 - B)      1 - 0.001 × 0.001        =  99.9999%`,
      ),
      p(
        "The second formula assumes that the two never fail for the same reason. You have seen what shared power does to it.",
      ),
      yourTurn(
        "Change `>= 3` to `>= 1`. When does B take over? What happens if a single heartbeat gets lost although A is well?",
        "B takes over at second 5, with no gap at all. But one lost heartbeat would now make B take over while A is still working, and both would believe they are in charge. That is dangerous, and phase 6 deals with it.",
      ),
      h2("Read more"),
      links(
        ["Fail-over, on Wikipedia", "https://en.wikipedia.org/wiki/Failover"],
        [
          "Scalability, availability, stability, patterns",
          "http://www.slideshare.net/jboner/scalability-availability-stability-patterns/",
        ],
      ),
      pause({
        id: "take-over-1",
        skillId: "sd-reliability",
        q: "Two servers share the load in active-active mode, each 70% busy. One dies. What happens?",
        options: [
          "The other takes over without trouble, which is what it is there for",
          "The other would need 140% of its capacity, so it drowns as well",
          "Half of the users are lost for good",
        ],
        answer: 1,
        why: "Twice 70% is more than one server can do. For the pair to survive a failure, neither may be more than half busy.",
      }),
    ],
  },
  "logs-metrics-traces": {
    keep: [
      "Metrics tell you something is wrong; logs tell you what happened; traces tell you where the time went.",
      "Alert on symptoms users feel (errors, slowness), not on noisy internal guesses.",
    ],
    cards: [
      {
        q: "What is the difference between a log, a metric, and a trace?",
        a: "A metric is a number over time (like error rate). A log is a single event with details. A trace follows one request across every service it touched.",
      },
      {
        q: "Why should alerts fire on error rate or latency instead of high CPU?",
        a: "Users do not feel CPU directly. A healthy batch job can spike CPU with zero user harm, while a deadlock can drop CPU to 0% and break everything.",
      },
    ],
    blocks: [
      p(
        "When something breaks in production, guessing is slow. **Observability** gives you three signals that work together: **metrics** (counts and timings over time), **logs** (structured lines for individual events), and **traces** (one ID carried across every hop of a request).",
      ),
      diagram({
        title: "Three signals from one service",
        alt: "An API server emits metrics, logs, and traces. Metrics drive alerts when error rates cross a threshold.",
        nodes: [
          box("api", "API server", "service", [0, 1], "many"),
          box("metrics", "Metrics", "store", [1, 0]),
          box("logs", "Logs", "store", [1, 1]),
          box("traces", "Traces", "store", [1, 2]),
          box("alert", "Alert", "service", [2, 0]),
        ],
        edges: lines("api → metrics", "api → logs", "api → traces", "metrics → alert: page"),
      }),
      program(
        "obs.py",
        `requests = [
    ("req-1", 200, 42),
    ("req-2", 200, 38),
    ("req-3", 500, 310),
    ("req-4", 200, 45),
    ("req-5", 503, 290),
]

total = len(requests)
errors = sum(1 for _, code, _ in requests if code >= 500)
slow = sum(1 for _, _, ms in requests if ms > 200)
avg_ms = sum(ms for _, _, ms in requests) / total

print(f"requests: {total}, errors: {errors} ({errors/total:.0%}), slow: {slow}")
print(f"avg latency: {avg_ms:.0f} ms")
print("alert:", "PAGE" if errors / total > 0.1 else "ok")`,
      ),
      run(
        "python obs.py",
        `requests: 5, errors: 2 (40%), slow: 2
avg latency: 145 ms
alert: PAGE`,
      ),
      p(
        "The metric (`errors: 40%`) triggers the page immediately. Then you filter the logs by status `>= 500` to grab `req-3` and `req-5`, and follow their trace IDs to see which downstream dependency stalled.",
      ),
      pause({
        id: "obs-1",
        skillId: "sd-reliability",
        q: "An alert says error rate jumped to 20%. Which signal helps you pinpoint which service in a 5-service chain caused the failure?",
        options: [
          "A distributed trace sharing one request ID across all five services",
          "The average CPU usage of the whole cluster",
          "The total disk space on the load balancer",
        ],
        answer: 0,
        why: "A trace follows a single failing request through every hop and shows exactly which service returned the error or stalled.",
      }),
    ],
  },
};

export default lessons;
