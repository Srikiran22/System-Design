import type { LessonBody } from "../types";
import { h2, links, note, p, pause, primer, program, run, table, ul, yourTurn } from "./blocks";

const lessons: Record<string, LessonBody> = {
  "more-than-half": {
    keep: [
      "Save on more than half of the servers, and any later majority will include one that knows.",
      "Use an odd number. A fourth server lets you lose no more than three do.",
    ],
    cards: [
      {
        q: "Why is “more than half” enough?",
        a: "Any two majorities share at least one server, so the news cannot get lost between them.",
      },
      {
        q: "How many of five servers may fail?",
        a: "Two. Three are still a majority.",
      },
    ],
    blocks: [
      p(
        "The bookings are too important to live on one machine, so there are now five copies. Asha books a slot. Must all five confirm before she sees “booked”? Then one broken server stops everybody. Is one enough? Then that one may die with her booking.",
      ),
      p(
        "The answer lies in between: **more than half**. This program tries every possible group of servers and checks whether two groups can miss each other.",
      ),
      program(
        "majority.py",
        `from itertools import combinations

servers = ["A", "B", "C", "D", "E"]


def always_overlap(size):
    groups = [set(g) for g in combinations(servers, size)]
    return all(one & other for one in groups for other in groups)


for size in [2, 3]:
    print(f"any two groups of {size} share a server: {always_overlap(size)}")`,
      ),
      run(
        "python majority.py",
        `any two groups of 2 share a server: False
any two groups of 3 share a server: True`,
      ),
      p(
        "Notice what the second line gives you. Asha’s booking is saved on three servers. Later Ravi asks for the same slot, and three servers must agree. Whichever three they are, at least one of them was there for Asha and says: taken.",
      ),
      p(
        "With groups of two it can go wrong. A and B save Asha’s booking, C and D know nothing about it and give the slot to Ravi.",
      ),
      h2("What you can lose"),
      p(
        "Five servers need three to agree, so two may be broken and the service goes on. A majority is also called a **quorum**. Systems such as etcd and ZooKeeper, which you met in phase 4, work this way.",
      ),
      yourTurn(
        "Remove server E, so that there are four. What size does a group need now? How many servers may fail?",
        "Still three: two groups of 2 can miss each other. So only one of the four may fail, exactly as with three servers. The fourth costs money and buys nothing, which is why you see 3, 5 and 7.",
      ),
      pause({
        id: "more-than-half-1",
        skillId: "sd-consensus",
        q: "A system has 7 copies and saves each change on a majority. How many copies may be unreachable before it has to stop accepting changes?",
        options: ["3", "4", "6"],
        answer: 0,
        why: "The majority of 7 is 4. With 3 gone, 4 are left and it can go on. With 4 gone it cannot be sure of anything any more.",
      }),
    ],
  },

  "one-leader-at-a-time": {
    keep: [
      "Let one server decide the order, and number each leader’s term.",
      "A server that was asleep may still think that it leads. The term number exposes it.",
    ],
    cards: [
      {
        q: "What is a term?",
        a: "A number that goes up with every new leader. Followers refuse orders from an older one.",
      },
      {
        q: "How can there be two leaders?",
        a: "The old one was paused or cut off, a new one was chosen, and then the old one came back without knowing.",
      },
    ],
    blocks: [
      p(
        "If all five servers accepted bookings at the same time, they would have to discuss each one. It is simpler to choose a **leader** that puts all bookings in order and tells the others, the **followers**. When the leader fails, they vote for a new one, and more than half must agree.",
      ),
      p(
        "The hard case is a leader that did not die. It was only stuck for ten seconds. In the meantime the others chose a new one. Now it wakes up and carries on giving orders. How do the followers know whom to believe?",
      ),
      program(
        "leader.py",
        `class Follower:
    def __init__(self):
        self.term = 0
        self.bookings = []

    def receive(self, term, booking):
        if term < self.term:
            return f"no: term {term} is over, this is term {self.term}"
        self.term = term
        self.bookings.append(booking)
        return "saved"


follower = Follower()
print(follower.receive(1, "Mon 10:00 Asha"))
print(follower.receive(2, "Mon 10:15 Ravi"))
print(follower.receive(1, "Mon 10:15 Meera"))`,
      ),
      run(
        "python leader.py",
        `saved
saved
no: term 1 is over, this is term 2`,
      ),
      p(
        "Notice the third line. The old leader tries to give Ravi’s slot to Meera. Its order carries the number 1, and the follower has already seen 2. Each new leader gets the next number, called its **term**, and whoever comes with an older one is refused. The old leader learns from the answer that its time is over.",
      ),
      h2("Where this is used"),
      p(
        "Raft, a well-known method for reaching agreement, is built on these two ideas: a majority, and numbered terms. You will rarely write it yourself, and you should not. Use a database or a tool that has it, and know what it promises.",
      ),
      note(
        "The same trick elsewhere",
        "Suppose a job must run on one machine at a time, and a lock decides which. The machine holding the lock can fall asleep too. Give each holder a rising number, and let the storage refuse anyone with an old one. That is called a **fencing token**.",
      ),
      yourTurn(
        "What happens if the old leader is not stopped by the followers, but only looks at its own clock and thinks “I was chosen eight seconds ago, so I still lead”?",
        "It works as long as its clock is right and it was not asleep between looking and writing. Neither is certain. The check has to happen where the data is saved.",
      ),
      pause({
        id: "one-leader-1",
        skillId: "sd-consensus",
        q: "A leader loses its connection for a minute. The other four choose a new leader. Then the connection comes back. What should happen?",
        options: [
          "The old leader takes over again, because it was there first",
          "Both lead until an administrator decides",
          "The old leader sees the higher term and becomes a follower",
        ],
        answer: 2,
        why: "The higher number was agreed by a majority. The old leader gives way and catches up on what it has missed.",
      }),
    ],
  },

  "when-the-network-splits": {
    keep: [
      "When servers cannot reach each other, each one must either refuse or risk being wrong.",
      "Choose for each kind of data. A slot for one patient is a different case from a number of page views.",
    ],
    cards: [
      {
        q: "What does the CAP theorem say?",
        a: "While the network is split, a system can stay consistent or stay available for everyone. It cannot do both.",
      },
      {
        q: "Why can you not leave out partition tolerance?",
        a: "Networks do fail. The only choice is what your system does when it happens.",
      },
    ],
    blocks: [
      p(
        "A digger cuts the cable between two buildings. Three servers are in the east, two in the west. All five are fine. They just cannot hear each other. A patient on each side wants Monday at 10:00.",
      ),
      program(
        "split.py",
        `def book_on_both_sides(need_majority):
    for side, servers in {"east": 3, "west": 2}.items():
        if need_majority and servers <= 5 / 2:
            print(f"  {side}: sorry, try again later")
        else:
            print(f"  {side}: Mon 10:00 is yours")


print("be right:")
book_on_both_sides(need_majority=True)
print("be available:")
book_on_both_sides(need_majority=False)`,
      ),
      run(
        "python split.py",
        `be right:
  east: Mon 10:00 is yours
  west: sorry, try again later
be available:
  east: Mon 10:00 is yours
  west: Mon 10:00 is yours`,
      ),
      p(
        "Notice that there is no third choice. The west cannot find out what the east has done. Either it refuses, and a patient is annoyed. Or it says yes, and on Monday two people stand at the door. No clever code changes that. It is a fact about cut cables, known as the **CAP theorem**.",
      ),
      h2("Choose for each kind of data"),
      p("The question is which mistake is worse."),
      table(
        ["Data", "While the network is split", "Why"],
        [
          [
            "Who has a slot",
            "Refuse",
            "Two patients in one slot is the worst that can happen here",
          ],
          [
            "The clinic’s opening hours",
            "Show the last known",
            "Yesterday’s answer is nearly always right",
          ],
          ["A message to the clinic", "Accept, deliver later", "Nothing contradicts it"],
          [
            "Notes in a health record",
            "Accept on both sides, keep both",
            "A doctor needs to write now; a person can sort it out later",
          ],
        ],
      ),
      p(
        "The last row shows a middle way: accept both, and settle it when the cable is repaired. It works if both versions can be kept or merged. It does not work for a slot, because you cannot merge two patients.",
      ),
      yourTurn(
        "One of the servers in the east breaks as well, so there are two on each side. Which side can book if a majority is needed?",
        "Neither. Two of five is no majority, so everybody has to wait. The system is correct and useless. If you want to survive the loss of a building, put servers in three places, so that two are left.",
      ),
      pause({
        id: "when-the-network-splits-1",
        skillId: "sd-consensus",
        q: "A shop has warehouses in two cities, and the line between them fails. Both can go on selling the same product, of which 1,000 are left. What is reasonable?",
        options: [
          "Stop all sales until the line works again",
          "Go on selling, and split what is left between the two for the time being",
          "Sell only to people one of them knows",
        ],
        answer: 1,
        why: "If each may sell 500, both can go on without selling the same item twice. Dividing up the stock in advance turns one hard decision into two easy ones. With a single item left it would not work.",
      }),
    ],
  },

  "which-came-first": {
    keep: [
      "Clocks on two machines never agree exactly. Do not use them to decide what came first.",
      "A counter that travels with each message keeps cause before effect.",
    ],
    cards: [
      {
        q: "What is a logical clock?",
        a: "A counter that goes up with every event and jumps ahead when a message brings a higher number.",
      },
      {
        q: "What can a logical clock not tell you?",
        a: "The time of day, or the order of two things that had nothing to do with each other.",
      },
    ],
    blocks: [
      p(
        "Asha books Monday at 10:00 on her phone. Then she changes her mind and cancels. The first message lands on the server in the east, the second on the one in the west. Every server notes the time. Sort by it.",
      ),
      program(
        "clocks.py",
        `events = [
    {"what": "Asha books Mon 10:00", "server": "East", "clock": 8.300},
    {"what": "Asha cancels", "server": "West", "clock": 8.150},
]

for event in sorted(events, key=lambda e: e["clock"]):
    print(event["clock"], event["what"])`,
      ),
      run("python clocks.py", "8.15 Asha cancels\n8.3 Asha books Mon 10:00"),
      p(
        "Notice that she cancelled before she booked. The clock in the west is a fraction of a second slow, which is quite normal. Now the system believes that she cancelled nothing and then made a booking, and the clinic waits for somebody who is not coming.",
      ),
      h2("Count instead"),
      p(
        "You do not need to know what time it was, only what came after what. So let each server count its events and send the number along. Whoever receives a higher number jumps ahead to it.",
      ),
      program(
        "counter.py",
        `class Server:
    def __init__(self):
        self.counter = 0

    def act(self, what):
        self.counter += 1
        print(self.counter, what)
        return self.counter

    def hear(self, number):
        self.counter = max(self.counter, number)


east, west = Server(), Server()

stamp = east.act("Asha books Mon 10:00")
west.hear(stamp)
west.act("Asha cancels")`,
      ),
      run("python counter.py", "1 Asha books Mon 10:00\n2 Asha cancels"),
      p(
        "Asha’s phone got the number 1 with its confirmation and sent it along with the cancellation. The west heard 1, so its next event is 2. The effect now always has a higher number than its cause. This is called a **logical clock**, or a Lamport clock after its inventor, Leslie Lamport.",
      ),
      h2("What it does not tell you"),
      p(
        "If two things had nothing to do with each other, their numbers mean nothing. Ravi’s booking may have number 5 and Meera’s number 3, although Ravi was first. Often you do not care. When you do, as with one slot for two people, let one place decide the order: a database, or the leader from two lessons ago.",
      ),
      yourTurn(
        "Remove the line `west.hear(stamp)`. What are the two numbers now?",
        "1 and 1. Without the number travelling along, the west cannot know that anything happened before. The counter works only if everybody passes it on, including the phone.",
      ),
      pause({
        id: "which-came-first-1",
        skillId: "sd-consensus",
        q: "Two servers each accept a change to the same patient’s address, and the system keeps the one with the later timestamp. What can go wrong?",
        options: [
          "Nothing, because the later one is always newer",
          "If one clock runs fast, its older change wins and the newer one silently disappears",
          "Both changes are lost",
        ],
        answer: 1,
        why: "“Last write wins” trusts the clocks. A server whose clock is a second fast beats everyone for a second, and nobody gets an error.",
      }),
    ],
  },

  "how-fresh-must-it-be": {
    keep: [
      "CP: rather no answer than a wrong one. AP: rather an old answer than none.",
      "Strong, eventual and weak are promises about when you will see a change. Pick one for each kind of data.",
    ],
    cards: [
      {
        q: "What do the letters in CAP stand for?",
        a: "Consistency: every read gets the latest write or an error. Availability: every request gets an answer. Partition tolerance: it keeps working when the network splits.",
      },
      {
        q: "Give an example of weak consistency.",
        a: "A phone call. What was said while the line was gone never arrives.",
      },
      {
        q: "Give an example of eventual consistency.",
        a: "DNS and email. A change arrives everywhere, after a while.",
      },
      {
        q: "Give an example of strong consistency.",
        a: "A file system or a relational database. After a write, every read sees it.",
      },
      {
        q: "When would you choose CP, and when AP?",
        a: "CP when reads and writes must be exact, such as a payment. AP when the service must go on and a slightly old answer does no harm.",
      },
    ],
    source: primer(
      "#availability-vs-consistency",
      "The sections on the CAP theorem and consistency patterns joined and rewritten, with a new program and exercise. “Two of three” is explained the way it applies in practice.",
    ),
    blocks: [
      p(
        "Two lessons ago a cable was cut and you had to choose between refusing and being wrong. The three words behind that choice are worth knowing, because you will hear them in every discussion of a large system.",
      ),
      ul(
        "**Consistency.** Every read gets the latest write, or an error.",
        "**Availability.** Every request gets an answer, though it may be an old one.",
        "**Partition tolerance.** The system goes on working when the network between its parts fails.",
      ),
      p(
        "The CAP theorem says that you can have only two of the three. Networks do fail, so the third is not really up for discussion. That leaves a choice between the first two, for the time that the network is split.",
      ),
      table(
        ["", "CP", "AP"],
        [
          [
            "While the network is split",
            "Some requests wait, time out or get an error",
            "Everyone gets an answer, perhaps an old one",
          ],
          ["Afterwards", "Nothing to repair", "The parts exchange what they missed"],
          [
            "Good for",
            "Reads and writes that must be exact: slots, payments",
            "Services that must go on: a feed, a catalogue",
          ],
        ],
      ),
      h2("Three promises"),
      p(
        "Even when no cable is cut, copies take time to catch up. How long may that take? This program has three copies of one slot. It first waits for all of them, and then for only one.",
      ),
      program(
        "fresh.py",
        `class Copies:
    def __init__(self):
        self.copies = ["free", "free", "free"]
        self.on_the_way = []

    def write_and_wait(self, value):
        self.copies = [value] * 3
        return "saved after hearing from all 3"

    def write_and_go(self, value):
        self.copies[0] = value
        self.on_the_way = [1, 2]
        return "saved after hearing from 1"

    def deliver_one(self):
        self.copies[self.on_the_way.pop(0)] = self.copies[0]


strong = Copies()
print(strong.write_and_wait("booked"), strong.copies)

eventual = Copies()
print(eventual.write_and_go("booked"), eventual.copies)
eventual.deliver_one()
print("a moment later", eventual.copies)
eventual.deliver_one()
print("and another", eventual.copies)`,
      ),
      run(
        "python fresh.py",
        `saved after hearing from all 3 ['booked', 'booked', 'booked']
saved after hearing from 1 ['booked', 'free', 'free']
a moment later ['booked', 'booked', 'free']
and another ['booked', 'booked', 'booked']`,
      ),
      p(
        "Notice the second line. The person has already been told “saved”, and two of the three copies still say that the slot is free.",
      ),
      ul(
        "**Strong consistency.** After a write, every read sees it. The first line works like this: the copies are updated before anyone hears “saved”. File systems and relational databases promise it. You need it wherever you need transactions.",
        "**Eventual consistency.** After a write, reads will see it at some point, usually within milliseconds. Copies are updated afterwards. DNS and email work like this, and it suits services that must always answer.",
        "**Weak consistency.** After a write, reads may or may not see it. The system does its best and moves on. In a phone call, whatever was said while the line was gone is lost, and nobody plays it back. Video calls and online games are the same, and so is a cache such as Memcached.",
      ),
      note(
        "More than one promise in one system",
        "The clinic can use all three. The slots are strong. The number of visitors on the page is weak. The list of doctors is eventual: a new one appears a minute later, and nobody minds.",
      ),
      yourTurn(
        "Which of the three would you choose for: the balance of an account, the number of likes under a photo, the picture of someone in a video call, a changed profile photo?",
        "Strong for the balance. Eventual for the likes and the profile photo: everyone sees them in the end. Weak for the call: a frame that arrives late is thrown away.",
      ),
      h2("Read more"),
      links(
        ["CAP theorem revisited", "https://robertgreiner.com/cap-theorem-revisited/"],
        [
          "A plain English introduction to the CAP theorem",
          "http://ksat.me/a-plain-english-introduction-to-cap-theorem",
        ],
        ["The CAP FAQ", "https://github.com/henryr/cap-faq"],
        ["The CAP theorem (video)", "https://www.youtube.com/watch?v=k-Yaq8AHlFA"],
        [
          "Transactions across data centers",
          "http://snarfed.org/transactions_across_datacenters_io.html",
        ],
      ),
      pause({
        id: "how-fresh-1",
        skillId: "sd-consensus",
        q: "A clinic’s website shows how many people are in the waiting room. The number comes from a copy that can be half a minute old. Is that good enough?",
        options: [
          "No, because every number on a website must be exact",
          "Yes, because people use it to decide whether to come now or later, and half a minute changes nothing",
          "Only if the page is reloaded every second",
        ],
        answer: 1,
        why: "Ask what somebody will do with the answer. Nobody decides differently because of one person more or less. For a slot it would be another matter.",
      }),
    ],
  },
  "fencing-and-exactly-once": {
    keep: [
      "A lease alone cannot stop a paused old leader from sending a late write.",
      "Fencing tokens let the storage layer reject stale leaders unconditionally.",
    ],
    cards: [
      {
        q: "What problem do fencing tokens solve?",
        a: "They prevent a slow or paused old leader from corrupting data after a new leader has already taken over.",
      },
      {
        q: "Why does TCP not guarantee exactly-once application processing?",
        a: "TCP orders bytes on one connection. If a reply is lost after the server commits, a client retry can run the operation again.",
      },
    ],
    blocks: [
      p(
        "Imagine leader A pauses for ten seconds while garbage-collecting. The cluster assumes A is dead and elects leader B with token `2`. When A wakes up, it still believes it is in charge and sends a write with token `1`. Without a check at the storage layer, A overwrites B's newer data.",
      ),
      program(
        "fencing.py",
        `highest_token = 0
def write_with_token(token, value):
    global highest_token
    if token < highest_token:
        return f"rejected stale token {token}"
    highest_token = token
    return f"accepted token {token}: {value}"
print(write_with_token(2, "new-leader"))
print(write_with_token(1, "old-leader"))`,
      ),
      run(
        "python fencing.py",
        `accepted token 2: new-leader
rejected stale token 1`,
      ),
      p(
        "Notice the rule is enforced by the receiver (the database or file store), not trusted solely to the sender.",
      ),
      pause({
        id: "fencing-1",
        skillId: "sd-consensus",
        q: "Storage has already accepted a write with fencing token 5. A delayed request arrives from an old leader carrying token 4. What should storage do?",
        options: [
          "Accept it if the old leader still remembers holding a lock",
          "Reject it because 4 is less than 5",
          "Average the two values together",
        ],
        answer: 1,
        why: "Monotonically increasing fencing tokens let storage safely reject any write from a superseded leader.",
      }),
    ],
  },
};

export default lessons;
