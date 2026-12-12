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

## Subjects, topics and subtopics

Choose New subject and enter any course name. Add text-based files or paste notes. Review the inferred outline before saving. A single # starts a topic and ## starts a subtopic. Optional syllabus headings help identify missing sections. Review the suggestions, especially for unstructured text. Use the subtopic dropdown to focus cards, maps and tests. Previous sample decks remain accessible under saved examples.

## Assignments and quizzes

Use Assignment or quiz in a subject. Import numbered questions and lettered choices with inline answers or a separate numbered answer key in the same document. For example:

    1. What is the speed for 30 m in 10 s?
    A. 3 m/s
    B. 30 m/s
    Answer: A

Review extracted options, keys and topic matches before saving. Missing keys and written answers require self-marking. Original paper preserves order and choices. Matched practice ranks other cards from the subject by topic and word overlap. Draft similar questions uses the on-device model with examples from the paper. Review and approve drafts before using them. This feature does not train a model on uploads.
