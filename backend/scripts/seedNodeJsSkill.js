import mongoose from 'mongoose';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';
import Skill from '../modules/skill-mission/models/Skill.js';
import Mission from '../modules/skill-mission/models/Mission.js';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest';

/* ----------------------------- Helpers (Safe) ----------------------------- */
const assertNonEmptyString = (value, name) => {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Invalid "${name}": must be a non-empty string`);
  }
};

const assertArrayMin = (arr, min, name) => {
  if (!Array.isArray(arr) || arr.length < min) {
    throw new Error(`Invalid "${name}": must be an array with at least ${min} items`);
  }
};

const normalizeOptions = (options) =>
  options.map((o) => (typeof o === 'string' ? o.trim() : '')).filter(Boolean);

/* ----------------------------- Content Builders ---------------------------- */
const buildMcqSet = (questions) => {
  assertArrayMin(questions, 2, 'mcq.questions');

  const normalized = questions.map((q, idx) => {
    assertNonEmptyString(q.question, `mcq.questions[${idx}].question`);
    const options = normalizeOptions(q.options || []);
    assertArrayMin(options, 2, `mcq.questions[${idx}].options`);
    assertNonEmptyString(q.correctAnswer, `mcq.questions[${idx}].correctAnswer`);

    if (!options.includes(q.correctAnswer)) {
      throw new Error(
        `mcq.questions[${idx}] correctAnswer must exist in options`
      );
    }

    return {
      question: q.question.trim(),
      options,
      correctAnswer: q.correctAnswer.trim(),
      explanation: (q.explanation || '').trim(),
    };
  });

  return { questions: normalized };
};

const buildMatching = (pairs) => {
  assertArrayMin(pairs, 2, 'matching.pairs');
  pairs.forEach((p, idx) => {
    assertNonEmptyString(p.left, `matching.pairs[${idx}].left`);
    assertNonEmptyString(p.right, `matching.pairs[${idx}].right`);
  });
  return { pairs };
};

const buildWriting = (prompt, minWords, rubric = []) => {
  assertNonEmptyString(prompt, 'writing.prompt');
  if (typeof minWords !== 'number' || minWords < 10) {
    throw new Error('writing.minWords must be a number >= 10');
  }
  return {
    prompt: prompt.trim(),
    minWords,
    rubric: Array.isArray(rubric) ? rubric : [],
  };
};

const buildReading = (readingMaterial, extras = {}) => {
  assertNonEmptyString(readingMaterial, 'reading.readingMaterial');
  return {
    readingMaterial: readingMaterial.trim(),
    keyTakeaways: extras.keyTakeaways || [],
    glossary: extras.glossary || [],
  };
};

const buildCoding = (starterCode, solution, testCases) => {
  assertNonEmptyString(starterCode, 'coding.starterCode');
  assertNonEmptyString(solution, 'coding.solution');
  assertArrayMin(testCases, 2, 'coding.testCases');
  return { starterCode, solution, testCases };
};

/* ------------------------------- Module Text ------------------------------ */
const readingNodeIntro = `
Node.js is a runtime that lets you execute JavaScript outside the browser. It is built on the V8 engine and exposes an event driven, non blocking IO model...
(keep your full text here)
`.trim();

const readingEventLoop = `
The event loop is the heart of Node.js concurrency. It coordinates timers, IO callbacks, and microtasks (Promises)...
Key idea: IO-heavy workloads scale well, CPU-heavy workloads can block the loop.
`.trim();

const readingExpressMini = `
Express is a minimalist framework. Its power comes from middleware chains:
(req) -> middleware -> middleware -> route handler -> error handler
Middleware can parse JSON, verify auth, log requests, rate limit, etc.
`.trim();

/* ------------------------------ Seed Function ----------------------------- */
const seedNodeJsSkill = async () => {
  try {
    await mongoose.connect(mongoUri);
    logger.success('Connected to MongoDB');

    // OPTIONAL: prevent duplicate seeding
    const existing = await Skill.findOne({ title: 'Node.js Fundamentals' });
    if (existing) {
      logger.info('Skill already exists, skipping create. Skill ID:', existing._id.toString());
      process.exit(0);
    }

    const skill = await Skill.create({
      title: 'Node.js Fundamentals',
      description:
        'Belajar konsep inti Node.js: event loop, modules, npm, async patterns, dan dasar API dengan Express + mini challenges.',
      category: 'backend',
      difficulty: 'beginner',
      duration: 240,
      xpReward: 700,
      icon: '⚙️',
      color: '#16a34a',
    });

    const missions = [
      /* ------------------------------ Part 1 ------------------------------ */
      {
        title: '1) Welcome to Node.js',
        description: 'Baca pengantar Node.js dan cara kerjanya.',
        type: 'reading',
        order: 1,
        xpReward: 40,
        content: buildReading(readingNodeIntro, {
          keyTakeaways: [
            'Node.js = JS runtime di server (V8)',
            'Non-blocking I/O cocok untuk API & network',
            'Event loop mengatur pekerjaan async',
          ],
          glossary: [
            { term: 'V8', meaning: 'JavaScript engine milik Google yang menjalankan JS' },
            { term: 'Event Loop', meaning: 'Mekanisme antrian callback & microtasks untuk async' },
          ],
        }),
      },

      {
        title: '2) Quiz: Node.js Basics (Multi Question)',
        description: 'MCQ set (bukan 1 soal doang) untuk menguji pemahaman awal.',
        type: 'mcq',
        order: 2,
        xpReward: 60,
        content: buildMcqSet([
          {
            question: 'Node.js itu apa?',
            options: [
              'Framework untuk CSS',
              'Runtime untuk menjalankan JavaScript di luar browser',
              'Database NoSQL',
              'Compiler C++',
            ],
            correctAnswer: 'Runtime untuk menjalankan JavaScript di luar browser',
            explanation: 'Node.js memungkinkan JS berjalan di server, bukan cuma di browser.',
          },
          {
            question: 'Apa keunggulan utama model non-blocking I/O di Node.js?',
            options: [
              'Lebih cepat untuk komputasi berat CPU',
              'Lebih bagus untuk banyak request yang menunggu IO (file/network/db)',
              'Menghapus kebutuhan database',
              'Membuat browser jadi lebih cepat',
            ],
            correctAnswer: 'Lebih bagus untuk banyak request yang menunggu IO (file/network/db)',
            explanation: 'Node unggul untuk workload IO-heavy karena tidak membuat thread per request.',
          },
          {
            question: 'Apa yang terjadi jika CPU-heavy task berjalan di main thread Node.js?',
            options: [
              'Tidak ada efek',
              'Event loop bisa terblokir dan request lain jadi lambat',
              'Database otomatis meng-cache semuanya',
              'Node.js langsung pindah ke GPU',
            ],
            correctAnswer: 'Event loop bisa terblokir dan request lain jadi lambat',
            explanation: 'CPU-heavy dapat menghambat loop; solusi: worker threads / queue / service terpisah.',
          },
        ]),
      },

      {
        title: '3) Match: Core Terms',
        description: 'Cocokkan istilah Node.js dengan artinya.',
        type: 'matching',
        order: 3,
        xpReward: 40,
        content: buildMatching([
          { left: 'V8', right: 'JavaScript engine yang dipakai Node.js' },
          { left: 'npm', right: 'Package manager untuk Node.js' },
          { left: 'Event Loop', right: 'Mekanisme antrian untuk tugas async' },
          { left: 'Module', right: 'Unit kode reusable yang bisa diexport' },
        ]),
      },

      {
        title: '4) Writing: Jelaskan Modules',
        description: 'Latihan nulis supaya konsep nempel.',
        type: 'writing',
        order: 4,
        xpReward: 40,
        content: buildWriting(
          'Jelaskan apa itu module di Node.js, kenapa penting, dan contoh penggunaannya (import/export).',
          90,
          [
            'Sebutkan definisi module',
            'Sebutkan manfaat (reuse, maintainability)',
            'Berikan contoh import/export singkat',
          ]
        ),
      },

      {
        title: '5) Coding Challenge: HTTP Server Hello',
        description: 'Bikin server sederhana pakai http module.',
        type: 'coding',
        order: 5,
        xpReward: 80,
        content: buildCoding(
          `import http from 'http';

const server = http.createServer((req, res) => {
  // TODO:
  // - Jika path "/" balas "Hello Node"
  // - Selain itu balas 404 dengan "Not Found"
});

server.listen(3000);`,
          `import http from 'http';

const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.statusCode = 200;
    res.end('Hello Node');
    return;
  }

  res.statusCode = 404;
  res.end('Not Found');
});

