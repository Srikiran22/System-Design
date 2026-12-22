import type { LessonBody } from "../types";
import { h2, links, ol, p, pause, primer, table, ul, yourTurn } from "./blocks";

const lessons: Record<string, LessonBody> = {
  "more-questions-to-try": {
    keep: [
      "Try the question first and read afterwards. The other way round you only learn to nod.",
      "Find the one thing that makes a question hard. Spend most of your time there.",
    ],
    cards: [
      {
        q: "What is the difference between a 301 and a 302 redirect for short links?",
        a: "A browser remembers a 301, so later visits skip you and are not counted. A 302 asks you every time.",
      },
      {
        q: "What makes an ID from Snowflake useful?",
        a: "Many machines can hand them out without asking each other, and later ones are larger.",
      },
    ],
    source: primer(
      "#additional-system-design-interview-questions",
      "The 23 questions and their links, grouped by what makes them hard. The hint for each question is new.",
    ),
    blocks: [
      p(
        "You now know the parts and have seen them put together. Here are 23 questions without a worked answer. Take 45 minutes for one, go through [the four steps](/learn/design-whole-systems/answer-a-design-question), and only then open the links.",
      ),
      p("Each question comes with a hint about where the difficulty sits."),
      h2("Large files"),
      ul(
        "**A service that keeps files in sync, like Dropbox.** Cut each file into pieces and send only the pieces that changed. What if two people change the same file while they are offline? Read: [How we’ve scaled Dropbox (video)](https://www.youtube.com/watch?v=PE4gwstWhmc)",
        "**A site for sharing pictures, like Instagram.** Pictures are viewed far more often than they are uploaded, and in several sizes. When do you make the small ones? Read: [Flickr architecture](http://highscalability.com/flickr-architecture), [Instagram architecture](http://highscalability.com/blog/2011/12/6/instagram-architecture-14-million-users-terabytes-of-photos.html)",
        "**A content delivery network, like Cloudflare.** How does a visitor find the nearest copy? How does every copy learn that a file has changed? Read: [Globally distributed content delivery](https://figshare.com/articles/Globally_distributed_content_delivery/6605972)",
      ),
      h2("Search and count"),
      ul(
        "**A search engine, like Google.** Finding pages with a word is the easy half. Which of a million pages comes first? Read: [Why writing your own search engine is hard](http://queue.acm.org/detail.cfm?id=988407), [a discussion of this question](http://programmers.stackexchange.com/questions/38324/interview-question-how-would-you-implement-google-search), [Implementing search engines](http://www.ardendertat.com/2012/01/11/implementing-search-engines/), [the paper by Google’s founders](http://infolab.stanford.edu/~backrub/google.html)",
        "**A web crawler, like Google’s.** You have seen [one version](/learn/design-whole-systems/design-a-web-crawler). Draw it again without looking, and add a limit for each site. Read: [How can I build a web crawler from scratch?](https://www.quora.com/How-can-I-build-a-web-crawler-from-scratch)",
        "**A search through people and things, like Facebook’s.** “Friends who live in Pune and like cricket” joins people, places and interests. Which do you look up first? Read what Facebook wrote about [the infrastructure](https://www.facebook.com/notes/facebook-engineering/under-the-hood-building-out-the-infrastructure-for-graph-search/10151347573598920), [indexing and ranking](https://www.facebook.com/notes/facebook-engineering/under-the-hood-indexing-and-ranking-in-graph-search/10151361720763920) and [understanding the question](https://www.facebook.com/notes/facebook-engineering/under-the-hood-the-natural-language-interface-of-graph-search/10151432733048920)",
        "**Trending topics, like Twitter’s.** A topic is trending when it grows fast, not when it is large. What do you compare it with? Read: [Trending topics in Storm](http://www.michael-noll.com/blog/2013/01/18/implementing-real-time-trending-topics-in-storm/), [Early detection of Twitter trends](http://snikolov.wordpress.com/2012/11/14/early-detection-of-twitter-trends/)",
        "**The most frequent requests in a period.** You cannot keep a counter for everything. How wrong may the answer be? Read: [a paper from Santa Barbara](https://www.cs.ucsb.edu/sites/default/files/documents/2005-23.pdf), [a paper from Worcester](http://davis.wpi.edu/xmdv/docs/EDBT11-diyang.pdf)",
        "**Recommendations, like Amazon’s.** “People who bought this also bought …” And what do you show somebody about whom you know nothing? Read: [Hulu’s recommendation system](https://web.archive.org/web/20170406065247/http://tech.hulu.com/blog/2011/09/19/recommendation-system.html), [slides from a conference in 2013](http://ijcai13.org/files/tutorial_slides/td3.pdf)",
      ),
      h2("Talk to each other"),
      ul(
        "**A chat app, like WhatsApp.** Keep millions of connections open, and deliver a message later if the phone is switched off. The rules are in [Design an online chat](/learn/design-in-code/design-an-online-chat). Read: [The WhatsApp architecture](http://highscalability.com/blog/2014/2/26/the-whatsapp-architecture-facebook-bought-for-19-billion.html)",
        "**The chat on Facebook.** The messages are not the expensive part. Showing who is online is, because every change has to reach all friends. Read: [Erlang at Facebook](http://www.erlang-factory.com/upload/presentations/31/EugeneLetuchy-ErlangatFacebook.pdf), [Facebook’s own note](https://www.facebook.com/note.php?note_id=14218138919&id=9445547199&index=0)",
        "**Writing together, like in Google Docs.** Two people type at the same place at the same moment. Both must end up with the same text. Read: [MobWrite](https://code.google.com/p/google-mobwrite/), [Differential synchronisation](https://neil.fraser.name/writing/sync/)",
        "**A card game for several players.** Who decides what is true, the server or the players? Never send somebody the cards of the others. Read: [Games in which players take turns](https://web.archive.org/web/20180929181117/http://www.indieflashblog.com/how-to-create-an-asynchronous-multiplayer-game.html), [Games in real time](http://buildnewgames.com/real-time-multiplayer/)",
      ),
      h2("Feeds"),
      ul(
        "**The news feed of Facebook.** [The timeline](/learn/design-whole-systems/design-a-timeline) shows the newest posts first. Here something has to choose the most interesting ones. Read: [Best practices for a news feed](http://www.quora.com/What-are-best-practices-for-building-something-like-a-News-Feed), [Problems when it grows](http://www.quora.com/Activity-Streams/What-are-the-scaling-issues-to-keep-in-mind-while-developing-a-social-network-feed), [Activity feeds at Etsy](http://www.slideshare.net/danmckinley/etsy-activity-feeds-architecture)",
        "**The timeline of Facebook.** One person’s whole history on one page. Which parts do you prepare in advance? Read: [Facebook’s own note](https://www.facebook.com/note.php?note_id=10150468255628920), [The power of storing things twice](http://highscalability.com/blog/2012/1/23/facebook-timeline-brought-to-you-by-the-power-of-denormaliza.html)",
      ),
      h2("Stores and names"),
      ul(
        "**A key-value store, like Redis.** Start with [your hash map](/learn/design-in-code/design-a-hash-map). What do you write to disk, and when? Read: [Implementing a key-value store](http://codecapsule.com/2012/11/07/ikvs-implementing-a-key-value-store-table-of-contents/), [the Dynamo paper](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)",
        "**A cache, like Memcached.** Put [your LRU cache](/learn/design-in-code/design-an-lru-cache) behind the network. What happens when a thousand people miss the same entry at once? Read: [Introduction to Memcached](http://www.slideshare.net/oemebamo/introduction-to-memcached)",
        "**Short links, like Bitly.** Close to [the paste service](/learn/design-whole-systems/design-a-paste-service). Do you answer with 301 or 302? A browser remembers the first, and you no longer see the visits. Read: [a blog about this question](http://n00tc0d3r.blogspot.com/)",
        "**Numbers that are never used twice.** Many machines hand them out at once without asking each other, and later ones should be larger. Read: [Announcing Snowflake](https://blog.twitter.com/2010/announcing-snowflake), [its code](https://github.com/twitter/snowflake/)",
        "**One service in several data centres.** Which answers may be old, and how old? [How fresh must it be?](/learn/agree-across-machines/how-fresh-must-it-be) helps to decide. Read: [How Google serves data from several data centres](http://highscalability.com/blog/2009/8/24/how-google-serves-data-from-multiple-datacenters.html)",
      ),
      h2("Strict rules"),
      ul(
        "**A limit for an API.** Every customer may make so many requests a second. Do you count on each machine or in one place? What do the others get as an answer? Read: [Rate limiters at Stripe](https://stripe.com/blog/rate-limiters)",
        "**A stock exchange, like NASDAQ.** Orders must be matched strictly in order, and none may get lost. Can that be spread over machines at all? Read: [How to build an exchange (video)](https://youtu.be/b1e4t2k2KJY), [A trading engine](https://around25.com/blog/building-a-trading-engine-for-a-crypto-exchange/), [A list of orders in Go](http://bhomnick.net/building-a-simple-limit-order-in-go/)",
        "**A garbage collector.** This one works inside a program: find everything nobody can reach any more, and free the memory. For how long may the program stop? Read: [Baby’s first garbage collector](http://journal.stuffwithstuff.com/2013/12/08/babys-first-garbage-collector/), [a course paper from Washington](http://courses.cs.washington.edu/courses/csep521/07wi/prj/rick.pdf)",
      ),
      yourTurn(
        "Take the chat app and do only step 1: five questions and three numbers. Which number changes the design most?",
        "Usually the number of people connected at the same moment, not the number of messages. Every open connection takes memory on some server, and each message has to find the server that holds the right one.",
      ),
      pause({
        id: "more-questions-to-try-1",
        skillId: "sd-trade-studies",
        q: "Every customer may make 100 requests a minute. You have ten servers behind a load balancer, and each counts for itself. What can go wrong?",
        options: [
          "Nothing, because every server keeps the limit",
          "A customer whose requests are spread over all ten can make 1,000",
          "The servers refuse everybody after 100 requests in total",
        ],
        answer: 1,
        why: "Each server sees only its own tenth. Counting in one shared place is exact and costs a call for every request. Giving each server a limit of ten is cheap and only roughly right.",
      }),
    ],
  },

  "how-real-systems-were-built": {
    keep: [
      "Ask of each part: which problem does it solve, where does it work, and where does it not?",
      "Look for what the systems have in common. The details age, the ideas do not.",
    ],
    cards: [
      {
        q: "What did Amazon’s Dynamo give up, and for what?",
        a: "That everybody sees the newest value at once. In return the shopping cart accepts changes at any time.",
      },
      {
        q: "What does a tracing system such as Dapper show?",
        a: "The way of one request through all services, and where the time went.",
      },
      {
        q: "What is Kafka, in one sentence?",
        a: "A log that many programs can read, each at its own pace.",
      },
    ],
    source: primer(
      "#real-world-architectures",
      "The 17 systems with their links, in an order that builds up. The explanations are new, and two entries are corrected: the paper listed under DynamoDB describes the older Dynamo, and Spark began in Berkeley.",
    ),
    blocks: [
      p(
        "Most of the tools you will meet at work descend from a handful of papers. They are written for engineers, not for mathematicians, and each starts with a real problem somebody had.",
      ),
      h2("How to read a paper"),
      ol(
        "Read the introduction and write down the problem in one sentence.",
        "Look at the drawings and name what each part is for.",
        "Skip the details of the code. Go to the part about what they learned.",
        "Write down one thing you would question.",
      ),
      p("Half an hour is enough for the first round."),
      h2("Five that build on each other"),
      ol(
        "**Google File System, 2003.** Files spread over thousands of cheap machines, of which some are always broken. Each piece is kept three times. [Read the paper](http://static.googleusercontent.com/media/research.google.com/zh-CN/us/archive/gfs-sosp2003.pdf)",
        "**MapReduce, 2004.** Sends the sum to where the data is, and repeats the work of machines that fail. You used the idea in [the paste service](/learn/design-whole-systems/design-a-paste-service). [Read the paper](http://static.googleusercontent.com/media/research.google.com/zh-CN/us/archive/mapreduce-osdi04.pdf)",
        "**Bigtable, 2006.** A table on top of these files, so that single entries can be read and changed. [Read the paper](http://www.read.seas.harvard.edu/~kohler/class/cs239-w08/chang06bigtable.pdf)",
        "**Dynamo, 2007.** Amazon’s shopping cart must accept changes even when a data centre is down. So it gives up that everybody sees the same at once. Today’s DynamoDB took over the name and several of the ideas. [Read the paper](http://www.read.seas.harvard.edu/~kohler/class/cs239-w08/decandia07dynamo.pdf)",
        "**Spanner, 2012.** Transactions around the whole world, with clocks that know how wrong they may be. [Read the paper](http://research.google.com/archive/spanner-osdi2012.pdf)",
      ),
      h2("Working through data"),
      ul(
        "**Spark** keeps data in memory between the steps, so going through it many times is much faster than with MapReduce. It began at the university in Berkeley, and its authors founded Databricks. [Slides](http://www.slideshare.net/AGrishchenko/apache-spark-architecture)",
        "**Storm** handles each event as it arrives, instead of in large batches. It came from Twitter. [Slides](http://www.slideshare.net/previa/storm-16094009)",
      ),
      h2("Keeping data"),
      ul(
        "**HBase** is an open version of Bigtable. [Slides](http://www.slideshare.net/alexbaranau/intro-to-hbase)",
        "**Cassandra** spreads data as Dynamo does and arranges it as Bigtable does. It was built at Facebook. [Slides](http://www.slideshare.net/planetcassandra/cassandra-introduction-features-30103666)",
        "**MongoDB** stores whole documents instead of rows. [Slides](http://www.slideshare.net/mdirolf/introduction-to-mongodb)",
        "**Memcached** is a cache in memory spread over many machines, and nothing else. [Slides](http://www.slideshare.net/oemebamo/introduction-to-memcached)",
        "**Redis** also works in memory. It knows lists, sets and counters, and it can write to disk. [Slides](http://www.slideshare.net/dvirsky/introduction-to-redis)",
        "**The Hadoop file system** is an open version of the Google File System. [Its description](http://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsDesign.html)",
      ),
      h2("Working together"),
      ul(
        "**Chubby** gives out locks, so that many machines can agree who is in charge. You met the problem in [One leader at a time](/learn/agree-across-machines/one-leader-at-a-time). [Read the paper](http://static.googleusercontent.com/external_content/untrusted_dlcp/research.google.com/en/us/archive/chubby-osdi06.pdf)",
        "**ZooKeeper** is an open service for the same kind of work. [Slides](http://www.slideshare.net/sauravhaloi/introduction-to-apache-zookeeper)",
        "**Kafka** is a log that many programs read, each at its own pace. It came from LinkedIn. [Slides](http://www.slideshare.net/mumrah/kafka-talk-tri-hug)",
        "**Dapper** follows one request through all services and shows where the time went. [Read the paper](http://static.googleusercontent.com/media/research.google.com/en//pubs/archive/36356.pdf)",
      ),
      yourTurn(
        "Read only the introduction of the Dynamo paper. What is the problem, what did they give up, and who might notice?",
        "The problem: customers must be able to add something to their cart at any time, even when disks, network or whole data centres fail. Given up: that everybody sees the newest state at once. Who notices: now and then a customer finds something in the cart again that was already removed.",
      ),
      pause({
        id: "how-real-systems-were-built-1",
        skillId: "sd-scale",
        q: "The Google File System keeps three copies of everything on cheap machines. Why not one copy on a very reliable machine?",
        options: [
          "Because three copies are easier to change than one",
          "With thousands of machines something is always broken. Three copies survive that, and they can be read in three places at once",
          "Because reliable machines are too slow",
        ],
        answer: 1,
        why: "Even very good machines fail, and with thousands of them that happens all the time. So the system expects failure instead of trying to prevent it. The price is that every change has to reach three places.",
      }),
    ],
  },

  "how-companies-grew": {
    keep: [
      "Read with three questions: what broke, what did they change, and what did it cost them?",
      "Copy the reasoning, not the parts. Their numbers are not your numbers.",
    ],
    cards: [
      {
        q: "Which three questions do you ask when you read how a company grew?",
        a: "What broke first? What did they change? What did it cost them?",
      },
    ],
    source: primer(
      "#company-architectures",
      "The 23 companies and 40 engineering blogs with their links, grouped anew. Addresses of blogs that have moved are updated, and four that no longer lead to an engineering blog are listed apart.",
    ),
    blocks: [
      p(
        "What do engineers do when their site becomes famous overnight? Many have written it down. These articles are less tidy than a textbook, and that is what makes them good.",
      ),
      p(
        "Read with three questions in mind: what broke first, what did they change, and what did it cost them? If you have an interview soon, start with that company. Questions often come from its own work.",
      ),
      h2("Large, and quickly"),
      links(
        [
          "Instagram: 14 million users, terabytes of photos",
          "http://highscalability.com/blog/2011/12/6/instagram-architecture-14-million-users-terabytes-of-photos.html",
        ],
        [
          "Instagram: what powers Instagram",
          "http://instagram-engineering.tumblr.com/post/13649370142/what-powers-instagram-hundreds-of-instances",
        ],
        [
          "Mailbox: from 0 to one million users in 6 weeks",
          "http://highscalability.com/blog/2013/6/18/scaling-mailbox-from-0-to-one-million-users-in-6-weeks-and-1.html",
        ],
        [
          "Pinterest: from 0 to tens of billions of page views a month",
          "http://highscalability.com/blog/2013/4/15/scaling-pinterest-from-0-to-10s-of-billions-of-page-views-a.html",
        ],
        [
          "Pinterest: 18 million visitors, 12 employees",
          "http://highscalability.com/blog/2012/5/21/pinterest-architecture-update-18-million-visitors-10x-growth.html",
        ],
        [
          "Tumblr: 15 billion page views a month",
          "http://highscalability.com/blog/2012/2/13/tumblr-architecture-15-billion-page-views-a-month-and-harder.html",
        ],
        [
          "WhatsApp: the architecture Facebook bought for $19 billion",
          "http://highscalability.com/blog/2014/2/26/the-whatsapp-architecture-facebook-bought-for-19-billion.html",
        ],
      ),
      h2("Few machines, many visitors"),
      links(
        [
          "PlentyOfFish: a dating site run by very few people",
          "http://highscalability.com/plentyoffish-architecture",
        ],
        [
          "Stack Overflow: its architecture in 2009",
          "http://highscalability.com/blog/2009/8/5/stack-overflow-architecture.html",
        ],
      ),
      h2("People and their posts"),
      links(
        [
          "Facebook: scaling Memcached",
          "https://cs.uwaterloo.ca/~brecht/courses/854-Emerging-2014/readings/key-value/fb-memcached-nsdi-2013.pdf",
        ],
        [
          "Facebook: TAO, the store for who knows whom",
          "https://cs.uwaterloo.ca/~brecht/courses/854-Emerging-2014/readings/data-store/tao-facebook-distributed-datastore-atc-2013.pdf",
        ],
        [
          "Facebook: how photos are stored",
          "https://www.usenix.org/legacy/event/osdi10/tech/full_papers/Beaver.pdf",
        ],
        [
          "Facebook: live video for 800,000 viewers at once",
          "http://highscalability.com/blog/2016/6/27/how-facebook-live-streams-to-800000-simultaneous-viewers.html",
        ],
        ["Flickr: its architecture", "http://highscalability.com/flickr-architecture"],
        [
          "Twitter: 10,000 percent faster",
          "http://highscalability.com/scaling-twitter-making-twitter-10000-percent-faster",
        ],
        [
          "Twitter: 250 million tweets a day in MySQL",
          "http://highscalability.com/blog/2011/12/19/how-twitter-stores-250-million-tweets-a-day-using-mysql.html",
        ],
        [
          "Twitter: 150 million active users, 300,000 requests a second",
          "http://highscalability.com/blog/2013/7/8/the-architecture-twitter-uses-to-deal-with-150m-active-users.html",
        ],
        [
          "Twitter: timelines at scale (talk)",
          "https://www.infoq.com/presentations/Twitter-Timeline-Scalability",
        ],
        ["Twitter: big and small data (video)", "https://www.youtube.com/watch?v=5cKTP36HVgI"],
        [
          "Twitter: operations beyond 100 million users (video)",
          "https://www.youtube.com/watch?v=z8LU0Cj6BOU",
        ],
        [
          "Twitter: 3,000 images a second",
          "http://highscalability.com/blog/2016/4/20/how-twitter-handles-3000-images-per-second.html",
        ],
      ),
      h2("Pictures and sound"),
      links(
        [
          "Netflix: the whole system from all sides",
          "http://highscalability.com/blog/2015/11/9/a-360-degree-view-of-the-entire-netflix-stack.html",
        ],
        [
          "Netflix: what happens when you press play?",
          "http://highscalability.com/blog/2017/12/11/netflix-what-happens-when-you-press-play.html",
        ],
        ["YouTube: scaling YouTube (video)", "https://www.youtube.com/watch?v=w5WVu624fY8"],
        ["YouTube: its architecture", "http://highscalability.com/youtube-architecture"],
        [
          "Justin.tv: live video",
          "http://highscalability.com/blog/2010/3/16/justintvs-live-video-broadcasting-architecture.html",
        ],
        [
          "Cinchcast: 1,500 hours of audio every day",
          "http://highscalability.com/blog/2012/7/16/cinchcast-architecture-producing-1500-hours-of-audio-every-d.html",
        ],
      ),
      h2("Shops, services and games"),
      links(
        ["Amazon: its architecture", "http://highscalability.com/amazon-architecture"],
        ["Google: its architecture", "http://highscalability.com/google-architecture"],
        [
          "Dropbox: how we’ve scaled Dropbox (video)",
          "https://www.youtube.com/watch?v=PE4gwstWhmc",
        ],
        [
          "Salesforce: 1.3 billion transactions a day",
          "http://highscalability.com/blog/2013/9/23/salesforce-architecture-how-they-handle-13-billion-transacti.html",
        ],
        [
          "Uber: a market in real time",
          "http://highscalability.com/blog/2015/9/14/how-uber-scales-their-real-time-market-platform.html",
        ],
        [
          "Uber: lessons from 1,000 services",
          "http://highscalability.com/blog/2016/10/12/lessons-learned-from-scaling-uber-to-2000-engineers-1000-ser.html",
        ],
        [
          "TripAdvisor: 40 million visitors, 200 million pages",
          "http://highscalability.com/blog/2011/6/27/tripadvisor-architecture-40m-visitors-200m-dynamic-page-view.html",
        ],
        [
          "ESPN: 100,000 requests a second",
          "http://highscalability.com/blog/2013/11/4/espns-architecture-at-scale-operating-at-100000-duh-nuh-nuhs.html",
        ],
        [
          "DataSift: searching 120,000 tweets a second",
          "http://highscalability.com/blog/2011/11/29/datasift-architecture-realtime-datamining-at-120000-tweets-p.html",
        ],
        [
          "Playfish: games for 50 million people a month",
          "http://highscalability.com/blog/2010/9/21/playfishs-social-gaming-architecture-50-million-monthly-user.html",
        ],
      ),
      h2("Engineering blogs"),
      p(
        "Pick two or three and look in once a month. If an address is gone, search for the name of the company and “engineering blog”.",
      ),
      links(
        ["Airbnb", "https://medium.com/airbnb-engineering"],
        ["Atlassian", "https://developer.atlassian.com/blog/"],
        ["AWS", "https://aws.amazon.com/blogs/aws/"],
        ["Box", "https://blog.box.com/blog/category/engineering"],
        ["Cloudera", "https://blog.cloudera.com/"],
        ["Dropbox", "https://dropbox.tech/"],
        ["eBay", "https://innovation.ebayinc.com/stories/"],
        ["Etsy", "https://www.etsy.com/codeascraft"],
        ["Facebook (Meta)", "https://engineering.fb.com/"],
        ["Flickr", "https://code.flickr.net/"],
        ["GitHub", "https://github.blog/engineering/"],
        ["Google Research", "https://research.google/blog/"],
        ["Groupon", "https://engineering.groupon.com/"],
        ["Heroku", "https://blog.heroku.com/engineering"],
        ["High Scalability", "https://highscalability.com/"],
        ["HubSpot", "https://product.hubspot.com/blog/topic/engineering"],
        ["Instagram", "https://instagram-engineering.com/"],
        ["Jane Street", "https://blog.janestreet.com/"],
        ["LinkedIn", "https://www.linkedin.com/blog/engineering"],
        ["Microsoft", "https://devblogs.microsoft.com/engineering-at-microsoft/"],
        ["Microsoft, Python", "https://devblogs.microsoft.com/python/"],
        ["Netflix", "https://netflixtechblog.com/"],
        ["PayPal", "https://developer.paypal.com/community/blog/"],
        ["Pinterest", "https://medium.com/pinterest-engineering"],
        ["Quora", "https://www.quora.com/q/quoraengineering"],
        ["Reddit", "http://www.redditblog.com/"],
        ["Salesforce", "https://engineering.salesforce.com/"],
        ["Slack", "https://slack.engineering/"],
        ["Spotify", "https://engineering.atspotify.com/"],
        ["Stripe", "https://stripe.com/blog/engineering"],
        ["Twilio", "http://www.twilio.com/engineering"],
        ["Twitter", "https://blog.twitter.com/engineering/"],
        ["Uber", "https://www.uber.com/blog/engineering/"],
        ["Yahoo", "https://yahooeng.tumblr.com/"],
        ["Yelp", "https://engineeringblog.yelp.com/"],
        ["Zynga", "https://www.zynga.com/blogs/engineering"],
      ),
      p(
        "Four more were on the original list. In December 2026 [Evernote](https://blog.evernote.com/tech/), [Foursquare](http://engineering.foursquare.com/) and [Intel](https://software.intel.com/en-us/blogs/) led to general company pages, and [Bitly](http://word.bitly.com/) did not open.",
      ),
      p(
        "Looking for another company? [This list](https://github.com/kilimchoi/engineering-blogs) by Kilim Choi has hundreds.",
      ),
      yourTurn(
        "Read the article about WhatsApp and answer the three questions.",
        "What broke: the chat server they had started with, ejabberd, was not enough for so many people. What they changed: they rewrote it over time, and kept the number of servers small. What it cost: it takes engineers who know Erlang very well, and spare machines for busy days.",
      ),
      pause({
        id: "how-companies-grew-1",
        skillId: "en-reading",
        q: "An article says: “We moved from MySQL to Cassandra, and everything became faster.” What do you ask before you do the same?",
        options: [
          "Whether Cassandra costs money",
          "Which questions they ask their data, how much they write, and what they had to give up",
          "Which version they used",
        ],
        answer: 1,
        why: "They may write a hundred times as much as you and never need a join. If your work looks different, the same change can make things slower and take away promises you rely on.",
      }),
    ],
  },
  "classic-books": {
    keep: [
      "Read one chapter at a time and apply it to a system you actually understand.",
      "Theory, visual frameworks, trade-offs, and operations reinforce each other.",
    ],
    cards: [
      {
        q: "Which book goes deepest on replication, partitioning, and consistency?",
        a: "Designing Data-Intensive Applications by Martin Kleppmann.",
      },
      {
        q: "Which book is free to read online and focuses on running reliable production systems?",
        a: "Site Reliability Engineering (Google Engineering).",
      },
    ],
    blocks: [
      p(
        "Once you have worked through the phases and built a few small projects, four books cover the rest of the field from four different angles.",
      ),
      table(
        ["Book", "Author(s)", "Best for"],
        [
          [
            "Designing Data-Intensive Applications",
            "Martin Kleppmann",
            "Databases, replication, partitioning, consistency, and distributed systems theory.",
          ],
          [
            "System Design Interview (Vol. 1 & 2)",
            "Alex Xu & Sahn Lam",
            "Visual, step-by-step frameworks for common design problems.",
          ],
          [
            "Fundamentals of Software Architecture",
            "Mark Richards & Neal Ford",
            "Architecture styles, trade-off analysis, and architectural characteristics.",
          ],
          [
            "Site Reliability Engineering",
            "Google Engineering",
            "Operating, monitoring, and scaling reliable production systems (free online).",
          ],
        ],
      ),
      p(
        "You do not need to read them cover to cover. Pick the one that matches the problem you are facing this week, try its ideas in code, and come back to the others later.",
      ),
    ],
  },
};

export default lessons;
