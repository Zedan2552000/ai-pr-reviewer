# 🤖 AI PR Reviewer (Powered by Gemini)

A blazingly fast, **zero-dependency** GitHub Action that automatically reviews your Pull Requests using Google's Gemini API. 

Stop waiting for human reviewers to catch syntax errors or obvious bugs. Let AI do the first pass on your code!

## ✨ Features
- **Zero Dependencies:** Written in pure Node.js 20 using native `fetch`. No `node_modules`, no heavy Docker images. Runs in seconds!
- **Free to Use:** Uses Google's Gemini API which has a generous free tier for developers.
- **Actionable Feedback:** Posts a formatted Markdown comment directly on your PR.

## 🚀 Usage

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/).
2. Add the API key to your GitHub Repository Secrets as `GEMINI_API_KEY`.
3. Create a workflow file in your repo: `.github/workflows/ai-review.yml`:

\`\`\`yaml
name: AI Code Review
on:
  pull_request:
    types: [opened, synchronize]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - name: Review PR with Gemini
        uses: Zedan2552000/ai-pr-reviewer@main
        with:
          github_token: \${{ secrets.GITHUB_TOKEN }}
          gemini_api_key: \${{ secrets.GEMINI_API_KEY }}
\`\`\`

## 🛠️ How it works
When a PR is opened or updated, this action fetches the `git diff` via the GitHub API, sends it to the Gemini 1.5 Flash model with a strict prompt, and posts the resulting analysis as a comment on the PR.

## 📄 License
MIT
