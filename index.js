const fs = require('fs');

async function run() {
    try {
        const token = process.env.INPUT_GITHUB_TOKEN;
        const geminiKey = process.env.INPUT_GEMINI_API_KEY;

        if (!token || !geminiKey) {
            console.error("Missing github_token or gemini_api_key");
            process.exit(1);
        }

        const eventPath = process.env.GITHUB_EVENT_PATH;
        const eventData = JSON.parse(fs.readFileSync(eventPath, 'utf8'));

        if (process.env.GITHUB_EVENT_NAME !== 'pull_request') {
            console.log("Not a pull request event. Skipping.");
            return;
        }

        const prNumber = eventData.pull_request.number;
        const repo = process.env.GITHUB_REPOSITORY; // e.g., "Zedan2552000/repo"

        console.log(`Reviewing PR #${prNumber} in ${repo}...`);

        // Fetch PR Diff
        const diffUrl = `https://api.github.com/repos/${repo}/pulls/${prNumber}`;
        const diffResponse = await fetch(diffUrl, {
            headers: {
                'Authorization': `token ${token}`,
                'Accept': 'application/vnd.github.v3.diff',
                'User-Agent': 'ai-pr-reviewer-action'
            }
        });

        if (!diffResponse.ok) {
            console.error("Failed to fetch PR diff:", await diffResponse.text());
            process.exit(1);
        }

        const diffText = await diffResponse.text();
        if (!diffText || diffText.length < 10) {
            console.log("Diff is too small or empty. Skipping.");
            return;
        }

        console.log("Analyzing diff with Gemini...");
        const prompt = `You are an expert software engineer reviewing a Pull Request.
Please review the following git diff. Point out bugs, security issues, or major performance flaws.
Provide a short, constructive review. Format your response in Markdown.
If the code looks good, just say "The code looks solid! LGTM. 👍".

Diff:
${diffText.substring(0, 30000)} // Truncated to avoid token limits
`;

        const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!geminiResponse.ok) {
            console.error("Gemini API Error:", await geminiResponse.text());
            process.exit(1);
        }

        const geminiData = await geminiResponse.json();
        const reviewComment = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!reviewComment) {
            console.error("Failed to parse Gemini response.");
            process.exit(1);
        }

        console.log("Posting review comment to GitHub...");
        const commentUrl = `https://api.github.com/repos/${repo}/issues/${prNumber}/comments`;
        const commentResponse = await fetch(commentUrl, {
            method: 'POST',
            headers: {
                'Authorization': `token ${token}`,
                'Accept': 'application/vnd.github.v3+json',
                'Content-Type': 'application/json',
                'User-Agent': 'ai-pr-reviewer-action'
            },
            body: JSON.stringify({
                body: `### 🤖 AI Code Review (Gemini)\n\n${reviewComment}`
            })
        });

        if (!commentResponse.ok) {
            console.error("Failed to post comment:", await commentResponse.text());
            process.exit(1);
        }

        console.log("Review posted successfully!");

    } catch (error) {
        console.error("Unhandled error:", error.message);
        process.exit(1);
    }
}

run();
