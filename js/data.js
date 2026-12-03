// Shared content for every CliDemy page.
// Episode titles come from clidemy.com. Watch links open a search on the
// CliDemy YouTube channel, so each one finds the matching video.

export const CHANNEL = "https://www.youtube.com/@CliDemy";
export const ytSearch = (q) => `${CHANNEL}/search?query=${encodeURIComponent(q)}`;

export const WORLDS = {
  forest: {
    id: "forest",
    name: "Microbes Forest",
    emoji: "🦠",
    color: "#3DBE6E",
    dark: "#239B56",
    soft: "#E8FBEF",
    tag: "Nature's Superheroes",
    biome: "Living Biome",
    blurb: "Meet the teeny-tiny cleanup crew that turns leftover food into clean biogas!",
    about:
      "Deep in the forest live microbes: living things so small you need a microscope to see them. They are nature's recycling heroes. They munch leftover food, clean dirty water and even help clean up oil spills!",
    badge: { name: "Forest Friend", emoji: "🌳" },
    episodes: [
      { id: "f0", n: 0, title: "Meet the Cleanup Crew", kid: "Say hello to the tiny helpers!" },
      { id: "f1", n: 1, title: "How Do Microbes Help Manage Food Waste", kid: "Where do banana peels go?" },
      { id: "f2", n: 2, title: "Microbes and Human & Animal Waste", kid: "Poop power! (Yes, really.)" },
      { id: "f3", n: 3, title: "Microbes Clean Industrial Wastewater", kid: "Making dirty water clean again" },
      { id: "f4", n: 4, title: "Microbes That Clean Toxins", kid: "Tiny heroes vs yucky stuff" },
      { id: "f5", n: 5, title: "Microbes and Oil Spills", kid: "Rescuing the ocean" },
    ],
    facts: [
      "There are more microbes in a spoonful of soil than people on Earth!",
      "Microbes can turn food scraps into biogas that people use for cooking.",
      "Some microbes can eat oil and help clean up the sea.",
    ],
    missions: [
      "Put fruit peels in a compost bin instead of the rubbish.",
      "Look at soil with a magnifying glass. What can you see?",
      "Finish your plate so less food goes to waste.",
    ],
    quiz: [
      { q: "Who cleans up leftover food in Microbes Forest?", a: [["🦠", "Tiny microbes", 1], ["🦖", "Dinosaurs"], ["🤖", "Robots"]] },
      { q: "What can microbes turn food scraps into?", a: [["🔥", "Biogas for cooking", 1], ["🍭", "Candy"], ["🧸", "Toys"]] },
      { q: "Can you see a microbe with just your eyes?", a: [["👀", "Yes, easily"], ["🔬", "No, they're too tiny!", 1], ["🐘", "They're huge"]] },
      { q: "Where should a banana peel go?", a: [["🌱", "Compost bin", 1], ["🌊", "The river"], ["🚗", "In the car"]] },
    ],
  },
  solar: {
    id: "solar",
    name: "Solar City",
    emoji: "☀️",
    color: "#FFB400",
    dark: "#E09A00",
    soft: "#FFF6D6",
    tag: "Clean Energy & Grid",
    biome: "Power Biome",
    blurb: "Explore the sun-powered city and find out what's hiding inside a solar panel!",
    about:
      "In Solar City, every rooftop catches sunshine! Solar panels turn sunlight into electricity that lights homes, runs fans and charges phones, without any smoke.",
    badge: { name: "Sun Catcher", emoji: "🌞" },
    episodes: [
      { id: "s0", n: 0, title: "Welcome to the World of Solar Power", kid: "Hello, sunshine power!" },
      { id: "s1", n: 1, title: "How Fast is Solar Power Growing?", kid: "Solar is growing super fast!" },
      { id: "s2", n: 2, title: "Solar Panels 101: What's Inside a Solar Panel?", kid: "Let's peek inside a panel" },
      { id: "s3", n: 3, title: "Rooftop Solar vs Solar Farms: What's the Difference?", kid: "Big farms and little roofs" },
    ],
    facts: [
      "The Sun is a star, and it's the closest one to us!",
      "Solar panels make electricity without any smoke or noise.",
      "Sunlight takes about 8 minutes to travel from the Sun to Earth.",
    ],
    missions: [
      "Spot a solar panel on a roof near you.",
      "Open the curtains and use sunlight instead of a lamp.",
      "Switch off lights and fans when you leave a room.",
    ],
    quiz: [
      { q: "What makes a solar panel work?", a: [["🌙", "The moon"], ["☀️", "The sun", 1], ["🍦", "Ice cream"]] },
      { q: "What does a solar panel make?", a: [["⚡", "Electricity", 1], ["🍕", "Pizza"], ["☁️", "Clouds"]] },
      { q: "Where can we put solar panels?", a: [["🏠", "On rooftops", 1], ["🛁", "In the bath"], ["🎒", "In a lunchbox"]] },
      { q: "Do solar panels make smoke?", a: [["💨", "Lots of smoke"], ["😊", "No smoke at all!", 1], ["🌋", "Like a volcano"]] },
    ],
  },
  ev: {
    id: "ev",
    name: "EV Street",
    emoji: "⚡",
    color: "#FF6B6B",
    dark: "#D94848",
    soft: "#FFECEC",
    tag: "Clean Mobility & Batteries",
    biome: "Mobility Biome",
    blurb: "Take the fast lane! Learn how electric cars and their batteries keep our air clean.",
    about:
      "On EV Street, cars, scooters and buses run on electricity stored in big batteries. They plug in to charge, just like a phone, and don't puff smoke into the air we breathe.",
    badge: { name: "Zoom Hero", emoji: "🏎️" },
    episodes: [
      { id: "e1", n: 1, title: "EV Batteries: Lithium, Charging & Cost Explained", kid: "What's inside the battery?" },
      { id: "e2", n: 2, title: "3 Surprising Facts about Electric Vehicles", kid: "Three wow facts!" },
      { id: "e3", n: 3, title: "EV Street", kid: "More zoomy adventures on YouTube", more: true },
    ],
    facts: [
      "Electric cars have no tailpipe, so they don't puff smoke.",
      "EVs charge by plugging in, just like a phone!",
      "Electric scooters and buses are EVs too.",
    ],
    missions: [
      "Count how many electric vehicles you see today (look for green number plates in India!).",
      "Walk or cycle for a short trip instead of going by car.",
      "Find something at home that runs on a battery.",
    ],
    quiz: [
      { q: "What does an electric car need to go?", a: [["🔋", "A charged battery", 1], ["🍪", "Cookies"], ["🎈", "Balloons"]] },
      { q: "How does an EV get energy?", a: [["🔌", "It plugs in to charge", 1], ["🌧️", "It drinks rain"], ["🎵", "It sings"]] },
      { q: "Do electric cars puff smoke?", a: [["🚭", "No tailpipe smoke!", 1], ["🌫️", "Yes, lots"], ["🐉", "Like a dragon"]] },
      { q: "Which of these can be electric?", a: [["🛴", "Scooters", 1], ["🌳", "Trees"], ["🐟", "Fish"]] },
    ],
  },
};

