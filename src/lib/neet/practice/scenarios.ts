import type { ScenarioChallenge } from "../rubrics";

/** Decisions with a strong, a half-right and a weak answer. */
export const SCENARIOS: ScenarioChallenge[] = [
  {
    id: "scen-pharmacy-mornings",
    title: "The queue at the pharmacy",
    skillId: "st-leverage",
    domainContext: "A pharmacy next to a hospital",
    situation:
      "Every morning at ten, people wait twenty minutes for their medicine. The manager has money for one change.",
    constraints: [
      "The pharmacist prepares 30 prescriptions an hour, and nobody wants her to hurry.",
      "40 prescriptions arrive between nine and ten and 20 between ten and eleven. After that it is quiet.",
      "Half of them were written on the wards the evening before.",
    ],
    question: "Where would you push?",
    options: [
      {
        id: "opt-second-pharmacist",
        label: "Hire a second pharmacist",
        tradeoff: "The queue goes away, and the salary is paid for the quiet hours too",
        score: 0.4,
        feedback:
          "It works. With 60 an hour nobody waits. But one hour is the problem, and you pay for the whole day.",
      },
      {
        id: "opt-evening-before",
        label: "Let the wards send last night’s prescriptions in the evening",
        tradeoff: "The wards have to change a habit, and somebody prepares 30 bags after hours",
        score: 1,
        feedback:
          "Half of the work is done before nine. Of the 40 who come in the first hour only 20 still need her, and no queue forms. You changed what comes in, and when.",
      },
      {
        id: "opt-more-chairs",
        label: "Put more chairs in the waiting area",
        tradeoff: "Cheap, and people sit while they wait",
        score: 0,
        feedback:
          "The wait stays the same. The room can now hold a longer queue, which makes it easier to put up with one.",
      },
    ],
    invalidationPrompt: "What would you have to find out to choose differently?",
  },
  {
    id: "scen-req-verifiability",
    title: "A wish that nobody can test",
    skillId: "sd-requirements",
    domainContext: "A service that collects readings from sensors",
    situation: "A customer writes: “It has to be fast, always available, and safe from strangers.”",
    constraints: [
      "At the busiest time, 50,000 readings arrive every second.",
      "Before the release, the customer and your testers must agree on whether it has passed.",
    ],
    question: "Which version would you put into the contract?",
    options: [
      {
        id: "opt-vague",
        label:
          "“The service shall be as fast, reliable and secure as the best in its field.”",
        tradeoff: "Everybody can sign it, because it says nothing",
        score: 0,
        feedback:
          "No result could break this sentence. When the two sides disagree later, it helps neither of them.",
      },
      {
        id: "opt-verifiable",
        label:
          "“With 50,000 readings a second for 30 minutes, 99 of 100 are saved within 150 ms. The service can be reached 99.95% of each month. Every request without a valid key is refused.”",
        tradeoff: "You have to argue about the numbers now instead of later",
        score: 1,
        feedback:
          "Each part says what is measured, under which load, and where the limit is. A test can fail, so passing it means something.",
      },
      {
        id: "opt-impl-lock",
        label: "“The service shall use Kafka with twelve partitions and TLS 1.3.”",
        tradeoff: "Easy to check, and it ties your hands",
        score: 0.4,
        feedback:
          "It says how to build the service, not what it must achieve. It could follow every word and still be too slow.",
      },
    ],
    invalidationPrompt: "Which of the numbers would you ask the customer about first, and why?",
  },
  {
    id: "scen-slo-retry-storm",
    title: "The payments company slows down",
    skillId: "sd-reliability",
    domainContext: "A shop that uses an outside payments company",
    situation:
      "The payments company usually answers in 40 ms. Today it takes 600. Your servers wait 100 ms, give up, and try again, up to three times. Soon all of them are busy with it. The payments company recovers. Your shop does not.",
    constraints: [
      "99 of 100 checkouts should finish within half a second.",
      "Nobody may pay twice.",
    ],
    question: "What would you change?",
    options: [
      {
        id: "opt-more-retries",
        label: "Wait longer and try more often, so that every payment gets through in the end",
        tradeoff: "Each payment keeps a server busy for longer",
        score: 0,
        feedback:
          "The slower the company gets, the more calls you send it, and your own servers stand there waiting. This feeds the loop that brought the shop down.",
      },
      {
        id: "opt-bounded-defense",
        label:
          "Retry in one place only, wait longer after each try, stop for a while after a few failures, and send a key with every payment",
        tradeoff: "Some customers are asked to come back in a minute",
        score: 1,
        feedback:
          "The retries no longer multiply, and the pause lets both sides recover. The key makes sure that a second try is not a second payment.",
      },
      {
        id: "opt-autoscale",
        label: "Start more servers when the old ones are busy",
        tradeoff: "It takes minutes, and it costs money",
        score: 0.35,
        feedback:
          "More servers help when there are more customers. Here they only send more calls to a company that is already struggling.",
      },
    ],
    invalidationPrompt:
      "A customer’s phone gives up and sends the payment again with a new key. What happens then?",
  },
  {
    id: "scen-partition-dispatch",
    title: "A cut cable at the ambulance service",
    skillId: "sd-consensus",
    domainContext: "Three control rooms that share one list of ambulances",
    situation:
      "Each control room runs a server, and more than half must agree before an ambulance is sent. A cable is cut. The north is on its own, and emergency calls still arrive there. The other two can hear each other.",
    constraints: [
      "If one ambulance is sent to two places, somebody waits for help that is not coming.",
      "The north cannot simply stop answering.",
      "The repair takes between 15 and 45 minutes.",
    ],
    question: "How should the north work until the cable is repaired?",
    options: [
      {
        id: "opt-async-master",
        label: "Let it send any ambulance, and settle the differences afterwards",
        tradeoff: "The north carries on as before, and the list may be wrong",
        score: 0.25,
        feedback:
          "You cannot merge two orders for one ambulance. Both rooms would tell a caller that help is on its way, and one of them would be wrong.",
      },
      {
        id: "opt-quorum-fence",
        label: "Give it a few ambulances of its own for such days, and let it send only those",
        tradeoff: "The other rooms cannot send them, even when they stand still",
        score: 1,
        feedback:
          "Every ambulance has one master, and the north can still help. You pay for it on ordinary days, when those ambulances are missing elsewhere.",
      },
      {
        id: "opt-halt-all",
        label: "Stop all three rooms until they can talk to each other again",
        tradeoff: "The list stays right, and nobody gets help",
        score: 0,
        feedback:
          "The other two are more than half of the three, so they can safely go on. Stopping them helps nobody.",
      },
    ],
    invalidationPrompt:
      "What if the north’s own ambulances were all out on calls when the cable was cut?",
  },
  {
    id: "scen-stpa-sensor-delay",
    title: "Brakes that work, too late",
    skillId: "en-safety-stpa",
    domainContext: "A car that brakes by itself",
    situation:
      "The radar sees an obstacle and sends a message, and the brakes act on it. Every part passes its tests. In heavy rain the car also writes more diagnostic data, and the message takes 260 ms instead of 10.",
    constraints: [
      "The car can stop in time if no more than 50 ms pass between seeing and braking.",
      "Diagnostic data and radar messages share one cable, first come, first served.",
    ],
    question: "Where would you start?",
    options: [
      {
        id: "opt-dual-radar",
        label: "Buy a better radar that fails less often",
        tradeoff: "It costs money and replaces only one part",
        score: 0,
        feedback:
          "The radar did not fail. The best one in the world would have been just as late.",
      },
      {
        id: "opt-stpa-constraints",
        label:
          "Let radar messages go first, and slow the car down when the last one is too old",
        tradeoff: "Sometimes the car slows down for no visible reason",
        score: 1,
        feedback:
          "The first half removes this delay. The second covers the day when a message is late or missing for a reason you did not think of.",
      },
      {
        id: "opt-log-after",
        label: "Warn the driver when messages are slow on average",
        tradeoff: "Quick to add",
        score: 0.35,
        feedback:
          "One late message hardly moves the average, and by the time the driver has read the warning it is too late.",
      },
    ],
    invalidationPrompt: "When could the car still brake too late, even with your rule?",
  },
];
