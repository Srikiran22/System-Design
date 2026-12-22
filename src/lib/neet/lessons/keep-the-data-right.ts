import type { LessonBody } from "../types";
import { h2, links, note, p, pause, primer, program, run, table, ul, yourTurn } from "./blocks";

const lessons: Record<string, LessonBody> = {
  "one-fact-one-place": {
    keep: [
      "Store each fact once, and point to it from everywhere else.",
      "A copy that nobody updates is a wrong answer waiting to be read.",
    ],
    cards: [
      {
        q: "Why keep a patient’s phone number in one table only?",
        a: "Two copies can disagree, and nothing tells you which one is right.",
      },
      {
        q: "What does JOIN do?",
        a: "It puts rows from two tables together, here each booking with the patient it belongs to.",
      },
    ],
    blocks: [
      p(
        "The bookings need a safer home than a running program. Before you choose one, decide what a booking looks like. The obvious way is to write everything on every line, as people do in a spreadsheet.",
      ),
      program(
        "phones.py",
        `bookings = [
    {"slot": "Mon 10:00", "patient": "Asha", "phone": "555-0101"},
    {"slot": "Thu 15:30", "patient": "Asha", "phone": "555-0101"},
]

# Asha gets a new number and tells the clinic on Monday.
bookings[0]["phone"] = "555-0199"

for booking in bookings:
    print(booking["slot"], booking["patient"], booking["phone"])`,
      ),
      run("python phones.py", "Mon 10:00 Asha 555-0199\nThu 15:30 Asha 555-0101"),
      p(
        "Notice that the clinic now has two numbers for one person. If the doctor is ill on Thursday, somebody will ring the old one, and Asha will travel for nothing. Nothing crashed. The data is simply wrong, and it will stay wrong until it hurts.",
      ),
      h2("One place for each fact"),
      p(
        "Her number is a fact about Asha. It says nothing about Thursday. So keep patients in one table and bookings in another, and let each booking point to its patient. SQLite is a small database that comes with Python.",
      ),
      program(
        "tables.py",
        `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE patients (id INTEGER PRIMARY KEY, name TEXT, phone TEXT)")
db.execute("CREATE TABLE bookings (slot TEXT, patient INTEGER REFERENCES patients)")

db.execute("INSERT INTO patients VALUES (1, 'Asha', '555-0101')")
db.execute("INSERT INTO bookings VALUES ('Mon 10:00', 1), ('Thu 15:30', 1)")

db.execute("UPDATE patients SET phone = '555-0199' WHERE id = 1")

question = "SELECT slot, name, phone FROM bookings JOIN patients ON patient = id"
for row in db.execute(question):
    print(*row)`,
      ),
      run("python tables.py", "Mon 10:00 Asha 555-0199\nThu 15:30 Asha 555-0199"),
      p(
        "One update, and both lines are right. `JOIN` puts each booking together with the patient it points to at the moment you ask. Nobody has to remember to change the second copy, because there is none.",
      ),
      note(
        "What :memory: means",
        "This database lives in memory, so that you can run the program as often as you like. Write a file name such as `clinic.db` there and call `db.commit()` at the end, and the data survives a restart.",
      ),
      p(
        "A database that keeps each fact in one place is called **normalised**. Later you may keep a second copy on purpose, because it is quicker to read. Then you also take on the job of keeping the two alike. Phase 4 comes back to that.",
      ),
      yourTurn(
        "The clinic wants the price of each visit on the booking. Prices change every January. Is the price a fact about the kind of visit, or about the booking?",
        "Both, and they are different facts. The current price belongs to the kind of visit. What Asha agreed to pay belongs to her booking and must not change in January. Two numbers that are equal today can still be two facts.",
      ),
      pause({
        id: "one-fact-one-place-1",
        skillId: "sd-data",
        q: "A shop stores the customer’s delivery address on each order as well as in the customer’s profile. A customer moves house. What should happen to an order that was delivered last year?",
        options: [
          "Its address should change too",
          "Its address should stay as it was",
          "The address should be removed from the order",
        ],
        answer: 1,
        why: "Where that parcel went is a fact about that parcel. It looks like a copy of the profile and it is not one. Ask what each piece of data is a fact about.",
      }),
    ],
  },

  "two-people-one-slot": {
    keep: [
      "Between checking and saving, somebody else can act.",
      "Put the rule where the data lives. Let the database refuse.",
    ],
    cards: [
      {
        q: "What is a race condition?",
        a: "The result depends on who happens to be quicker.",
      },
      {
        q: "How do you stop two patients from getting the same slot?",
        a: "Give the column a UNIQUE rule, so that the database refuses the second booking.",
      },
    ],
    blocks: [
      p(
        "The program checks that a slot is free and then saves the booking. That is correct. Now let two people use it at the same moment.",
      ),
      program(
        "race.py",
        `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE bookings (slot TEXT, patient TEXT)")


def is_free(slot):
    return db.execute("SELECT 1 FROM bookings WHERE slot = ?", [slot]).fetchone() is None


def save(slot, patient):
    db.execute("INSERT INTO bookings VALUES (?, ?)", [slot, patient])


# Two requests arrive together, so both check before either one saves.
asha_can_book = is_free("Mon 10:00")
ravi_can_book = is_free("Mon 10:00")

if asha_can_book:
    save("Mon 10:00", "Asha")
if ravi_can_book:
    save("Mon 10:00", "Ravi")

print(db.execute("SELECT * FROM bookings").fetchall())`,
      ),
      run("python race.py", "[('Mon 10:00', 'Asha'), ('Mon 10:00', 'Ravi')]"),
      p(
        "Notice that both checks were right. The slot was free when Asha looked, and it was free when Ravi looked. Between the check and the save, the world changed. This is called a **race condition**: the result depends on who happens to be quicker.",
      ),
      h2("How often does it go wrong?"),
      p(
        "You could test it by clicking very fast. It is better to let the computer try every order. Each person has two steps, and each must check before saving.",
      ),
      program(
        "orders.py",
        `from itertools import permutations

steps = ["Asha checks", "Asha saves", "Ravi checks", "Ravi saves"]


def bookings_after(order):
    booked = []
    saw_free = {}
    for step in order:
        who, what = step.split()
        if what == "checks":
            saw_free[who] = not booked
        elif saw_free[who]:
            booked.append(who)
    return booked


def makes_sense(order):
    asha = order.index("Asha checks") < order.index("Asha saves")
    ravi = order.index("Ravi checks") < order.index("Ravi saves")
    return asha and ravi


orders = [order for order in permutations(steps) if makes_sense(order)]
broken = [order for order in orders if len(bookings_after(order)) > 1]

print(f"{len(broken)} of {len(orders)} orders double-book the slot")
print("for example:", ", ".join(broken[0]))`,
      ),
      run(
        "python orders.py",
        `4 of 6 orders double-book the slot
for example: Asha checks, Ravi checks, Asha saves, Ravi saves`,
      ),
      p(
        "Two thirds of the possible orders are wrong. In real life the steps are so close together that you may see it once in ten thousand bookings, most likely on the busiest morning. Programs that try every order are called **model checkers**. For rules that must hold, they find what testing misses.",
      ),
      h2("Let the database refuse"),
      p(
        "A second check would only make the gap narrower. The rule has to live in the one place that every booking passes through. Add the word `UNIQUE` to the column.",
      ),
      program(
        "unique.py",
        `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE bookings (slot TEXT UNIQUE, patient TEXT)")


def book(slot, patient):
    try:
        db.execute("INSERT INTO bookings VALUES (?, ?)", [slot, patient])
        return "booked"
    except sqlite3.IntegrityError:
        return "taken"


print("Asha:", book("Mon 10:00", "Asha"))
print("Ravi:", book("Mon 10:00", "Ravi"))`,
      ),
      run("python unique.py", "Asha: booked\nRavi: taken"),
      p(
        "The check has disappeared from the program. It simply tries, and the database says yes or no in one step that nobody can get in between. The rule also holds for every other program that uses the table, including the one somebody writes next year.",
      ),
      yourTurn(
        "Three people want the slot. Add `Meera checks` and `Meera saves` to `steps`, and Meera to `makes_sense`. How many of the orders go wrong?",
        "72 of 90, or four in five. The more people try at once, the more likely the mistake becomes, so this kind of bug tends to appear when you become popular.",
      ),
      pause({
        id: "two-people-one-slot-1",
        skillId: "sd-data",
        q: "A shop has one lamp left. The program reads the stock (1), checks that it is above 0, and writes back 0. Two customers do this at the same time. Which change makes it safe?",
        options: [
          "Read the stock a second time just before writing",
          "Let the database do it in one step: lower the stock by 1 where it is above 0, and look whether a row changed",
          "Use a faster server so that the gap gets smaller",
        ],
        answer: 1,
        why: "One step leaves no gap. A second check and a faster server both make the gap smaller, which makes the bug rarer and harder to find.",
      }),
    ],
  },

  "all-of-it-or-none": {
    keep: [
      "Put changes that belong together into one transaction.",
      "A transaction either happens completely or leaves everything as it was.",
    ],
    cards: [
      {
        q: "What is a transaction?",
        a: "A group of changes that happen completely or not at all.",
      },
      {
        q: "What does rollback mean?",
        a: "The database undoes everything since the transaction began.",
      },
    ],
    blocks: [
      p(
        "Asha has Monday at 10:00 and would rather come on Tuesday at 9:00. Moving a booking takes two steps: remove the old one and add the new one. What she does not know is that Ravi already has Tuesday.",
      ),
      program(
        "half.py",
        `import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE bookings (slot TEXT UNIQUE, patient TEXT)")
db.execute("INSERT INTO bookings VALUES ('Mon 10:00', 'Asha'), ('Tue 09:00', 'Ravi')")

# Asha wants to move from Monday to Tuesday.
try:
    db.execute("DELETE FROM bookings WHERE slot = 'Mon 10:00'")
    db.execute("INSERT INTO bookings VALUES ('Tue 09:00', 'Asha')")
except sqlite3.IntegrityError:
    print("That slot is taken.")

print(db.execute("SELECT * FROM bookings").fetchall())`,
      ),
      run("python half.py", "That slot is taken.\n[('Tue 09:00', 'Ravi')]"),
      p(
        "Notice what is missing. The message is right, and Asha’s Monday appointment has gone as well. She asked to move and ended up with nothing. The first step worked and the second did not, and the program stopped in between.",
      ),
      h2("Tie the steps together"),
      p(
        "A **transaction** tells the database that several changes are one. In Python, `with db:` wraps them. If the block ends normally, everything is kept. If anything inside fails, everything since the start is undone. That is called a **rollback**.",
      ),
      program(
        "whole.py",
        `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE bookings (slot TEXT UNIQUE, patient TEXT)")
db.execute("INSERT INTO bookings VALUES ('Mon 10:00', 'Asha'), ('Tue 09:00', 'Ravi')")
db.commit()

try:
    with db:
        db.execute("DELETE FROM bookings WHERE slot = 'Mon 10:00'")
        db.execute("INSERT INTO bookings VALUES ('Tue 09:00', 'Asha')")
except sqlite3.IntegrityError:
    print("That slot is taken.")

print(db.execute("SELECT * FROM bookings").fetchall())`,
      ),
      run("python whole.py", "That slot is taken.\n[('Mon 10:00', 'Asha'), ('Tue 09:00', 'Ravi')]"),
      p(
        "The message is the same, and this time Asha still has Monday. The database had already removed her row, and put it back when the second step failed. With a database on disk, the same thing happens if the power goes off in between.",
      ),
      p(
        "Look for the word “and” when you describe a change. Take the money **and** send it. Cancel the visit **and** free the room. Each of those needs a transaction, or one day it will stop in the middle.",
      ),
      yourTurn(
        "In `half.py`, swap the two steps: insert Tuesday first, then delete Monday. Does Asha keep her appointment? Would you rely on it?",
        "Yes, she keeps it, because the first step fails and nothing has been removed yet. It works for this one failure. If the power went off between the steps she would hold two slots. A good order helps, and a transaction covers every case.",
      ),
      pause({
        id: "all-of-it-or-none-1",
        skillId: "sd-data",
        q: "A program saves a booking in a transaction and also sends a text message inside it. The transaction then fails and is rolled back. What happens to the text?",
        options: [
          "The database takes it back",
          "It has already been sent, and the patient believes in a booking that does not exist",
          "It is sent again",
        ],
        answer: 1,
        why: "A transaction covers what is in the database. A message that has left the building cannot be rolled back. Phase 4 shows how to tie the two together.",
      }),
    ],
  },

  "find-it-fast": {
    keep: [
      "Without an index the database reads every row. With one it goes almost straight to the right place.",
      "Each index makes reading faster and writing slower. Add one for a question you really ask.",
    ],
    cards: [
      {
        q: "What does an index do?",
        a: "It keeps a sorted list of one column, with pointers to the rows, so a search takes a few steps instead of reading everything.",
      },
      {
        q: "How many halvings find one row in a million?",
        a: "About twenty.",
      },
    ],
    blocks: [
      p(
        "The service has become popular and the table holds a million bookings. Asha opens “My bookings” and waits. Ask the database how it looks for them. `EXPLAIN QUERY PLAN` shows its plan without running the search.",
      ),
      program(
        "slow.py",
        `import sqlite3
import time

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE bookings (slot TEXT, clinic INTEGER, patient INTEGER)")
db.executemany(
    "INSERT INTO bookings VALUES (?, ?, ?)",
    ((f"slot-{n}", n % 200, n % 50_000) for n in range(1_000_000)),
)


def my_bookings():
    question = "SELECT slot FROM bookings WHERE patient = 41"
    plan = db.execute("EXPLAIN QUERY PLAN " + question).fetchone()[3]
    start = time.perf_counter()
    db.execute(question).fetchall()
    print(f"{(time.perf_counter() - start) * 1000:5.1f} ms  {plan}")


my_bookings()
db.execute("CREATE INDEX by_patient ON bookings (patient)")
my_bookings()`,
      ),
      p("Your times will differ from these. The words will be the same."),
      run(
        "python slow.py",
        ` 37.7 ms  SCAN bookings
  0.1 ms  SEARCH bookings USING INDEX by_patient (patient=?)`,
        { varies: true },
      ),
      p(
        "Notice the two words. **SCAN** means that the database read all million rows to find twenty. **SEARCH** means that it went to the right place. One line of SQL made the search several hundred times faster.",
      ),
      h2("Why it works"),
      p(
        "An **index** is a second list of one column, kept in order, with a pointer to each row. You use the same trick with a dictionary: open it in the middle, see which half your word is in, and do it again. How many times can you halve a million?",
      ),
      program(
        "halvings.py",
        `rows = 1_000_000
steps = 0
while rows > 1:
    rows = rows // 2
    steps += 1

print(steps)`,
      ),
      run("python halvings.py", "19"),
      p(
        "About twenty steps, and doubling the table adds only one more. Real databases use a **B-tree**, which splits into many parts at each step instead of two, so a handful of steps is enough.",
      ),
      h2("What it costs"),
      p(
        "Every new booking must now be written twice, once in the table and once in the index. Five indexes make six writes, and they take up memory. So add an index for a question that people really ask, and look at the plan before and after. Guessing is a poor way to choose one.",
      ),
      yourTurn(
        "The clinic asks for its own bookings with `WHERE clinic = 7`. Does the index you made help? Change the question and look at the plan.",
        "It says SCAN again. The index is sorted by patient, so it is as useful for finding a clinic as a phone book is for finding a street. This question needs its own index.",
      ),
      pause({
        id: "find-it-fast-1",
        skillId: "sd-data",
        q: "A table records a temperature every second and is read once a month for a report that uses every row. What does an index on the temperature do?",
        options: [
          "It makes the monthly report much faster",
          "It slows down every write and does nothing for the report",
          "It makes the table smaller",
        ],
        answer: 1,
        why: "The report reads everything, so there is nothing to look up. The index only adds work to each of the 86,400 writes a day.",
      }),
    ],
  },

  "show-people-only-what-is-theirs": {
    keep: [
      "Knowing who somebody is does not tell you what they may see. Check both, on the server, every time.",
      "Never build a question for the database by gluing in what somebody typed.",
    ],
    cards: [
      {
        q: "What is the difference between authentication and authorisation?",
        a: "Authentication asks who you are. Authorisation asks whether you may do this.",
      },
      {
        q: "How do you prevent SQL injection?",
        a: "Use ? placeholders, so that what somebody typed is only ever treated as a value.",
      },
    ],
    blocks: [
      p(
        "Asha signs in and opens her booking. The address ends in `/bookings/1024`. She is curious and changes the last digit to 5.",
      ),
      program(
        "peek.py",
        `bookings = {
    1024: {"patient": "Asha", "reason": "flu jab"},
    1025: {"patient": "Ravi", "reason": "blood test"},
}


def show(number, signed_in_as):
    return bookings[number]


def show_own(number, signed_in_as):
    booking = bookings.get(number)
    if booking is None or booking["patient"] != signed_in_as:
        return "not found"
    return booking


print(show(1025, signed_in_as="Asha"))
print(show_own(1025, signed_in_as="Asha"))`,
      ),
      run("python peek.py", "{'patient': 'Ravi', 'reason': 'blood test'}\nnot found"),
      p(
        "Notice that Asha was signed in both times. The first function knew who she was and never asked whether the booking was hers. She has just read somebody’s medical appointment without any special skill.",
      ),
      p(
        "These are two separate questions. **Authentication**: who are you? **Authorisation**: may you do this? A sign-in page answers the first. The second has to be asked on the server for every single record. Hiding the button in the app is no protection, because the address still works.",
      ),
      p(
        "The safe version says “not found” rather than “forbidden”. “Forbidden” would confirm that booking 1025 exists.",
      ),
      h2("What somebody types is only a value"),
      p(
        "Here is the second classic. A search box puts whatever you type into a question for the database.",
      ),
      program(
        "inject.py",
        `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE bookings (patient TEXT, reason TEXT)")
db.execute("INSERT INTO bookings VALUES ('Asha', 'flu jab'), ('Ravi', 'blood test')")

typed = "x' OR '1'='1"

glued = f"SELECT * FROM bookings WHERE patient = '{typed}'"
print("glued:", db.execute(glued).fetchall())

safe = "SELECT * FROM bookings WHERE patient = ?"
print("safe: ", db.execute(safe, [typed]).fetchall())`,
      ),
      run("python inject.py", "glued: [('Asha', 'flu jab'), ('Ravi', 'blood test')]\nsafe:  []"),
      p(
        "The quotation mark in the typed text ended the value early, and the rest became part of the question: “or where 1 equals 1”, which is true for every row. This is **SQL injection**. With `?` the text travels separately and can never turn into an instruction. Nobody is called `x' OR '1'='1`, so the answer is empty.",
      ),
      yourTurn(
        "The receptionist has to see all bookings of her own clinic and none of the others. Which line of `show_own` changes, and what do you need to know about her that you did not need for Asha?",
        "The condition. She may see a booking if she is its patient, or if she works at its clinic. So each booking needs a clinic, and her account needs a role and a clinic. Write the rule down first: who may do what to which records. The code is then a translation.",
      ),
      pause({
        id: "show-people-only-1",
        skillId: "sd-data",
        q: "An app hides the “Delete clinic” button from everyone except managers. The server deletes a clinic for anyone who is signed in. Is that safe?",
        options: [
          "Yes, because other people never see the button",
          "No, because anyone who is signed in can send the request without a button",
          "Yes, as long as the address is hard to guess",
        ],
        answer: 1,
        why: "The app runs on somebody else’s phone, and they control what it sends. Only the server can enforce a rule.",
      }),
    ],
  },

  "what-a-relational-database-promises": {
    keep: [
      "ACID: all or nothing, always valid, as if one at a time, and never forgotten.",
      "Measure first. A better query or an index often fixes a slow database.",
    ],
    cards: [
      {
        q: "What does ACID stand for?",
        a: "Atomicity, consistency, isolation and durability.",
      },
      {
        q: "What is the difference between a benchmark and a profile?",
        a: "A benchmark puts load on the system and measures the whole. A profile shows which part the time goes to.",
      },
      {
        q: "Why should you store money as DECIMAL?",
        a: "Floating point cannot hold 0.1 exactly, so small errors add up.",
      },
      {
        q: "Name three costs of an index.",
        a: "It uses memory, it slows down every write, and it can make large imports much slower.",
      },
    ],
    source: primer(
      "#relational-database-management-system-rdbms",
      "The parts on relational databases and SQL tuning, rewritten. Advice that no longer holds for current versions of MySQL is marked as such. The program is new.",
    ),
    blocks: [
      p(
        "A relational database keeps data in tables that can point to each other. You have used one for five lessons. The promises you relied on have a name.",
      ),
      h2("ACID"),
      ul(
        "**Atomicity.** A transaction happens completely or not at all. That saved Asha’s Monday.",
        "**Consistency.** Each transaction leaves the data valid. The `UNIQUE` rule holds before and after.",
        "**Isolation.** Transactions that run at the same time give the same result as if they had taken turns.",
        "**Durability.** Once the database has said “saved”, a power cut cannot change that.",
      ),
      note(
        "Read the small print",
        "Many databases do not give you full isolation unless you ask for it, because it is slower. Look up the default of yours before you depend on it.",
      ),
      h2("When it gets slow"),
      p("Find out where the time goes before you change anything. There are two ways to look."),
      ul(
        "A **benchmark** puts the system under load and measures it. `ab`, the Apache benchmark, sends many requests at once and is easy to start with.",
        "A **profile** shows which part is slow. Many databases can write down every query that takes longer than a limit you set. MySQL calls this the **slow query log**.",
      ),
      p("What you find usually points to one of these."),
      h2("Tighten the tables"),
      ul(
        "Use the type that fits. A number stored as text takes more room and sorts wrongly.",
        "Use whole numbers for counting. An ordinary `INT` has room for about four billion different values.",
        "Use `DECIMAL` for money. The program below shows why.",
        "Keep large files out of the tables. Store the picture elsewhere and its address in the table.",
        "Use `TEXT` for long pieces of writing. The database can store them apart and keep a pointer in the row.",
        "Say `NOT NULL` where a value must be there. It protects you from missing data and can make searches quicker.",
        "In older versions of MySQL, `CHAR` was faster than `VARCHAR` for values that always have the same length, such as country codes. `VARCHAR(255)` is common because 255 is the largest length that fits into one byte.",
      ),
      program(
        "money.py",
        `from decimal import Decimal

print(0.10 + 0.10 + 0.10)
print(Decimal("0.10") + Decimal("0.10") + Decimal("0.10"))`,
      ),
      run("python money.py", "0.30000000000000004\n0.30"),
      p(
        "Notice the 4 at the end. A computer stores ordinary fractions in twos, and ten cents cannot be written that way exactly. One such error is harmless. A million of them make the books of a clinic disagree with its bank.",
      ),
      h2("Use good indexes"),
      ul(
        "Index the columns you search, sort, group and join by.",
        "An index is usually a B-tree. It stays in order and finds, adds and removes in a few steps.",
        "It works best while it fits in memory, so it takes memory from other things.",
        "Each write has to update every index.",
        "When you load a large amount of data, it can be faster to drop the indexes, load, and build them again.",
      ),
      h2("Avoid expensive joins"),
      p(
        "A join over several large tables takes time. If one question is asked thousands of times and its data rarely changes, you can store the joined result and look after the copy yourself. This is **denormalisation**, and phase 4 covers it.",
      ),
      h2("Split off the hot part"),
      p(
        "If this week’s bookings are read all day and those of 2019 never, put them in separate tables. The small busy one stays in memory. This is **partitioning**.",
      ),
      h2("Mind the query cache"),
      p(
        "Some databases remember the answers to recent queries. With many writes, keeping those answers correct can cost more than it saves. MySQL removed its query cache in version 8. Phase 4 shows how to cache outside the database, where you decide what is kept.",
      ),
      yourTurn(
        'Add ten cents ten times, in a loop, once starting from `0` with `0.10` and once from `Decimal(0)` with `Decimal("0.10")`. Do you get one unit of money?',
        "The ordinary number ends at 0.9999999999999999 and `Decimal` at exactly 1.00. A test such as `total == 1` says no to the first, although every step looked right. Do not leave money to rounding.",
      ),
      h2("Read more"),
      links(
        [
          "The slow query log in MySQL",
          "http://dev.mysql.com/doc/refman/5.7/en/slow-query-log.html",
        ],
        ["ab, the Apache benchmark", "http://httpd.apache.org/docs/2.2/programs/ab.html"],
        ["B-trees, on Wikipedia", "https://en.wikipedia.org/wiki/B-tree"],
        [
          "Tips for optimizing MySQL queries",
          "http://aiddroid.com/10-tips-optimizing-mysql-queries-dont-suck/",
        ],
        [
          "Why is VARCHAR(255) used so often?",
          "http://stackoverflow.com/questions/1217466/is-there-a-good-reason-i-see-varchar255-used-so-often-as-opposed-to-another-l",
        ],
        [
          "How do null values affect performance?",
          "http://stackoverflow.com/questions/1017239/how-do-null-values-affect-performance-in-a-database-search",
        ],
      ),
      pause({
        id: "relational-promises-1",
        skillId: "sd-data",
        q: "The bookings page has become slow. A colleague proposes moving to a different database. What do you do first?",
        options: [
          "Look at the slow query log and the plan of the slowest query",
          "Agree, because the old database has reached its limit",
          "Add an index to every column",
        ],
        answer: 0,
        why: "You do not know yet what is slow. If an index is missing, adding it takes minutes. Moving to another database takes months and may carry the slow query along.",
      }),
    ],
  },

  "sql-or-nosql": {
    keep: [
      "Start from the questions you will ask, then choose the shape that answers them cheaply.",
      "Most NoSQL stores give up joins and strict transactions to spread over many machines.",
    ],
    cards: [
      {
        q: "Name the four kinds of NoSQL store.",
        a: "Key-value, document, wide column and graph.",
      },
      {
        q: "What does BASE stand for?",
        a: "Basically available, soft state, eventual consistency.",
      },
      {
        q: "Give three reasons to choose SQL.",
        a: "Data with a clear structure and relations, a need for transactions, and mature tools and experience.",
      },
      {
        q: "Which data suits NoSQL?",
        a: "Clicks and logs that arrive quickly, leaderboards, shopping baskets, session data and other hot or temporary data.",
      },
    ],
    source: primer(
      "#nosql",
      "The parts on NoSQL and on choosing between SQL and NoSQL, rewritten. The program is new.",
    ),
    blocks: [
      p(
        "Tables suit bookings very well. They suit other data badly. Companies such as Google and Amazon came to have more data than one machine could hold, and built stores of a different shape. Together such stores are called **NoSQL**. There are four main kinds.",
      ),
      program(
        "shapes.py",
        `# Key and value: one key in, one lump out.
sessions = {"session:8f3a": "patient=41;language=te"}
print(sessions["session:8f3a"])

# Document: everything about one patient in one nested record.
patients = {
    41: {"name": "Asha", "allergies": [{"to": "penicillin", "since": 2019}]},
    42: {"name": "Ravi", "carer": {"name": "Meera", "phone": "555-0177"}},
}
print(patients[41]["allergies"][0]["to"])

# Wide column: a row key, then as many columns as that row needs.
visits = {"patient#41": {"2026-01-12": "flu jab", "2026-03-02": "check-up"}}
print([day for day in sorted(visits["patient#41"]) if day >= "2026-02"])

# Graph: things, and the links between them.
refers_to = {"Rao": ["Iyer"], "Iyer": ["Khan"], "Khan": []}


def reachable(doctor):
    found = []
    for colleague in refers_to[doctor]:
        found += [colleague] + reachable(colleague)
    return found


print(reachable("Rao"))`,
      ),
      run(
        "python shapes.py",
        `patient=41;language=te
penicillin
['2026-03-02']
['Iyer', 'Khan']`,
      ),
      p(
        "Notice that Asha and Ravi have different fields, that the visits are fetched by a range of dates, and that the last question follows links as far as they go. Each shape makes one kind of question easy.",
      ),
      h2("Key and value"),
      p(
        "A giant dictionary. You give a key and get a value back, often from memory, in about the same time however large the store is. Some keep the keys in order, so that you can fetch a range. Use it for simple data that changes quickly: sessions, counters, a cache. The store offers only a few operations, so anything cleverer is your program’s job. Redis and Memcached are the best known.",
      ),
      h2("Document"),
      p(
        "A key-value store that can see into its values. Each value is a **document**, usually JSON, with everything about one thing, and you can search by what is inside. Two documents in the same collection may have different fields, which suits data whose form changes now and then. MongoDB and CouchDB are of this kind, and DynamoDB offers both.",
      ),
      h2("Wide column"),
      p(
        "Think of a dictionary of dictionaries. A row key leads to a row, and each row can have its own columns, thousands of them if needed. Columns are grouped into families, and each value carries a time, so that old versions and conflicts can be sorted out. Stores such as Bigtable and HBase keep rows in the order of their keys, so neighbouring rows are quick to read together. Google’s Bigtable came first; HBase and Cassandra followed. They are made for very large amounts of data on many machines.",
      ),
      h2("Graph"),
      p(
        "Things and the links between them. Each node is a record and each arc is a relationship. Following links is cheap here, while in tables every step is another join. A social network is the classic example. Neo4j is a well-known one. Fewer people know them, so tools and help are harder to find.",
      ),
      h2("What they give up"),
      p(
        "Most NoSQL stores have no joins, so data is stored the way it will be read, often more than once. Many do not offer transactions across several records, or only with limits. Their promise is known as **BASE**, a joke on ACID:",
      ),
      ul(
        "**Basically available.** You get an answer, even while parts are down.",
        "**Soft state.** The data may still be moving between machines.",
        "**Eventual consistency.** When the writing stops, all copies end up the same.",
      ),
      p("Phase 6 explains what that means for a patient."),
      table(
        ["Reasons for SQL", "Reasons for NoSQL"],
        [
          ["The data has a clear structure", "The structure varies or keeps changing"],
          ["Records point to each other, and you need joins", "Records stand alone"],
          ["You need transactions", "A slightly old answer is acceptable"],
          [
            "Tools, books and experienced people are everywhere",
            "There are many terabytes of data",
          ],
          ["Looking up by index is very fast", "Reads and writes arrive at a very high rate"],
          [
            "The ways to scale it are well known",
            "It must spread over many machines from the start",
          ],
        ],
      ),
      p(
        "Good candidates for NoSQL: clicks and log lines that pour in, scores and leaderboards, temporary things such as a shopping basket, tables that everybody reads all the time, and small look-up tables.",
      ),
      note(
        "Start with SQL if you are unsure",
        "One relational database on one good machine can serve a great many people. You can move the one part that hurts later. Many large sites use both, each for what it does well.",
      ),
      yourTurn(
        "Pick a store for each: the bookings; what each visitor clicked on in the last hour; which doctor sends patients to which.",
        "Bookings: SQL, because two people must never get one slot. Clicks: a key-value or wide column store, since they arrive quickly and losing one does no harm. Referrals: a graph if you follow long chains, and an ordinary table if you only ever ask for one step.",
      ),
      h2("Read more"),
      links(
        [
          "NoSQL databases: a survey and decision guidance",
          "https://medium.com/baqend-blog/nosql-databases-a-survey-and-decision-guidance-ea7823a822d",
        ],
        ["SQL vs NoSQL: the differences", "https://www.sitepoint.com/sql-vs-nosql-differences/"],
        ["Introduction to NoSQL (video)", "https://www.youtube.com/watch?v=qI_g07C_Q5I"],
        ["NoSQL patterns", "http://horicky.blogspot.com/2009/11/nosql-patterns.html"],
        [
          "The Dynamo paper, from Amazon",
          "http://www.read.seas.harvard.edu/~kohler/class/cs239-w08/decandia07dynamo.pdf",
        ],
        [
          "The Bigtable paper, from Google",
          "http://www.read.seas.harvard.edu/~kohler/class/cs239-w08/chang06bigtable.pdf",
        ],
        [
          "How Cassandra is built",
          "http://docs.datastax.com/en/cassandra/3.0/cassandra/architecture/archIntro.html",
        ],
        ["How HBase is built", "https://www.edureka.co/blog/hbase-architecture/"],
        ["How Redis is built", "http://qnimate.com/overview-of-redis-architecture/"],
        ["How Memcached is built", "https://adayinthelifeof.nl/2011/02/06/memcache-internals/"],
        ["How MongoDB is built", "https://www.mongodb.com/mongodb-architecture"],
        ["How CouchDB is built", "https://blog.couchdb.org/2016/08/01/couchdb-2-0-architecture/"],
        [
          "SQL & NoSQL, a brief history",
          "http://blog.grio.com/2015/11/sql-nosql-a-brief-history.html",
        ],
        ["Graph databases, on Wikipedia", "https://en.wikipedia.org/wiki/Graph_database"],
        [
          "Where the term BASE comes from",
          "http://stackoverflow.com/questions/3342497/explanation-of-base-terminology",
        ],
      ),
      pause({
        id: "sql-or-nosql-1",
        skillId: "sd-data",
        q: "A bank moves money from one account to another. Which store fits, and why?",
        options: [
          "A key-value store, because it is fastest",
          "A relational database, because both accounts must change together or not at all",
          "A document store, because each account can have different fields",
        ],
        answer: 1,
        why: "Taking money from one row and adding it to another is a transaction. Speed does not help if a crash in between makes the money disappear.",
      }),
    ],
  },

  "security-basics": {
    keep: [
      "Encrypt, distrust all input, use placeholders, and give everyone as little power as they need.",
      "Escape what visitors typed before you show it, and hand it to the database separately.",
    ],
    cards: [
      {
        q: "What is the principle of least privilege?",
        a: "Every person and program gets only the rights needed for the job.",
      },
      {
        q: "What does “encrypt in transit and at rest” mean?",
        a: "Data is unreadable to others both while it travels and while it is stored.",
      },
      {
        q: "What is XSS?",
        a: "Cross-site scripting: text from one visitor runs as a program in another visitor’s browser.",
      },
    ],
    source: primer(
      "#security",
      "The four basics of the original, explained at more length with a new program.",
    ),
    blocks: [
      p(
        "Security is a whole profession. Unless it is yours, you can still get the basics right. There are four, and you have met one of them already.",
      ),
      h2("1. Encrypt in transit and at rest"),
      p(
        "**In transit** means on the way: use HTTPS everywhere, so that nobody in the café can read along. **At rest** means on the disk: if somebody steals a backup, they find noise. Passwords are a special case. Nobody should be able to read them back, not even you, so store a slow hash made with a tool for that purpose, such as bcrypt or Argon2.",
      ),
      h2("2. Treat everything typed as text"),
      p(
        "A visitor writes a message to the clinic. If you put that message into a page as it is, it can contain a program, and the receptionist’s browser will run it. This is **cross-site scripting**, or XSS.",
      ),
      program(
        "escape.py",
        `from html import escape

message = "Hello <script>steal(cookies)</script>"

print("as it is:", f"<p>{message}</p>")
print("escaped: ", f"<p>{escape(message)}</p>")`,
      ),
      run(
        "python escape.py",
        `as it is: <p>Hello <script>steal(cookies)</script></p>
escaped:  <p>Hello &lt;script&gt;steal(cookies)&lt;/script&gt;</p>`,
      ),
      p(
        "Notice that nothing was removed. The browser shows the second version as harmless text, with the brackets the visitor typed. Many web frameworks do this for you, so look twice wherever somebody has switched it off.",
      ),
      h2("3. Use placeholders"),
      p(
        "The same idea for the database. You saw it in “Show people only what is theirs”: put a `?` in the query and hand over the value separately.",
      ),
      h2("4. Give as little power as possible"),
      p(
        "The **principle of least privilege**: every person and every program gets the rights it needs for its job and nothing more. The page that shows free slots needs to read one table. If it uses an account that can delete the database, then a mistake on that page can delete the database.",
      ),
      yourTurn(
        "The clinic sends its bookings to an accountant once a month. List what she needs. What should she not get?",
        "Dates, prices and invoice numbers for that month. She does not need names, reasons for the visit, or access to the live database. If her laptop is stolen, the thief learns what the clinic earned and nothing about any patient.",
      ),
      h2("Read more"),
      links(
        [
          "OWASP Top Ten, the most common risks",
          "https://www.owasp.org/index.php/OWASP_Top_Ten_Cheat_Sheet",
        ],
        ["API security checklist", "https://github.com/shieldfy/API-Security-Checklist"],
        [
          "Security guide for developers",
          "https://github.com/FallibleInc/security-guide-for-developers",
        ],
        [
          "Principle of least privilege, on Wikipedia",
          "https://en.wikipedia.org/wiki/Principle_of_least_privilege",
        ],
      ),
      pause({
        id: "security-basics-1",
        skillId: "sd-data",
        q: "A script counts yesterday’s bookings each night and mails the number to the manager. Which database account should it use?",
        options: [
          "The administrator’s, so that it never fails because of missing rights",
          "The one the website uses, because it already exists",
          "Its own, which may only read the bookings table",
        ],
        answer: 2,
        why: "It needs to read one table. With its own account, a stolen password gives away little, and you can switch it off without stopping the website.",
      }),
    ],
  },

  "payments-and-ledgers": {
    keep: [
      "Never update a balance in place. Append two entries that sum to zero.",
      "Every payment request needs an idempotency key so retries never charge twice.",
    ],
    cards: [
      {
        q: "Why does a payment system use double-entry bookkeeping instead of a balance column?",
        a: "Because every move of money appears as a matching debit and credit. The sum is always zero, so a missing or half-finished write shows up immediately.",
      },
      {
        q: "What stops a retried payment request from charging a customer twice?",
        a: "An idempotency key generated by the caller. If the ledger has already seen that key, it returns the original result instead of writing again.",
      },
    ],
    blocks: [
      p(
        "When Asha pays 500 for an appointment, a naive table subtracts 500 from her row and adds 500 to the clinic row. If the program crashes between the two updates, money vanishes. If her phone retries on a slow connection, she pays twice.",
      ),
      p(
        "Payment systems avoid both traps with two rules: write **double-entry** lines that can never be overwritten, and give every move a unique **idempotency key**.",
      ),
      program(
        "ledger.py",
        `class Ledger:
    def __init__(self):
        self.entries = []
        self.seen = set()

    def transfer(self, key, debit_acct, credit_acct, amount):
        if key in self.seen:
            return "duplicate ignored"
        self.seen.add(key)
        self.entries.append((debit_acct, -amount))
        self.entries.append((credit_acct, amount))
        return "recorded"

    def balance(self, acct):
        return sum(amt for a, amt in self.entries if a == acct)

    def total_drift(self):
        return sum(amt for _, amt in self.entries)

book = Ledger()
print(book.transfer("inv-1", "patient", "clinic", 500))
print(book.transfer("inv-1", "patient", "clinic", 500))
print(f"patient: {book.balance('patient')}, clinic: {book.balance('clinic')}")
print(f"drift: {book.total_drift()}")`,
      ),
      run(
        "python ledger.py",
        `recorded
duplicate ignored
patient: -500, clinic: 500
drift: 0`,
      ),
      p(
        "To correct a mistake you do not erase the old line. You append a reversing pair. That leaves a complete audit trail, and `total_drift()` must always equal zero.",
      ),
      pause({
        id: "payments-ledger-1",
        skillId: "sd-data",
        q: "A customer was charged 500 twice because a timeout triggered a retry. Which change prevents this class of bug?",
        options: [
          "Update the balance column faster so timeouts are rarer",
          "Attach an idempotency key per payment attempt and ignore duplicates in the ledger",
          "Wait 30 seconds before showing an error message",
        ],
        answer: 1,
        why: "Networks always time out eventually. Only an idempotency key lets the server tell a retry apart from a new payment.",
      }),
    ],
  },
  "database-internals": {
    keep: [
      "A write-ahead log turns random crashes into a simple replay.",
      "B-trees optimise reads in place; LSM-trees batch writes sequentially and compact later.",
    ],
    cards: [
      {
        q: "Why do databases write to a write-ahead log before updating table pages?",
        a: "Appending to a log is sequential and atomic. If the power fails mid-update, the database replays the log on restart to recover.",
      },
      {
        q: "When is an LSM-tree preferred over a B-tree?",
        a: "When the workload is very write-heavy, because sequential appends avoid random disk seeks.",
      },
    ],
    blocks: [
      p(
        "Under the hood, databases solve two hard problems: finding a row fast on disk, and not losing committed data when power disappears. **B-trees** keep sorted pages for fast reads. **LSM-trees** append writes sequentially and merge them in the background. Both rely on a **write-ahead log (WAL)** for crash recovery.",
      ),
      program(
        "wal.py",
        `wal = []
def append_wal(op):
    wal.append(op)
def replay():
    state = {}
    for key, val in wal:
        state[key] = val
    return state
append_wal(("slot-10", "Asha"))
append_wal(("slot-10", "Ravi"))
print("wal entries:", len(wal))
print("recovered:", replay())`,
      ),
      run(
        "python wal.py",
        `wal entries: 2
recovered: {'slot-10': 'Ravi'}`,
      ),
      p(
        "Even if memory is wiped completely, replaying the log from the beginning rebuilds the exact committed state.",
      ),
      pause({
        id: "db-internals-1",
        skillId: "sd-data",
        q: "A write-heavy logging service ingests 200,000 events per second and rarely updates old rows. Which storage layout fits best?",
        options: [
          "An LSM-tree that turns writes into sequential appends",
          "Rewriting a single sorted JSON file on every event",
          "No write-ahead log, keeping everything only in RAM",
        ],
        answer: 0,
        why: "LSM-trees batch sequential writes cheaply, which makes them much faster than random in-place updates for write-heavy workloads.",
      }),
    ],
  },
};

export default lessons;
