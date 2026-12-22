import type { LessonBody } from "../types";
import {
  change,
  diagram,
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
  "a-request-and-an-answer": {
    keep: [
      "A server is a program that waits for a question, answers it, and waits again.",
      "What a server keeps in memory is gone when it stops.",
    ],
    cards: [
      {
        q: "What does a web server do?",
        a: "It waits for a request, works out an answer, sends it back and waits for the next one.",
      },
      {
        q: "What does status 200 mean?",
        a: "The request worked. 404 means the server does not have what you asked for.",
      },
    ],
    blocks: [
      p(
        "Somebody taps “Show free times”. Half a second later the times are on the screen. In between, the phone sent a short text across the internet, a program read it, and another short text came back. Here is a program that can be on the other end.",
      ),
      program(
        "server.py",
        `import json
from http.server import BaseHTTPRequestHandler, HTTPServer

free = {"clinic-7": ["Mon 10:00", "Mon 10:15"]}


class Booking(BaseHTTPRequestHandler):
    def do_GET(self):
        clinic = self.path.strip("/")
        answer = json.dumps(free.get(clinic, []))
        self.send_response(200)
        self.end_headers()
        self.wfile.write(answer.encode())


HTTPServer(("", 8000), Booking).serve_forever()`,
      ),
      p(
        "Start it with `python server.py`. It prints nothing and does not stop, because it is waiting. Leave it running, open a second terminal in the same folder and ask it something.",
      ),
      run("curl -s http://localhost:8000/clinic-7", `["Mon 10:00", "Mon 10:15"]`, {
        server: "python server.py",
      }),
      p(
        "`curl` sends a request and prints the answer. You can also open `http://localhost:8000/clinic-7` in a browser and see the same text. Your computer plays both parts here: `localhost` means “this machine”, and 8000 is the door the server is listening at.",
      ),
      h2("What travelled"),
      p(
        "The request was a few lines of text. The first one said `GET /clinic-7`: please give me the thing with this name. The answer began with a number, 200, which means that it worked. You have probably met another of these numbers: 404, “I do not have that.”",
      ),
      p("Ask for a clinic that does not exist."),
      run("curl -s http://localhost:8000/clinic-99", "[]", { server: "python server.py" }),
      p(
        "Notice that the server says there are no free times. It ought to say that it has never heard of clinic 99. A patient with a typing mistake would conclude that the clinic is full. An answer can work perfectly and still be wrong.",
      ),
      yourTurn(
        "Make the server send 404 for a clinic it does not know. You need `clinic in free`, and somewhere to use it.",
        "`self.send_response(200 if clinic in free else 404)`. Stop the server with Ctrl+C and start it again, or it will go on running the old program. `curl -i` shows you the number as well as the text.",
      ),
      h2("Now switch it off"),
      p(
        "Suppose the server could also save bookings, in a dictionary next to `free`. Press Ctrl+C and start it again. Every booking since the morning has gone, because the dictionary lived in the program’s memory and ended with it. Phase 3 is about somewhere safer to keep them.",
      ),
      pause({
        id: "a-request-and-an-answer-1",
        skillId: "en-shipping",
        q: "You fix a bug in server.py and save the file. The running server still gives the old answer. Why?",
        options: [
          "The browser has remembered the old answer",
          "The server read the file when it started and has not looked at it since",
          "The fix must be wrong",
        ],
        answer: 1,
        why: "Python reads the file once, at the start. Restart the server and it reads the new version. Putting new code in front of people always includes this step.",
      }),
    ],
  },

  "read-code-you-did-not-write": {
    keep: [
      "Follow one action from start to finish before you read anything else.",
      "Let the program tell you who called whom. It is never out of date.",
    ],
    cards: [
      {
        q: "How do you start reading a large program?",
        a: "Pick one action, find where it enters, and follow it until something is saved or sent.",
      },
      {
        q: "What does a stack trace show?",
        a: "Which function called which, down to the line you are on.",
      },
    ],
    blocks: [
      p(
        "Most of the code you will work on was written by someone else, and there is far too much of it to read from the top. So do not. Choose one thing that the program does and follow it. Here is a small booking service in four files.",
      ),
      program(
        "app.py",
        `from booking import book


def handle(request):
    return book(request["slot"], request["patient"])


print(handle({"slot": "Mon 10:00", "patient": "Asha"}))`,
      ),
      program(
        "booking.py",
        `from messages import send_confirmation
from store import save


def book(slot, patient):
    save(slot, patient)
    send_confirmation(patient, slot)
    return "booked"`,
      ),
      program(
        "messages.py",
        `def send_confirmation(patient, slot):
    print(f"text to {patient}: see you {slot}")`,
      ),
      program(
        "store.py",
        `bookings = []


def save(slot, patient):
    bookings.append((slot, patient))`,
      ),
      run("python app.py", "text to Asha: see you Mon 10:00\nbooked"),
      h2("Ask the program for a map"),
      p(
        "Your question is: where does a booking end up? You could open the files one after another. Or put a small spy at the place that interests you. `inspect.stack()` lists the functions that are busy right now, the newest first.",
      ),
      change(
        "store.py",
        "    bookings.append((slot, patient))",
        `    import inspect
    print(" <- ".join(frame.function for frame in inspect.stack()))
    bookings.append((slot, patient))`,
      ),
      run(
        "python app.py",
        "save <- book <- handle <- <module>\ntext to Asha: see you Mon 10:00\nbooked",
      ),
      p(
        "Notice the first line. Read it from right to left: the program called `handle`, which called `book`, which called `save`. One line has shown you the path through three files, and it cannot be out of date the way a diagram can.",
      ),
      h2("Who else touches it?"),
      p("Before you change `bookings`, find everyone who uses it. Search for the word."),
      run(
        'grep -n "bookings" *.py',
        "store.py:1:bookings = []\nstore.py:7:    bookings.append((slot, patient))",
      ),
      p(
        "Only `store.py` does, so you may change how bookings are kept without touching the other three files. That is what good boundaries give you. In a larger program the list might have forty lines, and then you know that the change is a big one before you start.",
      ),
      ul(
        "Find the way in: a web address, a button or a command.",
        "Follow one action until something is saved or sent.",
        "Write the path down in one line.",
        "Only then read the parts next to it.",
      ),
      yourTurn(
        "Remove the spy from `store.py` and put the same two lines into `send_confirmation`. What does it print?",
        "`send_confirmation <- book <- handle <- <module>`. The path is the same up to `book`, which is where the two jobs part. If you wanted to stop the text message without losing the booking, that is the place.",
      ),
      pause({
        id: "read-code-1",
        skillId: "en-reading",
        q: "You join a project with 200,000 lines. Your first task is to fix the wording of the cancellation email. What do you do first?",
        options: [
          "Read the main folders so that you understand the design",
          "Search for a phrase from the email and follow the callers from there",
          "Ask for a diagram of the whole system",
        ],
        answer: 1,
        why: "The phrase takes you straight to the place, and its callers show you when the email is sent. You learn one real path through the code while you do useful work.",
      }),
    ],
  },

  "let-a-test-catch-it": {
    keep: [
      "Write down what must be true and let the computer check it, every time.",
      "See the test fail first. A test that has never failed may be testing nothing.",
    ],
    cards: [
      {
        q: "Why should you see a new test fail before you fix the code?",
        a: "It proves that the test can notice the problem.",
      },
    ],
    blocks: [
      p("The first version of `book` is short. Read it and look for a mistake."),
      program(
        "booking.py",
        `diary = {}


def book(slot, patient):
    diary[slot] = patient
    return "booked"`,
      ),
      p(
        "It looks fine, and it says “booked”. The rule of the clinic is that a slot belongs to one patient. Write the rule as a program. `assert` means: this must be true, stop if it is not.",
      ),
      program(
        "test_booking.py",
        `from booking import book

assert book("Mon 10:00", "Asha") == "booked"
assert book("Mon 10:00", "Ravi") == "taken", "one slot, two patients"

print("all good")`,
      ),
      run(
        "python test_booking.py",
        `Traceback (most recent call last):
…
AssertionError: one slot, two patients`,
      ),
      p(
        "Notice that the second line caught it. Ravi was booked into Asha’s slot, and Asha has silently vanished from the diary. You read the code a minute ago and may well have thought it was right.",
      ),
      p("Now repair it and run the same test."),
      change(
        "booking.py",
        "    diary[slot] = patient",
        `    if slot in diary:
        return "taken"
    diary[slot] = patient`,
      ),
      run("python test_booking.py", "all good"),
      p(
        "The test took two lines and will still be there next year, when somebody who has never met you changes `book`. If they break the rule, they find out in a second. Without the test, Asha finds out in the waiting room.",
      ),
      h2("What to test"),
      ul(
        "**The rules that would hurt someone if they broke.** Two patients in one slot, or the wrong person’s record.",
        "**The edges.** The last slot of the day, an empty name, the same request twice.",
        "**Every bug you find.** Write the test that shows it, then fix it. It cannot come back unnoticed.",
      ),
      p(
        "You do not need to test everything. A test for a rule nobody cares about costs time whenever the code changes and protects nobody.",
      ),
      yourTurn(
        "What should happen when Asha books the slot that is already hers? Decide, write the line that checks it, and see whether it passes.",
        '`assert book("Mon 10:00", "Asha") == "booked"` fails, because the program answers “taken”. If a phone sends the same request twice, that answer is confusing. The question was never settled until you wrote it down, and settling such questions is half the value of a test.',
      ),
      pause({
        id: "let-a-test-catch-it-1",
        skillId: "en-testing",
        q: "You write a test for a bug that a patient reported. It passes straight away, although you have not fixed anything yet. What does that tell you?",
        options: [
          "The bug has gone",
          "The test does not check the thing that went wrong",
          "The code did not need fixing",
        ],
        answer: 1,
        why: "The bug is still there, so a test that passes is looking somewhere else. Change it until it fails for the right reason, and then fix the code.",
      }),
    ],
  },

  "give-it-to-a-few-people-first": {
    keep: [
      "Put a change in front of a few people first, and keep a way back that takes seconds.",
      "While old and new versions run side by side, each must be able to read what the other writes.",
    ],
    cards: [
      {
        q: "What is a feature flag?",
        a: "A setting that decides who sees new code. You can turn it off without a new release.",
      },
      {
        q: "Why use a hash of the patient’s name to choose the group?",
        a: "The same patient always gets the same answer, without a list to look after.",
      },
    ],
    blocks: [
      p(
        "The new booking page is ready and the tests pass. Tests can only find the problems somebody thought of. Real people use old phones, slow trains and names with apostrophes. So show the page to a few of them first, and watch.",
      ),
      program(
        "rollout.py",
        `import hashlib


def sees_new_page(patient, percent):
    digest = hashlib.sha256(f"new-page/{patient}".encode()).hexdigest()
    return int(digest, 16) % 100 < percent


patients = [f"patient-{n}" for n in range(10_000)]

for percent in [1, 10, 100, 0]:
    group = sum(sees_new_page(p, percent) for p in patients)
    print(f"{percent:3}% setting: {group:6,} patients see the new page")`,
      ),
      run(
        "python rollout.py",
        `  1% setting:    117 patients see the new page
 10% setting:    994 patients see the new page
100% setting: 10,000 patients see the new page
  0% setting:      0 patients see the new page`,
      ),
      p(
        "A **hash** turns any text into a large number that looks random and is always the same for the same text. The last two digits of that number put each patient into one of a hundred groups. Nobody has to keep a list, and nobody sees the new page on Monday and the old one on Tuesday.",
      ),
      p(
        "Notice the last line. If something goes wrong, you set the number to 0 and everyone is back on the old page. You do not have to build, test and release anything while people are complaining.",
      ),
      h2("Old and new at the same time"),
      p(
        "For a few days, two versions of the program run side by side. The new one also stores the patient’s language. The old one has never heard of it. Both must be able to read all the bookings.",
      ),
      program(
        "formats.py",
        `def read_booking(message):
    return message["slot"], message["patient"], message.get("language", "en")


from_old_app = {"slot": "Mon 10:00", "patient": "Asha"}
from_new_app = {"slot": "Mon 10:15", "patient": "Ravi", "language": "te"}

print(read_booking(from_old_app))
print(read_booking(from_new_app))`,
      ),
      run("python formats.py", "('Mon 10:00', 'Asha', 'en')\n('Mon 10:15', 'Ravi', 'te')"),
      p(
        '`message.get("language", "en")` means: use the language if there is one, and English if there is not. Add new fields in this way and leave the old ones alone. Remove a field only when no running version reads it any more, which is usually a release or two later.',
      ),
      yourTurn(
        'Change `message.get("language", "en")` to `message["language"]` and run the program again. When would you have found out in real life?',
        "It stops with `KeyError: 'language'` at Asha’s booking. Your own tests might well have passed, because you make your test bookings with the new app. The first failure would have come from a patient whose booking was a day old.",
      ),
      pause({
        id: "give-it-to-a-few-1",
        skillId: "en-shipping",
        q: "The new page is at 10% and the number of finished bookings among those patients has dropped by a third. Nobody knows why yet. What do you do first?",
        options: [
          "Set the flag to 0%, then look for the cause",
          "Find the cause, then release a fix",
          "Raise it to 50% to get better numbers",
        ],
        answer: 0,
        why: "Going back takes seconds and stops the damage. The cause will still be there in the logs when everyone has calmed down.",
      }),
    ],
  },

  "from-a-name-to-an-address": {
    keep: [
      "DNS turns a name into an address, and everyone along the way keeps a copy for a while.",
      "A change to a DNS record reaches people only when their copy has expired.",
    ],
    cards: [
      {
        q: "What does DNS do?",
        a: "It translates a name such as www.example.com into an IP address.",
      },
      {
        q: "What are A, CNAME, MX and NS records?",
        a: "A: name to address. CNAME: name to another name. MX: the mail servers. NS: the name servers for the domain.",
      },
      {
        q: "What is a TTL?",
        a: "Time to live: how long a copy may be kept before it has to be fetched again.",
      },
    ],
    source: primer(
      "#domain-name-system",
      "Rewritten for beginners, with a new program, diagram and exercise. Some old links were left out.",
    ),
    blocks: [
      p(
        "People remember `clinic.example`. Computers send messages to numbers such as `203.0.113.7`, called **IP addresses**. The **domain name system**, or DNS, is the phone book in between.",
      ),
      diagram({
        title: "Looking up a name",
        alt: "A phone asks a DNS resolver, which asks the root servers, then the servers for .example, then the clinic’s own name server. The phone then connects to the address it was given.",
        nodes: [
          { id: "phone", label: "Phone", kind: "client", at: [0, 1] },
          { id: "resolver", label: "Resolver", kind: "network", at: [1, 1] },
          { id: "root", label: "Root servers", kind: "network", at: [2, 0] },
          { id: "tld", label: "Servers for .example", kind: "network", at: [2, 1] },
          { id: "own", label: "Clinic’s name server", kind: "network", at: [2, 2] },
          { id: "web", label: "Clinic website", kind: "service", at: [0, 2] },
        ],
        edges: [
          { from: "phone", to: "resolver", label: "1" },
          { from: "resolver", to: "root", label: "2" },
          { from: "resolver", to: "tld", label: "3" },
          { from: "resolver", to: "own", label: "4" },
          { from: "phone", to: "web", label: "5" },
        ],
      }),
      p(
        "DNS is a tree. A few servers at the top know who looks after each ending, such as `.com`. Those know who looks after each name. Your internet provider or your router tells your phone which **resolver** to ask, and the resolver walks down the tree for you.",
      ),
      h2("Everyone keeps a copy"),
      p(
        "Walking down the tree for every click would be slow, so the resolver keeps the answer. So do your computer and your browser. Each record says how long a copy may be kept: its **time to live**, or TTL. Here it is 300 seconds.",
      ),
      program(
        "names.py",
        `name_server = {"clinic.example": "203.0.113.7"}


class Resolver:
    def __init__(self, keep_for):
        self.keep_for = keep_for
        self.copies = {}

    def look_up(self, name, now):
        address, until = self.copies.get(name, (None, 0))
        if now >= until:
            address = name_server[name]
            self.copies[name] = (address, now + self.keep_for)
        return address


resolver = Resolver(keep_for=300)

print("second   0:", resolver.look_up("clinic.example", now=0))

# The clinic moves to a new server and changes its record.
name_server["clinic.example"] = "203.0.113.99"

print("second  60:", resolver.look_up("clinic.example", now=60))
print("second 300:", resolver.look_up("clinic.example", now=300))`,
      ),
      run(
        "python names.py",
        `second   0: 203.0.113.7
second  60: 203.0.113.7
second 300: 203.0.113.99`,
      ),
      p(
        "Notice the second line. The clinic has already moved, and this visitor is still sent to the old building. Nothing is broken. The copy simply has not run out. When you plan a move, lower the TTL a day before, and keep the old server running until the last copies have expired.",
      ),
      h2("Four kinds of record"),
      table(
        ["Record", "What it says"],
        [
          ["**A** (address)", "This name has this IP address."],
          [
            "**CNAME** (canonical name)",
            "This name is another name for that one, as `www.clinic.example` is for `clinic.example`.",
          ],
          ["**MX** (mail exchange)", "Mail for this domain goes to these servers."],
          ["**NS** (name server)", "Ask these servers about this domain."],
        ],
      ),
      h2("DNS can spread the traffic"),
      p(
        "Companies such as Cloudflare and Amazon (Route 53) run name servers for you. Some of them can give different people different addresses:",
      ),
      ul(
        "**Weighted round robin.** Take turns, with a larger share for larger servers. Useful for keeping people away from a server that is being repaired, or for trying a new version on a few.",
        "**By latency.** Send each visitor to the place that answers quickest.",
        "**By location.** Send visitors from India to the servers in India.",
      ),
      h2("What it costs"),
      ul(
        "The first look-up adds a small delay. Copies hide it afterwards.",
        "Running name servers well is hard, so governments, internet providers and large companies do it for most of us.",
        "If the name servers are down, nobody can find you, even though your own servers are fine. In October 2016 an attack on the DNS company Dyn made Twitter and other sites unreachable for many people.",
      ),
      yourTurn(
        "Set `keep_for` to 60. Who pays for the shorter time?",
        "The visitor at second 60 now gets the new address. The name server pays, because it can be asked five times as often, and visitors pay with a slower first click more often. Keep it short before a move and long the rest of the time.",
      ),
      h2("Read more"),
      links(
        ["Domain Name System, on Wikipedia", "https://en.wikipedia.org/wiki/Domain_Name_System"],
        ["Articles about DNS from DNSimple", "https://support.dnsimple.com/categories/dns/"],
        ["Time to live, on Wikipedia", "https://en.wikipedia.org/wiki/Time_to_live"],
        [
          "What Dyn wrote about the attack of October 2016",
          "http://dyn.com/blog/dyn-analysis-summary-of-friday-october-21-attack/",
        ],
      ),
      pause({
        id: "from-a-name-to-an-address-1",
        skillId: "sd-scale",
        q: "You move a website to a new server at noon. Its record has a TTL of 24 hours. Until when should the old server keep working?",
        options: ["Until 12:05", "Until about noon the next day", "Until the end of the month"],
        answer: 1,
        why: "Someone may have fetched the old address at 11:59 and may use it for 24 hours. Lower the TTL a day before the move and the wait shrinks to minutes.",
      }),
    ],
  },

  "how-messages-travel": {
    keep: [
      "TCP delivers everything, in order, and takes the time it needs.",
      "UDP sends and forgets. Use it when late is worse than lost.",
    ],
    cards: [
      {
        q: "When would you use TCP rather than UDP?",
        a: "When all the data has to arrive intact: web pages, databases, email, files.",
      },
      {
        q: "When would you use UDP rather than TCP?",
        a: "When you need the lowest delay and late data is worse than lost data: calls, live video, games.",
      },
      {
        q: "How does TCP make sure that everything arrives?",
        a: "It numbers the packets, checks each one for damage, waits for confirmation and sends again what was not confirmed.",
      },
    ],
    source: primer(
      "#communication",
      "The parts on TCP and UDP, rewritten for beginners with a new program and exercise.",
    ),
    blocks: [
      p(
        "The internet moves small packets, and it makes no promises about them. A packet can arrive late, twice, damaged or never. Whatever you build sits on top of that. Several layers of agreements, called **protocols**, stand between your program and the cable:",
      ),
      table(
        ["Layer", "Its job", "Examples"],
        [
          ["7, application", "What the message means", "HTTP, email, DNS"],
          ["4, transport", "Getting data from one program to another", "TCP, UDP"],
          ["3, network", "Finding the way from one machine to another", "IP"],
          ["1 and 2, cable and link", "Moving bits to the next machine", "Ethernet, Wi-Fi"],
        ],
        "The full model has seven layers. You will hear “layer 4” and “layer 7” again when you get to load balancers.",
      ),
      p(
        "At layer 4 you have a choice. Send ten packets over a line that loses one in five, first without checking and then with.",
      ),
      program(
        "lossy.py",
        `import random

random.seed(4)


def arrives():
    return random.random() > 0.2  # one packet in five is lost


def send_once(packets):
    return [p for p in packets if arrives()]


def send_until_confirmed(packets):
    received, sent = [], 0
    for packet in packets:
        confirmed = False
        while not confirmed:
            sent += 1
            confirmed = arrives()
        received.append(packet)
    return received, sent


packets = list(range(1, 11))

print("sent once:           ", send_once(packets))
received, sent = send_until_confirmed(packets)
print("sent until confirmed:", received)
print("packets sent:        ", sent)`,
      ),
      run(
        "python lossy.py",
        `sent once:            [1, 3, 6, 7, 8, 9, 10]
sent until confirmed: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
packets sent:         13`,
      ),
      p(
        "Notice the price of the second line. It took 13 packets to deliver 10, and every packet had to wait for the one before it. The first way is quicker and has holes in it.",
      ),
      h2("TCP: everything, in order"),
      p(
        "**TCP** works like the second function. The two sides first shake hands to open a connection. Each packet has a number, so the receiver can put them in order, and a checksum, so that damage is noticed. The receiver confirms what has arrived, and the sender sends the rest again. After several failures the connection is dropped. TCP also slows down when the receiver or the network cannot keep up.",
      ),
      p(
        "Web pages, databases, email and file transfers use TCP. A bank statement with a missing line is worthless. The guarantees cost time, and each open connection costs the server some memory. A web server with many thousands of them can run short. Programs therefore keep a few connections to the database open and share them, which is called **connection pooling**.",
      ),
      h2("UDP: send and forget"),
      p(
        "**UDP** works like the first function. There is no connection. Packets may arrive out of order or not at all, and nobody slows down when the network is crowded. In a phone call that is what you want: a word that arrives two seconds late is useless, so skip it and carry on. Video calls, live streams and online games are the same.",
      ),
      p(
        "UDP can also shout to every device on the local network at once. A laptop that has just been switched on uses this to ask for an address, because it cannot open a connection before it has one.",
      ),
      table(
        ["Use TCP when", "Use UDP when"],
        [
          ["all of the data has to arrive intact", "you need the lowest possible delay"],
          [
            "you want good use of the network without tuning it yourself",
            "late data is worse than lost data",
          ],
          ["", "you want to deal with errors in your own way"],
        ],
      ),
      yourTurn(
        "Change `0.2` to `0.5`, so that half of all packets are lost, and run it a few times with different seeds. What happens to “packets sent”?",
        "On average it takes two tries for each packet, so about 20 packets for 10. A bad line makes TCP slower and slower without ever showing an error. When a page is slow on a train, this is often why.",
      ),
      h2("Read more"),
      links(
        [
          "Networking for game programmers: UDP or TCP?",
          "https://gafferongames.com/post/udp_vs_tcp/",
        ],
        [
          "Key differences between TCP and UDP",
          "http://www.cyberciti.biz/faq/key-differences-between-tcp-and-udp-protocols/",
        ],
        [
          "Transmission Control Protocol, on Wikipedia",
          "https://en.wikipedia.org/wiki/Transmission_Control_Protocol",
        ],
        [
          "User Datagram Protocol, on Wikipedia",
          "https://en.wikipedia.org/wiki/User_Datagram_Protocol",
        ],
        ["Connection pools, on Wikipedia", "https://en.wikipedia.org/wiki/Connection_pool"],
        [
          "Scaling Memcache at Facebook",
          "http://www.cs.bu.edu/~jappavoo/jappavoo.github.com/451/papers/memcache-fb.pdf",
        ],
      ),
      pause({
        id: "how-messages-travel-1",
        skillId: "sd-reliability",
        q: "A clinic streams a live consultation between two doctors, and also stores the prescription they write. Which protocols fit?",
        options: [
          "TCP for both, because health is important",
          "UDP for the live picture and TCP for the prescription",
          "UDP for both, because it is faster",
        ],
        answer: 1,
        why: "A lost video frame is forgotten in a tenth of a second. A lost line in a prescription is dangerous. Choose for each kind of data.",
      }),
    ],
  },

  "shape-an-api": {
    keep: [
      "REST names things and uses a few standard verbs. RPC names actions.",
      "A request is idempotent if sending it twice does no more than sending it once. That makes it safe to try again.",
    ],
    cards: [
      {
        q: "Which HTTP verbs are idempotent?",
        a: "GET, PUT and DELETE. POST and PATCH are not guaranteed to be.",
      },
      {
        q: "What are the four qualities of a REST interface?",
        a: "Things have addresses; you change them with verbs; status codes explain what happened; answers link to what you can do next.",
      },
      {
        q: "What does HATEOAS mean?",
        a: "The answer contains links to the next possible actions, so a client can find its way without a manual.",
      },
      {
        q: "Where does RPC fit best?",
        a: "Between your own services, where you control both ends and speed matters.",
      },
    ],
    source: primer(
      "#hypertext-transfer-protocol-http",
      "The parts on HTTP, REST and RPC joined and rewritten, with a program that puts the verbs to work. HTTP/3 is newer than the original text and was added.",
    ),
    blocks: [
      p(
        "The booking service now has customers of its own. The clinics’ website, the phone app and a hospital’s computer all want to ask it things. The list of questions it understands is its **API**. Changing that list later breaks other people’s programs, so it deserves some thought.",
      ),
      h2("HTTP in one table"),
      p(
        "Most APIs speak **HTTP**. A request has a verb and an address, such as `GET /bookings/81`. The answer has a status code and usually some content. HTTP does not remember earlier requests. Each one carries everything it needs, which lets caches and load balancers in between handle it as well. HTTP runs on top of TCP, and its newest version, HTTP/3, on top of UDP.",
      ),
      table(
        ["Verb", "What it asks for", "Idempotent", "Safe", "Can be cached"],
        [
          ["GET", "Read something", "Yes", "Yes", "Yes"],
          [
            "POST",
            "Create something, or start some work",
            "No",
            "No",
            "Only if the answer says for how long",
          ],
          ["PUT", "Create something, or replace it completely", "Yes", "No", "No"],
          ["PATCH", "Change part of something", "No", "No", "Only if the answer says for how long"],
          ["DELETE", "Remove something", "Yes", "No", "No"],
        ],
        "Safe means that it changes nothing. Idempotent means that doing it twice leaves the same result as doing it once.",
      ),
      p("The third column matters more than it seems. Watch a phone that sends everything twice."),
      program(
        "verbs.py",
        `bookings = {}


def post(patient, slot):
    """Create a booking under a new number."""
    number = len(bookings) + 1
    bookings[number] = {"patient": patient, "slot": slot}


def put(number, patient, slot):
    """Make this booking look exactly like this."""
    bookings[number] = {"patient": patient, "slot": slot}


# The answer got lost on the way, so the phone sends each request again.
post("Asha", "Mon 10:00")
post("Asha", "Mon 10:00")
print("after two POSTs:", len(bookings), "bookings")

bookings.clear()
put(81, "Asha", "Mon 10:00")
put(81, "Asha", "Mon 10:00")
print("after two PUTs: ", len(bookings), "booking")`,
      ),
      run("python verbs.py", "after two POSTs: 2 bookings\nafter two PUTs:  1 booking"),
      p(
        "Notice that the phone did nothing wrong. It never saw the answer, so it asked again. If your API uses POST to create things, you need another way to recognise the second copy. Phase 5 shows one.",
      ),
      h2("REST: things with addresses"),
      p(
        "In the **REST** style you give every thing an address and use the same few verbs on all of them. It has four qualities:",
      ),
      ul(
        "**Things have addresses.** A booking is `/bookings/81`, whatever you want to do with it.",
        "**You change them with verbs.** Reading is GET and removing is DELETE. The address stays the same.",
        "**Status codes say what happened.** Use the ones that exist: 201 for created, 404 for unknown, 409 for a conflict.",
        "**Answers link onwards.** The answer to `GET /bookings/81` may contain the address for cancelling it. This has the ugly name HATEOAS, and few APIs go this far.",
      ),
      p(
        "The server keeps no memory of who asked what, so any server can answer any request, and you can add servers freely. REST is a common choice for public APIs.",
      ),
      h2("RPC: call a function over there"),
      p(
        "A **remote procedure call** makes a function on another machine look like one of your own. Your program calls `cancel(81)`. A small piece of code, the stub, packs the name and the arguments into a message and sends it. A stub on the other side unpacks it and calls the real function, and the result comes back the same way. Protocol Buffers with gRPC, Thrift and Avro are common tools for this.",
      ),
      note(
        "It only looks local",
        "A call to your own function takes nanoseconds and always comes back. A remote call is thousands of times slower and may never come back at all. Name such functions so that the reader can tell.",
      ),
      table(
        ["Operation", "RPC", "REST"],
        [
          ["Sign up", "`POST /signup`", "`POST /persons`"],
          ["Resign", "`POST /resign` with the person’s id", "`DELETE /persons/1234`"],
          ["Read a person", "`GET /readPerson?personid=1234`", "`GET /persons/1234`"],
          [
            "Read a person’s list of items",
            "`GET /readUsersItemsList?personid=1234`",
            "`GET /persons/1234/items`",
          ],
          [
            "Add an item to the list",
            "`POST /addItemToUsersItemsList` with both ids",
            "`POST /persons/1234/items` with the item’s id",
          ],
          [
            "Change an item",
            "`POST /modifyItem` with the id and the change",
            "`PUT /items/456` with the new content",
          ],
          ["Remove an item", "`POST /removeItem` with the id", "`DELETE /items/456`"],
        ],
        "The middle column has a new address for every new idea. The right column has fewer addresses, and you can guess most of them.",
      ),
      h2("Which one?"),
      p(
        "Use REST for the outside world, and consider RPC between your own services, where you control both ends and every millisecond counts.",
      ),
      ul(
        {
          text: "**Trouble with REST**",
          items: [
            "Some requests are not a thing with an address: “everything that changed in the past hour”, or “move expired papers to the archive”.",
            "Showing one screen may take several requests, such as the article and then its comments. On a bad mobile connection each one hurts.",
            "Answers grow over the years, and old apps receive fields they do not know.",
          ],
        },
        {
          text: "**Trouble with RPC**",
          items: [
            "Callers become tied to the details of your service.",
            "Every new operation needs a new function on both sides.",
            "It is harder to debug.",
            "Ordinary web caches do not understand it without extra work.",
          ],
        },
      ),
      yourTurn(
        "Give the booking service three REST calls: see the free slots of clinic 7, book one, cancel booking 81. Which are safe to send twice?",
        "`GET /clinics/7/free-slots`, `POST /bookings` and `DELETE /bookings/81`. The first and the last are. A second DELETE finds nothing left to remove, and the result is the same. The POST needs care.",
      ),
      h2("Read more"),
      links(
        ["What is HTTP?", "https://www.nginx.com/resources/glossary/http/"],
        [
          "Do you really know why you prefer REST over RPC?",
          "https://apihandyman.io/do-you-really-know-why-you-prefer-rest-over-rpc/",
        ],
        [
          "When are RPC-like approaches more appropriate than REST?",
          "http://programmers.stackexchange.com/a/181186",
        ],
        [
          "Debunking the myths of RPC and REST",
          "https://web.archive.org/web/20170608193645/http://etherealbits.com/2012/12/debunking-the-myths-of-rpc-rest/",
        ],
        ["REST vs JSON-RPC", "http://stackoverflow.com/questions/15056878/rest-vs-json-rpc"],
        ["HATEOAS, with an example", "http://restcookbook.com/Basics/hateoas/"],
        [
          "Know your HTTP well: headers",
          "https://github.com/for-GET/know-your-http-well/blob/master/headers.md",
        ],
      ),
      pause({
        id: "shape-an-api-1",
        skillId: "en-reading",
        q: "A phone app sends `DELETE /bookings/81`, loses its connection and never sees an answer. What should it do?",
        options: [
          "Send it again",
          "Show an error and ask the patient to ring the clinic",
          "Send `POST /bookings/81/delete` instead",
        ],
        answer: 0,
        why: "DELETE is idempotent. If the first one worked, the second changes nothing. If it did not, the second does the job.",
      }),
    ],
  },
};

export default lessons;
