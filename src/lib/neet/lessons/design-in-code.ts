import type { ContentSource, LessonBody } from "../types";
import { h2, note, p, pause, primer, program, run, table, ul, yourTurn } from "./blocks";

const solution = (file: string, changes: string): ContentSource =>
  primer(`/blob/master/solutions/object_oriented_design/${file}`, changes);

const lessons: Record<string, LessonBody> = {
  "design-a-hash-map": {
    keep: [
      "A hash map works out where an entry belongs, so it never has to search the rest.",
      "Two keys can land in the same place. Keep a short list there and look through it.",
    ],
    cards: [
      {
        q: "What is a collision in a hash map?",
        a: "Two different keys that belong in the same bucket.",
      },
      {
        q: "What does chaining mean?",
        a: "Each bucket holds a list, and all entries that land there are kept in it.",
      },
      {
        q: "Why does a hash map need more buckets as it fills up?",
        a: "The lists grow longer, and looking through them takes the time you wanted to save.",
      },
    ],
    source: solution(
      "hash_table/hash_map.ipynb",
      "Rewritten with shorter code, a worked example and a second program that measures the effect of the number of buckets.",
    ),
    blocks: [
      p(
        "The clinic has a million patients. In a plain list, finding patient 48,213 means looking at one after another. A dictionary finds her at once. How?",
      ),
      h2("Ask first"),
      p(
        "In an interview, the first minutes belong to questions. These are the ones to ask here, with the answers we will assume:",
      ),
      table(
        ["Question", "Answer"],
        [
          ["Are the keys whole numbers only?", "Yes"],
          ["What happens when two keys land in the same place?", "Keep both in a list there"],
          ["Must it grow when it gets full?", "No"],
          ["Does everything fit into memory?", "Yes"],
        ],
      ),
      h2("The design"),
      p(
        "Take eight empty lists, called **buckets**. To place a patient, divide her number by eight and use the remainder. To find her again, do the same sum and look in that one bucket.",
      ),
      program(
        "hash_map.py",
        `class HashMap:
    def __init__(self, size=8):
        self.buckets = [[] for _ in range(size)]

    def _bucket(self, key):
        return self.buckets[key % len(self.buckets)]

    def set(self, key, value):
        bucket = self._bucket(key)
        for entry in bucket:
            if entry[0] == key:
                entry[1] = value
                return
        bucket.append([key, value])

    def get(self, key):
        for existing, value in self._bucket(key):
            if existing == key:
                return value
        raise KeyError(key)

    def remove(self, key):
        bucket = self._bucket(key)
        for index, entry in enumerate(bucket):
            if entry[0] == key:
                del bucket[index]
                return
        raise KeyError(key)`,
      ),
      program(
        "patients.py",
        `from hash_map import HashMap

patients = HashMap()
patients.set(1, "Asha")
patients.set(9, "Ravi")  # 9 % 8 is 1, so it lands beside Asha
patients.set(1, "Asha K.")

print(patients.get(1), "/", patients.get(9))
print(patients.buckets[1])`,
      ),
      run("python patients.py", "Asha K. / Ravi\n[[1, 'Asha K.'], [9, 'Ravi']]"),
      p(
        "Notice two things. Asha and Ravi share a bucket, and each is still found, because the key is stored next to the value. And setting number 1 a second time replaced the old name instead of adding another entry.",
      ),
      h2("What happens when it fills up?"),
      p("Put a thousand entries into eight buckets, and then into a thousand."),
      program(
        "looks.py",
        `from hash_map import HashMap

for size in [8, 1000]:
    numbers = HashMap(size)
    for key in range(1000):
        numbers.set(key, "someone")
    longest = max(len(bucket) for bucket in numbers.buckets)
    print(f"{size} buckets: up to {longest} entries to look through")`,
      ),
      run(
        "python looks.py",
        "8 buckets: up to 125 entries to look through\n1000 buckets: up to 1 entries to look through",
      ),
      p(
        "With eight buckets you are back to searching. That is why real hash maps count their entries and move everything into more buckets when they get too full. Entries divided by buckets is called the **load factor**.",
      ),
      note(
        "Keys that are not numbers",
        "For a name, turn the text into a number first, with a **hash function**. The same text must always give the same number, and similar texts should give very different ones. Python does this for you with `hash()`.",
      ),
      yourTurn(
        "Suppose all your patient numbers end in 0: 10, 20, 30 and so on. How many of the ten buckets does `HashMap(size=10)` use for them? How would you repair that?",
        "Only one, because each of these numbers leaves the remainder 0. Use a size that has no factor in common with the pattern, such as 11, or mix the digits with a hash function first.",
      ),
      pause({
        id: "design-a-hash-map-1",
        skillId: "sd-data",
        q: "A hash map with 1,000 buckets now holds a million entries, and finding one has become slow. Why?",
        options: [
          "The keys have become too large to divide",
          "Each bucket holds about 1,000 entries, and those are searched one by one",
          "The hash function has to look at all million keys",
        ],
        answer: 1,
        why: "Finding the bucket is still immediate. The time goes into the long list inside it. More buckets would make the lists short again.",
      }),
    ],
  },

  "design-an-lru-cache": {
    keep: [
      "Two structures together: a dictionary finds the entry, a chain remembers the order of use.",
      "Reading counts as use. That is what keeps popular entries alive.",
    ],
    cards: [
      {
        q: "What does an LRU cache throw out when it is full?",
        a: "The entry that has gone unused the longest.",
      },
      {
        q: "Which two data structures make an LRU cache fast?",
        a: "A hash map to find an entry, and a doubly linked list to move it to the front in one step.",
      },
    ],
    source: solution(
      "lru_cache/lru_cache.ipynb",
      "Rewritten. The original leaves the methods of its linked list empty; here they are finished and tested against Python’s own OrderedDict.",
    ),
    blocks: [
      p(
        "A cache has room for a limited number of answers. When a new one arrives and all places are taken, something has to go. The usual choice is whatever has gone unused the longest: **least recently used**, or LRU.",
      ),
      h2("Ask first"),
      table(
        ["Question", "Answer"],
        [
          ["What do we keep?", "Results of searches on the web"],
          ["How fast must it be?", "Reading and writing in one step, however full it is"],
          ["Does everything fit into memory?", "Yes"],
        ],
      ),
      h2("Why one structure is not enough"),
      ul(
        "A dictionary finds an entry at once, but cannot tell you which one was used last.",
        "A list can be kept in order of use, but to find an entry you have to walk through it.",
      ),
      p(
        "So use both. Every entry is a small object, a **node**, that knows its neighbour on either side. The dictionary points straight at the node. When it is used, unhook it from the chain and hang it in at the front. That takes a few steps, no matter how long the chain is.",
      ),
      program(
        "lru_cache.py",
        `class Node:
    def __init__(self, key=None, value=None):
        self.key, self.value = key, value
        self.newer = self.older = None


class LRUCache:
    def __init__(self, limit):
        self.limit = limit
        self.nodes = {}
        # Two empty nodes mark the ends, so the chain is never empty.
        self.newest, self.oldest = Node(), Node()
        self.newest.older, self.oldest.newer = self.oldest, self.newest

    def _unlink(self, node):
        node.newer.older, node.older.newer = node.older, node.newer

    def _put_first(self, node):
        node.newer, node.older = self.newest, self.newest.older
        self.newest.older.newer = node
        self.newest.older = node

    def get(self, key):
        node = self.nodes.get(key)
        if node is None:
            return None
        self._unlink(node)
        self._put_first(node)
        return node.value

    def set(self, key, value):
        if key in self.nodes:
            self._unlink(self.nodes[key])
        elif len(self.nodes) == self.limit:
            last = self.oldest.newer
            self._unlink(last)
            del self.nodes[last.key]
        self.nodes[key] = Node(key, value)
        self._put_first(self.nodes[key])


cache = LRUCache(limit=2)
cache.set("flu", "4 pages")
cache.set("asthma", "9 pages")
cache.get("flu")
cache.set("migraine", "6 pages")

for query in ["flu", "asthma", "migraine"]:
    print(query, "->", cache.get(query))`,
      ),
      run("python lru_cache.py", "flu -> 4 pages\nasthma -> None\nmigraine -> 6 pages"),
      p(
        "Notice who had to leave. “flu” is older than “asthma”, but somebody asked for it again. That moved it to the front, so “asthma” went.",
      ),
      h2("The short way"),
      p(
        "Now that you know what happens inside, you may use what Python brings along. An `OrderedDict` has the same two structures built in.",
      ),
      program(
        "short.py",
        `from collections import OrderedDict


class LRUCache:
    def __init__(self, limit):
        self.limit = limit
        self.entries = OrderedDict()

    def get(self, key):
        if key not in self.entries:
            return None
        self.entries.move_to_end(key)
        return self.entries[key]

    def set(self, key, value):
        self.entries[key] = value
        self.entries.move_to_end(key)
        if len(self.entries) > self.limit:
            self.entries.popitem(last=False)


cache = LRUCache(limit=2)
cache.set("flu", "4 pages")
cache.set("asthma", "9 pages")
cache.get("flu")
cache.set("migraine", "6 pages")
print(list(cache.entries))`,
      ),
      run("python short.py", "['flu', 'migraine']"),
      p(
        "In an interview, say that this exists and ask which one they want to see. At work, use it.",
      ),
      yourTurn(
        'Take the line `cache.get("flu")` out of `lru_cache.py`. What is printed now, and why?',
        "“flu -> None”, “asthma -> 9 pages” and “migraine -> 6 pages”. Without being read again, “flu” is the one that has gone unused the longest.",
      ),
      pause({
        id: "design-an-lru-cache-1",
        skillId: "sd-scale",
        q: "A cache has room for three. People ask for A, B, C, A and then D. Which entry makes way for D?",
        options: [
          "A, because it came first",
          "B, because it has gone unused the longest",
          "C, because it is the newest",
        ],
        answer: 1,
        why: "A was read again after C, so it is fresh. That leaves B at the end of the chain.",
      }),
    ],
  },

  "design-a-deck-of-cards": {
    keep: [
      "Put what is true for all games into the general classes, and the odd rules into the class for that game.",
      "Try the odd cases first. Here that is a hand with an ace.",
    ],
    cards: [
      {
        q: "Where does the rule belong that an ace counts 1 or 11?",
        a: "In the blackjack hand. Other games score an ace differently.",
      },
    ],
    source: solution(
      "deck_of_cards/deck_of_cards.ipynb",
      "Rewritten as one short program that runs. The original leaves the shuffle empty and uses a name that Python does not have, `sys.MAXSIZE`.",
    ),
    blocks: [
      p(
        "“Design a deck of cards.” It sounds like a children’s question. What the interviewer wants to see is whether you keep the cards apart from the rules of one particular game.",
      ),
      h2("Ask first"),
      table(
        ["Question", "Answer"],
        [
          [
            "Is this for one game or for many?",
            "A general deck, and blackjack as an example of a game",
          ],
          ["Which cards?", "52: ace to king in four suits, no jokers"],
          ["Do we have to check for wrong input?", "No"],
        ],
      ),
      h2("Who knows what?"),
      ul(
        "A **card** knows its rank and its suit. It does not know what it is worth.",
        "A **deck** knows which cards are left. It can shuffle and deal.",
        "A **blackjack hand** knows how to count. Pictures are worth 10. An ace is worth 11 if that fits, and otherwise 1.",
      ),
      program(
        "cards.py",
        `import random


class Card:
    def __init__(self, rank, suit):
        self.rank, self.suit = rank, suit  # 1 is the ace, 11 to 13 the pictures

    def __repr__(self):
        names = {1: "ace", 11: "jack", 12: "queen", 13: "king"}
        return f"{names.get(self.rank, self.rank)} of {self.suit}"


class Deck:
    SUITS = ["hearts", "diamonds", "clubs", "spades"]

    def __init__(self):
        self.cards = [Card(rank, suit) for suit in self.SUITS for rank in range(1, 14)]

    def shuffle(self, seed=None):
        random.Random(seed).shuffle(self.cards)

    def deal(self):
        return self.cards.pop() if self.cards else None


class BlackjackHand:
    def __init__(self, cards):
        self.cards = cards

    def score(self):
        total = sum(min(card.rank, 10) for card in self.cards)
        has_ace = any(card.rank == 1 for card in self.cards)
        # One ace may count as 11, as long as that does not go over 21.
        return total + 10 if has_ace and total + 10 <= 21 else total


deck = Deck()
deck.shuffle(seed=5)
hand = BlackjackHand([deck.deal(), deck.deal()])
print(hand.cards, "scores", hand.score())
print(len(deck.cards), "cards left")

ace, king, nine = Card(1, "spades"), Card(13, "hearts"), Card(9, "clubs")
print("ace and king:", BlackjackHand([ace, king]).score())
print("ace, king and nine:", BlackjackHand([ace, king, nine]).score())`,
      ),
      run(
        "python cards.py",
        `[ace of spades, 4 of diamonds] scores 15
50 cards left
ace and king: 21
ace, king and nine: 20`,
      ),
      p(
        "Notice the ace. Next to the king it counts 11 and makes 21. When the nine arrives, 11 would be too much, so it falls back to 1. The hand works this out anew each time, and the card itself never changes.",
      ),
      p(
        "Why do the ranks go from 1 to 13, and not straight to 10 for the pictures? Because a jack and a king are different cards. That they are worth the same is a rule of blackjack, not of cards.",
      ),
      yourTurn(
        "What should a hand of two aces score? Decide first, then try it with `BlackjackHand([Card(1, 'spades'), Card(1, 'hearts')]).score()`.",
        "12: one ace counts 11, the other 1. Both at 11 would be 22 and lose. The program adds the extra ten only once, so it gets this right.",
      ),
      pause({
        id: "design-a-deck-of-cards-1",
        skillId: "en-reading",
        q: "You want to use the same program for a game in which an ace is always worth 1. What has to change?",
        options: [
          "`Card`, because it holds the rank",
          "`Deck`, because it makes the cards",
          "Only a new kind of hand, with its own way of counting",
        ],
        answer: 2,
        why: "Cards and deck are the same in both games. Because the rule about aces sits in the hand, the rest can stay as it is.",
      }),
    ],
  },

  "design-a-parking-lot": {
    keep: [
      "Turn each rule into one comparison, in one place.",
      "“Is there room?” and “is there room in a row?” are different questions.",
    ],
    cards: [
      {
        q: "Four large spaces are free and the bus still cannot park. Why?",
        a: "It needs five next to each other. Free spaces that are scattered do not help.",
      },
    ],
    source: solution(
      "parking_lot/parking_lot.ipynb",
      "Rewritten and finished. The original leaves out the size of the spaces and the search for five in a row.",
    ),
    blocks: [
      p(
        "A car park has several levels. Motorcycles, cars and buses want to use it. Your program has to find a place for each and give it back when they leave.",
      ),
      h2("Ask first"),
      table(
        ["Question", "Answer"],
        [
          ["Which vehicles are there?", "Motorcycles, cars and buses"],
          ["Who may use which space?", "Anybody may use a larger space than needed"],
          ["What does a bus need?", "Five large spaces next to each other"],
          ["Is there more than one level?", "Yes"],
        ],
      ),
      h2("The design"),
      p(
        "Three sizes, numbered from small to large, turn the rule about spaces into one comparison: a space is good enough if its size is at least that of the vehicle. A bus is a vehicle that asks for five of them.",
      ),
      program(
        "car_park.py",
        `MOTORCYCLE, COMPACT, LARGE = 1, 2, 3  # sizes, smallest first


class Vehicle:
    def __init__(self, plate, size, spaces=1):
        self.plate, self.size, self.spaces = plate, size, spaces


class Level:
    def __init__(self, sizes):
        self.sizes = sizes
        self.parked = [None] * len(sizes)

    def park(self, vehicle):
        """Take the first run of free neighbours that are large enough."""
        for start in range(len(self.sizes) - vehicle.spaces + 1):
            run = range(start, start + vehicle.spaces)
            if all(self.parked[i] is None and self.sizes[i] >= vehicle.size for i in run):
                for i in run:
                    self.parked[i] = vehicle
                return start
        return None

    def leave(self, vehicle):
        self.parked = [None if v is vehicle else v for v in self.parked]


class CarPark:
    def __init__(self, levels):
        self.levels = levels

    def park(self, vehicle):
        for number, level in enumerate(self.levels):
            space = level.park(vehicle)
            if space is not None:
                return f"level {number}, space {space}"
        return "no room"

    def leave(self, vehicle):
        for level in self.levels:
            level.leave(vehicle)


car_park = CarPark([
    Level([MOTORCYCLE, COMPACT, COMPACT]),
    Level([LARGE] * 6),
])

print("motorcycle:", car_park.park(Vehicle("M1", MOTORCYCLE)))
print("car:       ", car_park.park(Vehicle("C1", COMPACT)))
bus = Vehicle("B1", LARGE, spaces=5)
print("bus:       ", car_park.park(bus))
print("second bus:", car_park.park(Vehicle("B2", LARGE, spaces=5)))
car_park.leave(bus)
print("second bus:", car_park.park(Vehicle("B2", LARGE, spaces=5)))`,
      ),
      run(
        "python car_park.py",
        `motorcycle: level 0, space 0
car:        level 0, space 1
bus:        level 1, space 0
second bus: no room
second bus: level 1, space 0`,
      ),
      p(
        "Notice that there is no class `Bus`. In the original design each vehicle has its own class, which is useful once they behave differently. Here they differ only in two numbers, so numbers are enough.",
      ),
      p(
        "The search goes from the front and takes the first place that fits. That is simple, and it has a weakness, which you will find in a moment.",
      ),
      yourTurn(
        "Let three more cars in before the bus arrives. Where do they go, and what happens to the bus? Which rule would you change?",
        "The first takes level 0, space 2. That level is now full, so the other two take spaces 0 and 1 on level 1. The bus finds only four in a row: no room. You could let cars fill the large level from the far end, or keep one stretch free for buses. Both are rules, so ask the owner.",
      ),
      pause({
        id: "design-a-parking-lot-1",
        skillId: "en-reading",
        q: "Some spaces are to be kept for disabled drivers. Where does the new rule belong?",
        options: [
          "Where a level decides whether a vehicle may use a space",
          "In a new kind of car park",
          "In every place that calls `park`",
        ],
        answer: 0,
        why: "There is exactly one place that compares a vehicle with a space. If the rule goes there, no caller can forget it.",
      }),
    ],
  },

  "design-a-call-centre": {
    keep: [
      "Whenever somebody becomes free or somebody new rings, ask the same question again: who can be connected now?",
      "Write down the lowest rank that may take a call, and move it up when it is passed on.",
    ],
    cards: [
      {
        q: "A call is passed up to a supervisor, and all of them are busy. What happens?",
        a: "It waits in the queue and is connected as soon as a supervisor or director is free.",
      },
    ],
    source: solution(
      "call_center/call_center.ipynb",
      "Rewritten. The original contains a mistake that stops it from running, and leaves the waiting line unfinished. How passed-on calls wait is our decision.",
    ),
    blocks: [
      p(
        "Somebody rings the clinic’s hotline. An operator answers. If she cannot help, a supervisor takes over, and after that a director. If everybody is busy, the caller waits.",
      ),
      h2("Ask first"),
      table(
        ["Question", "Answer"],
        [
          ["Which ranks are there?", "Operator, supervisor, director"],
          ["Who answers first?", "Always an operator, if one is free"],
          ["What if none is free, or she cannot help?", "It goes to the next rank up"],
          ["Can a director handle everything?", "Yes"],
          ["What if nobody is free?", "The call waits in line"],
          ["Do important callers jump the line?", "No"],
        ],
      ),
      h2("One question, asked again and again"),
      p(
        "It is tempting to write separate code for each event: a new call, a finished call, a call passed on. All three lead to the same question: which waiting call can be connected now? So answer it in one place, and ask it after every event.",
      ),
      program(
        "calls.py",
        `from collections import deque

RANKS = ["operator", "supervisor", "director"]


class CallCentre:
    def __init__(self, staff):
        self.free = {rank: deque(names) for rank, names in staff.items()}
        self.waiting = []

    def _connect(self):
        """Give each waiting call to the lowest free rank that may take it."""
        for call in list(self.waiting):
            allowed = RANKS[RANKS.index(call["needs"]):]
            rank = next((r for r in allowed if self.free[r]), None)
            if rank:
                self.waiting.remove(call)
                call["rank"], call["with"] = rank, self.free[rank].popleft()
                print(f"{call['about']}: {call['with']} ({rank})")

    def _hang_up(self, call):
        self.free[call["rank"]].append(call["with"])

    def ring(self, about):
        call = {"about": about, "needs": "operator"}
        self.waiting.append(call)
        self._connect()
        return call

    def finish(self, call):
        self._hang_up(call)
        self._connect()

    def pass_up(self, call):
        self._hang_up(call)
        call["needs"] = RANKS[RANKS.index(call["rank"]) + 1]
        self.waiting.insert(0, call)  # this caller has waited already
        self._connect()


centre = CallCentre({"operator": ["Asha"], "supervisor": ["Ravi"], "director": ["Meera"]})

bill = centre.ring("bill")
refund = centre.ring("refund")
centre.pass_up(refund)
centre.ring("outage")
centre.ring("password")
print("waiting:", [call["about"] for call in centre.waiting])
centre.finish(bill)`,
      ),
      run(
        "python calls.py",
        `bill: Asha (operator)
refund: Ravi (supervisor)
refund: Meera (director)
outage: Ravi (supervisor)
waiting: ['password']
password: Asha (operator)`,
      ),
      p(
        "Notice the second line. The only operator is busy, so the refund goes straight to the supervisor. He passes it on, is free again, and takes the outage. Then all three are talking, and “password” waits until Asha has finished with the bill.",
      ),
      h2("A decision you should say aloud"),
      p(
        "A call that is passed on goes to the front of the line. That is not special treatment. The caller has waited once already, and nobody likes to start again at the end. The rules did not mention this case, so tell the interviewer what you chose and why.",
      ),
      yourTurn(
        "What does the program do if a director passes a call on? Try it by adding `centre.pass_up(refund)` at the end.",
        "It stops with an IndexError, because there is no rank above director. We assumed that a director can handle everything. If you are not sure that will always hold, refuse with a clear message instead.",
      ),
      pause({
        id: "design-a-call-centre-1",
        skillId: "sd-scale",
        q: "Twelve calls come in every hour, and each takes ten minutes. How many operators do you need?",
        options: [
          "One, because twelve calls are not many",
          "Two, because that is exactly two hours of work in each hour",
          "At least three, because two would never have a free moment and the line would keep growing",
        ],
        answer: 2,
        why: "Two operators would be 100% busy. You saw in phase 4 what happens then: every small rush leaves a queue behind that never clears.",
      }),
    ],
  },

  "design-an-online-chat": {
    keep: [
      "Start from what people do: ask, accept, invite, write. Each becomes one method.",
      "Check a rule at the moment it matters, in the object that is responsible for it.",
    ],
    cards: [
      {
        q: "Do you need separate classes for private and group chats?",
        a: "Only if they behave differently. With the same rules, a private chat is a group of two.",
      },
    ],
    source: solution(
      "online_chat/online_chat.ipynb",
      "Rewritten. The original names the classes and leaves most methods empty; here they work. Removing and editing users is left out.",
    ),
    blocks: [
      p(
        "Patients want to write to each other, alone or in groups. Before you think about servers, think about the rules: who may write to whom?",
      ),
      h2("Ask first"),
      table(
        ["Question", "Answer"],
        [
          ["What can be sent?", "Text only"],
          ["Who can chat?", "Friends. You send a request, and the other person accepts or refuses"],
          ["Which kinds of chat?", "Private ones between two people, and groups"],
          ["Who can be invited?", "Only friends of the person who invites"],
          ["How many people will use it?", "Do not worry about that yet"],
        ],
      ),
      h2("The design"),
      program(
        "chat.py",
        `class User:
    def __init__(self, name):
        self.name = name
        self.friends = set()
        self.requests = set()  # people who asked and have no answer yet

    def ask(self, other):
        other.requests.add(self)

    def answer(self, other, accept):
        self.requests.remove(other)
        if accept:
            self.friends.add(other)
            other.friends.add(self)

    def unfriend(self, other):
        self.friends.discard(other)
        other.friends.discard(self)


class Chat:
    """Two members make a private chat, more make a group. The rules are the same."""

    def __init__(self, starter):
        self.members = {starter}
        self.messages = []

    def invite(self, member, newcomer):
        if member not in self.members or newcomer not in member.friends:
            raise PermissionError(f"{member.name} cannot invite {newcomer.name}")
        self.members.add(newcomer)

    def post(self, sender, text):
        if sender not in self.members:
            raise PermissionError(f"{sender.name} is not in this chat")
        self.messages.append((sender.name, text))


asha, ravi, meera = User("Asha"), User("Ravi"), User("Meera")
asha.ask(ravi)
ravi.answer(asha, accept=True)

chat = Chat(asha)
chat.invite(asha, ravi)
chat.post(asha, "Is the clinic open on Friday?")
chat.post(ravi, "Until noon.")
print(chat.messages)

try:
    chat.invite(asha, meera)
except PermissionError as problem:
    print("refused:", problem)`,
      ),
      run(
        "python chat.py",
        `[('Asha', 'Is the clinic open on Friday?'), ('Ravi', 'Until noon.')]
refused: Asha cannot invite Meera`,
      ),
      p(
        "Notice what `answer` does first. It removes the request and fails if there is none, so nobody can make a friend by accepting something that was never asked. The rule needs no extra line.",
      ),
      h2("What it leaves out"),
      p("Say what you left out before somebody asks:"),
      ul(
        "Accounts cannot be edited or removed. What happens to the messages of somebody who leaves? That is a question for the people who run the service.",
        "Everything lives in memory. Phase 3 shows how to keep it.",
        "Nobody is told about a new message. On the web you would keep a connection open for that.",
      ),
      yourTurn(
        "Ravi is also a friend of Meera. Can he bring her into the chat, although Asha does not know her? Read `invite` first, then say whether that is what you want.",
        "Yes. The rule asks only whether the person who invites is in the chat and knows the newcomer. In a group that is normal. In a private chat it would turn two people into three. If you want to prevent it, private and group chats now behave differently, and that is the moment for two classes.",
      ),
      pause({
        id: "design-an-online-chat-1",
        skillId: "en-reading",
        q: "Asha and Ravi are no longer friends. Can Ravi still write in the chat they share?",
        options: [
          "No, because friendship is checked with every message",
          "Yes, because friendship is only checked when somebody is invited",
          "No, because `unfriend` removes him from all chats",
        ],
        answer: 1,
        why: "`post` asks only whether he is a member. Whether that is right depends on what people expect, so it is worth asking.",
      }),
    ],
  },
};

export default lessons;
