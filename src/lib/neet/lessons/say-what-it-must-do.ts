import type { LessonBody } from "../types";
import {
  change,
  h2,
  links,
  note,
  p,
  pause,
  primer,
  program,
  run,
  table,
  ul,
  yourTurn,
} from "./blocks";

const lessons: Record<string, LessonBody> = {
  "a-requirement-that-can-fail": {
    keep: [
      "A requirement is useful when a test could prove that you missed it.",
      "Say who does what, under which conditions, and how well.",
    ],
    cards: [
      {
        q: "What makes a requirement testable?",
        a: "It names an action, a condition and a number, so a test can pass or fail.",
      },
      {
        q: "What is a quality requirement?",
        a: "One about how well the system does something, such as how fast or how often it works.",
      },
    ],
    blocks: [
      p(
        "The clinic writes down what it wants: “Booking should be fast, easy and always available.” Everyone in the room nods, and each of them has pictured something different.",
      ),
      p(
        "Ask how you could prove that sentence wrong. You cannot, so it tells nobody what to build. Now try this one: “On an ordinary phone, 95 of 100 bookings finish within 2 seconds.” You can check that in an afternoon. Here are ten test bookings, timed.",
      ),
      program(
        "check.py",
        `# Ten test bookings, in seconds.
times = [0.4, 0.5, 0.6, 0.7, 0.7, 0.8, 0.9, 1.1, 1.4, 3.8]

quick = [t for t in times if t <= 2]
share = len(quick) / len(times)

print(f"{share:.0%} took 2 seconds or less")
print("pass" if share >= 0.95 else "fail")`,
      ),
      run("python check.py", "90% took 2 seconds or less\nfail"),
      p(
        "Notice that nine quick bookings are not enough, because the target says 95%. The last one took 3.8 seconds. Suppose you look into it and make it faster.",
      ),
      change("check.py", "1.4, 3.8]", "1.4, 1.9]"),
      run("python check.py", "100% took 2 seconds or less\npass"),
      p(
        "The same program now says pass. Whoever builds the service, and whoever pays for it, can run it and agree on the answer.",
      ),
      h2("What goes into a requirement"),
      ul(
        "**Who does what.** A patient books a free slot.",
        "**Under which conditions.** On an ordinary phone, on a Monday morning.",
        "**How well.** 95 of 100 within 2 seconds.",
      ),
      p(
        "“A patient can book a slot” is about what the system does. “Within 2 seconds” is about how well it does it. The second kind is called a **quality requirement**, and those shape the design most. Almost any design can book a slot. Few can do it in 2 seconds while a thousand people are trying.",
      ),
      p(
        "Write down what you leave out as well. “Patients cannot pay online in the first version” saves more arguments than any diagram.",
      ),
      yourTurn(
        "Rewrite “the site must cope with lots of users” so that a test could fail it.",
        "One answer: “With 200 people booking at the same moment, 95 of 100 bookings finish within 2 seconds and none is lost.” Yours is fine if someone else could run the test without asking you a question.",
      ),
      pause({
        id: "requirement-can-fail-1",
        skillId: "sd-requirements",
        q: "Which of these can a test prove wrong?",
        options: [
          "The app should feel modern and responsive",
          "Search shows its first results within 1 second for 99 of 100 searches",
          "The system must be as reliable as possible",
        ],
        answer: 1,
        why: "It names an action, a time and a share of searches. The others have no point at which you could say “this failed”.",
      }),
    ],
  },

  "how-much-will-arrive": {
    keep: [
      "Write down each assumption. The arithmetic is easy; the assumptions are what people will question.",
      "Design for the busiest minutes. The average says very little.",
    ],
    cards: [
      {
        q: "How many seconds are there in a day?",
        a: "86,400. Call it 100,000 when you estimate in your head.",
      },
      {
        q: "Why is the average load a poor guide?",
        a: "Traffic comes in rushes. The clinic’s peak is more than forty times its average.",
      },
    ],
    blocks: [
      p(
        "How big a server does the booking service need? You do not know how many people will use it, so make four assumptions and say them aloud:",
      ),
      ul(
        "40 clinics, each with 100 bookings a day.",
        "20 requests for each booking: opening the page, looking at days, trying a slot.",
        "30% of the day’s requests arrive in the ten minutes after 8:00, when booking opens.",
        "500 bytes for each booking, kept for five years.",
      ),
      program(
        "estimate.py",
        `clinics = 40
bookings_per_day = clinics * 100
requests_per_day = bookings_per_day * 20

average = requests_per_day / 86_400
peak = requests_per_day * 0.30 / 600
storage = bookings_per_day * 365 * 5 * 500

print(f"bookings per day:   {bookings_per_day:,}")
print(f"average load:       {average:.1f} requests per second")
print(f"peak load:          {peak:.0f} requests per second")
print(f"five years of data: {storage / 1e9:.1f} GB")`,
      ),
      run(
        "python estimate.py",
        `bookings per day:   4,000
average load:       0.9 requests per second
peak load:          40 requests per second
five years of data: 3.6 GB`,
      ),
      p(
        "Notice the gap between the second line and the third. On average, less than one request arrives each second. At 8:05 there are forty. A server that was sized for the average would be overwhelmed every morning.",
      ),
      p(
        "Forty requests a second and 3.6 GB fit comfortably on one small server. That is worth knowing before anybody proposes ten of them. What if every clinic in the country joined?",
      ),
      change("estimate.py", "clinics = 40", "clinics = 4000"),
      run(
        "python estimate.py",
        `bookings per day:   400,000
average load:       92.6 requests per second
peak load:          4000 requests per second
five years of data: 365.0 GB`,
      ),
      p(
        "Four thousand requests a second is a different problem. Phase 4 deals with it. The data still fits on one disk, so the first thing to run out will be the time to answer, not the space.",
      ),
      h2("How exact should it be?"),
      p(
        "You only want to know which kind of problem you have. Forty requests a second or eighty makes no difference to the design. Forty or four thousand does. Round boldly, and spend your time on the assumption you trust least.",
      ),
      yourTurn(
        "With 4,000 clinics, open booking at a different time for each region so that the rush lasts two hours. Change `600` to `7_200`. What happens to the peak?",
        "It falls from 4,000 to 333 requests a second. Changing the rule for when booking opens did the work of a dozen servers.",
      ),
      pause({
        id: "how-much-will-arrive-1",
        skillId: "sd-requirements",
        q: "A ticket shop sells 86,400 tickets a day. Half of them go in the first minute after noon. How many sales per second must it handle at its busiest?",
        options: ["About 1", "About 72", "About 720"],
        answer: 2,
        why: "Half of 86,400 is 43,200 sales, spread over 60 seconds, which is 720 a second. The average of one a second would have told you nothing about noon.",
      }),
    ],
  },

  "what-the-average-hides": {
    keep: [
      "An average can describe nobody. Look at percentiles.",
      "p99 is the time that 99 of 100 requests stay under.",
    ],
    cards: [
      {
        q: "What does “p95 is 140 ms” mean?",
        a: "95 of 100 requests took 140 ms or less.",
      },
      {
        q: "A page makes 20 requests. How often does it meet one of the slowest 1%?",
        a: "About 18 times in 100. The more requests a page makes, the more the slow ones matter.",
      },
    ],
    blocks: [
      p(
        "The weekly report says a booking takes 493 milliseconds on average. Half a second sounds fine, and the clinic keeps getting complaints. Look at ten bookings one by one.",
      ),
      program(
        "average.py",
        `times = [80, 90, 90, 100, 100, 110, 110, 120, 130, 4000]

average = sum(times) / len(times)
middle = sorted(times)[len(times) // 2]

print(f"average: {average:.0f} ms")
print(f"middle:  {middle} ms")
print(f"slowest: {max(times)} ms")`,
      ),
      run("python average.py", "average: 493 ms\nmiddle:  110 ms\nslowest: 4000 ms"),
      p(
        "Notice that nobody waited 493 milliseconds. Nine people waited about a tenth of a second and one waited four seconds. The average mixed them together and described neither.",
      ),
      h2("Percentiles"),
      p(
        "Sort the times from fast to slow and walk along the line. The time you reach halfway is the **50th percentile**, or p50. The time you reach after 95 of 100 is p95. Here are a thousand requests, 30 of them slow.",
      ),
      program(
        "percentiles.py",
        `import random

random.seed(1)
times = [random.gauss(110, 15) for _ in range(970)]
times += [random.uniform(1000, 4000) for _ in range(30)]


def percentile(times, share):
    return sorted(times)[int(len(times) * share)]


for share in [0.50, 0.95, 0.99]:
    print(f"p{share * 100:.0f}: {percentile(times, share):5.0f} ms")`,
      ),
      run("python percentiles.py", "p50:   110 ms\np95:   140 ms\np99:  3280 ms"),
      p(
        "The first two lines look healthy. The third says that one person in a hundred waits more than three seconds. With 400,000 bookings a day, that is 4,000 people.",
      ),
      p(
        "It gets worse when one page makes many requests. If a page needs 20 answers before it can show anything, the chance that at least one of them is among the slowest 1% is 18%. Almost one visitor in five meets your worst case.",
      ),
      yourTurn(
        "Make only 5 of the 1,000 requests slow: change `970` to `995` and `30` to `5`. What is p99 now, and is the problem solved?",
        "p99 drops to 148 ms, which looks perfect. Five people in a thousand still wait for seconds. You would see them at p99.9, which is 3,527 ms. Choose the percentile by how many people you are willing to disappoint.",
      ),
      pause({
        id: "what-the-average-hides-1",
        skillId: "sd-requirements",
        q: "Two services both average 200 ms. The first has a p99 of 250 ms, the second a p99 of 6 seconds. What do you know?",
        options: [
          "They feel the same to the people using them",
          "One request in a hundred to the second service takes 6 seconds or more",
          "The second service is slow for everybody",
        ],
        answer: 1,
        why: "p99 says how bad the slowest hundredth is. Most requests to the second service must be quicker than 200 ms, or the average could not be the same.",
      }),
    ],
  },

  "how-much-failure-is-allowed": {
    keep: [
      "Turn “always available” into a number of minutes and agree on it.",
      "The minutes you have left are a budget. Spend them on changes, and slow down when they run out.",
    ],
    cards: [
      {
        q: "How long may a 99.9% service be down in 30 days?",
        a: "43 minutes.",
      },
      {
        q: "What is an error budget?",
        a: "The failure your target allows. While some is left you can take risks; when it is gone, work on reliability.",
      },
    ],
    blocks: [
      p(
        "“Always available” is another wish. Machines break, networks fail and people make mistakes, so every service is down sometimes. The clinic has to say how much is too much.",
      ),
      program(
        "budget.py",
        `minutes = 30 * 24 * 60

for target in [0.99, 0.999, 0.9999]:
    print(f"{target:.2%} up allows {minutes * (1 - target):5.1f} minutes down in 30 days")`,
      ),
      run(
        "python budget.py",
        `99.00% up allows 432.0 minutes down in 30 days
99.90% up allows  43.2 minutes down in 30 days
99.99% up allows   4.3 minutes down in 30 days`,
      ),
      p(
        "Notice what the small differences in the first column do to the second. 99% sounds excellent and allows more than seven hours. 99.99% allows four minutes, which is less time than most people need to wake up, find a laptop and log in. To reach it, the system has to repair itself.",
      ),
      h2("What is each minute worth?"),
      p(
        "Every extra nine costs more than the last: a second server, then a second building, then a team that takes turns at night. Ask what happens while the service is down. For the booking page, patients ring the reception as they did last year. Three quarters of an hour a month is a nuisance and no danger, so 99.9% is a sensible target. For the machine that watches somebody’s heart it would not be.",
      ),
      h2("Spend it"),
      p(
        "Those 43 minutes are called an **error budget**, and you may use them. If the month is nearly over and you have lost three minutes, release the risky change today. If you lost forty in the first week, stop adding features and find out why. The number ends an argument that teams otherwise have every month.",
      ),
      yourTurn(
        "The booking desk is only needed while the clinics are open: 22 days a month, 10 hours a day. Change the first line. How many minutes does each target allow?",
        "132, 13.2 and 1.3. The budget is smaller, but you can now repair things at night without using any of it. That is worth writing into the agreement.",
      ),
      pause({
        id: "how-much-failure-1",
        skillId: "sd-reliability",
        q: "Your target is 99.9% over 30 days. A bad release took the site down for 40 minutes yesterday, and it is the 10th of the month. What does the error budget tell you?",
        options: [
          "You have about 3 minutes left, so hold risky changes and fix the cause",
          "One bad day cannot matter, because the average is still good",
          "Raise the target to 99.99% to make up for it",
        ],
        answer: 0,
        why: "The month allows 43 minutes and 40 are gone. With twenty days to go, the careful choice is to stop taking risks until you know why the release failed.",
      }),
    ],
  },

  "numbers-worth-knowing": {
    keep: [
      "Memory is thousands of times faster than finding something on a spinning disk.",
      "Inside one building a round trip takes half a millisecond. Across the world it takes 150.",
      "You need the order of magnitude and nothing finer.",
    ],
    cards: [
      { q: "About how many bytes is 2 to the power 30?", a: "A billion, or 1 GB." },
      {
        q: "How long does it take to read 1 MB from memory, an SSD and a hard disk?",
        a: "About 0.25 ms, 1 ms and 30 ms.",
      },
      {
        q: "How long is a round trip inside one data centre, and across the world?",
        a: "About 0.5 ms and 150 ms.",
      },
    ],
    source: primer(
      "#appendix",
      "Shortened and explained in our own words. The tables are the original ones, with one ratio left out that did not add up. The program and the exercise are new.",
    ),
    blocks: [
      p(
        "Suppose somebody asks how long it takes to show 100 pictures from a disk, or how much memory a million bookings need. You can answer both in a minute if you know a few numbers by heart.",
      ),
      h2("Powers of two"),
      p(
        "Computers count in powers of two. Each step of ten is about a thousand times more, which is all you need for an estimate.",
      ),
      table(
        ["Power", "Exact value", "About", "In bytes"],
        [
          ["7", "128", "", ""],
          ["8", "256", "", ""],
          ["10", "1,024", "1 thousand", "1 KB"],
          ["16", "65,536", "", "64 KB"],
          ["20", "1,048,576", "1 million", "1 MB"],
          ["30", "1,073,741,824", "1 billion", "1 GB"],
          ["32", "4,294,967,296", "4 billion", "4 GB"],
          ["40", "1,099,511,627,776", "1 trillion", "1 TB"],
        ],
      ),
      h2("How long things take"),
      p("A nanosecond (ns) is a billionth of a second. A millisecond (ms) is a million of them."),
      table(
        ["What the computer does", "Time", "Compare"],
        [
          ["Read from the processor’s closest cache (L1)", "0.5 ns", ""],
          ["Guess wrong which way an `if` will go", "5 ns", ""],
          ["Read from the next cache (L2)", "7 ns", "14 × L1"],
          ["Lock and unlock a mutex", "25 ns", ""],
          ["Read from main memory", "100 ns", "200 × L1"],
          ["Compress 1 KB", "0.01 ms", ""],
          ["Send 1 KB over a 1 Gbps network", "0.01 ms", ""],
          ["Read 4 KB from a random place on an SSD", "0.15 ms", ""],
          ["Read 1 MB from memory", "0.25 ms", ""],
          ["Round trip inside one data centre", "0.5 ms", ""],
          ["Read 1 MB from an SSD", "1 ms", "4 × memory"],
          ["Move a hard disk’s arm to the right place", "10 ms", "20 × data centre round trip"],
          ["Read 1 MB from a 1 Gbps network", "10 ms", "10 × SSD"],
          ["Read 1 MB from a hard disk", "30 ms", "30 × SSD, 120 × memory"],
          [
            "Round trip from California to the Netherlands",
            "150 ms",
            "300 × data centre round trip",
          ],
        ],
      ),
      p("The same numbers, turned around:"),
      ul(
        "A hard disk reads 30 MB a second in a straight line.",
        "A 1 Gbps network carries 100 MB a second.",
        "An SSD reads 1 GB a second.",
        "Main memory delivers 4 GB a second.",
        "Six or seven round trips a second fit around the world, and 2,000 inside a data centre.",
      ),
      note(
        "How old are these?",
        "They were collected around 2012. Newer disks and networks are several times faster. The order has stayed the same, and so has the last line, because it depends on the speed of light.",
      ),
      h2("Use them"),
      p("A page shows 100 small pictures of a quarter of a megabyte each. Where should they live?"),
      program(
        "thumbnails.py",
        `# Milliseconds, from the table above.
DISK_SEEK, DISK_READ_MB = 10, 30
SSD_FIND, SSD_READ_MB = 0.15, 1
MEMORY_READ_MB = 0.25

pictures = 100
size = 0.25  # MB each

print(f"hard disk: {pictures * (DISK_SEEK + size * DISK_READ_MB):7,.0f} ms")
print(f"SSD:       {pictures * (SSD_FIND + size * SSD_READ_MB):7,.0f} ms")
print(f"memory:    {pictures * size * MEMORY_READ_MB:7,.0f} ms")`,
      ),
      run(
        "python thumbnails.py",
        `hard disk:   1,750 ms
SSD:            40 ms
memory:          6 ms`,
      ),
      p(
        "Notice where the first figure comes from. Of the 1,750 ms, 1,000 go into moving the arm from picture to picture. The disk spends most of its time looking for things.",
      ),
      yourTurn(
        "Someone stores all 100 pictures one after another in a single file, so the hard disk only has to find its place once. How long does it take now? A pencil is enough.",
        "10 ms to get there and 100 × 0.25 × 30 = 750 ms to read, so 760 ms in all. Keeping things together that are read together more than halves the time, on the same disk.",
      ),
      h2("Read more"),
      links(
        ["Powers of two, on Wikipedia", "https://en.wikipedia.org/wiki/Power_of_two"],
        ["Latency numbers every programmer should know", "https://gist.github.com/jboner/2841832"],
        [
          "A second version of the same list, with notes",
          "https://gist.github.com/hellerbarde/2843375",
        ],
        [
          "Jeff Dean: Designs, lessons and advice from building large distributed systems",
          "http://www.cs.cornell.edu/projects/ladis2009/talks/dean-keynote-ladis2009.pdf",
        ],
        [
          "Jeff Dean: Software engineering advice from building large-scale distributed systems",
          "https://static.googleusercontent.com/media/research.google.com/en//people/jeff/stanford-295-talk.pdf",
        ],
      ),
      pause({
        id: "numbers-worth-knowing-1",
        skillId: "sd-scale",
        q: "A page makes 10 calls, one after another, to a server on another continent. Each call takes 2 ms to compute. What should you improve first?",
        options: [
          "The 2 ms of computing",
          "The number of trips across the ocean",
          "The disk on that server",
        ],
        answer: 1,
        why: "Ten trips of 150 ms take 1.5 seconds, and all the computing together takes 20 ms. Ask for everything in one call and most of the wait disappears.",
      }),
    ],
  },

  "fast-is-not-scalable": {
    keep: [
      "Slow for one person is a performance problem. Fine for one and slow for a thousand is a scalability problem.",
      "Latency is how long one answer takes. Throughput is how many answers you give each second.",
    ],
    cards: [
      {
        q: "Performance problem or scalability problem?",
        a: "Performance: slow for a single user. Scalability: fast for one user, slow under heavy load.",
      },
      {
        q: "What is the difference between latency and throughput?",
        a: "Latency is the time one action takes. Throughput is the number of actions finished in a given time.",
      },
      {
        q: "What does it mean that a service is scalable?",
        a: "Adding resources improves its performance in proportion.",
      },
    ],
    source: primer(
      "#performance-vs-scalability",
      "Two short sections joined and rewritten, with a new program and exercise.",
    ),
    blocks: [
      p(
        "“The site is slow” can mean two very different things. Open it at three in the morning, when nobody else is there.",
      ),
      ul(
        "If it is slow even then, you have a **performance** problem. The work itself takes too long.",
        "If it is quick at night and crawls at noon, you have a **scalability** problem. The work is fine, and there is too much of it at once.",
      ),
      p(
        "The two need different cures. More servers do nothing for the first. Faster code helps the second a little and only for a while.",
      ),
      h2("What scalable means"),
      p(
        "A service is **scalable** if adding resources makes it better in proportion: twice the servers, about twice the work done. The extra work may be more requests, or larger ones, as when the data grows. In this program every server needs a tenth of a second for each answer, and they all share one database.",
      ),
      program(
        "scale.py",
        `ANSWER_TAKES = 0.1  # seconds
DATABASE_LIMIT = 30  # answers a second

for servers in [1, 2, 4, 8]:
    could_give = servers / ANSWER_TAKES
    gives = min(could_give, DATABASE_LIMIT)
    print(f"{servers} servers: {gives:.0f} answers a second")`,
      ),
      run(
        "python scale.py",
        `1 servers: 10 answers a second
2 servers: 20 answers a second
4 servers: 30 answers a second
8 servers: 30 answers a second`,
      ),
      p(
        "Notice where it stops. From one server to two the service doubles. From four to eight nothing happens, because every answer passes through the same database. Four new servers bought nothing. Before you add machines, find out what they share.",
      ),
      h2("Latency and throughput"),
      p(
        "**Latency** is the time one action takes. **Throughput** is how many actions finish in a given time. A coach carries fifty people to the airport in an hour. A motorbike takes one person there in half that time. The motorbike has the better latency, the coach has the better throughput.",
      ),
      p(
        "In the program the latency never changed: each answer took a tenth of a second with one server and with eight. Only the throughput grew. As a rule, aim for as much throughput as you can get while the latency stays acceptable.",
      ),
      p(
        "Along with availability against consistency, which comes in phase 6, these are the trade-offs behind most designs. You will rarely get one side for nothing.",
      ),
      yourTurn(
        "You speed up the code so that an answer takes 0.05 seconds. Change `ANSWER_TAKES`. How many servers do you need to reach the limit, and what is the limit now?",
        "Two servers now reach 30 answers a second, and so do four and eight. Faster code halved the number of servers you pay for. The limit is still 30, because it belongs to the database.",
      ),
      h2("Read more"),
      links(
        [
          "Werner Vogels: A word on scalability",
          "http://www.allthingsdistributed.com/2006/03/a_word_on_scalability.html",
        ],
        [
          "Scalability, availability, stability, patterns",
          "http://www.slideshare.net/jboner/scalability-availability-stability-patterns/",
        ],
        [
          "Understanding latency vs throughput",
          "https://community.cadence.com/cadence_blogs_8/b/fv/posts/understanding-latency-vs-throughput",
        ],
        ["Scalability lecture at Harvard (video)", "https://www.youtube.com/watch?v=-W9F__D3oY4"],
        [
          "Scalability for dummies, four short articles",
          "https://web.archive.org/web/20221030091841/http://www.lecloud.net/tagged/scalability/chrono",
        ],
      ),
      pause({
        id: "fast-is-not-scalable-1",
        skillId: "sd-scale",
        q: "A report takes 40 seconds to open, even for a single person at night. The team wants to add three more servers. What will that do?",
        options: [
          "The report will open in about 10 seconds",
          "The report will still take 40 seconds",
          "The report will open faster during the day only",
        ],
        answer: 1,
        why: "It is slow for one user, so it is a performance problem. More servers let more people wait 40 seconds at the same time.",
      }),
    ],
  },
};

export default lessons;
