import type { LessonBody } from "../types";
import { box, diagram, h2, lines, links, note, ol, p, pause, primer, program, run, table, ul, yourTurn } from "./blocks";

const lessons: Record<string, LessonBody> = {
  "why-busy-is-slow": {
    keep: [
      "Waiting grows slowly at first and then explodes as a server gets close to fully busy.",
      "Keep some capacity free. It pays for every surprise.",
    ],
    cards: [
      {
        q: "A job takes 10 ms. How long does it wait at a server that is 90% busy?",
        a: "About 90 ms on average, when arrivals and job sizes are random.",
      },
      {
        q: "Why should a server not run at 100%?",
        a: "Work arrives unevenly. Without spare time, a queue that forms never clears.",
      },
    ],
    blocks: [
      p(
        "The booking server needs 10 milliseconds for a request. On quiet days patients get their answer in 10 milliseconds. On Monday mornings they wait two hundred. The server is no slower on Mondays, so where does the time go?",
      ),
      p(
        "Into the queue, as in phase 0. This program lets 200,000 requests arrive at random moments and measures how long each one stands in line.",
      ),
      program(
        "busy.py",
        `import random


def average_wait(busy, requests=200_000):
    random.seed(1)
    wait = total = 0.0
    for _ in range(requests):
        total += wait
        work = random.expovariate(1 / 10)  # 10 ms of work on average
        gap = random.expovariate(busy / 10)  # time until the next request
        wait = max(0.0, wait + work - gap)
    return total / requests


for busy in [0.50, 0.80, 0.90, 0.95]:
    wait = average_wait(busy)
    print(f"{busy:.0%} busy: {wait:3.0f} ms of waiting  " + "#" * round(wait / 10))`,
      ),
      run(
        "python busy.py",
        `50% busy:  10 ms of waiting  #
80% busy:  39 ms of waiting  ####
90% busy:  86 ms of waiting  #########
95% busy: 186 ms of waiting  ###################`,
      ),
      p(
        "Notice the last two lines. The server has only 5% more to do, and the wait has more than doubled. A server that is 95% busy still looks as if it had room.",
      ),
      h2("Why the last bit hurts"),
      p(
        "Requests do not arrive in an even stream. Sometimes four come at once and a short queue forms. At half load there is plenty of free time to clear it before the next bunch. At 95% there is hardly any, so the next bunch lands on top of the last one.",
      ),
      p(
        "There is a formula for it: the time of one job, multiplied by busy, divided by what is free.",
      ),
      program(
        "formula.py",
        `for busy in [0.50, 0.80, 0.90, 0.95]:
    print(f"{busy:.0%} busy: {10 * busy / (1 - busy):3.0f} ms")`,
      ),
      run(
        "python formula.py",
        `50% busy:  10 ms
80% busy:  40 ms
90% busy:  90 ms
95% busy: 190 ms`,
      ),
      p(
        "It gives almost the same numbers as the 200,000 requests. Real traffic is not as regular as this formula assumes, so use it for the shape of the curve. The shape is what matters: flat for a long time, then a wall.",
      ),
      p(
        "That gives you three ways out. Serve requests faster, let fewer of them reach the server, or add servers. The next lessons take them one after another.",
      ),
      yourTurn(
        "How long is the wait if the server is only two thirds busy? Work it out with the formula, then try to say what the clinic should aim for.",
        "10 × 0.67 ÷ 0.33 is about 20 ms. Up to there the wait is hard to notice, and there is room for a surprise. Two thirds at the daily peak is a sensible target. At 80%, start planning.",
      ),
      pause({
        id: "why-busy-is-slow-1",
        skillId: "sd-scale",
        q: "A server is 90% busy at the daily peak and answers well enough. Next month 5% more patients will arrive. What should you expect?",
        options: [
          "The wait will be about 5% longer",
          "The wait will grow far more than 5%, because the server is already close to the wall",
          "Nothing will change, because 10% is still free",
        ],
        answer: 1,
        why: "5% more work takes it from 90% to 94.5% busy. By the formula the wait rises from 90 ms to about 170 ms. Close to the wall, small additions have large effects.",
      }),
    ],
  },

  "keep-a-copy": {
    keep: [
      "A cache answers from a copy, so most requests never reach the database.",
      "A copy can be out of date. Decide how old it may be, and use the real thing where it matters.",
    ],
    cards: [
      {
        q: "What is a cache?",
        a: "A nearby copy of data that is slow or costly to get.",
      },
      {
        q: "What decides how long a copy may be kept?",
        a: "How much harm an old answer does, compared with the work it saves.",
      },
    ],
    blocks: [
      p(
        "At 8:00 everybody opens the same page: the free slots of clinic 7. The database answers the same question again and again, and the answer hardly changes from one second to the next. So remember it.",
      ),
      program(
        "cache.py",
        `class SlotCache:
    def __init__(self, read_database, keep_for=30):
        self.read_database = read_database
        self.keep_for = keep_for
        self.copies = {}

    def get(self, clinic, now):
        copy = self.copies.get(clinic)
        if copy and now < copy["until"]:
            return copy["slots"]
        slots = self.read_database(clinic)
        self.copies[clinic] = {"slots": slots, "until": now + self.keep_for}
        return slots


reads = 0


def read_database(clinic):
    global reads
    reads += 1
    return ["Mon 10:00", "Mon 10:15"]


cache = SlotCache(read_database)
for second in range(300):
    cache.get("clinic-7", now=second)

print(f"300 page views, {reads} database reads")`,
      ),
      run("python cache.py", "300 page views, 10 database reads"),
      p(
        "Notice the size of the saving. The database has a thirtieth of the work, and it took a dictionary and an expiry time. This is called a **cache**. When an answer is found in it, that is a **hit**. When it is not, that is a **miss**, and the slow way is taken once.",
      ),
      h2("The price"),
      p(
        "For up to 30 seconds the page can show a slot that somebody has just booked. Is that acceptable? A patient taps it, the database refuses, and she sees “just taken, please choose another”. That is annoying and harmless, because the `UNIQUE` rule from phase 3 still stands behind it.",
      ),
      p(
        "Now imagine the same cache in front of a patient’s allergies. A doctor adds penicillin, and for 30 seconds a colleague sees the old list. That could kill somebody. Read those from the database every time.",
      ),
      p("So ask two questions before you cache anything:"),
      ul("What happens if somebody sees an old answer?", "For how long would that be acceptable?"),
      yourTurn(
        "Set `keep_for` to 1, then to 300. How many times is the database read? Which would you choose for the opening hours of the clinic?",
        "300 times with 1 second, which saves nothing here, because only one request arrives each second. Once with 300 seconds. Opening hours change a few times a year, so an hour or a day would be fine.",
      ),
      pause({
        id: "keep-a-copy-1",
        skillId: "sd-scale",
        q: "Which of these is the best candidate for a cache with a lifetime of ten minutes?",
        options: [
          "The balance shown before somebody pays",
          "The list of clinics in a city",
          "The one-time code for signing in",
        ],
        answer: 1,
        why: "It is read all the time, changes rarely, and an old version does no harm. An old balance or an old code causes real trouble.",
      }),
    ],
  },

  "do-it-later": {
    keep: [
      "Do what the person is waiting for. Write the rest down and do it afterwards.",
      "Save the note in the same transaction as the booking, so that neither can exist without the other.",
    ],
    cards: [
      {
        q: "What is an outbox?",
        a: "A table of messages to send, written in the same transaction as the data they are about.",
      },
      {
        q: "Which work belongs in the background?",
        a: "Whatever the person does not need to see before going on, such as sending a confirmation.",
      },
    ],
    blocks: [
      p(
        "After each booking the service sends a text message through another company, and that takes most of a second. The patient stares at a spinner while the program waits for something she does not need to see.",
      ),
      program(
        "later.py",
        `import time

to_send = []


def save_booking(patient):
    time.sleep(0.02)  # the database


def send_text(patient):
    time.sleep(0.80)  # the text company


def book_and_wait(patient):
    save_booking(patient)
    send_text(patient)


def book_and_note(patient):
    save_booking(patient)
    to_send.append(patient)


for book in [book_and_wait, book_and_note]:
    start = time.perf_counter()
    book("Asha")
    print(f"{book.__name__}: {time.perf_counter() - start:.2f} seconds")

for patient in to_send:
    send_text(patient)
    print("text sent to", patient)`,
      ),
      run(
        "python later.py",
        `book_and_wait: 0.82 seconds
book_and_note: 0.02 seconds
text sent to Asha`,
        { varies: true },
      ),
      p(
        "Notice that the text still takes as long as before. It just happens when nobody is waiting for it. There is a second gain: if the text company is down for an hour, people can go on booking.",
      ),
      h2("Do not lose the note"),
      p(
        "The list `to_send` lives in memory. If the program stops between saving and sending, the booking exists and the text is never sent. You know a cure for two changes that belong together: put the note into the database, in the same transaction as the booking.",
      ),
      program(
        "outbox.py",
        `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE bookings (slot TEXT UNIQUE, patient TEXT)")
db.execute("CREATE TABLE texts (id INTEGER PRIMARY KEY, message TEXT, sent INTEGER)")


def book(slot, patient):
    with db:
        db.execute("INSERT INTO bookings VALUES (?, ?)", [slot, patient])
        db.execute(
            "INSERT INTO texts (message, sent) VALUES (?, 0)",
            [f"{patient}, see you {slot}"],
        )


def send_waiting_texts():
    waiting = db.execute("SELECT id, message FROM texts WHERE sent = 0").fetchall()
    for number, message in waiting:
        print("sending:", message)
        with db:
            db.execute("UPDATE texts SET sent = 1 WHERE id = ?", [number])
    print(len(waiting), "sent")


book("Mon 10:00", "Asha")
book("Mon 10:15", "Ravi")
send_waiting_texts()
send_waiting_texts()`,
      ),
      run(
        "python outbox.py",
        `sending: Asha, see you Mon 10:00
sending: Ravi, see you Mon 10:15
2 sent
0 sent`,
      ),
      p(
        "This table is called an **outbox**. A second program, the **worker**, looks into it every few seconds and sends what is waiting. If a booking fails, its text disappears with it. If the worker crashes, the texts wait until it is back.",
      ),
      yourTurn(
        "The worker sends a text and crashes before it can write `sent = 1`. What happens when it starts again? Is there an order of the two steps that avoids it?",
        "It sends the text a second time. If you mark it first and send it afterwards, a crash in between loses the text instead. You cannot have neither, so choose the harmless one. For a reminder, twice is better than never. Phase 5 shows how the receiver can ignore the second copy.",
      ),
      pause({
        id: "do-it-later-1",
        skillId: "sd-scale",
        q: "Somebody pays for a train ticket. Which step may happen after the page says “thank you”?",
        options: [
          "Checking that the card payment went through",
          "Reserving the seat",
          "Sending the receipt by email",
        ],
        answer: 2,
        why: "The person needs the seat and the payment settled before leaving. The receipt can arrive a minute later. Moving the other two would mean saying “thank you” for something that may still fail.",
      }),
    ],
  },

  "split-the-data": {
    keep: [
      "Sharding puts each clinic’s data in one of several databases, chosen by a rule.",
      "Choose a rule that moves little when you add a database, and a key that keeps what is read together in one place.",
    ],
    cards: [
      {
        q: "What is a shard?",
        a: "One of several databases that each hold a part of the data.",
      },
      {
        q: "Why is “hash, then remainder” a poor rule?",
        a: "Adding one database changes the remainder for almost everything, so most of the data has to move.",
      },
    ],
    blocks: [
      p(
        "With 4,000 clinics even a well-indexed database reaches its limit. The bookings of clinic 7 have nothing to do with those of clinic 8, so they need not live on the same machine. Spreading rows over several databases is called **sharding**.",
      ),
      p(
        "You need a rule that says where each clinic lives. Everyone must reach the same answer without asking anybody. An obvious rule: turn the name into a number and take the remainder. The trouble starts when you add a fifth database. Here are that rule and another one.",
      ),
      program(
        "shards.py",
        `import hashlib


def number(text):
    return int(hashlib.sha256(text.encode()).hexdigest(), 16)


def by_remainder(clinic, databases):
    return number(clinic) % databases


def by_best_score(clinic, databases):
    return max(range(databases), key=lambda d: number(f"{clinic}/{d}"))


clinics = [f"clinic-{n}" for n in range(2_000)]

for rule in [by_remainder, by_best_score]:
    moved = sum(rule(c, 4) != rule(c, 5) for c in clinics)
    print(f"{rule.__name__}: {moved / len(clinics):.0%} of clinics move")`,
      ),
      run(
        "python shards.py",
        "by_remainder: 79% of clinics move\nby_best_score: 19% of clinics move",
      ),
      p(
        "Notice the difference. With the first rule, four clinics in five have to be copied to another machine, while people are booking. With the second it is one in five, and that is as good as it gets, since the new database should end up with a fifth of the data.",
      ),
      h2("How the second rule works"),
      p(
        "Every database gives each clinic a score, and the highest score wins. When a new database joins, the old scores stay the same. A clinic moves only if the newcomer beats all of them. This is **rendezvous hashing**. You will also hear of **consistent hashing**, which solves the same problem in another way.",
      ),
      h2("What you give up"),
      ul(
        "**Questions across all clinics.** “How many bookings in the whole country?” must now be asked of every database, and the answers added up.",
        "**Transactions across clinics.** Moving a booking from one clinic to another touches two databases, and `with db:` covers only one.",
        "**An even load.** One hospital with a thousand doctors can fill a database on its own.",
      ),
      p(
        "Because of the first two, choose the key by what is read and changed together. For bookings that is the clinic. If you split by patient, “show me today at clinic 7” would have to ask every database.",
      ),
      yourTurn(
        "Change `rule(c, 4) != rule(c, 5)` to compare 5 databases with 6. What do you expect the second rule to print?",
        "About a sixth. It prints 17%, and the first rule 83%. The more databases you have, the worse the first rule becomes and the better the second.",
      ),
      pause({
        id: "split-the-data-1",
        skillId: "sd-scale",
        q: "One database is 40% busy at the daily peak. A colleague wants to split it into four now, to be prepared. What is a sensible answer?",
        options: [
          "Good idea, because splitting early is always easier",
          "Not yet. Watch the peak, and first use what is cheaper: indexes, a cache and a larger machine",
          "Never, because one database is always enough",
        ],
        answer: 1,
        why: "Splitting costs you joins, transactions and simple reports from the first day. At 40% there is room, and three cheaper steps come first.",
      }),
    ],
  },

  "load-balancers-and-proxies": {
    keep: [
      "A load balancer spreads requests over healthy servers. A reverse proxy is the one public face in front of whatever is behind it.",
      "Servers can come and go only if they remember nothing. Keep sessions in a shared store.",
      "One load balancer is itself a single point of failure.",
    ],
    cards: [
      {
        q: "What are the three main benefits of a load balancer?",
        a: "It keeps requests away from unhealthy servers, stops any server from being overloaded, and removes a single point of failure.",
      },
      {
        q: "What is the difference between layer 4 and layer 7 load balancing?",
        a: "Layer 4 sees only addresses and ports. Layer 7 reads the message, so it can choose by path, header or cookie.",
      },
      {
        q: "What is SSL termination?",
        a: "The load balancer or proxy does the encryption, so the servers behind it need neither the work nor the certificates.",
      },
      {
        q: "When is a reverse proxy useful with a single server?",
        a: "For encryption, compression, caching, static files, and for hiding the server.",
      },
      {
        q: "What does horizontal scaling ask of your servers?",
        a: "That they are stateless: sessions and pictures live in a shared store.",
      },
    ],
    source: primer(
      "#load-balancer",
      "The sections on load balancers and reverse proxies joined and rewritten, with a new diagram and programs.",
    ),
    blocks: [
      p(
        "One server is too busy, so you start two more. Which of the three should a patient’s phone talk to? It should not have to know. Put one address in front that takes every request and hands it on.",
      ),
      diagram({
        title: "One address, three servers",
        alt: "Phones connect to a load balancer, which passes each request to one of three identical booking servers. All three use the same database.",
        nodes: [
          { id: "phones", label: "Phones", kind: "client", at: [0, 1], many: true },
          { id: "lb", label: "Load balancer", kind: "network", at: [1, 1] },
          { id: "a", label: "Booking server A", kind: "service", at: [2, 0] },
          { id: "b", label: "Booking server B", kind: "service", at: [2, 1] },
          { id: "c", label: "Booking server C", kind: "service", at: [2, 2] },
          { id: "store", label: "Database", kind: "store", at: [3, 1] },
        ],
        edges: [
          { from: "phones", to: "lb" },
          { from: "lb", to: "a" },
          { from: "lb", to: "b" },
          { from: "lb", to: "c" },
          { from: "a", to: "store" },
          { from: "b", to: "store" },
          { from: "c", to: "store" },
        ],
      }),
      p("This is a **load balancer**. It does three things for you:"),
      ul(
        "It asks each server regularly whether it is well, and sends nothing to the ones that are not.",
        "It keeps any single server from being swamped.",
        "It lets you lose a server, or restart one, without anybody noticing.",
      ),
      h2("Whose turn is it?"),
      p(
        "The simplest rule is to take turns, called **round robin**. Suppose one request in four is slow. Compare taking turns with always choosing the server that has the least to do.",
      ),
      program(
        "balance.py",
        `import random


def take_turns(waiting, number):
    return number % len(waiting)


def least_busy(waiting, number):
    return waiting.index(min(waiting))


for rule in [take_turns, least_busy]:
    random.seed(2)
    waiting = [0.0, 0.0, 0.0]  # ms of work queued at each server
    total = 0
    for number in range(10_000):
        chosen = rule(waiting, number)
        total += waiting[chosen]
        waiting[chosen] += random.choice([5, 5, 5, 45])  # one in four is slow
        waiting = [max(0, work - 6) for work in waiting]  # 6 ms pass
    print(f"{rule.__name__}: {total / 10_000:.0f} ms of waiting on average")`,
      ),
      run(
        "python balance.py",
        "take_turns: 47 ms of waiting on average\nleast_busy: 14 ms of waiting on average",
      ),
      p(
        "Notice that the work is the same in both runs. Taking turns keeps sending people to a server that is stuck with two slow requests. You can also choose at random, give stronger servers a larger share (**weighted** round robin), or go by a cookie, so that one person always reaches the same server.",
      ),
      h2("How much does it read?"),
      ul(
        "At **layer 4** the balancer sees only the envelope: the addresses and ports. It passes packets on without opening them. That is quick and simple.",
        "At **layer 7** it opens the letter. It can send `/videos` to one group of servers and `/payments` to another, better guarded one. That is more flexible and costs a little more work, which modern machines hardly notice.",
      ),
      p("Many balancers also take the encryption off your servers’ hands:"),
      ul(
        "**SSL termination.** The balancer decrypts what comes in and encrypts what goes out. The servers are spared that work, and you install the certificate in one place.",
        "**Session persistence.** It sets a cookie and sends each person back to the same server, for programs that keep the session in memory.",
      ),
      h2("More servers instead of a bigger one"),
      p(
        "Buying a larger machine is called **vertical scaling**. Adding more ordinary machines is **horizontal scaling**. The second is usually cheaper, survives a broken machine, and needs less special knowledge to run. It asks two things of you:",
      ),
      ul(
        "**Servers must be stateless.** If Asha’s session lives in the memory of server A, she is signed out whenever she lands on B. Keep sessions and pictures in a shared place: a database, or a cache such as Redis.",
        "**What stands behind them must cope.** Ten servers open ten times as many connections to the database as one.",
      ),
      h2("Reverse proxies"),
      p(
        "A **reverse proxy** is a web server that stands in front of your own. Clients only ever see the proxy. It fetches the answer from whichever server can give it, and it is worth having even with a single server behind it.",
      ),
      program(
        "proxy.py",
        `kept = {}
calls = {"pictures": 0, "bookings": 0}


def server(name, path):
    calls[name] += 1
    return f"{name} server says: {path}"


def proxy(path, address, banned=("198.51.100.9",)):
    if address in banned:
        return "403 forbidden"
    if path in kept:
        return kept[path]
    if path.startswith("/pictures/"):
        kept[path] = server("pictures", path)
        return kept[path]
    return server("bookings", path)


for path, address in [
    ("/pictures/logo.png", "192.0.2.1"),
    ("/pictures/logo.png", "192.0.2.2"),
    ("/bookings/81", "192.0.2.1"),
    ("/bookings/81", "198.51.100.9"),
]:
    print(proxy(path, address))

print(calls)`,
      ),
      run(
        "python proxy.py",
        `pictures server says: /pictures/logo.png
pictures server says: /pictures/logo.png
bookings server says: /bookings/81
403 forbidden
{'pictures': 1, 'bookings': 1}`,
      ),
      p(
        "Four requests came in and two reached a server. The proxy answered one from its copy and turned one away. What a proxy can do for you:",
      ),
      ul(
        "**Protect.** It hides your servers, blocks addresses and limits how many connections each client may open.",
        "**Stay flexible.** You can add, move or rename servers behind it, and nobody outside notices.",
        "**Encrypt and compress**, so that your program does not have to.",
        "**Keep copies** of answers, and hand out pictures, styles and videos directly.",
      ),
      note(
        "Load balancer or reverse proxy?",
        "You need a balancer once several servers do the same job. A proxy helps from the first server on. Programs such as NGINX and HAProxy can be both at once, so you rarely have to choose.",
      ),
      h2("What it costs"),
      ul(
        "One more part to configure, watch and update.",
        "If it is too small or badly set up, everybody waits at the front door.",
        "A single one is a single point of failure. So people run two: one waits for the other to fail, or both work at the same time. Phase 5 shows how one takes over.",
      ),
      yourTurn(
        "In `balance.py`, replace `[5, 5, 5, 45]` with `[15, 15, 15, 15]`. The work is the same on average. What happens to the two rules?",
        "Both wait 0 ms. If every request takes the same time, taking turns is perfect, and it is simpler. Choose the rule by how uneven your requests are.",
      ),
      h2("Read more"),
      links(
        [
          "Inside NGINX: how it was designed for performance",
          "https://www.nginx.com/blog/inside-nginx-how-we-designed-for-performance-scale/",
        ],
        ["HAProxy architecture guide", "http://www.haproxy.org/download/1.2/doc/architecture.txt"],
        [
          "Reverse proxy vs load balancer",
          "https://www.nginx.com/resources/glossary/reverse-proxy-vs-load-balancer/",
        ],
        [
          "Layer 4 load balancing",
          "https://www.nginx.com/resources/glossary/layer-4-load-balancing/",
        ],
        [
          "Layer 7 load balancing",
          "https://www.nginx.com/resources/glossary/layer-7-load-balancing/",
        ],
        [
          "Scalability for dummies: clones",
          "https://web.archive.org/web/20220530193911/https://www.lecloud.net/post/7295452622/scalability-for-dummies-part-1-clones",
        ],
        [
          "Round robin and weighted round robin",
          "https://www.g33kinfo.com/info/round-robin-vs-weighted-round-robin-lb",
        ],
        [
          "Load balancing, on Wikipedia",
          "https://en.wikipedia.org/wiki/Load_balancing_(computing)",
        ],
        ["Reverse proxies, on Wikipedia", "https://en.wikipedia.org/wiki/Reverse_proxy"],
      ),
      pause({
        id: "load-balancers-1",
        skillId: "sd-scale",
        q: "After you add a second server behind a load balancer, some patients are signed out at random. What is the likely cause?",
        options: [
          "The load balancer is overloaded",
          "The session is kept in the memory of one server, and the next request goes to the other",
          "The two servers have different clocks",
        ],
        answer: 1,
        why: "Each server knows only the sessions it created. Put them in a shared store, and any server can answer any patient.",
      }),
    ],
  },

  "content-delivery-networks": {
    keep: [
      "A CDN keeps copies of your files close to the people who read them.",
      "Push: you upload when something changes. Pull: it fetches a file when somebody first asks for it.",
    ],
    cards: [
      {
        q: "In which two ways does a CDN help?",
        a: "Files travel a shorter way, and your own servers never see those requests.",
      },
      {
        q: "Push or pull CDN: which for a busy site, which for a small one?",
        a: "Pull suits a busy site, because only recently requested files are kept. Push suits a small site or files that rarely change.",
      },
      {
        q: "Name two disadvantages of a CDN.",
        a: "It can cost a lot at high traffic, and people may see an old file until its lifetime ends.",
      },
    ],
    source: primer(
      "#content-delivery-network",
      "Rewritten, with a new diagram, program and exercise. The advice on changing file names is an addition.",
    ),
    blocks: [
      p(
        "In phase 1 you learned that a round trip to another continent takes about 150 milliseconds, and that no faster server can change it. A page needs many files: styles, scripts, the logo, photos of the doctors. Browsers used to fetch about six of them at a time from one server.",
      ),
      program(
        "distance.py",
        `files = 30
at_once = 6
trips = files / at_once

for place, round_trip in [("another continent", 150), ("the same city", 5)]:
    print(f"{place}: {trips * round_trip:.0f} ms spent travelling")`,
      ),
      run(
        "python distance.py",
        "another continent: 750 ms spent travelling\nthe same city: 25 ms spent travelling",
      ),
      p(
        "Notice that nothing here is about computing. The files are the same for everybody, so keep copies of them all over the world. A **content delivery network**, or CDN, is a company with servers in many cities that does this for you. DNS sends each visitor to one nearby.",
      ),
      diagram({
        title: "Files from nearby, bookings from home",
        alt: "A patient in Hyderabad and a patient in London each fetch files from a CDN server in their region. Both CDN servers fetch missing files from the clinic’s own server. Bookings go directly to that server.",
        nodes: [
          { id: "p1", label: "Patient in Hyderabad", kind: "client", at: [0, 0] },
          { id: "p2", label: "Patient in London", kind: "client", at: [0, 2] },
          { id: "c1", label: "CDN in India", kind: "cache", at: [1.5, 0] },
          { id: "c2", label: "CDN in Britain", kind: "cache", at: [1.5, 2] },
          { id: "origin", label: "Clinic’s own server", kind: "service", at: [1.5, 1] },
        ],
        edges: [
          { from: "p1", to: "c1", label: "files" },
          { from: "p2", to: "c2", label: "files" },
          { from: "c1", to: "origin", label: "first time only" },
          { from: "c2", to: "origin", label: "first time only" },
          { from: "p1", to: "origin", label: "bookings" },
          { from: "p2", to: "origin", label: "bookings" },
        ],
      }),
      p(
        "It helps twice. The files travel a shorter way, and your server never sees those requests.",
      ),
      h2("Push or pull"),
      p(
        "With a **pull** CDN you leave the files where they are and change the addresses in your pages to point to the CDN. When somebody first asks for a file, the CDN fetches it from you, hands it over and keeps it. That first visitor waits a little longer. The file stays for its time to live. If it expires unchanged, the CDN fetches it again for nothing. Only what people really ask for takes up space, which suits a site with many visitors.",
      ),
      p(
        "With a **push** CDN you upload each file yourself whenever it changes, and you decide when it expires. Nothing is fetched twice, but everything is stored, asked for or not. That suits a small site, or files that rarely change.",
      ),
      h2("What it costs"),
      ul(
        "Money, and at high traffic a lot of it. Compare it with what your own servers and network would cost without the CDN.",
        "People can see an old file until its lifetime ends.",
        "The addresses of your files have to change.",
      ),
      note(
        "A trick for old files",
        "Put a piece of the file’s hash into its name: `logo-3f9a.png`. A new logo has a new name, so nobody can see the old one by mistake, and every file can be kept for a year.",
      ),
      yourTurn(
        "Somebody bundles the 30 files into 6. How long does travelling take now, from far and from near? Which of the two ideas would you try first?",
        "150 ms from another continent and 5 ms from the same city. Bundling is free and helps everybody, so start there. The CDN then makes what is left thirty times shorter.",
      ),
      h2("Read more"),
      links(
        [
          "Content delivery networks, on Wikipedia",
          "https://en.wikipedia.org/wiki/Content_delivery_network",
        ],
        [
          "The differences between push and pull CDNs",
          "https://www.geeksforgeeks.org/system-design/pull-cdn-vs-push-cdn/",
        ],
        [
          "Globally distributed content delivery",
          "https://figshare.com/articles/Globally_distributed_content_delivery/6605972",
        ],
      ),
      pause({
        id: "content-delivery-1",
        skillId: "sd-scale",
        q: "Which of these should not be kept in a CDN for an hour?",
        options: [
          "The clinic’s logo",
          "The page with a patient’s own test results",
          "The price list, which changes once a year",
        ],
        answer: 1,
        why: "A CDN hands the same copy to whoever asks for that address. Personal pages must come from your own server, which checks who is asking.",
      }),
    ],
  },

  "ways-to-use-a-cache": {
    keep: [
      "Cache-aside: look, miss, load, keep. It is the usual place to start.",
      "Write-through keeps the cache right and makes writes slower. Write-behind makes writes quick and can lose them.",
      "The hard part is knowing when a copy has become wrong.",
    ],
    cards: [
      {
        q: "Describe cache-aside.",
        a: "The program looks in the cache. On a miss it reads the database, puts the result in the cache and returns it.",
      },
      {
        q: "Describe write-through.",
        a: "Each write goes to the cache and the database before the program goes on.",
      },
      {
        q: "Describe write-behind and its danger.",
        a: "Writes go to the cache at once and to the database later. If the cache dies in between, they are lost.",
      },
      {
        q: "Describe refresh-ahead.",
        a: "The cache renews popular entries shortly before they expire, so nobody has to wait for a miss.",
      },
      {
        q: "What is a problem with caching whole query results?",
        a: "When one row changes, you must find and delete every cached result that might contain it.",
      },
      {
        q: "Why use LRU?",
        a: "Memory is limited. Throwing out what was used least recently keeps the popular entries.",
      },
    ],
    source: primer(
      "#cache",
      "Rewritten. Programs you can run replace the short code samples of the original.",
    ),
    blocks: [
      p(
        "A cache makes pages quicker and takes load off the database. It also evens the load out. A few popular clinics can keep one database busy while the others idle, and a cache soaks up exactly those requests.",
      ),
      h2("Where a copy can live"),
      p(
        "On its way from the database to the patient, an answer passes many places that can keep it:",
      ),
      ul(
        "**The browser or phone.** Closest to the person, and hardest for you to change once the copy is there.",
        "**The CDN**, for files.",
        "**The web server or reverse proxy.** It can keep whole pages and answer without asking your program.",
        "**The program**, through a separate store in memory such as Redis or Memcached.",
        "**The database.** Most of them keep recently used data in memory on their own, and you can tune how much.",
      ),
      p(
        "Memory is dear and small compared with a disk, so a cache has to throw things out. The usual rule is **least recently used**, or LRU: what nobody has asked for the longest goes first. You will build one in phase 8. Redis can also save its content to disk, and it offers lists and sorted sets, which are handy for rankings.",
      ),
      h2("What to keep"),
      p(
        "You can keep a single row, the result of a query, a finished object, or a complete page. Two of these need a closer look.",
      ),
      ul(
        "**Results of a query.** Use the query as the key and the rows as the value. It is easy to add. The trouble comes when one row changes: which of the kept results contained it? You often have to throw away far more than you wanted.",
        "**Objects.** Put together what the program needs, such as “clinic 7 with its doctors and opening hours”, and keep that under the name of the clinic. When something about clinic 7 changes, you know which entry to delete. Workers can also prepare such objects in advance.",
      ),
      p(
        "Good candidates are sessions, finished pages, activity feeds, and who follows whom. Avoid keeping copies in files on one server. They get in the way as soon as you want to add or replace servers.",
      ),
      h2("Four ways to stay up to date"),
      p("**1. Cache-aside.** The program does all the work. You wrote this one in “Keep a copy”:"),
      ol(
        "Look in the cache. It is not there.",
        "Load it from the database.",
        "Put it into the cache.",
        "Return it.",
      ),
      p(
        "Only what somebody asks for is kept. Memcached is usually used this way. The weak points: a miss needs three trips, a change in the database is not noticed until the copy expires, and a cache that has just been restarted is empty, so for a while everything is slow.",
      ),
      p(
        "**2. Write-through.** Whenever the program writes, it writes to the cache and the database before it goes on.",
      ),
      program(
        "update.py",
        `database = {"price": 500}
cache = {}


def read(key):
    if key not in cache:
        cache[key] = database[key]
    return cache[key]


def write_to_database_only(key, value):
    database[key] = value


def write_through(key, value):
    database[key] = value
    cache[key] = value


print("first read:            ", read("price"))

write_to_database_only("price", 600)
print("database says 600, read:", read("price"))

write_through("price", 700)
print("database says 700, read:", read("price"))`,
      ),
      run(
        "python update.py",
        `first read:             500
database says 600, read: 500
database says 700, read: 700`,
      ),
      p(
        "Notice the second line. With cache-aside alone, the old price stays until it expires. Write-through keeps the copy right. Writing takes longer, and people accept that more easily than slow reading. Two weak points remain: a new, empty cache fills only as things are written, so people combine it with cache-aside, and much of what you write is never read. A time to live clears that out.",
      ),
      p(
        "**3. Write-behind.** Write to the cache at once and to the database a little later. This is very quick. Counting page views is a typical use.",
      ),
      program(
        "behind.py",
        `database = {"views": 0}
cache = {"views": 0}
writes = 0

for view in range(1, 1001):
    cache["views"] += 1
    if view % 300 == 0:  # now and then, write the total down
        database["views"] = cache["views"]
        writes += 1

print(f"{cache['views']} views counted, {writes} database writes")

cache.clear()  # the cache server restarts
print(f"{1000 - database['views']} views lost")`,
      ),
      run("python behind.py", "1000 views counted, 3 database writes\n100 views lost"),
      p(
        "A thousand views cost three writes instead of a thousand. When the cache died, a hundred views died with it. For page views nobody will mind. For bookings it would be a disaster. It is also harder to build than the first two.",
      ),
      p(
        "**4. Refresh-ahead.** The cache renews an entry shortly before it expires, if people have been asking for it. Nobody has to wait for a miss. It works as well as the guess behind it: if the cache renews things nobody asks for again, it only makes extra work.",
      ),
      table(
        ["Way", "Good for", "Watch out for"],
        [
          ["Cache-aside", "Mostly reading; start here", "Old copies, slow first read"],
          ["Write-through", "Data that is read right after a change", "Slower writes"],
          ["Write-behind", "Many small writes you can afford to lose", "Lost data"],
          ["Refresh-ahead", "A few very popular entries", "Work for nothing if the guess is wrong"],
        ],
      ),
      h2("What it costs"),
      ul(
        "You now have two versions of the truth, and must keep them in step. Deciding when a copy is wrong, **cache invalidation**, is known as one of the hard problems in computing.",
        "One more system to run, and changes to your program.",
      ),
      yourTurn(
        "Change `write_through` so that it deletes the entry with `cache.pop(key, None)` instead of setting it. What does the last line print, and why might you prefer this?",
        "It still prints 700, because the next read misses and fetches the new price. If two people write at the same moment, setting can leave the older value in the cache. Deleting leaves the database to decide.",
      ),
      h2("Read more"),
      links(
        [
          "Scalability for dummies: caches",
          "https://web.archive.org/web/20230126233752/https://www.lecloud.net/post/9246290032/scalability-for-dummies-part-3-cache",
        ],
        [
          "From cache to in-memory data grid",
          "http://www.slideshare.net/tmatyashovsky/from-cache-to-in-memory-data-grid-introduction-to-hazelcast",
        ],
        [
          "Caching strategies for AWS ElastiCache",
          "http://docs.aws.amazon.com/AmazonElastiCache/latest/UserGuide/Strategies.html",
        ],
        [
          "Introduction to architecting systems for scale",
          "http://lethain.com/introduction-to-architecting-systems-for-scale/",
        ],
        [
          "Scalable system design patterns",
          "http://horicky.blogspot.com/2010/10/scalable-system-design-patterns.html",
        ],
        ["Caches, on Wikipedia", "https://en.wikipedia.org/wiki/Cache_(computing)"],
      ),
      pause({
        id: "ways-to-use-a-cache-1",
        skillId: "sd-scale",
        q: "A shop counts how often each product page is opened, thousands of times a second. The number is shown as “popular now”. Which way fits?",
        options: [
          "Write-through, so that every view is safely in the database",
          "Write-behind, because losing a few views does no harm and the database is spared",
          "No cache, because counters must be exact",
        ],
        answer: 1,
        why: "The count only has to be roughly right. Write-behind turns thousands of small writes into a few large ones, and the worst case is a slightly low number.",
      }),
    ],
  },

  "queues-and-back-pressure": {
    keep: [
      "A queue lets the person go on while the work is done. The time it takes does not shrink.",
      "Give every queue a limit. Saying “try later” early is kinder than answering after everyone has left.",
    ],
    cards: [
      {
        q: "What does a message queue do?",
        a: "It receives, holds and delivers messages, so that a worker can do the work later.",
      },
      {
        q: "What is back pressure?",
        a: "Limiting the size of a queue and telling callers to come back later when it is full.",
      },
      {
        q: "What should a client do after a 503?",
        a: "Wait and try again, a little longer each time.",
      },
      {
        q: "When is a queue the wrong tool?",
        a: "For quick calculations and for work that must be finished in real time.",
      },
    ],
    source: primer("#asynchronism", "Rewritten, with a new diagram, program and exercise."),
    blocks: [
      p(
        "In “Do it later” you wrote messages into a table and let a worker send them. A **message queue** is a system made for exactly that. It receives messages, holds them, and gives each one to a worker.",
      ),
      diagram({
        title: "Work that happens later",
        alt: "A phone sends a booking to the booking service. The service saves it and puts a job into a queue. Two workers take jobs from the queue and call the text company.",
        nodes: [
          { id: "phone", label: "Phone", kind: "client", at: [0, 0] },
          { id: "svc", label: "Booking service", kind: "service", at: [1, 0] },
          { id: "store", label: "Database", kind: "store", at: [2, 0] },
          { id: "q", label: "Queue", kind: "queue", at: [1, 1] },
          { id: "w", label: "Workers", kind: "service", at: [2, 1], many: true },
          { id: "text", label: "Text company", kind: "network", at: [3, 1] },
        ],
        edges: [
          { from: "phone", to: "svc" },
          { from: "svc", to: "store" },
          { from: "svc", to: "q" },
          { from: "q", to: "w" },
          { from: "w", to: "text" },
        ],
      }),
      ol(
        "The program puts a job into the queue and tells the person that it is on its way.",
        "A worker takes the job, does it, and reports that it is finished.",
      ),
      p(
        "The person is free to go on. Often you can show the result at once and finish it afterwards. When you post something on a social network, you see it straight away, and it may take a while to reach all your followers. You can also use the quiet hours to prepare work in advance, such as the daily totals.",
      ),
      h2("Tools you will meet"),
      ul(
        "**Redis** makes a simple queue. Messages can be lost.",
        "**RabbitMQ** is popular. You learn its protocol, AMQP, and run the servers yourself.",
        "**Amazon SQS** is run for you. It can be slow, and a message may arrive twice.",
        "**Celery** is a **task queue** for Python. It carries the job and its data, runs it, brings back the result, and can start jobs at set times.",
      ),
      h2("When more comes in than goes out"),
      p(
        "A queue hides a problem for a while. If 60 jobs arrive every second and the workers finish 40, the queue grows without end, as you saw in phase 0. Once it no longer fits into memory it becomes slower still. Put a limit on it.",
      ),
      program(
        "limit.py",
        `def run(limit=None, seconds=10, arriving=60, finishing=40):
    queue = refused = 0
    for _ in range(seconds):
        queue += arriving
        if limit is not None and queue > limit:
            refused += queue - limit
            queue = limit
        queue -= min(queue, finishing)
    return queue / finishing, refused


for limit in [None, 80]:
    wait, refused = run(limit)
    print(f"limit {limit}: a new job waits {wait:.0f} s, {refused} told to come back")`,
      ),
      run(
        "python limit.py",
        `limit None: a new job waits 5 s, 0 told to come back
limit 80: a new job waits 1 s, 160 told to come back`,
      ),
      p(
        "Notice what each line promises. Without a limit nobody is refused, and everybody waits longer and longer. With a limit, a job that gets in waits about a second, and 160 people were told at once that it was full.",
      ),
      p(
        "This is **back pressure**. Over HTTP you answer with status 503, “busy, try again later”. A well-behaved client waits and tries again, a little longer each time. Phase 5 shows how.",
      ),
      h2("What it costs"),
      ul(
        "Something that takes a millisecond is better done at once. A queue would only add delay and parts.",
        "Work that must happen in real time does not belong in a queue.",
        "Somebody has to watch the length of the queue, or you find out from your customers.",
      ),
      note(
        "A rule for the length",
        "Little’s law: the number of jobs in a system is the arrival rate times the time each one stays. If 40 jobs a second each stay 5 seconds, 200 are inside. Know any two and you have the third.",
      ),
      yourTurn(
        "Let `limit.py` run for a minute instead of ten seconds: change `seconds=10` to `seconds=60`. What happens to the two lines?",
        "Without a limit a new job now waits 30 seconds, and it gets worse every second. With the limit it still waits 1 second, and 1,160 have been refused. The limit keeps the service useful, and the refusals tell you how many more workers you need: half as many again.",
      ),
      h2("Read more"),
      links(
        [
          "Applying back pressure when overloaded",
          "http://mechanical-sympathy.blogspot.com/2012/05/apply-back-pressure-when-overloaded.html",
        ],
        ["Little’s law, on Wikipedia", "https://en.wikipedia.org/wiki/Little%27s_law"],
        ["It’s all a numbers game (video)", "https://www.youtube.com/watch?v=1KRYH75wgy4"],
        [
          "What is the difference between a message queue and a task queue?",
          "https://www.quora.com/What-is-the-difference-between-a-message-queue-and-a-task-queue-Why-would-a-task-queue-require-a-message-broker-like-RabbitMQ-Redis-Celery-or-IronMQ-to-function",
        ],
        [
          "Scalability for dummies: asynchronism",
          "https://web.archive.org/web/20220926171507/https://www.lecloud.net/post/9699762917/scalability-for-dummies-part-4-asynchronism",
        ],
      ),
      pause({
        id: "queues-and-back-pressure-1",
        skillId: "sd-reliability",
        q: "During a rush, jobs wait 20 minutes in the queue. Most callers give up after 30 seconds. What are the workers doing?",
        options: [
          "Working well, because they are never idle",
          "Mostly finishing jobs that nobody is waiting for any more",
          "Nothing, because the queue is blocked",
        ],
        answer: 1,
        why: "By the time a job is done, its caller left long ago and has perhaps sent it again. A short limit would let the workers spend their time on people who are still there.",
      }),
    ],
  },

  "more-than-one-database": {
    keep: [
      "Replicas help you read. They do nothing for writes, and they run a little behind.",
      "Federation splits by subject, sharding by key. Both make joins your job.",
      "Denormalising stores an answer in advance: quicker to read, more work to keep right.",
    ],
    cards: [
      {
        q: "What does a read replica do for you?",
        a: "It answers reads, so the primary has more time for writes. It can also take over if the primary dies.",
      },
      {
        q: "What is replication lag?",
        a: "The time until a change on the primary has reached a replica.",
      },
      {
        q: "What is federation?",
        a: "Splitting a database by subject, such as users, products and forums.",
      },
      {
        q: "What are the drawbacks of two primaries?",
        a: "Someone has to choose where to write, conflicts must be settled, and keeping them in step makes writes slow or answers inconsistent.",
      },
      {
        q: "What is a materialised view?",
        a: "A stored query result that the database can keep up to date for you.",
      },
    ],
    source: primer(
      "#master-slave-replication",
      "The sections on replication, federation, sharding and denormalisation joined and rewritten. It says primary and replica where the original says master and slave. The programs and exercise are new.",
    ),
    blocks: [
      p(
        "One database, good indexes and a cache will take you a long way. When they are not enough, there are four ways to share the work. Each solves a different problem, so start by asking what your database is short of.",
      ),
      h2("1. Replication: copies of everything"),
      p(
        "One database, the **primary**, takes all the writes. It passes every change on to one or more **replicas**, and those answer reads. Older texts call them master and slave. If the primary dies, people can still read until a replica is promoted to take its place.",
      ),
      diagram({
        title: "One primary, two replicas",
        alt: "The booking service writes to the primary database. The primary copies its changes to two replicas. The booking service reads from the replicas.",
        nodes: [
          { id: "svc", label: "Booking service", kind: "service", at: [0, 1] },
          { id: "primary", label: "Primary", kind: "store", at: [1, 0] },
          { id: "r1", label: "Replica 1", kind: "store", at: [2, 0] },
          { id: "r2", label: "Replica 2", kind: "store", at: [2, 1] },
        ],
        edges: [
          { from: "svc", to: "primary", label: "write" },
          { from: "primary", to: "r1", label: "copy", dashed: true },
          { from: "primary", to: "r2", label: "copy", dashed: true },
          { from: "r2", to: "svc", label: "read" },
        ],
      }),
      p("The copying takes a moment. Watch what a patient can see in between."),
      program(
        "lag.py",
        `primary = {}
replica = {}
to_copy = []


def write(slot, patient):
    primary[slot] = patient
    to_copy.append((slot, patient))


def copy_changes():
    while to_copy:
        slot, patient = to_copy.pop(0)
        replica[slot] = patient


write("Mon 10:00", "Asha")

print("primary:", primary.get("Mon 10:00"))
print("replica:", replica.get("Mon 10:00"))

copy_changes()
print("replica, a moment later:", replica.get("Mon 10:00"))`,
      ),
      run(
        "python lag.py",
        `primary: Asha
replica: None
replica, a moment later: Asha`,
      ),
      p(
        "Notice the second line. Asha has just booked. If her next page reads from the replica, her booking is not there, and she books again. This is **replication lag**. The usual cure is to let people read their own recent changes from the primary, and everything else from a replica.",
      ),
      p(
        "You can also have **two primaries** that both accept writes and tell each other. Either can fail and the other carries on. In return:",
      ),
      ul(
        "Something must decide which one each write goes to: a load balancer or your program.",
        "Either they check with each other before saying “saved”, which is slow, or they do not, and then both can give away the same slot.",
        "Conflicts have to be settled, and they become more common with every database that takes writes.",
      ),
      p("Both kinds of replication share some drawbacks:"),
      ul(
        "If the primary dies before it has passed on its latest changes, those are lost.",
        "Every replica repeats every write. With many writes, replicas spend their time copying instead of answering.",
        "More replicas mean more copying and more lag.",
        "Some databases write with many threads on the primary and replay with only one on the replica, so the replica falls behind.",
        "More machines, and extra steps for promoting a replica.",
      ),
      h2("2. Federation: split by subject"),
      p(
        "Give each subject its own database: one for users, one for products, one for the forum. Each gets less traffic, more of its data fits into memory, and they can take writes at the same time. This is also called functional partitioning.",
      ),
      ul(
        "It does not help if a single table is the problem.",
        "Your program has to know which database to ask.",
        "A question that needs two of them can no longer be one join.",
        "More machines, more to look after.",
      ),
      h2("3. Sharding: split by key"),
      p(
        "Give each database a part of the same table. You did this in “Split the data”. As with federation, each part gets less traffic and has smaller indexes, and they can write at the same time. If one fails, the others keep working, though you still need copies so as not to lose data. A common way is to split people by the first letter of the surname or by where they live.",
      ),
      ul(
        "Your program and its queries get more complicated.",
        "Parts fill unevenly. A few very busy users can overload one of them. Moving data later is work, and **consistent hashing** keeps that small.",
        "Joining across parts is slow and is up to you.",
        "More machines, more to look after.",
      ),
      h2("4. Denormalisation: store the answer"),
      p(
        "Phase 3 told you to keep each fact in one place. Sometimes you break that rule on purpose. This table holds a million bookings, and every page shows how many clinic 7 has.",
      ),
      program(
        "copies.py",
        `import sqlite3
import time

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE bookings (id INTEGER PRIMARY KEY, clinic INTEGER)")
db.execute("CREATE TABLE totals (clinic INTEGER PRIMARY KEY, bookings INTEGER)")
db.executemany(
    "INSERT INTO bookings (clinic) VALUES (?)",
    ((n % 200,) for n in range(1_000_000)),
)
db.execute("INSERT INTO totals SELECT clinic, COUNT(*) FROM bookings GROUP BY clinic")


def ask(name, question):
    start = time.perf_counter()
    answer = db.execute(question).fetchone()[0]
    print(f"{name}: {answer} in {(time.perf_counter() - start) * 1000:.2f} ms")


ask("count them", "SELECT COUNT(*) FROM bookings WHERE clinic = 7")
ask("look it up", "SELECT bookings FROM totals WHERE clinic = 7")`,
      ),
      run(
        "python copies.py",
        `count them: 5000 in 33.12 ms
look it up: 5000 in 0.07 ms`,
        { varies: true },
      ),
      p(
        "The second way is hundreds of times quicker, and it is a copy. From now on, each booking has to change two tables, in one transaction. Many services read a hundred or a thousand times for each write, so that can be a good bargain. PostgreSQL and Oracle can keep such a table for you, as a **materialised view**.",
      ),
      ul(
        "The data is stored twice.",
        "Rules that keep the copies in step make the database more complicated.",
        "With many writes it can end up slower than before.",
      ),
      h2("Which one?"),
      table(
        ["What you are short of", "Try", "Because"],
        [
          ["Time to answer reads", "A cache, then replicas", "Copies share the reading"],
          ["Time for one heavy question", "Denormalisation", "The answer is prepared in advance"],
          ["Room, as unrelated subjects compete", "Federation", "Each gets its own machine"],
          [
            "Time for writes, or space, in one huge table",
            "Sharding",
            "Only this splits the writes",
          ],
        ],
      ),
      yourTurn(
        "Your service writes 5,000 times a second and reads 500 times. The primary is overloaded. A colleague suggests three more replicas. What do you answer?",
        "They would not help. Every replica has to repeat all 5,000 writes, and the primary has more copying to do than before. Reads were never the problem. Find out whether the writes can be fewer or grouped, and if not, split them.",
      ),
      h2("Read more"),
      links(
        [
          "Scalability, availability, stability, patterns",
          "http://www.slideshare.net/jboner/scalability-availability-stability-patterns/",
        ],
        [
          "Multi-master replication, on Wikipedia",
          "https://en.wikipedia.org/wiki/Multi-master_replication",
        ],
        [
          "Scaling up to your first 10 million users (video)",
          "https://www.youtube.com/watch?v=kKjm4ehYiMs",
        ],
        [
          "The coming of the shard",
          "http://highscalability.com/blog/2009/8/6/an-unorthodox-approach-to-database-design-the-coming-of-the.html",
        ],
        ["Shards, on Wikipedia", "https://en.wikipedia.org/wiki/Shard_(database_architecture)"],
        [
          "The magic of consistent hashing",
          "http://www.paperplanes.de/2011/12/9/the-magic-of-consistent-hashing.html",
        ],
        ["Denormalization, on Wikipedia", "https://en.wikipedia.org/wiki/Denormalization"],
        [
          "Scalability for dummies: databases",
          "https://web.archive.org/web/20220602114024/https://www.lecloud.net/post/7994751381/scalability-for-dummies-part-2-database",
        ],
      ),
      pause({
        id: "more-than-one-database-1",
        skillId: "sd-data",
        q: "A patient changes her phone number and the next page still shows the old one. A second later it is right. What is the most likely reason?",
        options: [
          "The write failed and was repeated",
          "The page was read from a replica that had not received the change yet",
          "The two databases hold different patients",
        ],
        answer: 1,
        why: "The change reached the primary at once and the replica a moment later. Read a person’s own fresh changes from the primary and the surprise disappears.",
      }),
    ],
  },

  "split-into-services": {
    keep: [
      "Split when separate teams need to change separate parts. A split adds a network between things that used to be one call.",
      "Services come and go, so keep a register of who is alive, and forget whoever falls silent.",
    ],
    cards: [
      {
        q: "What is a microservice?",
        a: "A small service that is released on its own and does one job through a clear interface.",
      },
      {
        q: "What does service discovery do?",
        a: "It keeps track of the names, addresses and ports of running services, so that they can find each other.",
      },
      {
        q: "What is a health check?",
        a: "A regular question, often to an HTTP address, that shows whether a service is working.",
      },
      {
        q: "Name a cost of microservices.",
        a: "More to deploy, to run and to watch.",
      },
    ],
    source: primer("#application-layer", "Rewritten, with a new diagram, program and exercise."),
    blocks: [
      p(
        "So far one program shows the pages and applies the rules. You can separate the two. The **web layer** talks to browsers. The **application layer** behind it does the work. Then you can add servers to whichever is busy, and a new feature for the phone app does not touch the website. Workers that empty the queues live in the application layer too.",
      ),
      h2("Smaller and smaller"),
      p(
        "Go on splitting and you arrive at **microservices**: small programs that each do one job, are released on their own, and talk to each other over the network. A site such as Pinterest could have one for profiles, one for followers, one for the feed, one for search and one for uploading photos. The idea behind it is the **single responsibility principle**: one job, one owner. A small team with a small service can move quickly.",
      ),
      diagram({
        title: "A web layer in front of separate services",
        alt: "Phones and browsers talk to web servers. The web servers call three services: bookings, payments and messages. Each service has its own store.",
        nodes: [
          { id: "client", label: "Phones, browsers", kind: "client", at: [0, 1], many: true },
          { id: "web", label: "Web servers", kind: "service", at: [1, 1], many: true },
          { id: "book", label: "Bookings", kind: "service", at: [2, 0] },
          { id: "pay", label: "Payments", kind: "service", at: [2, 1] },
          { id: "msg", label: "Messages", kind: "service", at: [2, 2] },
          { id: "d1", label: "Bookings data", kind: "store", at: [3, 0] },
          { id: "d2", label: "Payments data", kind: "store", at: [3, 1] },
          { id: "d3", label: "Queue of texts", kind: "queue", at: [3, 2] },
        ],
        edges: [
          { from: "client", to: "web" },
          { from: "web", to: "book" },
          { from: "web", to: "pay" },
          { from: "web", to: "msg" },
          { from: "book", to: "d1" },
          { from: "pay", to: "d2" },
          { from: "msg", to: "d3" },
        ],
      }),
      h2("How do they find each other?"),
      p(
        "Servers are started, moved and replaced all day, so an address in a settings file is soon wrong. Instead, each service reports to a register every few seconds: here I am. Whoever has not been heard from for a while is dropped.",
      ),
      program(
        "registry.py",
        `class Registry:
    def __init__(self, forget_after=10):
        self.forget_after = forget_after
        self.last_seen = {}

    def hello(self, service, address, now):
        self.last_seen[service, address] = now

    def find(self, service, now):
        return [
            address
            for (name, address), seen in self.last_seen.items()
            if name == service and now - seen <= self.forget_after
        ]


registry = Registry()
registry.hello("payments", "10.0.0.4", now=0)
registry.hello("payments", "10.0.0.5", now=0)
print("second  5:", registry.find("payments", now=5))

registry.hello("payments", "10.0.0.5", now=9)  # 10.0.0.4 has gone quiet
print("second 15:", registry.find("payments", now=15))`,
      ),
      run(
        "python registry.py",
        `second  5: ['10.0.0.4', '10.0.0.5']
second 15: ['10.0.0.5']`,
      ),
      p(
        "Notice that nobody announced a failure. The first server simply stopped saying hello. This is **service discovery**, and Consul, etcd and ZooKeeper are well-known tools for it. They can also ask each service whether it is well, usually at an HTTP address made for this **health check**. Consul and etcd can hold shared settings too.",
      ),
      h2("What it costs"),
      ul(
        "A call inside one program becomes a message that can be slow or get lost. All of phase 5 now applies to it.",
        "Ten services need ten releases, ten sets of logs and ten alarms.",
        "It changes how teams work as much as how the code looks.",
      ),
      note(
        "Start with one",
        "A single program with clear boundaries inside, like the four files in phase 2, can be split later along those boundaries. A split in the wrong place is hard to undo.",
      ),
      yourTurn(
        "Set `forget_after` to 3, then to 60. What goes wrong with each?",
        "With 3, both servers are gone at second 5 although they are fine, because they had not said hello in time. With 60, the dead server is still on the list at second 15, and callers keep running into it. The limit should be a few times longer than the gap between two hellos.",
      ),
      h2("Read more"),
      links(
        [
          "Introduction to architecting systems for scale",
          "http://lethain.com/introduction-to-architecting-systems-for-scale",
        ],
        [
          "What you need to know about building microservices",
          "https://cloudncode.wordpress.com/2016/07/22/msa-getting-started/",
        ],
        ["Microservices, on Wikipedia", "https://en.wikipedia.org/wiki/Microservices"],
        [
          "Service-oriented architecture, on Wikipedia",
          "https://en.wikipedia.org/wiki/Service-oriented_architecture",
        ],
        [
          "Introduction to ZooKeeper",
          "http://www.slideshare.net/sauravhaloi/introduction-to-apache-zookeeper",
        ],
        ["Consul documentation", "https://www.consul.io/docs/index.html"],
        [
          "Crack the system design interview",
          "http://www.puncsky.com/blog/2016-02-13-crack-the-system-design-interview",
        ],
      ),
      pause({
        id: "split-into-services-1",
        skillId: "sd-trade-studies",
        q: "Three people build a booking site together. Somebody proposes twelve microservices from the start. What is the strongest argument against it?",
        options: [
          "Microservices are out of fashion",
          "Three people would spend their time on releases, networks and logs, and gain nothing that a split is meant to give",
          "Twelve services would be slower to write in Python",
        ],
        answer: 1,
        why: "Splitting lets many teams work without waiting for each other. Three people have no such problem, and would still pay the full price.",
      }),
    ],
  },

  "layers-of-a-cache": {
    keep: [
      "Put a cache as close to the reader as its freshness allows.",
      "Each layer absorbs most of what reaches it, so only a small fraction hits the database.",
    ],
    cards: [
      {
        q: "Why do large services stack browser, CDN, and application caches?",
        a: "Each layer trades freshness and control for speed. Together they cut both latency and database load by an order of magnitude.",
      },
      {
        q: "What happens when all cache layers miss at the same time?",
        a: "The request falls through to the database. If many readers miss on the same key at once, the database can be overwhelmed.",
      },
    ],
    blocks: [
      p(
        "A single cache in front of a database helps, but real systems stack several. Static assets stop in the browser or at a CDN edge near the user. Shared API results stop in an in-memory application cache. Only the misses reach the database.",
      ),
      diagram({
        title: "Four layers in front of the data",
        alt: "A request goes through the browser cache, then a CDN, then an application cache, and only misses reach the database.",
        nodes: [
          box("browser", "Browser", "client", [0, 0]),
          box("cdn", "CDN", "network", [1, 0]),
          box("cache", "App cache", "cache", [2, 0]),
          box("db", "Database", "store", [3, 0]),
        ],
        edges: lines("browser → cdn: miss", "cdn → cache: miss", "cache → db: miss"),
        }),
      program(
        "layers.py",
        `layers = [
    ("browser", 0.50, 0),
    ("cdn", 0.60, 15),
    ("app cache", 0.70, 2),
    ("database", 1.00, 25),
]

requests = 1000
total_ms = 0
remaining = requests
for name, hit_rate, ms in layers:
    served = int(round(remaining * hit_rate))
    remaining -= served
    total_ms += served * ms
    print(f"{name:10s}: served {served:4d} at {ms:2d} ms")
print(f"average: {total_ms / requests:.1f} ms")`,
      ),
      run(
        "python layers.py",
        `browser   : served  500 at  0 ms
cdn       : served  300 at 15 ms
app cache : served  140 at  2 ms
database  : served   60 at 25 ms
average: 6.3 ms`,
      ),
      p(
        "Even though every database read takes 25 ms, only 60 of 1,000 requests ever touch it. The average response drops to 6.3 ms without making the database itself any faster.",
      ),
      pause({
        id: "cache-layers-1",
        skillId: "sd-scale",
        q: "Where should a personal appointment note that changes every minute be cached?",
        options: [
          "On a public CDN for 24 hours",
          "Either not cached at all or in a short-lived private cache keyed by user",
          "In the browser forever with no expiry",
        ],
        answer: 1,
        why: "Private, fast-changing data must never sit in a shared public CDN where other users could read it or see stale values.",
      }),
    ],
  },
  "rate-limiting": {
    keep: [
      "A token bucket allows short bursts while capping the long-term average rate.",
      "Return 429 Too Many Requests with a retry hint instead of letting the server fall over.",
    ],
    cards: [
      {
        q: "How does a token bucket handle a sudden burst of requests?",
        a: "As long as tokens have accumulated up to capacity, the burst passes immediately. Once empty, requests are blocked until new tokens refill.",
      },
      {
        q: "Why is rate limiting safer at the edge or load balancer than inside the database?",
        a: "Blocking excess traffic early keeps CPU, memory, and database connections free for legitimate callers.",
      },
    ],
    blocks: [
      p(
        "Without a limit, one buggy script or sudden traffic spike can exhaust every worker and take down your service for everyone. A **token bucket** keeps a small reserve of tokens that refills at a steady rate: each request takes one token, and when the bucket is empty, extra requests are turned away.",
      ),
      program(
        "token_bucket.py",
        `class TokenBucket:
    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.tokens = capacity
        self.refill_per_sec = refill_per_sec
        self.last = 0.0

    def allow(self, now):
        elapsed = now - self.last
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_per_sec)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

bucket = TokenBucket(capacity=3, refill_per_sec=1)
for t in [0.0, 0.1, 0.2, 0.3, 1.3, 1.4]:
    print(f"t={t:.1f}s -> {'allow' if bucket.allow(t) else 'block'}")`,
      ),
      run(
        "python token_bucket.py",
        `t=0.0s -> allow
t=0.1s -> allow
t=0.2s -> allow
t=0.3s -> block
t=1.3s -> allow
t=1.4s -> block`,
      ),
      p(
        "The first three requests pass immediately because the bucket started full. The fourth at `0.3s` is blocked. One second later, a single token has refilled, so `1.3s` passes and `1.4s` is blocked again.",
      ),
      pause({
        id: "rate-limit-1",
        skillId: "sd-scale",
        q: "A token bucket has capacity 3 and refills 1 token per second. After it is emptied, 4 seconds pass with no traffic. How many requests can pass immediately?",
        options: [
          "4 requests",
          "3 requests",
          "1 request",
        ],
        answer: 1,
        why: "The bucket never holds more than its capacity, so extra refill time is capped at 3 tokens.",
      }),
    ],
  },
};

export default lessons;
