You are an expert Full-Stack Developer specializing in Next.js (App Router), React, Tailwind CSS, Prisma ORM, PostgreSQL, Docker, and third-party API integrations.

I need you to build a complete, single-shot implementation of an Anime Question & Answer (Trivia) web application. The application will store questions in a PostgreSQL database (hosted via Docker), use Next.js for the frontend and backend API routes, and integrate with the Jikan API (Unofficial MyAnimeList API) to fetch and display dynamic data about the anime (like box art or synopses) alongside the questions.

Please provide the complete code, configuration files, and setup instructions for the following architecture:

### 1. Technology Stack

- **Frontend & Backend:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL (Running in Docker)
- **ORM:** Prisma
- **External API:** Jikan REST API v4 (`https://api.jikan.moe/v4/`)

### 2. Docker Setup

Provide a `docker-compose.yml` file that sets up a PostgreSQL 15 database. Include standard environment variables for user, password, and database name (e.g., `anime_db`).

### 3. Database Schema (Prisma)

Provide the `schema.prisma` file. We need two primary models:

- `Question`: id (uuid), text (string), options (string array), correctAnswerIndex (int), mal_id (int - the MyAnimeList ID to link to Jikan API).
- `UserScore` (Optional, just to store session scores): id (uuid), score (int), createdAt.

### 4. Seed Script (100 Questions)

Create a Prisma seed script (`prisma/seed.ts`) that populates the database with the following 100 anime questions. I have formatted them with the associated MyAnimeList ID (`mal_id`) so the app can fetch data from Jikan.