server.listen(3000);`,
          [
            'GET / returns 200 and body "Hello Node"',
            'GET /abc returns 404 and body "Not Found"',
          ]
        ),
      },

      /* ------------------------------ Part 2 ------------------------------ */
      {
        title: '6) Reading: Event Loop & Microtasks',
        description: 'Pahami perbedaan timers/IO callbacks dan Promise microtasks.',
        type: 'reading',
        order: 6,
        xpReward: 40,
        content: buildReading(readingEventLoop, {
          keyTakeaways: [
            'Promises (microtasks) biasanya diproses sebelum next tick phase tertentu',
            'CPU-heavy = musuh event loop',
          ],
        }),
      },

      {
        title: '7) Quiz: Event Loop & Async',
        description: 'Uji konsep event loop, promise, dan async/await.',
        type: 'mcq',
        order: 7,
        xpReward: 60,
        content: buildMcqSet([
          {
            question: 'Tugas utama event loop di Node.js adalah...',
            options: [
              'Render HTML/CSS',
              'Menjadwalkan callback saat operasi async selesai',
              'Compile TypeScript',
              'Mengatur index database',
            ],
            correctAnswer: 'Menjadwalkan callback saat operasi async selesai',
            explanation: 'Event loop memproses queue callback untuk IO/timer, dll.',
          },
          {
            question: 'Async/await itu sebenarnya membungkus apa?',
            options: ['Callback', 'Promise', 'Stream', 'Buffer'],
            correctAnswer: 'Promise',
            explanation: 'async function selalu return Promise, await menunggu resolve/reject Promise.',
          },
          {
            question: 'Cara aman menangani error pada await adalah...',
            options: [
              'Biarkan saja',
              'try/catch',
              'console.log password',
              'hapus semua middleware',
            ],
            correctAnswer: 'try/catch',
            explanation: 'try/catch menangkap reject dari Promise yang di-await.',
          },
        ]),
      },

      /* ------------------------------ Part 3 ------------------------------ */
      {
        title: '8) Reading: Express & Middleware',
        description: 'Dasar Express, routing, middleware, dan error handler.',
        type: 'reading',
        order: 8,
        xpReward: 40,
        content: buildReading(readingExpressMini),
      },

      {
        title: '9) Coding Challenge: Express Middleware Logger',
        description: 'Buat middleware yang log method + url dan lanjut ke next().',
        type: 'coding',
        order: 9,
        xpReward: 90,
        content: buildCoding(
          `export function requestLogger(req, res, next) {
  // TODO:
  // - log: "[METHOD] URL"
  // - call next()
}`,
          `export function requestLogger(req, res, next) {
  console.log(\`[\${req.method}] \${req.url}\`);
  next();
}`,
          [
            'Middleware logs method and url',
            'Middleware calls next() exactly once',
          ]
        ),
      },

      {
        title: '10) Final Mini Project (Writing): API Plan',
        description: 'Rancang mini project API Node.js (endpoint + data + flow).',
        type: 'writing',
        order: 10,
        xpReward: 120,
        content: buildWriting(
          'Buat rencana mini project Node.js API (contoh: TODO app). Tulis minimal 4 endpoint (GET/POST/PUT/DELETE), struktur data (contoh JSON), dan jelaskan flow request → controller → db → response.',
          180,
          [
            'Ada minimal 4 endpoint + HTTP verbs',
            'Ada contoh payload request/response',
            'Ada flow penjelasan yang jelas',
          ]
        ),
      },
    ];

    // Final guard: pastikan mission content tidak kosong
    missions.forEach((m, idx) => {
      assertNonEmptyString(m.title, `missions[${idx}].title`);
      assertNonEmptyString(m.type, `missions[${idx}].type`);
      if (!m.content || Object.keys(m.content).length === 0) {
        throw new Error(`missions[${idx}] content is empty`);
      }
    });

    const missionDocs = await Mission.insertMany(
      missions.map((mission) => ({ ...mission, skillId: skill._id })),
      { ordered: true }
    );

    await Skill.findByIdAndUpdate(skill._id, {
      $set: { missions: missionDocs.map((mission) => mission._id) },
    });

    logger.success('Seeded Node.js module with missions ✅');
    logger.info('Skill ID:', skill._id.toString());
    logger.info('Missions created:', missionDocs.length);

    process.exit(0);
  } catch (error) {
    logger.error('Error seeding Node.js skill:', error);
    process.exit(1);
  }
};

seedNodeJsSkill();