export const WORLD_LIST = Object.values(WORLDS);

export const SHORTS = [
  { title: "What Can a Banana Peel Do?", emoji: "🍌", cat: "nature", grad: ["#FFC93C", "#FF9F1C"], dark: true },
  { title: "Don't Hurt Earthworms!", emoji: "🪱", cat: "nature", grad: ["#3DBE6E", "#239B56"] },
  { title: "Whales Are Lovable! | Fun Ocean Adventure", emoji: "🐋", cat: "nature", grad: ["#4FC3F7", "#2A8BE0"] },
  { title: "Batteries are so so useful", emoji: "🔋", cat: "energy", grad: ["#FF6B6B", "#E04848"] },
  { title: "Climate Data Matters in 30 Seconds", emoji: "📊", cat: "data", grad: ["#8B6CFF", "#6B4FE0"] },
];

export const MIXED_QUIZ = [
  { q: "What can a banana peel turn into?", a: [["🌱", "Food for plants", 1], ["🚗", "A car"], ["🧸", "A teddy bear"]] },
  { q: "Earthworms are…", a: [["😡", "Bad for gardens"], ["💪", "Helpers for the soil", 1], ["🧊", "Made of ice"]] },
  { q: "Which is a clean way to travel?", a: [["🚲", "Riding a bicycle", 1], ["🚀", "A rocket to school"], ["🦕", "A dinosaur"]] },
  ...WORLDS.forest.quiz.slice(0, 2),
  ...WORLDS.solar.quiz.slice(0, 2),
  ...WORLDS.ev.quiz.slice(0, 2),
];

export const RIYA_FACTS = [
  "Tiny microbes can turn leftover food into gas for cooking! 🦠🔥",
  "Earthworms help make soil healthy so plants can grow. 🪱🌱",
  "Solar panels turn sunshine into electricity! ☀️⚡",
  "Electric cars don't puff smoke out of a tailpipe! 🚗",
  "A banana peel can become compost: yummy food for plants! 🍌",
  "Whales help keep the ocean healthy. Hello, whale! 🐋",
];

export const BADGES = [
  { id: "first-star", name: "First Star", emoji: "⭐", how: "Answer your first quiz question" },
  { id: "forest", name: "Forest Friend", emoji: "🌳", how: "Watch every Microbes Forest episode" },
  { id: "solar", name: "Sun Catcher", emoji: "🌞", how: "Watch every Solar City episode" },
  { id: "ev", name: "Zoom Hero", emoji: "🏎️", how: "Watch every EV Street episode" },
  { id: "memory", name: "Super Memory", emoji: "🧠", how: "Finish the memory game" },
  { id: "sorter", name: "Sorting Star", emoji: "♻️", how: "Sort all the waste correctly" },
  { id: "mission", name: "Planet Helper", emoji: "🌍", how: "Complete 3 planet missions" },
  { id: "ten-stars", name: "Star Collector", emoji: "🌟", how: "Collect 10 stars" },
];