```typescript
const questions = [
  // Naruto (mal_id: 20)
  {
    text: "What is the name of the demon fox sealed within Naruto?",
    options: ["Shukaku", "Kurama", "Matatabi", "Son Goku"],
    correctAnswerIndex: 1,
    mal_id: 20,
  },
  {
    text: "Who was the First Hokage of the Hidden Leaf Village?",
    options: ["Tobirama", "Hiruzen", "Hashirama", "Minato"],
    correctAnswerIndex: 2,
    mal_id: 20,
  },
  {
    text: "Which eye technique belongs to the Uchiha clan?",
    options: ["Byakugan", "Rinnegan", "Sharingan", "Tenseigan"],
    correctAnswerIndex: 2,
    mal_id: 20,
  },
  {
    text: "What is Kakashi's nickname?",
    options: [
      "The Copy Ninja",
      "The White Fang",
      "The Yellow Flash",
      "The Red Fox",
    ],
    correctAnswerIndex: 0,
    mal_id: 20,
  },
  {
    text: "Who is Sasuke's older brother?",
    options: ["Madara", "Obito", "Itachi", "Shisui"],
    correctAnswerIndex: 2,
    mal_id: 20,
  },
  {
    text: "What is the primary chakra nature of Naruto's Rasenshuriken?",
    options: ["Fire", "Water", "Lightning", "Wind"],
    correctAnswerIndex: 3,
    mal_id: 20,
  },
  {
    text: "Which Akatsuki member uses explosive clay?",
    options: ["Sasori", "Deidara", "Hidan", "Kakuzu"],
    correctAnswerIndex: 1,
    mal_id: 20,
  },
  {
    text: "Who is the author of the 'Make-Out' book series?",
    options: ["Jiraiya", "Tsunade", "Orochimaru", "Kakashi"],
    correctAnswerIndex: 0,
    mal_id: 20,
  },
  {
    text: "What team were Naruto, Sasuke, and Sakura on?",
    options: ["Team 10", "Team 8", "Team 7", "Team Guy"],
    correctAnswerIndex: 2,
    mal_id: 20,
  },
  {
    text: "Who defeated Pain?",
    options: ["Jiraiya", "Naruto", "Kakashi", "Tsunade"],
    correctAnswerIndex: 1,
    mal_id: 20,
  },

  // One Piece (mal_id: 21)
  {
    text: "What is the name of Luffy's first ship?",
    options: ["Thousand Sunny", "Going Merry", "Oro Jackson", "Red Force"],
    correctAnswerIndex: 1,
    mal_id: 21,
  },
  {
    text: "What Devil Fruit did Luffy eat?",
    options: [
      "Mera Mera no Mi",
      "Gomu Gomu no Mi",
      "Ope Ope no Mi",
      "Bara Bara no Mi",
    ],
    correctAnswerIndex: 1,
    mal_id: 21,
  },
  {
    text: "Who is the swordsman of the Straw Hat Pirates?",
    options: ["Sanji", "Usopp", "Zoro", "Brook"],
    correctAnswerIndex: 2,
    mal_id: 21,
  },
  {
    text: "What is the currency used in the One Piece world?",
    options: ["Zeni", "Beli", "Yen", "Credits"],
    correctAnswerIndex: 1,
    mal_id: 21,
  },
  {
    text: "Who gave Luffy his signature straw hat?",
    options: ["Gol D. Roger", "Whitebeard", "Shanks", "Garp"],
    correctAnswerIndex: 2,
    mal_id: 21,
  },
  {
    text: "Which Sea is Luffy originally from?",
    options: ["North Blue", "South Blue", "East Blue", "West Blue"],
    correctAnswerIndex: 2,
    mal_id: 21,
  },
  {
    text: "What is Sanji's primary role on the ship?",
    options: ["Navigator", "Doctor", "Cook", "Shipwright"],
    correctAnswerIndex: 2,
    mal_id: 21,
  },
  {
    text: "Who is the doctor of the Straw Hat crew?",
    options: ["Nami", "Chopper", "Robin", "Franky"],
    correctAnswerIndex: 1,
    mal_id: 21,
  },
  {
    text: "What is the name of Zoro's childhood friend?",
    options: ["Tashigi", "Kuina", "Nami", "Vivi"],
    correctAnswerIndex: 1,
    mal_id: 21,
  },
  {
    text: "What island is known as the Island of Women?",
    options: ["Amazon Lily", "Dressrosa", "Alabasta", "Wano"],
    correctAnswerIndex: 0,
    mal_id: 21,
  },

  // Dragon Ball Z (mal_id: 813)
  {
    text: "What is Goku's Saiyan name?",
    options: ["Raditz", "Vegeta", "Kakarot", "Nappa"],
    correctAnswerIndex: 2,
    mal_id: 813,
  },
  {
    text: "Who destroys Planet Vegeta?",
    options: ["Beerus", "Frieza", "Cell", "Majin Buu"],
    correctAnswerIndex: 1,
    mal_id: 813,
  },
  {
    text: "What is the highest Super Saiyan form achieved in DBZ (not Super)?",
    options: [
      "Super Saiyan 2",
      "Super Saiyan 3",
      "Super Saiyan 4",
      "Super Saiyan God",
    ],
    correctAnswerIndex: 1,
    mal_id: 813,
  },
  {
    text: "Who is Gohan's first martial arts teacher?",
    options: ["Goku", "Roshi", "Piccolo", "Krillin"],
    correctAnswerIndex: 2,
    mal_id: 813,
  },
  {
    text: "What move does Goku learn from King Kai?",
    options: [
      "Kamehameha",
      "Spirit Bomb",
      "Special Beam Cannon",
      "Destructo Disc",
    ],
    correctAnswerIndex: 1,
    mal_id: 813,
  },
  {
    text: "How many Dragon Balls are needed to summon Shenron?",
    options: ["5", "6", "7", "8"],
    correctAnswerIndex: 2,
    mal_id: 813,
  },
  {
    text: "Who is Vegeta's wife?",
    options: ["Chi-Chi", "Bulma", "Videl", "Android 18"],
    correctAnswerIndex: 1,
    mal_id: 813,
  },
  {
    text: "What is the name of Goku's signature attack?",
    options: ["Galick Gun", "Kamehameha", "Final Flash", "Masenko"],
    correctAnswerIndex: 1,
    mal_id: 813,
  },
  {
    text: "Who defeats Perfect Cell?",
    options: ["Goku", "Vegeta", "Gohan", "Trunks"],
    correctAnswerIndex: 2,
    mal_id: 813,
  },
  {
    text: "Which Android becomes Krillin's wife?",
    options: ["Android 16", "Android 17", "Android 18", "Android 21"],
    correctAnswerIndex: 2,
    mal_id: 813,
  },

  // Bleach (mal_id: 269)
  {
    text: "What is the name of Ichigo's Zanpakuto?",
    options: ["Zangetsu", "Senbonzakura", "Kyoka Suigetsu", "Hyorinmaru"],
    correctAnswerIndex: 0,
    mal_id: 269,
  },
  {
    text: "Who transfers her Soul Reaper powers to Ichigo?",
    options: ["Orihime", "Rukia", "Yoruichi", "Matsumoto"],
    correctAnswerIndex: 1,
    mal_id: 269,
  },
  {
    text: "What is the hollow mask-wearing group called?",
    options: ["Espada", "Visored", "Quincy", "Bounts"],
    correctAnswerIndex: 1,
    mal_id: 269,
  },
  {
    text: "Who is the captain of Squad 6?",
    options: [
      "Kenpachi Zaraki",
      "Byakuya Kuchiki",
      "Toshiro Hitsugaya",
      "Shunsui Kyoraku",
    ],
    correctAnswerIndex: 1,
    mal_id: 269,
  },
  {
    text: "What are the monstrous spirits in Bleach called?",
    options: ["Demons", "Hollows", "Curses", "Ghouls"],
    correctAnswerIndex: 1,
    mal_id: 269,
  },
  {
    text: "What is the name of Uryu Ishida's race?",
    options: ["Soul Reaper", "Hollow", "Quincy", "Fullbringer"],
    correctAnswerIndex: 2,
    mal_id: 269,
  },
  {
    text: "Who is the main antagonist of the Arrancar arc?",
    options: ["Yhwach", "Sosuke Aizen", "Gin Ichimaru", "Ulquiorra"],
    correctAnswerIndex: 1,
    mal_id: 269,
  },
  {
    text: "What is the second release state of a Zanpakuto?",
    options: ["Shikai", "Bankai", "Resurreccion", "Volstandig"],
    correctAnswerIndex: 1,
    mal_id: 269,
  },
  {
    text: "What is Kon?",
    options: ["A dog", "A hollow", "A modified soul", "A captain"],
    correctAnswerIndex: 2,
    mal_id: 269,
  },
  {
    text: "Who was the 1st Squad Captain for 1000 years?",
    options: ["Ukitake", "Yamamoto", "Kyoraku", "Unohana"],
    correctAnswerIndex: 1,
    mal_id: 269,
  },

  // Attack on Titan (mal_id: 16498)
  {
    text: "What is the name of the outermost wall?",
    options: ["Wall Maria", "Wall Rose", "Wall Sina", "Wall Sheena"],
    correctAnswerIndex: 0,
    mal_id: 16498,
  },
  {
    text: "Which Titan does Eren possess first?",
    options: ["Colossal Titan", "Armored Titan", "Attack Titan", "Beast Titan"],
    correctAnswerIndex: 2,
    mal_id: 16498,
  },
  {
    text: "Who is known as humanity's strongest soldier?",
    options: ["Erwin Smith", "Eren Yeager", "Mikasa Ackerman", "Levi Ackerman"],
    correctAnswerIndex: 3,
    mal_id: 16498,
  },
  {
    text: "What is the name of the military branch that explores outside the walls?",
    options: [
      "Garrison Regiment",
      "Military Police",
      "Scout Regiment",
      "Cadet Corps",
    ],
    correctAnswerIndex: 2,
    mal_id: 16498,
  },
  {
    text: "Who was the female Titan?",
    options: ["Sasha", "Historia", "Ymir", "Annie"],
    correctAnswerIndex: 3,
    mal_id: 16498,
  },
  {
    text: "What is the true name of the Royal Family inside the walls?",
    options: ["Yeager", "Fritz / Reiss", "Ackerman", "Arlert"],
    correctAnswerIndex: 1,
    mal_id: 16498,
  },
  {
    text: "What object holds the key to the secrets in Eren's basement?",
    options: ["A book", "A necklace", "A key", "A ring"],
    correctAnswerIndex: 2,
    mal_id: 16498,
  },
  {
    text: "Who ate Eren's mother?",
    options: [
      "The Smiling Titan",
      "The Beast Titan",
      "The Armored Titan",
      "The Jaw Titan",
    ],
    correctAnswerIndex: 0,
    mal_id: 16498,
  },
  {
    text: "What country is across the sea from Paradis Island?",
    options: ["Hizuru", "Marley", "Eldia", "Mid-East Allied Forces"],
    correctAnswerIndex: 1,
    mal_id: 16498,
  },
  {
    text: "How long is the lifespan of a Titan Shifter?",
    options: ["10 years", "13 years", "15 years", "Normal human lifespan"],
    correctAnswerIndex: 1,
    mal_id: 16498,
  },

  // Fullmetal Alchemist: Brotherhood (mal_id: 5114)
  {
    text: "What is the fundamental law of alchemy?",
    options: [
      "Equivalent Exchange",
      "Philosopher's Stone",
      "Human Transmutation",
      "Infinite Energy",
    ],
    correctAnswerIndex: 0,
    mal_id: 5114,
  },
  {
    text: "What did Edward lose during the failed human transmutation?",
    options: [
      "His right arm and left leg",
      "His entire body",
      "His eyesight",
      "His brother",
    ],
    correctAnswerIndex: 0,
    mal_id: 5114,
  },
  {
    text: "What is Alphonse's soul attached to?",
    options: ["A dog", "A suit of armor", "A sword", "A homunculus"],
    correctAnswerIndex: 1,
    mal_id: 5114,
  },
  {
    text: "Who is the Flame Alchemist?",
    options: [
      "Roy Mustang",
      "Maes Hughes",
      "Alex Louis Armstrong",
      "Solf J. Kimblee",
    ],
    correctAnswerIndex: 0,
    mal_id: 5114,
  },
  {
    text: "What are the immortal beings created by Father called?",
    options: ["Chimeras", "Homunculi", "Alchemists", "Ishvalans"],
    correctAnswerIndex: 1,
    mal_id: 5114,
  },
  {
    text: "Which Homunculus has the Ultimate Eye?",
    options: ["Envy", "Gluttony", "Wrath", "Pride"],
    correctAnswerIndex: 2,
    mal_id: 5114,
  },
  {
    text: "What is the name of the Elric brothers' childhood friend?",
    options: ["Winry Rockbell", "Riza Hawkeye", "Lan Fan", "May Chang"],
    correctAnswerIndex: 0,
    mal_id: 5114,
  },
  {
    text: "What material is Edward's prosthetic limbs made of?",
    options: ["Steel", "Automail", "Iron", "Titanium"],
    correctAnswerIndex: 1,
    mal_id: 5114,
  },
  {
    text: "Who is the author of Fullmetal Alchemist?",
    options: [
      "Hiromu Arakawa",
      "Masashi Kishimoto",
      "Eiichiro Oda",
      "Tite Kubo",
    ],
    correctAnswerIndex: 0,
    mal_id: 5114,
  },
  {
    text: "What is the nation where FMA primarily takes place?",
    options: ["Xing", "Drachma", "Aerugo", "Amestris"],
    correctAnswerIndex: 3,
    mal_id: 5114,
  },

  // Death Note (mal_id: 1535)
  {
    text: "Who drops the Death Note into the human world?",
    options: ["Rem", "Ryuk", "Gelus", "Sidoh"],
    correctAnswerIndex: 1,
    mal_id: 1535,
  },
  {
    text: "What is Light Yagami's alias?",
    options: ["L", "Near", "Kira", "Mello"],
    correctAnswerIndex: 2,
    mal_id: 1535,
  },
  {
    text: "What food does Ryuk love?",
    options: ["Apples", "Strawberries", "Cake", "Chocolate"],
    correctAnswerIndex: 0,
    mal_id: 1535,
  },
  {
    text: "What is L's real name?",
    options: ["L Lawliet", "Light", "Nate River", "Mihael Keehl"],
    correctAnswerIndex: 0,
    mal_id: 1535,
  },
  {
    text: "What must you picture in your mind when writing a name in the Death Note?",
    options: [
      "The person's face",
      "The way they will die",
      "A clock",
      "The Shinigami",
    ],
    correctAnswerIndex: 0,
    mal_id: 1535,
  },
  {
    text: "Who is the Second Kira?",
    options: ["Teru Mikami", "Kiyomi Takada", "Misa Amane", "Soichiro Yagami"],
    correctAnswerIndex: 2,
    mal_id: 1535,
  },
  {
    text: "What deal cuts a human's lifespan in half?",
    options: [
      "Shinigami Eye Deal",
      "Death Note Ownership",
      "Shinigami Wing Deal",
      "Erasing a name",
    ],
    correctAnswerIndex: 0,
    mal_id: 1535,
  },
  {
    text: "Who takes over the investigation after L dies?",
    options: ["Matsuda", "Near and Mello", "Light", "Aizawa"],
    correctAnswerIndex: 1,
    mal_id: 1535,
  },
  {
    text: "What does Light hide pieces of the Death Note in?",
    options: [
      "His wallet and watch",
      "His shoe",
      "Under his bed",
      "A computer disk",
    ],
    correctAnswerIndex: 0,
    mal_id: 1535,
  },
  {
    text: "How long does it take for a person to die of a heart attack once their name is written?",
    options: ["30 seconds", "40 seconds", "60 seconds", "1 minute"],
    correctAnswerIndex: 1,
    mal_id: 1535,
  },

  // My Hero Academia (mal_id: 31964)
  {
    text: "What is Izuku Midoriya's hero name?",
    options: ["Kacchan", "Deku", "All Might", "Cellophane"],
    correctAnswerIndex: 1,
    mal_id: 31964,
  },
  {
    text: "What Quirk does Midoriya inherit?",
    options: ["One For All", "All For One", "Explosion", "Half-Cold Half-Hot"],
    correctAnswerIndex: 0,
    mal_id: 31964,
  },
  {
    text: "Who is the homeroom teacher of Class 1-A?",
    options: ["Present Mic", "All Might", "Shota Aizawa", "Midnight"],
    correctAnswerIndex: 2,
    mal_id: 31964,
  },
  {
    text: "What is Bakugo's Quirk?",
    options: ["Fire", "Explosion", "Hardening", "Electricity"],
    correctAnswerIndex: 1,
    mal_id: 31964,
  },
  {
    text: "Who is the leader of the League of Villains?",
    options: ["Stain", "Overhaul", "Tomura Shigaraki", "Dabi"],
    correctAnswerIndex: 2,
    mal_id: 31964,
  },
  {
    text: "What school do the main characters attend?",
    options: ["Shiketsu", "U.A. High School", "Ketsubutsu", "Isamu"],
    correctAnswerIndex: 1,
    mal_id: 31964,
  },
  {
    text: "Who has the Quirk 'Zero Gravity'?",
    options: ["Tsuyu Asui", "Mina Ashido", "Ochaco Uraraka", "Kyoka Jiro"],
    correctAnswerIndex: 2,
    mal_id: 31964,
  },
  {
    text: "What is All Might's real name?",
    options: [
      "Toshinori Yagi",
      "Enji Todoroki",
      "Taishiro Toyomitsu",
      "Keigo Takami",
    ],
    correctAnswerIndex: 0,
    mal_id: 31964,
  },
  {
    text: "Who is the No. 2 Hero at the start of the series?",
    options: ["Best Jeanist", "Hawks", "Endeavor", "Edgeshot"],
    correctAnswerIndex: 2,
    mal_id: 31964,
  },
  {
    text: "What is Todoroki's Quirk?",
    options: [
      "Hellflame",
      "Half-Cold Half-Hot",
      "Ice Manipulation",
      "Cremation",
    ],
    correctAnswerIndex: 1,
    mal_id: 31964,
  },

  // Demon Slayer (mal_id: 38000)
  {
    text: "What is Tanjiro's breathing style originally?",
    options: [
      "Water Breathing",
      "Sun Breathing",
      "Fire Breathing",
      "Wind Breathing",
    ],
    correctAnswerIndex: 0,
    mal_id: 38000,
  },
  {
    text: "Who turned Nezuko into a demon?",
    options: ["Akaza", "Doma", "Muzan Kibutsuji", "Kokushibo"],
    correctAnswerIndex: 2,
    mal_id: 38000,
  },
  {
    text: "What is the name of the swords Demon Slayers use?",
    options: ["Katana", "Nichirin Swords", "Zanpakuto", "Bokken"],
    correctAnswerIndex: 1,
    mal_id: 38000,
  },
  {
    text: "What animal mask does Inosuke wear?",
    options: ["Wolf", "Bear", "Boar", "Fox"],
    correctAnswerIndex: 2,
    mal_id: 38000,
  },
  {
    text: "What breathing style does Zenitsu use?",
    options: [
      "Thunder Breathing",
      "Sound Breathing",
      "Lightning Breathing",
      "Wind Breathing",
    ],
    correctAnswerIndex: 0,
    mal_id: 38000,
  },
  {
    text: "What are the strongest demons under Muzan called?",
    options: [
      "The Kizuki (Twelve Moons)",
      "The Espada",
      "The Hashira",
      "The Akatsuki",
    ],
    correctAnswerIndex: 0,
    mal_id: 38000,
  },
  {
    text: "Who is the Water Hashira?",
    options: [
      "Kyojuro Rengoku",
      "Giyu Tomioka",
      "Tengen Uzui",
      "Muichiro Tokito",
    ],
    correctAnswerIndex: 1,
    mal_id: 38000,
  },
  {
    text: "What object does Tanjiro carry Nezuko in during the day?",
    options: ["A sack", "A wooden box", "A bamboo basket", "A metal crate"],
    correctAnswerIndex: 1,
    mal_id: 38000,
  },
  {
    text: "What is the only thing that can kill a demon besides a specific sword?",
    options: ["Water", "Fire", "Sunlight", "Poison"],
    correctAnswerIndex: 2,
    mal_id: 38000,
  },
  {
    text: "What flower is poisonous to demons?",
    options: ["Spider Lily", "Wisteria", "Lotus", "Cherry Blossom"],
    correctAnswerIndex: 1,
    mal_id: 38000,
  },

  // Jujutsu Kaisen (mal_id: 40748)
  {
    text: "What cursed object does Yuji Itadori eat?",
    options: [
      "A cursed painting",
      "Sukuna's finger",
      "A demon's eye",
      "A cursed sword",
    ],
    correctAnswerIndex: 1,
    mal_id: 40748,
  },
  {
    text: "Who is considered the strongest Jujutsu Sorcerer?",
    options: ["Suguru Geto", "Kento Nanami", "Megumi Fushiguro", "Satoru Gojo"],
    correctAnswerIndex: 3,
    mal_id: 40748,
  },
  {
    text: "What is the King of Curses' name?",
    options: ["Mahito", "Jogo", "Ryomen Sukuna", "Hanami"],
    correctAnswerIndex: 2,
    mal_id: 40748,
  },
  {
    text: "What is Megumi Fushiguro's cursed technique?",
    options: [
      "Limitless",
      "Ten Shadows Technique",
      "Straw Doll Technique",
      "Cursed Speech",
    ],
    correctAnswerIndex: 1,
    mal_id: 40748,
  },
  {
    text: "What weapon does Nobara Kugisaki use?",
    options: ["A sword", "A spear", "A hammer and nails", "A bow"],
    correctAnswerIndex: 2,
    mal_id: 40748,
  },
  {
    text: "What is Gojo's signature domain expansion?",
    options: [
      "Malevolent Shrine",
      "Unlimited Void",
      "Chimera Shadow Garden",
      "Self-Embodiment of Perfection",
    ],
    correctAnswerIndex: 1,
    mal_id: 40748,
  },
  {
    text: "Who has the Cursed Speech ability?",
    options: ["Panda", "Maki Zenin", "Toge Inumaki", "Yuta Okkotsu"],
    correctAnswerIndex: 2,
    mal_id: 40748,
  },
  {
    text: "What school does Yuji attend?",
    options: [
      "Tokyo Jujutsu High",
      "Kyoto Jujutsu High",
      "U.A. High",
      "Shujin Academy",
    ],
    correctAnswerIndex: 0,
    mal_id: 40748,
  },
  {
    text: "Which sorcerer hates working overtime?",
    options: ["Gojo", "Nanami", "Geto", "Utahime"],
    correctAnswerIndex: 1,
    mal_id: 40748,
  },
  {
    text: "Who is the principal of Tokyo Jujutsu High?",
    options: [
      "Yoshinobu Gakuganji",
      "Kiyotaka Ijichi",
      "Masamichi Yaga",
      "Shoko Ieiri",
    ],
    correctAnswerIndex: 2,
    mal_id: 40748,
  },
];
// Please map over these and insert them using Prisma.
```

