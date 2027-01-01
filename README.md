# PhishGuard — An Accessible Web-Based Phishing Email Analyzer

TM471 Final Year Project — Karim Sherif Yehia (22510949), Arab Open University, Egypt.
Supervisor: Dr. Maha Attia.

PhishGuard analyses a pasted email or an uploaded `.eml` file and gives a risk score out of 100,
a class (Safe / Suspicious / Likely Phishing) and a clear reason for every point, in English or Arabic.

## Folder structure

```
phishguard project/
├── package.json          root scripts: build and start
├── client/               frontend (React + Vite + Tailwind)
│   └── src/              App.jsx, clientId.js, components/
└── server/               backend (Node.js + Express)
    ├── index.js          API routes and static serving
    ├── modules/          detection modules and risk scoring
    ├── models/           MongoDB schema (Analysis.js)
    ├── tests/            Jest unit tests (48 tests, 8 suites)
    ├── samples/          test-phishing.eml, test-legitimate.eml
    ├── evaluation/       evaluate.js and saved results
    └── .env.example      the settings the server needs
```

## Requirements

- Node.js 20 or newer (developed on Node.js 24)
- A MongoDB Atlas connection string (free M0 tier is enough)
- A Google Safe Browsing API key (optional; without it the other modules still work)

## Setup

1. Copy `server/.env.example` to `server/.env` and fill in your own values.
2. Open a terminal in the project folder and run:

```
npm run build
npm start
```

3. Open http://localhost:3000 in a browser.

## Running the tests

```
cd server
npm test
```

Expected result: `Test Suites: 8 passed, 8 total` and `Tests: 48 passed, 48 total`.

## Evaluation

The datasets are not included because they contain real phishing emails with live malicious links.
They can be downloaded from the public sources listed in Table 4-4 of the report
(Nazario phishing corpus and Apache SpamAssassin easy_ham), placed in `server/datasets/`,
and evaluated with `npm run evaluate` and `npm run evaluate:test` inside `server/`.
