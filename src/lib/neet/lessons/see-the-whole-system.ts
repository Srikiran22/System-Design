import type { LessonBody } from "../types";
import { change, h2, p, pause, program, run, ul, yourTurn } from "./blocks";

const lessons: Record<string, LessonBody> = {
  "look-for-the-pattern": {
    keep: [
      "One complaint is an event. Count a few and you may find a pattern.",
      "Ask what keeps producing the pattern. That is where a lasting fix goes.",
    ],
    cards: [
      {
        q: "What is the difference between an event and a pattern?",
        a: "An event happened once. A pattern keeps happening, so something keeps producing it.",
      },
      {
        q: "What is a system’s structure?",
        a: "The way its parts are connected. Structure is what produces patterns.",
      },
    ],
    blocks: [
      p(
        "A clinic gets complaints about long waits. The manager reads each one as it arrives, apologises, and moves on. Here are ten of them, each with the day and time of the visit.",
      ),
      p(
        "Every program in this course runs with Python 3 and nothing else. Save this one as `complaints.py`.",
      ),
      program(
        "complaints.py",
        `from collections import Counter

complaints = [
    "Tue 10:15", "Thu 14:40", "Tue 10:50", "Mon 09:20", "Tue 11:05",
    "Tue 10:30", "Wed 15:10", "Tue 10:45", "Fri 09:55", "Tue 11:20",
]

by_day = Counter(entry.split()[0] for entry in complaints)

for day in ["Mon", "Tue", "Wed", "Thu", "Fri"]:
    print(day, "#" * by_day[day])`,
      ),
      p(
        "Open a terminal in the folder where you saved it and run it. On a Mac or on Linux the command may be `python3`.",
      ),
      run(
        "python complaints.py",
        `Mon #
Tue ######
Wed #
Thu #
Fri #`,
      ),
      p(
        "Notice that six of the ten complaints come from a Tuesday. Read one at a time, each complaint looked like bad luck. Counted, they raise a question the manager never asked: what is different about Tuesdays?",
      ),
      h2("Events, patterns and causes"),
      p("You can look at the same morning in three ways:"),
      ul(
        "**An event.** Someone waited an hour. You can apologise for it.",
        "**A pattern.** Tuesdays are bad. You can plan around it.",
        "**A cause.** Two clinics nearby close on Tuesdays, so their patients come here. You can do something about it.",
      ),
      p(
        "The patients, the staff, the diary and the clinics nearby are connected, and what one does changes what happens to the others. Connected parts like these are called a **system**. The way they are connected is its **structure**, and structure is what keeps producing the pattern. If you deal only with the event, you will meet it again next Tuesday.",
      ),
      yourTurn(
        "Count by hour instead of by day. Take the hour from each entry with `entry.split()[1][:2]`. Which hour has the most complaints?",
        "The hour from 10:00, with four of the ten. All four are on a Tuesday, so the pattern is narrower than it looked: something goes wrong on Tuesdays between ten and eleven.",
      ),
      pause({
        id: "look-for-the-pattern-1",
        skillId: "st-stocks",
        q: "A shop’s website stops working at 9:00 on three Mondays in a row. Each time, someone restarts it and it works again. Which question helps most now?",
        options: [
          "Who could restart it faster?",
          "What happens at 9:00 on Mondays?",
          "Was last Monday’s restart done properly?",
        ],
        answer: 1,
        why: "Three stops at the same hour make a pattern. A faster restart treats each one as an accident. Finding out what happens at 9:00 on Mondays could prevent the fourth.",
      }),
    ],
  },

  "what-comes-in-what-goes-out": {
    keep: [
      "A stock is an amount that builds up. Flows fill it and drain it.",
      "A queue shrinks only while more people leave it than join it.",
    ],
    cards: [
      { q: "When does a queue get shorter?", a: "Only while more people leave it than join it." },
    ],
    blocks: [
      p(
        "On a Tuesday, 30 patients walk in during the first hour, 30 in the second, and fewer after that. The clinic’s four doctors see 5 patients an hour each, so 20 an hour between them. How long does the queue get, and when does it clear?",
      ),
      program(
        "waiting.py",
        `arrivals = [30, 30, 20, 10, 10, 10]
seen_per_hour = 20

waiting = 0
for hour, arrived in enumerate(arrivals, start=9):
    waiting = max(0, waiting + arrived - seen_per_hour)
    print(f"{hour:2}:00  {waiting:2} waiting  " + "#" * waiting)`,
      ),
      p("Each line of the output shows how many people are still waiting at the end of that hour."),
      run(
        "python waiting.py",
        ` 9:00  10 waiting  ##########
10:00  20 waiting  ####################
11:00  20 waiting  ####################
12:00  10 waiting  ##########
13:00   0 waiting
14:00   0 waiting`,
      ),
      p(
        "Notice the third line. Between 11:00 and 12:00 the rush is over, and there are still 20 people waiting. In that hour 20 arrive and 20 are seen, so the queue stays exactly as long as it was.",
      ),
      h2("Stocks and flows"),
      p(
        "The people waiting are a **stock**: an amount that builds up and drains away. Arriving and being seen are **flows**: they change the stock. Money in an account, unread email, bugs waiting to be fixed and requests waiting for a server are stocks too, and the same six lines of Python describe all of them.",
      ),
      p(
        "That leaves two ways to shorten any queue: let less in, or let more out. Try the second. One more doctor sees 5 more patients an hour.",
      ),
      change("waiting.py", "seen_per_hour = 20", "seen_per_hour = 25"),
      run(
        "python waiting.py",
        ` 9:00   5 waiting  #####
10:00  10 waiting  ##########
11:00   5 waiting  #####
12:00   0 waiting
13:00   0 waiting
14:00   0 waiting`,
      ),
      {
        t: "plot",
        title: "People waiting at the end of each hour",
        xLabel: "Hour starting",
        yLabel: "People waiting",
        x: ["9:00", "10:00", "11:00", "12:00", "13:00", "14:00"],
        lines: [
          { name: "Four doctors", values: [10, 20, 20, 10, 0, 0] },
          { name: "Five doctors", values: [5, 10, 5, 0, 0, 0] },
        ],
        alt: "With four doctors the queue climbs to 20, stays there for an hour and clears by 13:00. With five it reaches 10 and clears by 12:00.",
      },
      p(
        "A quarter more work each hour cuts the longest queue in half. A small change to a flow adds up, because it counts again every hour.",
      ),
      yourTurn(
        "One doctor is ill. Set `seen_per_hour` to 15. When does the waiting room empty?",
        "It never does. The queue reaches 35, and 20 people are still waiting after the last hour. 110 people came and only 90 could be seen.",
      ),
      pause({
        id: "what-comes-in-1",
        skillId: "st-stocks",
        q: "A team fixes 8 bugs a week, and 10 new ones are reported. The team works harder and now fixes 9 a week. What happens to the list of open bugs?",
        options: ["It gets shorter", "It stays the same", "It keeps growing, more slowly"],
        answer: 2,
        why: "10 come in and 9 go out, so the list still grows by one a week. It starts to shrink only when more bugs are fixed than reported.",
      }),
    ],
  },

  "loops-and-delays": {
    keep: [
      "A feedback loop is a chain of causes that leads back to where it started.",
      "Delay makes a loop overshoot. Shorten the delay, or react more gently.",
    ],
    cards: [
      {
        q: "Why does a balancing loop overshoot?",
        a: "A delay: you keep reacting because the last reaction has not arrived yet.",
      },
      {
        q: "Name the two kinds of feedback loop.",
        a: "Balancing, which pulls towards a target, and reinforcing, which pushes further the way it is already going.",
      },
    ],
    blocks: [
      p(
        "The manager sees the queue and calls in an extra doctor. By the time she arrives the queue has gone, so she is sent home. An hour later the room is full again.",
      ),
      p(
        "You have probably done the same thing in a shower with slow pipes. In this program you want the water at 38 degrees. Every minute you feel it and turn the tap half of the way towards 38. `delay` is the number of minutes the water spends in the pipe before it reaches you.",
      ),
      program(
        "shower.py",
        `def shower(delay, minutes=14):
    tap = water = 20
    pipe = [20] * delay
    history = []
    for _ in range(minutes):
        tap += (38 - water) * 0.5
        pipe.append(tap)
        water = pipe.pop(0)
        history.append(round(water))
    return history


print("no delay:     ", shower(delay=0))
print("3 min delay:  ", shower(delay=3))`,
      ),
      run(
        "python shower.py",
        `no delay:      [29, 34, 36, 37, 37, 38, 38, 38, 38, 38, 38, 38, 38, 38]
3 min delay:   [20, 20, 20, 29, 38, 47, 56, 60, 60, 56, 47, 36, 24, 16]`,
      ),
      {
        t: "plot",
        title: "Water temperature, minute by minute",
        xLabel: "Minute",
        yLabel: "Degrees",
        x: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14"],
        lines: [
          {
            name: "No delay",
            values: [29, 34, 36, 37, 37, 38, 38, 38, 38, 38, 38, 38, 38, 38],
          },
          {
            name: "3 minute delay",
            values: [20, 20, 20, 29, 38, 47, 56, 60, 60, 56, 47, 36, 24, 16],
          },
        ],
        mark: { value: 38, label: "38° wanted" },
        alt: "Without a delay the water climbs to 38 degrees and stays there. With a three minute delay it climbs to 60, then falls to 16.",
      },
      p(
        "Notice that both people follow the same rule. Without a delay the water settles in six minutes. With three minutes of pipe it climbs to 60 degrees and then drops to 16. The only difference is the pipe.",
      ),
      h2("Two kinds of loop"),
      p(
        "You feel the water, so you turn the tap, so the water changes, so you feel something new. A chain that leads back to its own beginning is a **feedback loop**. There are two kinds:",
      ),
      ul(
        "A **balancing loop** pulls towards a target: a thermostat, a driver keeping to a speed, a clinic calling in doctors when the queue is long.",
        "A **reinforcing loop** pushes further the way it is already going: people share a video because so many people have shared it.",
      ),
      p(
        "A balancing loop with a delay overshoots. You keep turning the tap because the last three turns have not reached you yet. If you cannot shorten the pipe, you can still turn the tap more gently.",
      ),
      change("shower.py", "(38 - water) * 0.5", "(38 - water) * 0.1"),
      run(
        "python shower.py",
        `no delay:      [22, 23, 25, 26, 27, 28, 29, 30, 31, 32, 32, 33, 33, 34]
3 min delay:   [20, 20, 20, 22, 24, 25, 27, 29, 30, 32, 33, 34, 34, 35]`,
      ),
      p(
        "It takes longer, and nobody is scalded. The clinic can do the same: wait until the queue has been long for a while, then call in one doctor and see what happens.",
      ),
      yourTurn(
        "Put the 0.5 back and set the longer delay to 1 minute. Does the water settle?",
        "Yes. It overshoots to 42 degrees, dips to 37 and settles at 38 after about eleven minutes. Cutting the delay fixed it without any change to the person at the tap.",
      ),
      pause({
        id: "loops-and-delays-1",
        skillId: "st-loops",
        q: "Sales are down, so a company cuts its prices. It takes two months before a price change shows up in the sales figures. Which mistake is the company most likely to make?",
        options: [
          "Cutting prices again next month, because nothing has changed yet",
          "Waiting two months before judging the cut",
          "Writing down the date of the cut",
        ],
        answer: 0,
        why: "Next month’s figures cannot show the first cut yet. Reacting to them means turning the tap again while the last turn is still in the pipe.",
      }),
    ],
  },

  "where-to-push": {
    keep: [
      "Compare fixes with numbers before you pay for one.",
      "Changing who knows what, and when, often beats working faster.",
    ],
    cards: [
      {
        q: "What is a leverage point?",
        a: "A place where a small change makes a large difference, such as who has which information.",
      },
    ],
    blocks: [
      p(
        "Three people have an idea about Tuesdays. One says everybody should work 10% faster. One says the clinic should hire another doctor. The receptionist says patients should be given a time, so that they stop arriving all at once.",
      ),
      p(
        "You already have the arithmetic from the last two lessons. Turn it into a function that returns the longest queue of the day, and try all three.",
      ),
      program(
        "compare.py",
        `def longest_queue(arrivals, seen_per_hour):
    waiting = longest = 0
    for arrived in arrivals:
        waiting = max(0, waiting + arrived - seen_per_hour)
        longest = max(longest, waiting)
    return longest


rush = [30, 30, 20, 10, 10, 10]
spread = [19, 19, 18, 18, 18, 18]

print("today:                 ", longest_queue(rush, 20))
print("work 10% faster:       ", longest_queue(rush, 22))
print("hire another doctor:   ", longest_queue(rush, 25))
print("give everyone a time:  ", longest_queue(spread, 20))`,
      ),
      run(
        "python compare.py",
        `today:                  20
work 10% faster:        16
hire another doctor:    10
give everyone a time:   0`,
      ),
      p(
        "Notice that both lists add up to 110 patients. The receptionist’s idea needs no extra doctor and nobody works harder, and it is the only one that clears the waiting room.",
      ),
      h2("Leverage"),
      p(
        "A place where a small change makes a large difference is called a **leverage point**. The first two ideas change a number: a bit faster, a bit more. The third changes what patients know. “Come at 10:15” gives each person a piece of information they did not have, and the whole pattern of arrivals changes with it.",
      ),
      p(
        "Donella Meadows, who studied systems for a living, listed twelve places to change one. She put numbers at the bottom. Who has which information comes higher, then the rules, and near the top the goal of the whole system. When you feel stuck, try moving up the list.",
      ),
      p(
        "The clinic decides to give everyone a time. Somebody now has to build a way to book one, and from the next phase on, that is you.",
      ),
      yourTurn(
        "Appointments are in place, and 10 extra people still walk in during the first hour. Change `spread` to `[29, 19, 18, 18, 18, 18]`. How long does the queue get?",
        "Nine people. It then takes the rest of the day to clear: 9, 8, 6, 4, 2, 0. With hardly any spare time in the schedule, one early surprise follows you all day.",
      ),
      pause({
        id: "where-to-push-1",
        skillId: "st-leverage",
        q: "A support team answers the same question forty times a week. Which change has the most leverage?",
        options: [
          "Answer it faster with a saved reply",
          "Hire one more person",
          "Put the answer on the page where people get stuck",
        ],
        answer: 2,
        why: "The first two make answering easier. The third gives people the information where they need it, so they stop having to ask.",
      }),
    ],
  },

  "where-the-problem-goes-next": {
    keep: [
      "A fix often moves the problem. Go and look where it went.",
      "Say out loud what you left outside the boundary, and who that affects.",
    ],
    cards: [
      {
        q: "What should you ask after a fix works?",
        a: "Where did the problem go? Look outside the boundary you drew.",
      },
    ],
    blocks: [
      p(
        "The clinic now gives out times over the phone. The waiting room is quiet and the manager is delighted. But everyone has to ring to get a time, and half of them ring as soon as the lines open. Two receptionists can take 20 calls an hour between them.",
      ),
      program(
        "both.py",
        `def longest_queue(arrivals, served_per_hour):
    waiting = longest = 0
    for arrived in arrivals:
        waiting = max(0, waiting + arrived - served_per_hour)
        longest = max(longest, waiting)
    return longest


patients = [19, 19, 18, 18, 18, 18]
callers = [50, 25, 15, 10, 5, 5]

print("in the waiting room:", longest_queue(patients, 20))
print("on the phone:       ", longest_queue(callers, 20))`,
      ),
      run(
        "python both.py",
        `in the waiting room: 0
on the phone:        35`,
      ),
      p(
        "Notice that the same 110 people are waiting for the same clinic. The queue moved to the phone, where nobody at the clinic can see it, and it is longer than it was on the worst Tuesday.",
      ),
      h2("Draw the line on purpose"),
      p(
        "Every system has a **boundary**: the line between what you look at and what you leave out. You need one, because otherwise you would have to study the whole world. The manager drew hers around the waiting room, and her figures were correct. They were also missing 35 people.",
      ),
      p("Three questions help you see past your own line:"),
      ul(
        "Who is affected by this and was never asked? Patients without a phone, for a start.",
        "Where does the work go when it leaves here?",
        "What would make us move the line?",
      ),
      yourTurn(
        "Suppose half of the patients book online, at any hour they like. Change `callers` to `[25, 13, 8, 5, 2, 2]`. How long is the phone queue now?",
        "Five people, and it is gone within the second hour. That is the case for booking online, and it is what you will build. Some patients have no internet, so the phone has to stay.",
      ),
      pause({
        id: "where-the-problem-goes-1",
        skillId: "st-boundaries",
        q: "A company saves money by leaving parcels at a collection point instead of at people’s doors. Its delivery costs fall. What did it leave outside the boundary?",
        options: [
          "The price of fuel for its vans",
          "The trip that every customer now has to make",
          "The number of parcels delivered",
        ],
        answer: 1,
        why: "The last part of the journey still has to be made. Customers make it now, and the company’s figures do not count it.",
      }),
    ],
  },
};

export default lessons;