5. Application Features & Next.js Implementation Details
   I need the following components and pages fully implemented:

Jikan API Integration (lib/jikan.ts):

Create a fetch utility to call https://api.jikan.moe/v4/anime/{id} using the mal_id attached to the question.

Since Jikan has rate limits (3 requests/second), implement a simple caching layer or React Server Component fetch caching (e.g., next: { revalidate: 3600 }) to prevent hitting the rate limit.

Home Page (app/page.tsx):

A beautiful hero section explaining the quiz.

A "Start Quiz" button.

Quiz UI (app/quiz/page.tsx):

Fetch random questions from the database.

When a question is displayed, use the Jikan API to fetch the anime's Title, Image URL (Cover art), and a short snippet of the Synopsis. Display this as a visually appealing "Context Card" next to or above the question to give users a hint or context.

Allow the user to click an option, highlight it green (if correct) or red (if incorrect).

Keep track of the score in React state.

API Routes (if needed):

Create an endpoint /api/questions to fetch a randomized batch of 10 questions for a quiz session.

6. Expected Output Format
   Please output the full codebase in a structured format:

Terminal Commands: Setup commands (npx create-next-app, npm install prisma, etc.).

Docker & DB Configuration: docker-compose.yml, .env, and prisma/schema.prisma.

Seed Script: Complete prisma/seed.ts with the 100 questions array.

Lib & Utils: The Jikan API wrapper lib/jikan.ts.

Next.js Pages & Components: Complete React code using Tailwind CSS for layout.tsx, page.tsx, and the Quiz client/server components.

Take a deep breath and construct a highly polished, production-ready implementation!
