# Recall

A browser-based study app for the last week before exams. Import text-based PDFs, PPTX, DOCX, Markdown or TXT, or paste notes. Practice with editable flashcards, a topic tree, and mock tests. 

## Run locally

Use Node.js 22+ and Python 3. From the repository root, run:

```sh
npm ci --omit=optional
npm run build
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. Deploy the generated dist directory as static files over HTTPS. Serve .mjs as JavaScript. No API keys are needed.

## Data and limitations

Study data is stored per browser profile and origin. Export a JSON backup before switching devices or clearing browser data. Backups include the text of your notes. Keep them private and out of Git. Anyone using the same browser profile can access your decks.

Question generation uses rules. Check extracted formulas and answers against your notes. Image-only scans need OCR first. Multiple-choice distractors come from other cards in your set and may be ambiguous. Use self-marking for open-ended answers.
