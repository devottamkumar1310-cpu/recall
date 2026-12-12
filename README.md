# Recall

[Open the public study app](https://recall-study-dev27.neatstarling4.chatgpt.site)

Import text PDFs, PPTX, DOCX, Markdown, TXT or pasted notes. Practice with flashcards, topic trees, timed MCQs and self-marked written tests. Check source passages, retry misses and review the most recent five detailed attempts in each deck.

## AI questions

Open a deck and select **AI questions**. Pick a passage and a focus, then review the drafts before adding them. Accepted cards join the regular mock test pool. The original upload parser uses rules. Scans require OCR. Check AI answers, distractors and formulas against the source.

Generation runs locally using the browser LanguageModel API when available or WebLLM with Qwen3 0.6B on WebGPU. First use can require a large model download from external hosts and about 2 GB of GPU memory for WebLLM. No API key is required. Unsupported devices fall back to locally extracted fill-in-the-blank practice.

## Accounts and data

Guest decks are stored in the current browser profile. Avoid shared profiles for private notes. Sign in with ChatGPT to use a separate cloud workspace. Use My account → Import guest decks to copy local sets. Save changes on one device before opening or refreshing another. If a revision conflict occurs, export a backup before reloading. The cloud limit is 1.9 MB per workspace. Backups contain private notes and should stay out of Git.

## Development

Use Node.js 24. Run npm ci --omit=optional, npm test and npm run build. For guest-only preview, run python -m http.server 8000 --directory dist and open http://localhost:8000. A local static preview has no account backend.

The hosted deployment uses dist/server/index.js with a D1 binding named DB and the schema in drizzle/. Deploy only behind a trusted ChatGPT Sites identity gateway which strips and replaces identity headers and provides sign-in and sign-out routes. Never expose the worker directly with untrusted client identity headers. Configure the hosting manifest with your own project ID and d1 binding. GitHub pushes do not automatically publish to the hosted app.

## Subject revision

Machine Learning includes an original 22-topic revision outline with eight cards per topic. The outline is a study aid, not an official syllabus. Each topic has a separate concept map, test pool, timer, results and review progress. Use the subject overview to find untested topics.

For your own subject, upload one file per topic or prefix each section with # and a space. Alternatively enter matching heading names one per line. Review parsed topics before saving. Missing listed headings are tracked as needing notes. Use Add topics to fill gaps. 
