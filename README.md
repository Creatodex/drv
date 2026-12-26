# CAT-02 game plan (React + Vite)

## Deploy on Vercel

Unzip first. The folder with `package.json` is the project root.

**With the terminal** (needs Node.js 18 or newer):

    cd cat02-react
    npx vercel --prod

Log in when asked and accept the defaults.

**With GitHub:** push this folder to a new repository, then in Vercel choose
Add New > Project, import it and press Deploy. Vercel detects Vite on its own.

## Run locally

    npm install
    npm run dev

## Editing

- `src/data.json`: chapters, notes, formulas, tables, questions
- `src/App.jsx`: screens
- `src/styles.css`: colours and layout

Font: Atkinson Hyperlegible, SIL Open Font License (`src/fonts/OFL.txt`).
