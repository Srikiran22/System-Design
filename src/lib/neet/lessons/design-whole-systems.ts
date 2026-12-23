import type { ContentSource, LessonBody } from "../types";
import {
  box,
  diagram,
  h2,
  lines,
  links,
  note,
  ol,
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

const design = (folder: string, changes: string): ContentSource =>
  primer(`/blob/master/solutions/system_design/${folder}/README.md`, changes);

const lessons: Record<string, LessonBody> = {
  "answer-a-design-question": {
    keep: [
      "Four steps: say what it must do, sketch it, go into the parts that matter, find what breaks first.",
      "Ask before you draw. The questions show more of your thinking than the boxes.",
      "Everything has a price. Name it before somebody asks.",
    ],
    cards: [
      {
        q: "What are the four steps of a design interview?",
        a: "Use cases and limits, a first sketch, the core parts in detail, then scaling what breaks first.",
      },
      {
        q: "One billion requests a month are how many a second?",
        a: "About 400, taking a month as 2.5 million seconds.",
      },
      {
        q: "Which four remedies come up most often when you scale a design?",
        a: "A load balancer, more servers side by side, caching, and splitting the database.",
      },
    ],
    source: primer(
      "#how-to-approach-a-system-design-interview-question",
      "Rewritten, with a program for quick sums and an exercise. The study plan now points to the lessons on this site.",
    ),
    blocks: [
      p(
        "“Design Twitter.” You have 45 minutes and an empty whiteboard. Nobody expects a finished system, and there is no single right answer. It is an open conversation, you are expected to lead it, and what counts is how you get from the question to a design.",
      ),
      p(
        "The same four steps help in an interview and in a meeting at work. The designs in the rest of this phase all follow them.",
      ),
      h2("1. Say what it must do"),
      p("Ask until you know what you are building, and say aloud what you assume:"),
      ul(
        "Who will use it, and what for?",
        "How many people are there?",
        "What does the system do? What goes in, and what comes out?",
        "How much data will there be? How many requests a second?",
        "How many reads are there for each write?",
      ),
      p("Write down what you will build, and also what you will leave out."),
      h2("2. Draw a first sketch"),
      p(
        "Draw the main parts and the lines between them. Say for each part why it is there. If you cannot say it, leave it out.",
      ),
      h2("3. Go into the parts that matter"),
      p(
        "Every system has two or three places where the difficulty sits. For short links these are:",
      ),
      ul(
        "How do you make a short link out of a long address? What if two come out the same?",
        "Which database, and what does the table look like?",
        "How do you get from the short link back to the long address?",
        "What do the API and the classes look like?",
      ),
      h2("4. Find what breaks first"),
      p(
        "Go back to your numbers. Which part reaches its limit first? Do you need a load balancer, more servers, a cache, or a database split in several parts? Each one solves a problem and brings a new one. Name both.",
      ),
      h2("Sums in your head"),
      p(
        "You will be asked how much traffic there is. You do not need a calculator, only one number: a month has about 2.5 million seconds.",
      ),
      program(
        "quick.py",
        `SECONDS_A_MONTH = 2_500_000  # 30 days are 2,592,000, but this is easier to divide by

for a_month in [2_500_000, 100_000_000, 1_000_000_000]:
    print(f"{a_month:13,} a month is {a_month / SECONDS_A_MONTH:3.0f} a second")`,
      ),
      run(
        "python quick.py",
        `    2,500,000 a month is   1 a second
  100,000,000 a month is  40 a second
1,000,000,000 a month is 400 a second`,
      ),
      p(
        "Notice how few that is. A hundred million a month sounds enormous, and one ordinary server can handle 40 requests a second. Remember these three lines. The powers of two and the times in [Numbers worth knowing](/learn/say-what-it-must-do/numbers-worth-knowing) are the other half.",
      ),
      h2("How to prepare"),
      p(
        "Do you need to know everything here? No. What you are asked depends on your experience, your background, the position, the company, and luck. People with more experience are expected to know more, and architects and team leads more than others. Start broad, then go deeper in a few places.",
      ),
      table(
        ["", "A few weeks", "A few months", "Longer"],
        [
          ["Aim for", "Breadth", "Breadth and some depth", "Breadth and more depth"],
          ["Phases 0 to 7 of this course", "Yes", "Yes", "Yes"],
          [
            "The engineering blog of the company",
            "A few articles",
            "A few articles",
            "A few articles",
          ],
          ["How real systems were built, in phase 10", "A few", "A few", "A few"],
          ["This page", "Yes", "Yes", "Yes"],
          ["The designs in this phase", "Some", "Many", "Most"],
          ["The designs in code, in phase 8", "Some", "Many", "Most"],
          ["More questions to try, in phase 10", "Some", "Many", "Most"],
        ],
      ),
      yourTurn(
        "Somebody asks you to design an app that helps people find a free parking space in a city. Write down five questions before you read on.",
        "For example: Does it only show free spaces, or can people pay and reserve as well? How does it learn that a space is free, by sensors or from other drivers? How many spaces and drivers are there? How old may the answer be? What happens when two drivers head for the same space? The last two decide most of the design.",
      ),
      h2("Read more"),
      links(
        [
          "How to ace a systems design interview",
          "https://web.archive.org/web/20210505130322/https://www.palantir.com/2011/10/how-to-rock-a-systems-design-interview/",
        ],
        ["The system design interview", "http://www.hiredintech.com/system-design"],
        [
          "Intro to architecture and systems design interviews (video)",
          "https://www.youtube.com/watch?v=ZgdS0EUmn70",
        ],
        [
          "A system design template",
          "https://leetcode.com/discuss/career/229177/My-System-Design-Template",
        ],
        [
          "Use back-of-the-envelope calculations to choose the best design",
          "http://highscalability.com/blog/2011/1/26/google-pro-tip-use-back-of-the-envelope-calculations-to-choo.html",
        ],
      ),
      pause({
        id: "answer-a-design-question-1",
        skillId: "sd-requirements",
        q: "The interviewer says: “Design a site for sharing photos.” What do you do first?",
        options: [
          "Draw a load balancer with several servers behind it",
          "Ask what people do with the photos, how many people there are, and what may be left out",
          "Choose the database, because everything else depends on it",
        ],
        answer: 1,
        why: "A private album for ten families and a site for a hundred million visitors are different systems. Until you know which one it is, every box you draw is a guess.",
      }),
    ],
  },

  "design-a-paste-service": {
    keep: [
      "Keep the large thing in an object store, and only the way to it in the database.",
      "Let the database refuse a link that is taken, then make another one.",
      "Counting can wait. Do it later, from the log.",
    ],
    cards: [
      {
        q: "How do you make a short link out of a hash?",
        a: "Write the hash in base 62, using digits and letters, and take seven characters.",
      },
      {
        q: "Why base 62 rather than base 64?",
        a: "Base 64 also uses + and /, which have a meaning of their own in web addresses.",
      },
      {
        q: "How many links are possible with seven characters of base 62?",
        a: "About 3.5 trillion.",
      },
      {
        q: "What is MapReduce?",
        a: "A way to spread a large sum over many machines: turn each line into a key and a value, bring equal keys together, and add them up.",
      },
    ],
    source: design(
      "pastebin",
      "Rewritten with our own drawings and programs. The short link is cut from the end of the code instead of the beginning, the text is saved before its link, and links may have no expiry.",
    ),
    blocks: [
      p(
        "Somebody pastes a piece of text and gets a short link to share. Whoever opens the link sees the text. Pastebin works like that. Bitly is nearly the same, only that it keeps a long web address instead of a text.",
      ),
      h2("1. What it must do"),
      ul(
        "Somebody enters a text and gets a short, random link. It stays for ever, unless they set a time.",
        "Somebody opens the link and sees the text. Nobody needs an account.",
        "The service counts the visits for each month and deletes what has expired.",
        "It is nearly always available.",
      ),
      p("We leave out accounts, editing, private texts and links that people choose themselves."),
      table(
        ["We assume", "Which gives"],
        [
          ["10 million people", ""],
          ["10 million new texts a month", "4 writes a second"],
          ["100 million visits a month", "40 reads a second, ten for each write"],
          [
            "1 KB of text, plus 270 bytes around it",
            "12.7 GB a month, about 450 GB in three years",
          ],
          ["Few texts are changed later", "360 million links in three years"],
        ],
      ),
      p(
        "The visits do not come evenly: a text that is shared widely gets most of them. Opening a link has to be quick. The counts may be late.",
      ),
      h2("2. A first sketch"),
      diagram({
        title: "A paste service, first version",
        alt: "The browser talks to a web server, which passes writes to a write service and reads to a read service. Both use a database for links and an object store for texts. A counting service reads the logs in the object store and writes the totals to the database.",
        nodes: [
          box("browser", "Browser", "client", [0, 0.5]),
          box("web", "Web server", "network", [1, 0.5]),
          box("write", "Write service", "service", [2, 0]),
          box("read", "Read service", "service", [2, 1]),
          box("count", "Counting", "service", [2, 2]),
          box("sql", "Database", "store", [3, 0.5]),
          box("files", "Object store", "store", [3, 1.5]),
        ],
        edges: lines(
          "browser → web",
          "web → write",
          "web → read",
          "write → sql",
          "write → files",
          "read → sql",
          "read → files",
          "count → files",
          "count → sql",
        ),
      }),
      p(
        "An **object store** keeps files under a name. Amazon S3 is one. The texts go there, and the database only holds the link and the name of the file.",
      ),
      h2("3. The parts that matter"),
      p(
        "**Making a link.** Take something that differs every time, such as the sender’s address and the time. A hash function called **MD5** turns it into a large number that looks random. Then write the number with digits and letters. That is **base 62**: ten digits, 26 small letters and 26 capitals.",
      ),
      program(
        "shorten.py",
        `from hashlib import md5

ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


def base62(number, length):
    digits = ""
    for _ in range(length):
        number, remainder = divmod(number, 62)
        digits = ALPHABET[remainder] + digits
    return digits


def short_link(address, moment):
    digest = md5(f"{address} {moment}".encode()).hexdigest()
    return base62(int(digest, 16), length=7)


print(short_link("203.0.113.7", "2026-01-12 10:00:00"))
print(short_link("203.0.113.7", "2026-01-12 10:00:01"))
print(f"{62 ** 7:,} possible links")`,
      ),
      run("python shorten.py", "klhkzBP\nA4oKznM\n3,521,614,606,208 possible links"),
      p(
        "Notice that one second changes the whole link. And 3.5 trillion is plenty for 360 million. Still, about one new link in 10,000 will be taken already by then. So check, and if it is taken, make another.",
      ),
      note(
        "The first seven characters or the last?",
        "Many descriptions, including the one this page is based on, take the first seven. That wastes most of the links. The whole number has 22 characters, and the first of them is nearly always a digit from 1 to 7, so only an eighth of all links can ever come up. The last seven are spread evenly.",
      ),
      p("**The table.** The link is the primary key, so the database itself refuses a second one:"),
      sample(
        "pastes",
        `CREATE TABLE pastes (
    link           CHAR(7)       PRIMARY KEY,
    expires_after  INTEGER,                    -- minutes; empty means never
    created_at     TIMESTAMP     NOT NULL,
    place          VARCHAR(255)  NOT NULL      -- the name of the file with the text
);
CREATE INDEX pastes_by_age ON pastes (created_at);`,
      ),
      p("**Saving a text**, step by step:"),
      ol(
        "The web server passes the request to the write service.",
        "The write service makes a link.",
        "It saves the text in the object store.",
        "It adds the row to the database. If the link is taken, it makes another and tries again.",
        "It sends the link back.",
      ),
      p(
        "The order matters. If the program stops between steps 3 and 4, a file is left over that nobody uses. The other way round, there would be a link that leads nowhere.",
      ),
      sample(
        "The API",
        `POST /api/v1/pastes          {"text": "Hello World!", "expires_after": 60}
201 Created                  {"link": "klhkzBP"}

GET /api/v1/pastes/klhkzBP
200 OK                       {"text": "Hello World!",
                              "created_at": "2026-01-12 10:00:00",
                              "expires_after": 60}`,
      ),
      p(
        "**Opening a link.** The read service looks for the link in the database, checks that it has not expired, and fetches the text. If there is no such link, it answers 404.",
      ),
      p(
        "**Counting visits.** Nobody should wait for that. The web server writes a log anyway, so count from the log later. A log that is too large for one machine is counted with **MapReduce**: many machines turn their lines into a key and a one (map), equal keys are brought together, and each group is added up (reduce).",
      ),
      program(
        "hits.py",
        `from collections import defaultdict

log = [
    "2026-01-12 10:00 /klhkzBP",
    "2026-01-12 10:01 /klhkzBP",
    "2026-01-31 23:59 /A4oKznM",
    "2026-02-01 00:00 /klhkzBP",
]


def map_line(line):
    day, _, link = line.split()
    return (day[:7], link), 1


def reduce_group(key, values):
    return *key, sum(values)


groups = defaultdict(list)
for line in log:
    key, value = map_line(line)
    groups[key].append(value)

for key in sorted(groups):
    print(*reduce_group(key, groups[key]))`,
      ),
      run("python hits.py", "2026-01 /A4oKznM 1\n2026-01 /klhkzBP 2\n2026-02 /klhkzBP 1"),
      p(
        "**Deleting.** Now and then a job goes through the table and removes what has expired, together with its file.",
      ),
      h2("4. What breaks first"),
      p(
        "Do not jump from the first drawing to the last one. Measure under load, find the slowest part, repair that one, and measure again. After a few rounds it may look like this:",
      ),
      diagram({
        title: "A paste service that has grown",
        alt: "The browser asks DNS, fetches files from a CDN and sends requests to load balancers, which spread them over web servers. Write services use the primary database and the object store. Read services use a cache, read replicas and the object store. A counting service reads the object store and writes to its own database.",
        nodes: [
          box("dns", "DNS", "network", [0, 0]),
          box("browser", "Browser", "client", [0, 1]),
          box("lb", "Load balancers", "network", [0, 2], "many"),
          box("cdn", "CDN", "cache", [1, 0]),
          box("web", "Web servers", "network", [1, 2], "many"),
          box("write", "Write service", "service", [2, 1], "many"),
          box("read", "Read service", "service", [2, 2], "many"),
          box("count", "Counting", "service", [2, 4], "many"),
          box("files", "Object store", "store", [3, 0]),
          box("primary", "Primary and standby", "store", [3, 1], "many"),
          box("replicas", "Read replicas", "store", [3, 2], "many"),
          box("cache", "Cache", "cache", [3, 3], "many"),
          box("totals", "Totals", "store", [3, 4]),
        ],
        edges: lines(
          "browser → dns",
          "browser → cdn",
          "browser → lb",
          "lb → web",
          "web → write",
          "web → read",
          "cdn → files",
          "write → files",
          "write → primary",
          "primary ⇢ replicas",
          "read → files",
          "read → replicas",
          "read → cache",
          "count → files",
          "count → totals",
        ),
      }),
      ul(
        "**Reading.** 40 visits a second are an average, and at peaks there are many more, mostly for a few popular texts. [A cache](/learn/serve-more-people/ways-to-use-a-cache) answers those. [Replicas](/learn/serve-more-people/more-than-one-database) answer the rest, as long as they are not busy copying writes.",
        "**Writing.** 4 a second are easy for one primary. If it ever becomes too much: tune the queries, split the tables, or move the links to a [key-value store](/learn/keep-the-data-right/sql-or-nosql). They are only ever looked up by their key.",
        "**Space.** 12.7 GB a month are nothing for an object store.",
        "**Counting.** Give it a database of its own that is made for large sums, a **data warehouse**. Amazon Redshift and Google BigQuery are two.",
        "**Files of the site** come from [a CDN](/learn/serve-more-people/content-delivery-networks), and [load balancers](/learn/serve-more-people/load-balancers-and-proxies) spread the requests over several servers.",
      ),
      yourTurn(
        "Your designer wants links with only four characters, because they look nicer. What do you say?",
        "62⁴ is 14,776,336. At 10 million new links a month they would be used up in about six weeks, and after one month two out of three new links would be taken already. With seven characters that will not happen in our lifetime.",
      ),
      pause({
        id: "design-a-paste-service-1",
        skillId: "sd-data",
        q: "Two people in the same office save a text in the same second. From outside, they share one address. What happens?",
        options: [
          "They get two different links, because MD5 is random",
          "The program makes the same link twice, the database refuses the second, and the program has to try again with something added",
          "Both texts are stored under one link",
        ],
        answer: 1,
        why: "A hash is not random. The same input always gives the same result. The primary key catches it. Adding a random number to the input makes it rare from the start.",
      }),
    ],
  },

  "design-a-search-cache": {
    keep: [
      "Tidy up the question first, so that equal questions look equal.",
      "Decide which machine keeps an answer by the question itself. Otherwise every machine learns the same few answers.",
      "Give each answer a lifetime. It is the simplest way to stay up to date.",
    ],
    cards: [
      {
        q: "In which three ways can a cache be spread over several machines?",
        a: "Each keeps its own, each keeps a copy of everything, or each keeps the part that the hash of the question assigns to it.",
      },
      {
        q: "What is a reverse index?",
        a: "A list for every word of the pages that contain it.",
      },
      {
        q: "What is a hot key?",
        a: "An entry that so many people ask for that the one machine holding it is overloaded.",
      },
    ],
    source: design(
      "query_cache",
      "Rewritten with our own drawings. The code of the original, an outline of an LRU cache, has its own lesson in phase 8. The program that compares two ways of spreading the cache is new.",
    ),
    blocks: [
      p(
        "A search engine answers ten billion questions a month, and many of them are the same few. Working out an answer is slow. So keep the answers to popular questions in memory.",
      ),
      h2("1. What it must do"),
      ul(
        "If the answer is in the cache, return it from there.",
        "If it is not, work it out, keep it and return it.",
        "Be available nearly always.",
      ),
      table(
        ["We assume", "Which gives"],
        [
          ["10 million people, 10 billion searches a month", "4,000 searches a second"],
          ["50 bytes for the question, 20 for a title, 200 for an extract", "270 bytes an entry"],
          ["If every search were different", "2.7 TB a month"],
        ],
      ),
      p(
        "2.7 TB do not fit into memory, and they do not need to. Searches are very uneven. What matters is that the popular ones are nearly always there. So you have to decide what to keep, and for how long.",
      ),
      h2("2. A first sketch"),
      diagram({
        title: "A cache in front of the search",
        alt: "The browser talks to a web server, which calls the query service. The query service looks in the cache. On a miss it asks the index service for matching pages and the document service for titles and extracts.",
        nodes: [
          box("browser", "Browser", "client", [0, 1]),
          box("web", "Web server", "network", [1, 1]),
          box("query", "Query service", "service", [2, 1]),
          box("cache", "Cache", "cache", [3, 0]),
          box("index", "Index service", "service", [3, 1]),
          box("docs", "Document service", "service", [3, 2]),
        ],
        edges: lines(
          "browser → web",
          "web → query",
          "query → cache: 1",
          "query → index: 2",
          "query → docs: 3",
        ),
      }),
      p(
        "The **index service** has a list for every word of the pages that contain it, called a **reverse index**. It ranks the pages and returns the best. The **document service** adds the title and a few lines of text.",
      ),
      h2("3. The parts that matter"),
      p(
        "**Tidy up the question.** “Flu  Symptoms” and “flu symptoms” should be one entry, not two. Before looking anything up, the query service removes markup, splits the text into words, corrects typing mistakes, makes everything lower case, and turns the words into a search with AND and OR.",
      ),
      p(
        "**What to throw out.** When the cache is full, the entry that has gone unused the longest makes room. You built this in [Design an LRU cache](/learn/design-in-code/design-an-lru-cache): a dictionary finds the entry, a linked list keeps the order.",
      ),
      p(
        "**When an answer is out of date.** Answers change when a page changes, when one appears or disappears, or when the ranking changes. You could try to find every entry that is affected. It is far simpler to give each entry a lifetime. When it has passed, the answer is worked out again. That is the [cache-aside](/learn/serve-more-people/ways-to-use-a-cache) you know.",
      ),
      h2("4. What breaks first"),
      p(
        "One machine has too little memory, and 4,000 questions a second are a lot for it. So take several. How do you share out the answers?",
      ),
      ul(
        "**Each machine has its own cache.** This is simple. But each question lands on any machine, and has to be learned by all of them.",
        "**Each machine has a copy of everything.** This is simple too, and wastes most of the memory.",
        "**Each question belongs to one machine**, chosen by its hash. This takes a little more work.",
      ),
      program(
        "machines.py",
        `import random
from collections import OrderedDict

MACHINES = 4
ROOM = 1_000  # answers each machine can keep


def hit_rate(choose_machine, queries):
    caches = [OrderedDict() for _ in range(MACHINES)]
    hits = 0
    for query in queries:
        cache = caches[choose_machine(query)]
        if query in cache:
            hits += 1
            cache.move_to_end(query)  # just used, so it goes last
        else:
            cache[query] = "results"
            if len(cache) > ROOM:
                cache.popitem(last=False)  # throw out the least recently used
    return hits / len(queries)


random.seed(4)
popularity = [1 / rank for rank in range(1, 50_001)]
queries = random.choices(range(50_000), weights=popularity, k=200_000)

print(f"any machine:    {hit_rate(lambda q: random.randrange(MACHINES), queries):.0%}")
print(f"by the query:   {hit_rate(lambda q: q % MACHINES, queries):.0%}")`,
      ),
      run("python machines.py", "any machine:    55%\nby the query:   69%"),
      p(
        "Notice the first line. If you run the program with one machine instead of four, it also says 55%. Three more machines, and nothing gained, because all four keep the same popular answers. When each question has its own machine, the four together remember four times as much.",
      ),
      p(
        "One more thing: if you use the remainder as this program does, adding a machine moves nearly every entry. [Split the data](/learn/serve-more-people/split-the-data) shows a better rule.",
      ),
      diagram({
        title: "The search with everything doubled",
        alt: "The browser asks DNS and sends requests to load balancers, which spread them over web servers. These call several query services, which use a cache spread over several machines, several index services and several document services.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("dns", "DNS", "network", [1, 0]),
          box("lb", "Load balancers", "network", [0, 1], "many"),
          box("web", "Web servers", "network", [1, 1], "many"),
          box("query", "Query service", "service", [2, 1], "many"),
          box("cache", "Cache", "cache", [3, 0], "many"),
          box("index", "Index service", "service", [3, 1], "many"),
          box("docs", "Document service", "service", [3, 2], "many"),
        ],
        edges: lines(
          "browser → dns",
          "browser → lb",
          "lb → web",
          "web → query",
          "query → cache",
          "query → index",
          "query → docs",
        ),
      }),
      yourTurn(
        "Set `ROOM` to 4,000. What do you expect for each of the two lines?",
        "68% and 83%. Look at the pairs: with separate caches you need 4,000 places on each machine to reach what you had before with 1,000 and a better rule.",
      ),
      pause({
        id: "design-a-search-cache-1",
        skillId: "sd-scale",
        q: "Each question belongs to one machine. Tonight half the world searches for the same football match. What happens?",
        options: [
          "The load is spread evenly, because the hash is random",
          "All these searches hit the one machine that holds the answer. Keep copies of the hottest entries on several machines",
          "The entry is thrown out, because it is asked for too often",
        ],
        answer: 1,
        why: "The hash spreads questions, not people. One very popular question is a hot key. For the few hottest entries it is worth keeping several copies.",
      }),
    ],
  },

  "design-a-sales-ranking": {
    keep: [
      "Work out the ranking once an hour in the background, and serve everybody from the result.",
      "To sort by count, make the count a part of the key.",
    ],
    cards: [
      {
        q: "In which two steps is a ranking worked out with MapReduce?",
        a: "First add up the sales of each product in each category. Then sort by category and count.",
      },
      {
        q: "Why not count when somebody opens the page?",
        a: "Every visit would read a week of sales. Worked out once an hour, the result serves everybody.",
      },
    ],
    source: design(
      "sales_rank",
      "Rewritten with our own drawings. The program now runs, leaves out old sales, and sorts the best sellers to the top. The ranking service writes to the primary database, where the drawing in the original shows the replicas.",
    ),
    blocks: [
      p(
        "Amazon shows the best-selling products of each category. A billion sales a month have to be counted for it, and the lists are opened a hundred times as often.",
      ),
      h2("1. What it must do"),
      ul(
        "Work out the most popular products of the past week for each category.",
        "Show them.",
        "Be available nearly always.",
      ),
      p("The rest of the shop is left out."),
      table(
        ["We assume", "Which gives"],
        [
          ["1 billion sales a month", "400 a second"],
          ["100 billion page views a month", "40,000 a second, a hundred for each sale"],
          [
            "Time 5 bytes, product 8, category 4, seller 8, buyer 8, quantity 4, price 5",
            "About 40 bytes a sale: 40 GB a month, 1.44 TB in three years",
          ],
          ["10 million products in 1,000 categories", "1,000 lists to work out"],
        ],
      ),
      p(
        "A product can be in several categories and stays in them. Categories have no sub-categories. The lists are renewed every hour, for popular products perhaps more often.",
      ),
      h2("2. A first sketch"),
      diagram({
        title: "Sales in, rankings out",
        alt: "The browser talks to a web server, which passes sales to the sales service and page views to the read service. The sales service writes to the database and puts a log into the object store. The ranking service reads the log and writes the ranking into the database, where the read service finds it.",
        nodes: [
          box("browser", "Browser", "client", [0, 0.5]),
          box("web", "Web server", "network", [1, 0.5]),
          box("sales", "Sales service", "service", [2, 0]),
          box("read", "Read service", "service", [2, 1]),
          box("rank", "Ranking service", "service", [2, 2]),
          box("files", "Object store", "store", [3, 0]),
          box("sql", "Database", "store", [3, 1]),
        ],
        edges: lines(
          "browser → web",
          "web → sales",
          "web → read",
          "sales → files",
          "sales → sql",
          "read → sql",
          "rank → files",
          "rank → sql",
        ),
      }),
      h2("3. The parts that matter"),
      p("The sales service writes every sale into a log, one line each:"),
      sample(
        "The log",
        `time   product    category    quantity  price   seller  buyer
t1     product1   category1          2  20.00        1      1
t2     product1   category2          2  20.00        2      2
t2     product1   category2          1  10.00        2      3
t3     product2   category1          3   7.00        3      4`,
      ),
      p(
        "The ranking takes two steps of [MapReduce](/learn/design-whole-systems/design-a-paste-service). The first adds up the sales of each product in each category. The second sorts them.",
      ),
      program(
        "rank.py",
        `from collections import defaultdict

sales = [  # day, category, product, quantity
    ("2026-01-02", "books", "atlas", 90),
    ("2026-01-06", "toys", "robot", 2),
    ("2026-01-07", "books", "robot", 2),
    ("2026-01-07", "books", "robot", 1),
    ("2026-01-08", "toys", "kite", 3),
    ("2026-01-09", "books", "atlas", 7),
    ("2026-01-10", "toys", "ball", 1),
]
a_week_ago = "2026-01-05"

# Step 1: add up the quantity of each product in each category.
sold = defaultdict(int)
for day, category, product, quantity in sales:
    if day >= a_week_ago:
        sold[category, product] += quantity

# Step 2: put the count into the sort key, so that sorting does the ranking.
ranked = sorted(sold.items(), key=lambda item: (item[0][0], -item[1]))

for (category, product), total in ranked:
    print(f"{category:6} {total}  {product}")`,
      ),
      run(
        "python rank.py",
        `books  7  atlas
books  3  robot
toys   3  kite
toys   2  robot
toys   1  ball`,
      ),
      p(
        "Notice the robot. It is in both categories, and each counts its own sales. The 90 atlases of last week are gone, because only the past seven days count.",
      ),
      p(
        "Why put the count into the key? Sorting is what MapReduce does best. It already sorts all keys in order to bring equal ones together, over any number of machines. If the count is part of the key, the ranking comes for free.",
      ),
      p("The result goes into a small table:"),
      sample(
        "sales_rank",
        `CREATE TABLE sales_rank (
    id           INTEGER  PRIMARY KEY,
    category_id  INTEGER  NOT NULL REFERENCES categories (id),
    total_sold   INTEGER  NOT NULL,
    product_id   INTEGER  NOT NULL REFERENCES products (id)
);
CREATE INDEX best_of_category ON sales_rank (category_id, total_sold);`,
      ),
      p(
        "The page asks for one category, largest count first, and [the index](/learn/keep-the-data-right/find-it-fast) is made for exactly that question.",
      ),
      sample(
        "The API",
        `GET /api/v1/popular?category_id=1234

[
  {"product_id": 50,  "total_sold": 100000},
  {"product_id": 200, "total_sold": 90000},
  {"product_id": 3,   "total_sold": 80000}
]`,
      ),
      h2("4. What breaks first"),
      diagram({
        title: "The ranking with more visitors",
        alt: "The browser asks DNS, fetches files from a CDN and sends requests to load balancers and web servers. The sales service writes to the primary database and the object store. The read service uses a cache, replicas and the object store. The ranking service reads the object store and writes to the primary.",
        nodes: [
          box("dns", "DNS", "network", [0, 0]),
          box("browser", "Browser", "client", [0, 1]),
          box("lb", "Load balancers", "network", [0, 2], "many"),
          box("cdn", "CDN", "cache", [1, 0]),
          box("web", "Web servers", "network", [1, 2], "many"),
          box("sales", "Sales service", "service", [2, 1], "many"),
          box("read", "Read service", "service", [2, 2], "many"),
          box("rank", "Ranking service", "service", [2, 3], "many"),
          box("files", "Object store", "store", [3, 0]),
          box("primary", "Primary and standby", "store", [3, 1], "many"),
          box("replicas", "Read replicas", "store", [3, 2], "many"),
          box("cache", "Cache", "cache", [3, 3], "many"),
        ],
        edges: lines(
          "browser → dns",
          "browser → cdn",
          "browser → lb",
          "lb → web",
          "web → sales",
          "web → read",
          "cdn → files",
          "sales → files",
          "sales → primary",
          "primary ⇢ replicas",
          "read → files",
          "read → replicas",
          "read → cache",
          "rank → files",
          "rank → primary",
        ),
      }),
      ul(
        "**Reading.** 40,000 views a second are too many for replicas alone. But there are only 1,000 lists, and they change once an hour. A cache holds them all.",
        "**Writing.** 400 sales a second on average, and more at peaks, may be too much for one primary. Then split by subject or by key, or move part of the data to [another kind of database](/learn/keep-the-data-right/sql-or-nosql).",
        "**Space.** Keep the last weeks in the database, and the rest in a data warehouse or the object store. 40 GB a month are no trouble there.",
      ),
      yourTurn(
        "A colleague wants to leave out the ranking service: “One SQL query with GROUP BY does the same, whenever somebody opens the page.” What do you say?",
        "The query is right, and it would have to read a week of sales, about 230 million rows, for each of 40,000 views a second. Run the same query once an hour, save the result, and everybody is happy. That is all the ranking service does.",
      ),
      pause({
        id: "design-a-sales-ranking-1",
        skillId: "sd-scale",
        q: "The lists may be an hour old. Which part of the design depends on this permission?",
        options: [
          "The log, because it has to be written every hour",
          "Nearly all of it: counting in the background, a small table of results, and a cache that serves everybody",
          "None, because users would not notice either way",
        ],
        answer: 1,
        why: "If the ranking had to be right to the second, every sale would have to change it, and no copy could be kept. It is always worth asking how old an answer may be.",
      }),
    ],
  },

  "design-a-friend-finder": {
    keep: [
      "Look at everybody one step away, then two steps, and stop when you meet the goal. That finds the shortest chain.",
      "Ask each server once for many people, not once for each person.",
      "Search from both ends. Two short searches look at far fewer people than a long one.",
    ],
    cards: [
      {
        q: "Which search finds the shortest path when all steps count the same?",
        a: "Breadth-first search: everybody one step away, then two, and so on.",
      },
      {
        q: "Why does it pay to search from both ends?",
        a: "The number of people grows with each step. Two searches of two steps see far fewer than one of four.",
      },
      {
        q: "What does a lookup service do in a sharded system?",
        a: "It knows which server holds which person.",
      },
    ],
    source: design(
      "social_graph",
      "Rewritten with our own drawings. The programs are new and run; the second one measures two of the improvements that the original only lists.",
    ),
    blocks: [
      p(
        "“You both know Ravi.” A social network can show how you are connected to somebody: the shortest chain of friends between the two of you. With a hundred million people, that takes some thought.",
      ),
      h2("1. What it must do"),
      ul(
        "Somebody searches for a person and sees the shortest chain of friends to them.",
        "It is nearly always available.",
      ),
      table(
        ["We assume", "Which gives"],
        [
          ["100 million people with 50 friends each", "5 billion entries of “A knows B”"],
          ["1 billion searches a month", "400 a second"],
        ],
      ),
      p(
        "All friendships count the same. Some searches are popular, others are made once. The data does not fit on one machine. A **graph database** such as Neo4j is made for this, but the question asks us to do without, so that we see how it works.",
      ),
      h2("2. A first sketch"),
      diagram({
        title: "People spread over many servers",
        alt: "The browser talks to a web server, which calls the search service. The search service calls the graph service. The graph service asks the lookup service where a person lives, and then fetches the person from one of the person servers.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("web", "Web server", "network", [0, 1]),
          box("search", "Search service", "service", [1, 1]),
          box("graph", "Graph service", "service", [2, 1]),
          box("lookup", "Lookup service", "service", [3, 0]),
          box("person", "Person servers", "store", [3, 1], "many"),
        ],
        edges: lines(
          "browser → web",
          "web → search",
          "search → graph",
          "graph → lookup",
          "graph → person",
        ),
      }),
      h2("3. The parts that matter"),
      p(
        "**On one machine** this is a well-known problem. Look at all friends of Asha, then at all friends of those friends, and so on. Remember through whom you reached each person. As soon as the goal turns up, walk back. This is **breadth-first search**.",
      ),
      program(
        "friends.py",
        `from collections import deque

friends = {
    "Asha": ["Ravi", "Meera"],
    "Ravi": ["Asha", "Khan"],
    "Meera": ["Asha", "Iyer"],
    "Khan": ["Ravi", "Rao"],
    "Iyer": ["Meera", "Rao"],
    "Rao": ["Khan", "Iyer"],
}


def shortest_path(start, goal):
    came_from = {start: None}
    queue = deque([start])
    while queue and goal not in came_from:
        person = queue.popleft()
        for friend in friends[person]:
            if friend not in came_from:
                came_from[friend] = person
                queue.append(friend)
    path = []
    person = goal if goal in came_from else None
    while person is not None:
        path.append(person)
        person = came_from[person]
    return path[::-1]


print(" -> ".join(shortest_path("Asha", "Rao")))`,
      ),
      run("python friends.py", "Asha -> Ravi -> Khan -> Rao"),
      p(
        "The way over Meera and Iyer is just as short. The program finds one of the shortest chains, not all of them.",
      ),
      p(
        "**On many machines** each person lives on one **person server**, and a **lookup service** knows which. Now every step of the search costs a call over the network. If you ask for one person at a time, you make thousands of calls. Two ideas help. Ask each server once for everybody you need from it. And start from both ends at the same time.",
      ),
      program(
        "servers.py",
        `import random

PEOPLE, SERVERS = 100_000, 20

random.seed(1)
friends = {person: set() for person in range(PEOPLE)}
for person in friends:
    for other in random.sample(range(PEOPLE), 5):
        friends[person].add(other)
        friends[other].add(person)


def step(edge, seen):
    """Everyone who knows somebody on the edge and has not been seen yet."""
    following = {friend for person in edge for friend in friends[person]} - seen
    seen |= following
    return following


def calls(edge):
    """One call to each server that holds somebody on the edge."""
    return len({person % SERVERS for person in edge})


def from_one_end(start, goal):
    edge, seen = {start}, {start}
    people = batches = 0
    while goal not in seen:
        people += len(edge)
        batches += calls(edge)
        edge = step(edge, seen)
    return people, batches


def from_both_ends(start, goal):
    edges, seen = [{start}, {goal}], [{start}, {goal}]
    people = batches = 0
    while not seen[0] & seen[1]:
        side = 0 if len(edges[0]) <= len(edges[1]) else 1
        people += len(edges[side])
        batches += calls(edges[side])
        edges[side] = step(edges[side], seen[side])
    return people, batches


for search in [from_one_end, from_both_ends]:
    people, batches = search(0, PEOPLE - 1)
    print(f"{search.__name__}: {people:,} people looked up, {batches} calls in batches")`,
      ),
      run(
        "python servers.py",
        `from_one_end: 7,775 people looked up, 67 calls in batches
from_both_ends: 102 people looked up, 36 calls in batches`,
      ),
      p(
        "Notice both savings. Asking in batches turns 7,775 calls into 67. Starting from both ends looks at 102 people instead of 7,775. The two circles of friends stay small until they touch.",
      ),
      sample(
        "The API",
        `GET /api/v1/friend_search?person_id=1234

[
  {"person_id": 100,  "name": "Asha", "link": "https://social.example/asha"},
  {"person_id": 53,   "name": "Ravi", "link": "https://social.example/ravi"},
  {"person_id": 1234, "name": "Khan", "link": "https://social.example/khan"}
]`,
      ),
      h2("4. What breaks first"),
      diagram({
        title: "The friend finder with a cache",
        alt: "The browser asks DNS and sends requests to load balancers, which spread them over web servers. These call several search services, which use a cache and call several graph services. The graph services use the cache, several lookup services and several person servers.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("dns", "DNS", "network", [1, 0]),
          box("lb", "Load balancers", "network", [0, 1], "many"),
          box("web", "Web servers", "network", [0, 2], "many"),
          box("search", "Search service", "service", [1, 2], "many"),
          box("graph", "Graph service", "service", [2, 2], "many"),
          box("cache", "Cache", "cache", [2, 3], "many"),
          box("lookup", "Lookup service", "service", [3, 1], "many"),
          box("person", "Person servers", "store", [3, 2], "many"),
        ],
        edges: lines(
          "browser → dns",
          "browser → lb",
          "lb → web",
          "web → search",
          "search → graph",
          "search → cache",
          "graph → cache",
          "graph → lookup",
          "graph → person",
        ),
      }),
      p("Every search reads many people, so save as many of these reads as you can:"),
      ul(
        "Keep people in a cache, above all those with many friends. They turn up in most searches.",
        "Keep finished searches as well, or parts of them. Work out the popular ones in advance, at night, and store them in a key-value store.",
        "Put people who live near each other on the same server. Friends often do, so each call brings back more of them.",
        "Go to people with many friends first. They are more likely to lead to the goal.",
        "Set a limit on time or steps, and ask whether to go on.",
      ),
      yourTurn(
        "Everybody has 50 friends, and the chain between two people is four steps long. About how many people does a search see from one end, and how many from both ends?",
        "From one end 50 × 50 × 50 × 50, which is 6,250,000. From both ends two steps each: 2 × 50 × 50, which is 5,000. In real life friends know each other, so both numbers are smaller, but the gap remains.",
      ),
      pause({
        id: "design-a-friend-finder-1",
        skillId: "sd-data",
        q: "Why not follow one friend after another as far as possible, and only then come back for the others?",
        options: [
          "It would need more memory",
          "The first chain you find that way may be long, and you would not know whether a shorter one exists",
          "It would never find the goal",
        ],
        answer: 1,
        why: "Going deep first finds some chain. Going step by step in all directions finds a shortest one, because everybody at two steps is checked before anybody at three.",
      }),
    ],
  },

  "design-a-timeline": {
    keep: [
      "Copy each post to its followers when it is written, so that reading is one quick look.",
      "For people with millions of followers, do it the other way round: look their posts up when somebody reads.",
      "Keep numbers in the timelines, not texts, and only for people who are active.",
    ],
    cards: [
      {
        q: "What is fan-out?",
        a: "Delivering one post to the timelines of all followers.",
      },
      {
        q: "Why is fan-out done in memory and not in a relational database?",
        a: "60,000 entries a second are too many for one. A list in memory takes them easily.",
      },
      {
        q: "How do you handle an author with millions of followers?",
        a: "Do not copy the posts. Fetch them when a follower reads, and merge them into the timeline.",
      },
      {
        q: "What is scatter and gather?",
        a: "Asking all servers of a cluster the same question at once, and merging their answers.",
      },
    ],
    source: design(
      "twitter",
      "Rewritten with our own drawings. The two programs, which show the cost of famous authors and the way around it, are new.",
    ),
    blocks: [
      p(
        "You open the app and see the newest posts of everybody you follow. It looks like a simple question to a database. With a hundred million people it is one of the best-known design questions there is. The feed of Facebook and its search are close relatives.",
      ),
      h2("1. What it must do"),
      ul(
        "Somebody writes a post. It reaches the followers, with a notification or an email.",
        "Somebody looks at the posts of one person, the **user timeline**.",
        "Somebody looks at the newest posts of everybody they follow, the **home timeline**.",
        "Somebody searches for words.",
        "All of it is nearly always available.",
      ),
      p(
        "We leave out statistics, the stream of all posts for other companies, and the settings for hiding replies and reposts.",
      ),
      table(
        ["We assume", "Which gives"],
        [
          ["500 million posts a day from 100 million active people", "6,000 posts a second"],
          ["Each reaches 10 people on average", "60,000 deliveries a second"],
          ["250 billion reads a month", "100,000 reads a second"],
          ["10 billion searches a month", "4,000 searches a second"],
          [
            "About 10 KB a post, nearly all of it pictures",
            "150 TB a month, 5.4 PB in three years",
          ],
        ],
      ),
      p(
        "Writing, reading and searching should all be quick. There is far more reading than writing.",
      ),
      h2("2. A first sketch"),
      diagram({
        title: "Three paths: read, write and search",
        alt: "The browser talks to a web server, which calls a read, a write and a search service. The read service uses the database and the timeline service, which takes numbers from the cache and details from the post service and the user service. The write service uses the database and the fan-out service, which asks the follower service, fills the cache, and informs the search index, the notification service and the object store. The search service asks the search index.",
        nodes: [
          box("browser", "Browser", "client", [0, 1]),
          box("web", "Web server", "network", [0, 2]),
          box("read", "Read service", "service", [1, 1]),
          box("write", "Write service", "service", [1, 2]),
          box("search", "Search service", "service", [1, 5]),
          box("timeline", "Timeline service", "service", [2, 0]),
          box("sql", "Database", "store", [2, 1.5]),
          box("fan", "Fan-out service", "service", [2, 3]),
          box("files", "Object store", "store", [2, 4]),
          box("posts", "Post service", "service", [3, 0]),
          box("users", "User service", "service", [3, 1]),
          box("cache", "Cache with timelines", "cache", [3, 2]),
          box("followers", "Follower service", "service", [3, 3]),
          box("notify", "Notification service", "service", [3, 4]),
          box("index", "Search index", "store", [3, 5]),
        ],
        edges: lines(
          "browser → web",
          "web → read",
          "web → write",
          "web → search",
          "read → timeline",
          "read → sql",
          "write → sql",
          "write → fan",
          "timeline → posts",
          "timeline → users",
          "timeline → cache",
          "fan → cache",
          "fan → followers",
          "fan → notify",
          "fan → index",
          "fan → files",
          "search → index",
        ),
      }),
      h2("3. The parts that matter"),
      p("**Writing a post.**"),
      ol(
        "The write service saves the post in the database. That is the user timeline.",
        "It hands the post to the **fan-out** service, which gets the list of followers from the follower service.",
        "For each follower it adds the number of the post to their home timeline in memory. A thousand followers mean a thousand entries.",
        "It passes the post on to the search index, pictures to the object store, and notifications to a queue.",
      ),
      p(
        "60,000 entries a second would overwhelm a relational database. A list in memory, for example in Redis, takes them easily. Each entry is tiny, because it holds only numbers:",
      ),
      sample(
        "A home timeline in memory",
        `       newest                                                      oldest
| post     author   flags  | post     author   flags  | post     author   flags  |
| 8 bytes  8 bytes  1 byte | 8 bytes  8 bytes  1 byte | 8 bytes  8 bytes  1 byte |`,
      ),
      p(
        "**Reading the home timeline.** The timeline service takes the list from memory, which is one quick step. Then it gets the texts from the post service and the names from the user service, each with one call for all of them. The user timeline comes from the database.",
      ),
      p(
        "**Searching.** The question is [tidied up](/learn/design-whole-systems/design-a-search-cache) as in the last design. Then the search service asks all servers of the index at once and merges what they return, sorted by rank. That is called **scatter and gather**. Lucene is a well-known program for such an index.",
      ),
      sample(
        "The API",
        `POST /api/v1/posts              {"text": "Hello world!", "media_ids": ["ABC987"]}
201 Created                     {"post_id": "987", "user_id": "123", …}

GET /api/v1/home_timeline       [{"user_id": "456", "post_id": "123", "text": "…"}, …]
GET /api/v1/search?query=hello+world`,
      ),
      h2("4. What breaks first"),
      p(
        "On average a post goes to ten people. Averages hide the trouble. Asha has 200 followers. The film star has thirty million.",
      ),
      program(
        "timeline.py",
        `followers = {"Asha": 200, "Ravi": 350, "Star": 30_000_000}
posts_a_day = {"Asha": 5, "Ravi": 2, "Star": 10}
MANY = 1_000_000

copies = {who: followers[who] * posts_a_day[who] for who in followers}
for who, number in copies.items():
    print(f"{who}: {number:>11,} timeline entries written a day")

everyone = sum(copies.values())
without_stars = sum(n for who, n in copies.items() if followers[who] < MANY)
print(f"copy for everyone:     {everyone:>11,}")
print(f"look up stars on read: {without_stars:>11,}")`,
      ),
      run(
        "python timeline.py",
        `Asha:       1,000 timeline entries written a day
Ravi:         700 timeline entries written a day
Star: 300,000,000 timeline entries written a day
copy for everyone:     300,001,700
look up stars on read:       1,700`,
      ),
      p(
        "Notice that one person causes nearly all the work. At 60,000 entries a second, one post by the star takes more than eight minutes to reach everybody. Meanwhile a reply can arrive before the post it answers, unless you sort by time when somebody reads.",
      ),
      p(
        "So treat stars differently. Do not copy their posts. When somebody opens the app, take the prepared timeline, fetch the newest posts of the few stars they follow, and merge the two.",
      ),
      program(
        "fanout.py",
        `from collections import defaultdict, deque
from heapq import merge

STARS = {"Star"}
followers = {"Asha": ["Meera"], "Ravi": ["Meera", "Asha"], "Star": ["Meera", "Asha", "Ravi"]}
following = {"Meera": ["Asha", "Ravi", "Star"], "Asha": ["Ravi", "Star"], "Ravi": ["Star"]}

own_posts = defaultdict(list)  # everyone's own posts, in a database
timelines = defaultdict(lambda: deque(maxlen=800))  # in memory, newest last
copied = 0


def post(moment, who, text):
    global copied
    own_posts[who].append((moment, who, text))
    if who not in STARS:
        for follower in followers[who]:
            timelines[follower].append((moment, who, text))
            copied += 1


def read(who):
    stars = [own_posts[star] for star in following[who] if star in STARS]
    return [f"{author}: {text}" for _, author, text in merge(timelines[who], *stars)]


post(1, "Asha", "Good morning")
post(2, "Star", "New film today")
post(3, "Ravi", "It is raining")

print(read("Meera"))
print(copied, "copies written")`,
      ),
      run(
        "python fanout.py",
        `['Asha: Good morning', 'Star: New film today', 'Ravi: It is raining']
3 copies written`,
      ),
      diagram({
        title: "The same three paths with more machines",
        alt: "As in the first drawing, with several machines for every service. The browser also asks DNS and fetches pictures from a CDN, which gets them from the object store. Load balancers stand in front of the web servers. The database is now a primary for writing and replicas for reading.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("dns", "DNS", "network", [1, 0]),
          box("lb", "Load balancers", "network", [0, 1], "many"),
          box("web", "Web servers", "network", [0, 2], "many"),
          box("read", "Read service", "service", [1, 1], "many"),
          box("write", "Write service", "service", [1, 2], "many"),
          box("cdn", "CDN", "cache", [1, 4]),
          box("search", "Search service", "service", [1, 5], "many"),
          box("timeline", "Timeline service", "service", [2, 0], "many"),
          box("replicas", "Read replicas", "store", [2, 1], "many"),
          box("primary", "Primary and standby", "store", [2, 2], "many"),
          box("fan", "Fan-out service", "service", [2, 3], "many"),
          box("files", "Object store", "store", [2, 4]),
          box("posts", "Post service", "service", [3, 0], "many"),
          box("users", "User service", "service", [3, 1], "many"),
          box("cache", "Cache with timelines", "cache", [3, 2], "many"),
          box("followers", "Follower service", "service", [3, 3], "many"),
          box("notify", "Notification service", "service", [3, 4], "many"),
          box("index", "Search index", "store", [3, 5], "many"),
        ],
        edges: lines(
          "browser → dns",
          "browser → lb",
          "browser → cdn",
          "lb → web",
          "web → read",
          "web → write",
          "web → search",
          "read → timeline",
          "read → replicas",
          "write → primary",
          "primary ⇢ replicas",
          "write → fan",
          "timeline → posts",
          "timeline → users",
          "timeline → cache",
          "fan → cache",
          "fan → followers",
          "fan → notify",
          "fan → index",
          "fan → files",
          "cdn → files",
          "search → index",
        ),
      }),
      p("More ways to save memory and work:"),
      ul(
        "Keep only a few hundred posts for each timeline. Hardly anybody scrolls further.",
        "Keep timelines only for people who were active in the past 30 days. If somebody comes back after a year, rebuild theirs from the database: ask whom they follow and collect the posts.",
        "Keep one month of posts in the post service, and only active people in the user service.",
        "The search index has to be in memory to answer quickly.",
        "Replicas alone will not carry what the cache misses, and one primary will not take 6,000 posts a second. [Split the database](/learn/serve-more-people/more-than-one-database), or move part of it to a [NoSQL store](/learn/keep-the-data-right/sql-or-nosql).",
      ),
      yourTurn(
        "In `fanout.py`, make `STARS` an empty set: `STARS = set()`. What changes in the output, and what stays?",
        "The timeline is exactly the same, and 6 copies are written instead of 3. The reader cannot tell which way was used. That lets you change the limit at any time.",
      ),
      pause({
        id: "design-a-timeline-1",
        skillId: "sd-trade-studies",
        q: "From how many followers on should an author be treated as a star?",
        options: [
          "From one million, because that is a round number",
          "From the point where writing the copies costs more than looking the posts up when people read, which has to be measured",
          "Always, because then nothing has to be copied",
        ],
        answer: 1,
        why: "Copying costs work for every follower, even those who never look. Looking up costs work for every reader. Where the two meet depends on how many followers read, so measure it.",
      }),
    ],
  },

  "design-a-web-crawler": {
    keep: [
      "Remember what you have queued, and what you have read. Without both, a crawler walks in circles.",
      "The same page can have many addresses. Compare the content as well.",
      "Set a limit for every site. Some have no end.",
    ],
    cards: [
      {
        q: "How does a crawler recognise a page it has already read under another address?",
        a: "It compares a signature of the content, or measures how similar the words are.",
      },
      {
        q: "What does the Jaccard index measure?",
        a: "How similar two sets are: what they have in common, divided by everything that is in either.",
      },
      {
        q: "What is robots.txt for?",
        a: "It tells crawlers which parts of a site they may visit, and sometimes how often.",
      },
      {
        q: "What is connection pooling?",
        a: "Keeping connections open and using them again, instead of opening a new one for each request.",
      },
    ],
    source: design(
      "web_crawler",
      "Rewritten with our own drawings and programs. The original removes duplicate addresses by keeping only those that occur once, which also throws away every address that occurs twice; here one of each is kept.",
    ),
    blocks: [
      p(
        "A search engine can only find pages it has read. So a program walks through the web all day: open a page, note its words, follow its links, open the next. It has to visit a billion pages every week without getting lost.",
      ),
      h2("1. What it must do"),
      ul(
        "Visit a list of pages. Build an index that says for each word on which pages it occurs, and store a title and a short extract of each page.",
        "Somebody enters a word and sees a list of matching pages with titles and extracts.",
        "It is nearly always available.",
      ),
      p(
        "We leave out statistics, personal results and the ranking of pages. Ready-made systems such as Solr and Nutch are not allowed, because we want to see how it works.",
      ),
      table(
        ["We assume", "Which gives"],
        [
          [
            "1 billion pages, each visited about once a week",
            "4 billion visits a month, 1,600 a second",
          ],
          ["500 KB a page", "2 PB a month, 72 PB in three years"],
          ["100 billion searches a month", "40,000 a second"],
        ],
      ),
      p("Popular pages are visited more often. Searching has to be quick, and crawling does not."),
      h2("2. A first sketch"),
      diagram({
        title: "One half searches, the other half reads the web",
        alt: "At the top, the browser talks to a web server and the query service, which asks the index service and the document service. Below, the crawler keeps its list of links in a key-value store and passes each page through two queues to the index service and the document service.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("web", "Web server", "network", [1, 0]),
          box("query", "Query service", "service", [2, 0]),
          box("links", "Links to visit", "store", [0, 1.5]),
          box("crawler", "Crawler", "service", [1, 1.5]),
          box("q1", "Queue", "queue", [2, 1]),
          box("q2", "Queue", "queue", [2, 2]),
          box("index", "Index service", "service", [3, 1]),
          box("docs", "Document service", "service", [3, 2]),
        ],
        edges: lines(
          "browser → web",
          "web → query",
          "query → index",
          "query → docs",
          "crawler → links",
          "crawler → q1",
          "crawler → q2",
          "q1 → index",
          "q2 → docs",
        ),
      }),
      h2("3. The parts that matter"),
      p(
        "The crawler starts with a list of popular sites and keeps two lists: links to visit, sorted by importance, and links already visited. Then it repeats:",
      ),
      ol(
        "Take the most important link.",
        "Have we already read a page like this one? Then move on.",
        "Otherwise read it, and put it into the queues for the index and the extracts.",
        "Remember the link and a **signature** of the page.",
        "Add the links on the page to the list.",
      ),
      program(
        "crawl.py",
        `from hashlib import sha256
from heapq import heappop, heappush

web = {  # address: (words on the page, links)
    "/": ("welcome to the clinic", ["/hours", "/news"]),
    "/hours": ("open from nine to five", ["/"]),
    "/news": ("flu jabs from monday", ["/hours", "/news?page=1"]),
    "/news?page=1": ("flu jabs from monday", ["/news", "/news?page=2"]),
    "/news?page=2": ("flu jabs from monday", ["/news?page=3"]),
}

to_crawl = [(1, "/")]  # lowest number first
queued = {"/"}
signatures = set()
index = {}

while to_crawl:
    priority, address = heappop(to_crawl)
    words, links = web[address]
    signature = sha256(words.encode()).hexdigest()
    if signature in signatures:
        print("seen before:", address)
        continue
    signatures.add(signature)
    print("crawled:    ", address)
    for word in words.split():
        index.setdefault(word, []).append(address)
    for link in links:
        if link not in queued:
            queued.add(link)
            heappush(to_crawl, (priority + 1, link))

print("flu:", index["flu"])`,
      ),
      run(
        "python crawl.py",
        `crawled:     /
crawled:     /hours
crawled:     /news
seen before: /news?page=1
flu: ['/news']`,
      ),
      p(
        "Notice two traps it avoids. The home page and `/hours` link to each other, and `queued` keeps the crawler from going back and forth. And `/news?page=1` has a new address with old content, so its links are never followed. Otherwise there would be a page 2, a page 3, and so on for ever.",
      ),
      p(
        "The list of links to visit needs a store that can always hand out the most important one. Sorted sets in Redis do that.",
      ),
      h2("Duplicates"),
      p(
        "**The same address twice.** For a short list, `sort | uniq` is enough. For a billion links use [MapReduce](/learn/design-whole-systems/design-a-paste-service): bring equal addresses together and keep one of each.",
      ),
      p(
        "**Nearly the same page.** A signature changes completely if one word is different, for example the date at the top. Then measure how similar two pages are:",
      ),
      program(
        "similar.py",
        `def similarity(one, two):
    """The Jaccard index: words in both, divided by words in either."""
    a, b = set(one.split()), set(two.split())
    return len(a & b) / len(a | b)


page = "flu jabs from monday at the clinic"
print(f"{similarity(page, 'flu jabs from monday at the clinic today'):.2f}")
print(f"{similarity(page, 'open from nine to five'):.2f}")`,
      ),
      run("python similar.py", "0.88\n0.09"),
      p(
        "Above a limit such as 0.8 you treat them as one page. The **cosine similarity** is another measure for the same purpose.",
      ),
      h2("When to come back"),
      p(
        "Store with each page when you last read it. After a week it is due again. Pages that change often or are popular come sooner. You can watch how often a page really changes and adjust to it. And respect `robots.txt`, a file in which a site says what crawlers may visit.",
      ),
      h2("Answering a search"),
      p(
        "This half works as in [the search cache](/learn/design-whole-systems/design-a-search-cache): tidy up the question, ask the index service for pages, ask the document service for titles and extracts.",
      ),
      sample(
        "The API",
        `GET /api/v1/search?query=flu+jabs

[
  {"title": "News", "snippet": "Flu jabs from Monday …", "link": "https://clinic.example/news"}
]`,
      ),
      h2("4. What breaks first"),
      diagram({
        title: "The crawler with more machines",
        alt: "The browser asks DNS and sends searches through load balancers and web servers to several query services, which use a cache, several index services and several document services. Several crawlers share a list of links and fill several queues, from which the index and document services take their work.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("dns", "DNS", "network", [1, 0]),
          box("lb", "Load balancers", "network", [0, 1], "many"),
          box("web", "Web servers", "network", [1, 1], "many"),
          box("query", "Query service", "service", [2, 1], "many"),
          box("cache", "Cache", "cache", [3, 0], "many"),
          box("links", "Links to visit", "store", [0, 2.5]),
          box("crawler", "Crawlers", "service", [1, 2.5], "many"),
          box("q1", "Queue", "queue", [2, 2], "many"),
          box("q2", "Queue", "queue", [2, 3], "many"),
          box("index", "Index service", "service", [3, 2], "many"),
          box("docs", "Document service", "service", [3, 3], "many"),
        ],
        edges: lines(
          "browser → dns",
          "browser → lb",
          "lb → web",
          "web → query",
          "query → cache",
          "query → index",
          "query → docs",
          "crawler → links",
          "crawler → q1",
          "crawler → q2",
          "q1 → index",
          "q2 → docs",
        ),
      }),
      ul(
        "**Searches** are very uneven, so a cache answers the popular ones.",
        "**The index and the extracts** are far too large for one machine. Split them by subject and by key.",
        "**DNS.** Each new site needs an address first, and at 1,600 pages a second that adds up. Keep your own copy of the answers and renew it from time to time.",
        "**Connections.** Opening one takes time. Keep them open and use them again, which is called **connection pooling**. Where a lost packet does no harm, [UDP](/learn/build-the-first-version/how-messages-travel) can be quicker.",
        "**Bandwidth.** 1,600 pages of 500 KB each second are 6.4 gigabits a second. Check that your line can carry it.",
      ),
      yourTurn(
        "A site has a calendar with a link to the next month, and every month looks different. Does the signature stop the crawler? What would?",
        "No. Each month has a new address and new content, and there is always a next one. A limit helps: at most so many pages from one site, or at most so many steps from its home page. In `crawl.py` the priority already counts the steps, so one `if` is enough.",
      ),
      pause({
        id: "design-a-web-crawler-1",
        skillId: "sd-data",
        q: "To remove duplicates from a billion addresses, a job counts how often each occurs and keeps those with a count of exactly one. What is wrong?",
        options: [
          "Counting a billion addresses is impossible",
          "An address that occurs twice is thrown away completely, instead of being kept once",
          "Nothing, that is what removing duplicates means",
        ],
        answer: 1,
        why: "Pages that many others link to would vanish from the list, and those are the most important ones. Keep each address once, whatever its count.",
      }),
    ],
  },

  "design-a-budget-app": {
    keep: [
      "Fetching from banks is slow and can fail, so put it into a queue.",
      "Store what people change, not what they accept. A template covers the rest.",
      "Never keep the key to somebody’s bank. Ask for permission to read instead.",
    ],
    cards: [
      {
        q: "Which common assumption does a budget app break?",
        a: "That there are more reads than writes. Here there are ten writes for each read.",
      },
      {
        q: "How do you sort purchases from shops you do not know?",
        a: "Use what most users chose for that shop.",
      },
      {
        q: "Why keep the raw files from the bank?",
        a: "So that everything can be worked out again when a rule changes or had a mistake.",
      },
    ],
    source: design(
      "mint",
      "Rewritten with our own drawings. The original stores a hash of the bank password, which could not be used to sign in anywhere; here the bank gives out a permission to read. The program is new.",
    ),
    blocks: [
      p(
        "Mint was an app that collected the transactions from all your bank accounts, sorted them, and warned you before the money ran out. Most of its work happens while nobody is looking.",
      ),
      h2("1. What it must do"),
      ul(
        "Somebody connects a bank account.",
        {
          text: "The service fetches the transactions every day",
          items: [
            "and sorts them into categories. People can correct a category, and it then stays that way",
            "and adds up the spending of each month by category.",
          ],
        },
        "The service suggests a budget. People can change it. It warns them when they come close or go over.",
        "It is nearly always available.",
      ),
      p("Further statistics are left out."),
      table(
        ["We assume", "Which gives"],
        [
          [
            "10 million people with 30 million accounts",
            "Only those active in the past 30 days are updated daily",
          ],
          ["10 categories for each person", "100 million lines of budget"],
          ["5 billion transactions a month", "2,000 writes a second"],
          ["500 million reads a month", "200 reads a second, one for ten writes"],
          [
            "User 8 bytes, time 5, shop 32, amount 5",
            "50 bytes each: 250 GB a month, 9 TB in three years",
          ],
          ["50,000 different shops", ""],
        ],
      ),
      p(
        "Look at the reads and writes. In most services people read far more than they write. Here it is the other way round: everybody spends money daily, and few look at the app daily. Warnings do not have to come at once.",
      ),
      h2("2. A first sketch"),
      diagram({
        title: "Fetching transactions in the background",
        alt: "The browser talks to a web server and the account service, which saves the account in the database and puts a job into a queue. The fetching service takes the job, stores the raw files in the object store and the transactions in the database, and calls the category, budget and notification services.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("web", "Web server", "network", [1, 0]),
          box("accounts", "Account service", "service", [2, 0]),
          box("queue", "Queue", "queue", [2, 1]),
          box("fetch", "Fetching service", "service", [2, 2]),
          box("category", "Category service", "service", [1, 1]),
          box("budget", "Budget service", "service", [1, 2]),
          box("notify", "Notification service", "service", [1, 3]),
          box("sql", "Database", "store", [3, 1]),
          box("files", "Object store", "store", [3, 2]),
        ],
        edges: lines(
          "browser → web",
          "web → accounts",
          "accounts → queue",
          "accounts → sql",
          "queue → fetch",
          "fetch → category",
          "fetch → budget",
          "fetch → notify",
          "fetch → sql",
          "fetch → files",
        ),
      }),
      h2("3. The parts that matter"),
      p("**Connecting an account.** The table needs to know which bank, and how to get in:"),
      sample(
        "accounts",
        `CREATE TABLE accounts (
    id           INTEGER       PRIMARY KEY,
    user_id      INTEGER       NOT NULL REFERENCES users (id),
    bank_url     VARCHAR(255)  NOT NULL,
    permission   VARCHAR(255)  NOT NULL,   -- given out by the bank, for reading only
    created_at   TIMESTAMP     NOT NULL,
    last_update  TIMESTAMP     NOT NULL
);
CREATE INDEX accounts_of_user ON accounts (user_id, created_at);`,
      ),
      note(
        "Not the password",
        "Early apps of this kind asked for your bank password. Whoever broke in could empty millions of accounts. Today many banks offer another way: you sign in at the bank, and it gives the app a permission that can only read and that you can take back. In India this runs through Account Aggregators.",
        "warn",
      ),
      p(
        "**Fetching.** It happens when an account is new, when somebody asks for it, and once a day:",
      ),
      ol(
        "The account service puts a job into [a queue](/learn/serve-more-people/queues-and-back-pressure), because banks can be slow.",
        "The fetching service takes the job, gets the transactions from the bank and stores the raw files in the object store.",
        "The category service sorts each one.",
        "The budget service adds up the month and has a warning sent if necessary.",
        "Transactions and totals go into the database, and the person is told that it is done.",
      ),
      sample(
        "Two more tables",
        `CREATE TABLE transactions (
    id          INTEGER        PRIMARY KEY,
    user_id     INTEGER        NOT NULL REFERENCES users (id),
    created_at  TIMESTAMP      NOT NULL,
    seller      VARCHAR(32)    NOT NULL,
    amount      DECIMAL(12, 2) NOT NULL
);

CREATE TABLE monthly_spending (
    id        INTEGER        PRIMARY KEY,
    user_id   INTEGER        NOT NULL REFERENCES users (id),
    month     DATE           NOT NULL,
    category  VARCHAR(32),
    amount    DECIMAL(12, 2) NOT NULL
);`,
      ),
      p(
        "**Sorting.** Make a list of the 50,000 best-known shops and their categories. At 255 bytes each that is about 12 MB, so it fits into memory. For all other shops, go by what most users chose.",
      ),
      program(
        "spending.py",
        `from collections import Counter, defaultdict

known = {"Exxon": "petrol", "Target": "shopping", "Fresh Mart": "food"}
corrections = {"Corner Cafe": ["food", "food", "shopping"]}  # what users chose
budget = {"petrol": 100, "shopping": 200, "food": 150}

transactions = [
    ("2026-01", "Exxon", 50),
    ("2026-01", "Target", 125),
    ("2026-01", "Fresh Mart", 90),
    ("2026-01", "Corner Cafe", 45),
    ("2026-02", "Exxon", 30),
]


def categorise(seller):
    if seller in known:
        return known[seller]
    votes = Counter(corrections.get(seller, ["unknown"]))
    return votes.most_common(1)[0][0]


spent = defaultdict(int)
for month, seller, amount in transactions:
    spent[month, categorise(seller)] += amount

for (month, category), total in sorted(spent.items()):
    warning = "  <- close to the limit" if total >= 0.8 * budget[category] else ""
    print(f"{month} {category:8} {total:4} of {budget[category]}{warning}")`,
      ),
      run(
        "python spending.py",
        `2026-01 food      135 of 150  <- close to the limit
2026-01 petrol     50 of 100
2026-01 shopping  125 of 200
2026-02 petrol     30 of 100`,
      ),
      p(
        "Notice “Corner Cafe”. It is not in the list, but two of three users called it food, and that brings the month close to its limit.",
      ),
      p(
        "**The budget.** Start with a template by income: say 40% for housing, 20% for food, 20% for shopping and 10% for petrol. Store only what somebody changes. Then most of the 100 million lines never need to exist.",
      ),
      p(
        "**Adding up.** A query over the transactions gives the totals. Or count from the raw files with MapReduce, which leaves the database alone. The table with the totals has far fewer rows than the 5 billion transactions. If somebody corrects a category, add up again.",
      ),
      h2("4. What breaks first"),
      p(
        "People also want to look at their totals and transactions, so there is now a path for reading:",
      ),
      diagram({
        title: "The budget app with a path for reading",
        alt: "The browser asks DNS, fetches files from a CDN and sends requests to load balancers and web servers. The account service writes to the primary database and puts jobs into a queue for the fetching service, which writes to the primary and the object store. The read service uses a cache and read replicas.",
        nodes: [
          box("dns", "DNS", "network", [0, 0]),
          box("browser", "Browser", "client", [0, 1]),
          box("lb", "Load balancers", "network", [0, 2], "many"),
          box("cdn", "CDN", "cache", [1, 0]),
          box("web", "Web servers", "network", [1, 2], "many"),
          box("queue", "Queue", "queue", [1, 3], "many"),
          box("accounts", "Account service", "service", [2, 1], "many"),
          box("read", "Read service", "service", [2, 2], "many"),
          box("fetch", "Fetching service", "service", [2, 3], "many"),
          box("files", "Object store", "store", [3, 0]),
          box("primary", "Primary and standby", "store", [3, 1], "many"),
          box("replicas", "Read replicas", "store", [3, 2], "many"),
          box("cache", "Cache", "cache", [3, 3], "many"),
        ],
        edges: lines(
          "browser → dns",
          "browser → cdn",
          "browser → lb",
          "lb → web",
          "web → accounts",
          "web → read",
          "accounts → queue",
          "accounts → primary",
          "queue → fetch",
          "fetch → files",
          "fetch → primary",
          "cdn → files",
          "primary ⇢ replicas",
          "read → replicas",
          "read → cache",
        ),
      }),
      ul(
        "**Reading.** Sessions, totals and recent transactions go into a cache, filled when somebody first asks. Replicas answer the rest. 200 reads a second are not many.",
        "**Writing.** 2,000 transactions a second are a lot for one primary. Nobody ever asks for the transactions of two people at once, so [splitting by user](/learn/serve-more-people/split-the-data) is a natural fit.",
        "**Space.** Keep one month of transactions in the database and the rest in a data warehouse or the object store. 250 GB a month are no trouble there.",
        "**Totals.** They can move to a data warehouse of their own.",
      ),
      yourTurn(
        "In `spending.py`, change “Corner Cafe” in the transactions to “Book Barn”, a shop nobody has sorted yet. What happens, and what should happen?",
        "The program stops with `KeyError: 'unknown'`, because there is no budget for that. Better: show the purchase as “not sorted yet” and ask the person. The answer is also the first vote for everybody else.",
      ),
      pause({
        id: "design-a-budget-app-1",
        skillId: "sd-data",
        q: "The transactions are already in the database. Why keep the raw files from the bank as well?",
        options: [
          "Because the object store is cheaper than deleting them",
          "If a rule was wrong, you can work everything out again from the originals",
          "Because the database might be too slow for them",
        ],
        answer: 1,
        why: "What you worked out can be wrong, and then you need the source. Asking 30 million banks accounts for last year’s data again would take weeks, if it is possible at all.",
      }),
    ],
  },

  "grow-from-one-server-to-millions": {
    keep: [
      "Measure, repair the slowest part, measure again. Never add a part without a measurement that asks for it.",
      "First split web server and database, then add servers, then copies, then split the data.",
      "Every step costs money, work and simplicity. Take it only when the last one is used up.",
    ],
    cards: [
      {
        q: "What is vertical scaling, and what are its limits?",
        a: "Buying a larger machine. It gets very expensive, and there is still only one.",
      },
      {
        q: "What does autoscaling do?",
        a: "It starts servers when the load rises and stops them when it falls, between a minimum and a maximum.",
      },
      {
        q: "Which ports does a public web server need to open?",
        a: "80 for HTTP and 443 for HTTPS, and 22 for SSH only to your own addresses.",
      },
      {
        q: "What should you try before you add a cache in front of a slow database?",
        a: "Its own settings and indexes. That may be enough.",
      },
    ],
    source: design(
      "scaling_aws",
      "Rewritten with our own drawings, a program for the load at each stage and a summary table. Amazon’s names for its services are mentioned, but nothing depends on them.",
    ),
    blocks: [
      p(
        "How do you build something for ten million people? You don’t. You build it for ten, and change it each time a measurement shows that something is too small. This page follows one service all the way.",
      ),
      ol(
        "Measure how it behaves under load.",
        "Find the slowest part.",
        "Repair that part, and weigh the options against each other.",
        "Start again.",
      ),
      h2("1. What it must do"),
      p(
        "People read and write data. The service has to grow from one person to tens of millions and stay available on the way. The data has relations, so we start with SQL. Everyone writes 100 times a month and reads 10,000 times, and each write is about 1 KB.",
      ),
      program(
        "grow.py",
        `SECONDS_A_MONTH = 2_500_000

print("     users   writes/s   reads/s   new data a month")
for users in [1_000, 100_000, 1_000_000, 10_000_000]:
    writes = users * 100 / SECONDS_A_MONTH  # 100 a month for each user
    reads = writes * 100  # and 100 reads for each write
    gigabytes = users * 100 / 1_000_000  # 1 KB for each write
    print(f"{users:10,} {writes:10g} {reads:9,g} {gigabytes:12,g} GB")`,
      ),
      run(
        "python grow.py",
        `     users   writes/s   reads/s   new data a month
     1,000       0.04         4          0.1 GB
   100,000          4       400           10 GB
 1,000,000         40     4,000          100 GB
10,000,000        400    40,000        1,000 GB`,
      ),
      p(
        "Notice how long the numbers stay small. A thousand users cause four reads a second. Anything you build for that beyond one server is work for nothing.",
      ),
      h2("Stage 1: one machine"),
      diagram({
        title: "Everything on one machine",
        alt: "The browser asks DNS for the address and then talks to one server, which runs the web server and the database.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("dns", "DNS", "network", [1, 0]),
          box("one", "Web server and database", "service", [1, 1]),
        ],
        edges: lines("browser → dns", "browser → one"),
      }),
      ul(
        "Web server and database share one machine. When it becomes too small, take a larger one: **vertical scaling**.",
        "Watch processor, memory, disk and network. On Amazon that is CloudWatch; `top`, Nagios, StatsD and Graphite do it elsewhere.",
        "Give it a fixed public address, and let DNS point to that. If the machine breaks, point the address to a new one.",
        "Open only the ports you need: 80 and 443 for everybody, 22 only for your own addresses. The server should not open connections to the outside by itself.",
      ),
      p(
        "The limits: large machines get very expensive, and if this one fails, everything is gone.",
      ),
      h2("Stage 2: give the database its own machine"),
      p(
        "The measurement shows that the database eats up memory and processor, and that pictures fill the disk. So separate them:",
      ),
      diagram({
        title: "Three parts that can grow on their own",
        alt: "The browser asks DNS and then talks to the web server, which uses a database on its own machine and an object store for files.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("dns", "DNS", "network", [1, 0]),
          box("web", "Web server", "service", [1, 1]),
          box("sql", "Database", "store", [2, 0.5]),
          box("files", "Object store", "store", [2, 1.5]),
        ],
        edges: lines("browser → dns", "browser → web", "web → sql", "web → files"),
      }),
      ul(
        "Pictures, videos, scripts, styles and files of the users go into an object store such as S3.",
        "The database moves to its own machine, or to a service that runs it for you, such as RDS. That also takes care of backups and copies in a second data centre.",
        "Encrypt data on the way and at rest. Put the web server into the public part of your network and everything else into the private part. Open each part only to those that need it.",
      ),
      p("The price: more parts to look after, a changed program and a higher bill."),
      h2("Stage 3: several web servers"),
      p(
        "At peak times the web server is too slow, and now and then it falls over. This is the moment for more of them:",
      ),
      diagram({
        title: "Servers side by side",
        alt: "The browser asks DNS, fetches files from a CDN and sends requests to load balancers. They spread them over web servers, which call write and read services. Both use the database, which has a standby, and the object store. The CDN gets its files from the object store.",
        nodes: [
          box("dns", "DNS", "network", [0, 0]),
          box("browser", "Browser", "client", [0, 1]),
          box("lb", "Load balancers", "network", [0, 2], "many"),
          box("cdn", "CDN", "cache", [1, 0]),
          box("web", "Web servers", "network", [1, 2], "many"),
          box("write", "Write service", "service", [2, 1], "many"),
          box("read", "Read service", "service", [2, 2], "many"),
          box("files", "Object store", "store", [3, 0]),
          box("primary", "Primary and standby", "store", [3, 1.5], "many"),
        ],
        edges: lines(
          "browser → dns",
          "browser → cdn",
          "browser → lb",
          "lb → web",
          "web → write",
          "web → read",
          "cdn → files",
          "write → files",
          "write → primary",
          "read → files",
          "read → primary",
        ),
      }),
      ul(
        "[Load balancers](/learn/serve-more-people/load-balancers-and-proxies) spread the requests and take the encryption off the servers. Run two of them.",
        "Put the web servers in different data centres, and [a standby database](/learn/keep-going-when-parts-fail/take-over-when-one-dies) as well. Now a whole building may fail.",
        "Separate [web servers and services](/learn/serve-more-people/split-into-services). Then you can add read services without adding write services.",
        "[A CDN](/learn/serve-more-people/content-delivery-networks) delivers the files.",
      ),
      p("You may need only one or two of these. The measurement decides."),
      h2("Stage 4: help the database"),
      p(
        "There are 100 reads for each write, and the database can no longer keep up with the reads.",
      ),
      ul(
        "First tune the database itself. Its own cache and good indexes may be enough.",
        "Then put a [cache](/learn/serve-more-people/ways-to-use-a-cache) in front, for data that many people ask for and for the sessions. Now the web servers remember nothing, and you can add and remove them freely.",
        "Add [read replicas](/learn/serve-more-people/more-than-one-database), and teach the program to write to the primary and read from the replicas.",
        "Add more web servers and services.",
      ),
      h2("Stage 5: follow the day"),
      p(
        "The load rises when offices open and falls in the evening, and at night most servers have nothing to do. **Autoscaling** starts and stops them for you:",
      ),
      ul(
        "Make a group for each kind of server, spread over several data centres, with a minimum and a maximum.",
        "Let the time of day decide if the load is predictable. Otherwise go by processor, response time, network traffic or a number of your own.",
        "It makes the system more complicated, and it needs a few minutes to react. A sudden rush is over before the new servers are up.",
      ),
      p(
        "By now nobody can set up servers by hand. Tools such as Ansible, Chef and Puppet do it from a description. And you need to see what is going on: each machine, all machines together, the logs, the site as visitors see it, an alarm that reaches somebody, and a list of errors.",
      ),
      h2("Stage 6: split what is too large"),
      p(
        "Ten million users: 400 writes and 40,000 reads a second, and a terabyte of new data every month.",
      ),
      diagram({
        title: "Ready for millions",
        alt: "The browser asks DNS, fetches files from a CDN and sends requests to load balancers and web servers. A write service, a read service and an asynchronous write service stand behind them. Reads use a cache and replicas. Writes go to a sharded primary database. Slow work goes through a queue to workers, which use a NoSQL store and the object store.",
        nodes: [
          box("dns", "DNS", "network", [0, 0]),
          box("browser", "Browser", "client", [0, 1]),
          box("lb", "Load balancers", "network", [0, 2], "many"),
          box("web", "Web servers", "network", [0, 3], "many"),
          box("cdn", "CDN", "cache", [1, 0]),
          box("write", "Write service", "service", [1, 2], "many"),
          box("read", "Read service", "service", [1, 3], "many"),
          box("later", "Write service for slow work", "service", [1, 4], "many"),
          box("primary", "Primaries, split by key", "store", [2, 2], "many"),
          box("replicas", "Read replicas", "store", [2, 3], "many"),
          box("queue", "Queue", "queue", [2, 4], "many"),
          box("cache", "Cache", "cache", [2, 5], "many"),
          box("files", "Object store", "store", [3, 0]),
          box("workers", "Workers", "service", [3, 4], "many"),
          box("nosql", "NoSQL store", "store", [3, 3], "many"),
        ],
        edges: lines(
          "browser → dns",
          "browser → cdn",
          "browser → lb",
          "lb → web",
          "web → write",
          "web → read",
          "web → later",
          "cdn → files",
          "write → primary",
          "primary ⇢ replicas",
          "read → replicas",
          "read → cache",
          "later → queue",
          "queue → workers",
          "workers → nosql",
        ),
      }),
      ul(
        "Keep recent data in the database and move old data to a data warehouse such as Redshift. A terabyte a month is no trouble there.",
        "Make the cache larger. It takes most of the 40,000 reads.",
        "For the writes: [split by subject, split by key, or store answers in advance](/learn/serve-more-people/more-than-one-database). Check the slow queries first.",
        "Move data that needs no joins to a [NoSQL store](/learn/keep-the-data-right/sql-or-nosql) such as DynamoDB.",
        "Let workers do what can wait. When somebody uploads a photo, the service puts a job into [a queue](/learn/serve-more-people/queues-and-back-pressure), and a worker makes the small preview, stores it and notes it in the database.",
      ),
      h2("The whole way in one table"),
      table(
        ["You measure", "You add", "It costs you"],
        [
          ["Database and web server fight for memory", "A machine for each", "More to secure"],
          [
            "Web server too slow, or down",
            "Load balancer, more servers, standby",
            "Servers must remember nothing",
          ],
          ["Too many reads", "Cache, read replicas", "Old answers now and then"],
          ["Busy days, idle nights", "Autoscaling", "More complexity, a delay"],
          [
            "Too many writes, too much data",
            "Splitting, NoSQL, a warehouse",
            "Joins and simple transactions",
          ],
          ["Slow work blocks people", "Queue and workers", "Results come later"],
        ],
      ),
      yourTurn(
        "Your tests show that the database handles 1,000 reads a second before it slows down. At how many users will you have to act?",
        "Each user causes 10,000 reads in 2.5 million seconds, which is 0.004 a second. 1,000 ÷ 0.004 is 250,000 users. Start before that, because the peak is far above the average.",
      ),
      pause({
        id: "grow-from-one-server-1",
        skillId: "sd-trade-studies",
        q: "A young company with 500 users plans shards, autoscaling and three regions, “so that we never have to rebuild”. What do you advise?",
        options: [
          "Go ahead, because rebuilding later is always more expensive",
          "Start with one or two machines and good measurements. Most of the plan solves problems they do not have, and costs them the time they need for their users",
          "Leave out the shards and keep the three regions",
        ],
        answer: 1,
        why: "500 users cause two reads a second. The parts they plan would make every change slower. What they need now is to notice early when something gets tight.",
      }),
    ],
  },

  "production-web-app": {
    keep: [
      "DNS, TLS, and the database usually dominate the time of a first request.",
      "A load balancer adds almost no latency but lets you swap and scale servers safely.",
    ],
    cards: [
      {
        q: "What are the main stops a fresh web request passes through?",
        a: "DNS lookup, TLS handshake and WAF/edge, load balancer, application server, cache check, and finally the database.",
      },
      {
        q: "Which part of a typical production web request is cheapest in time?",
        a: "The load balancer itself, usually around 1 ms or less.",
      },
    ],
    blocks: [
      p(
        "When someone opens a production web app for the first time, the request crosses half a dozen components before a single row comes back. Seeing the time budget side by side shows you where optimization actually pays off.",
      ),
      diagram({
        title: "Path of a fresh web request",
        alt: "A request travels from the client through DNS and TLS, a load balancer, and an API server to either the cache or the database.",
        nodes: [
          box("client", "Client", "client", [0, 0]),
          box("edge", "TLS / WAF", "network", [1, 0]),
          box("lb", "Load balancer", "network", [2, 0]),
          box("api", "API server", "service", [3, 0], "many"),
          box("cache", "Cache", "cache", [4, 0]),
          box("db", "Database", "store", [4, 1]),
        ],
        edges: lines(
          "client → edge: HTTPS",
          "edge → lb",
          "lb → api",
          "api → cache: read",
          "api → db: miss",
        ),
      }),
      program(
        "web_path.py",
        `steps = [
    ("dns", 20),
    ("tls + waf", 15),
    ("load balancer", 1),
    ("api server", 8),
    ("cache miss", 2),
    ("database", 18),
]

total = sum(ms for _, ms in steps)
for name, ms in steps:
    print(f"{name:14s}: {ms:2d} ms ({ms / total:4.0%})")
print(f"total         : {total:2d} ms")`,
      ),
      run(
        "python web_path.py",
        `dns           : 20 ms ( 31%)
tls + waf     : 15 ms ( 23%)
load balancer :  1 ms (  2%)
api server    :  8 ms ( 12%)
cache miss    :  2 ms (  3%)
database      : 18 ms ( 28%)
total         : 64 ms`,
      ),
      p(
        "DNS, TLS, and the database account for over 80% of that first request. Tuning your API server code by a millisecond barely moves the needle compared to keeping connections warm or indexing the slow query.",
      ),
      pause({
        id: "prod-web-app-1",
        skillId: "sd-requirements",
        q: "A fresh request takes 64 ms total: 20 ms DNS, 15 ms TLS, 1 ms load balancer, 8 ms API, 2 ms cache miss, 18 ms DB. What helps returning users most?",
        options: [
          "Remove the load balancer to save 1 ms",
          "Keep DNS/TLS connections warm and serve repeat reads from the cache",
          "Rewrite the API server in a different language",
        ],
        answer: 1,
        why: "Reusing the DNS and TLS connection removes up to 35 ms, and hitting the cache removes another 18 ms — far more than any micro-optimization.",
      }),
    ],
  },
};

export default lessons;
