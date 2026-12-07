# Contributing to Voltmind

Voltmind is a collection of beginner guides for Stellar and Soroban. The bar for every change is simple: a newcomer can follow it and end up with something working.

Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before taking part.

## Before you write a guide

Do not open a pull request with a new guide unprompted. Open a guide request first, so the topic, scope and acceptance criteria are agreed before anyone spends time writing. The issue template asks for everything needed.

Once the request is approved and the issue is assigned to you, you can write the guide and open a pull request.

## Proposing a guide

1. Open an issue using the guide request template.
2. Describe who the reader is and what they will have working at the end.
3. List the sections you intend to write, and link the official Stellar documentation you will base them on.
4. Wait for the issue to be assigned to you before starting work.
5. Fork the repository, create a branch named after the topic, for example `docs/guide-friendbot`, and open a draft pull request that says `Closes #<issue number>`.

If you are taking part in a Drips Wave cycle, apply for the issue in the Drips app as well. Assignment on GitHub and application in the app are separate steps.

## Guide style

- One topic per file, under `guides/`, named in lowercase with hyphens.
- Written for someone who has never touched Stellar. Define terms on first use or link the glossary.
- Testnet only. No guide may require real funds.
- Every command and code block must have been run by you on the testnet, with output shown that matches what the reader will see.
- Keep code blocks small and explain what each part does after it, not before.
- Link to the official docs at https://developers.stellar.org for anything the guide only summarises.
- Plain English, short sentences, no marketing language. If a section can be deleted without breaking the walkthrough, delete it.

## Safety rules

- Never commit a secret key, seed phrase, API token or any real credential. Use placeholders such as `YOUR_PUBLIC_KEY`.
- Never ask a reader to put a real account's secret key into example code.
- Do not paste documentation text or tutorials from elsewhere. Write it yourself and link the source.
- Do not claim a step was tested if it was not. Say what you could not run.

## Pull requests

Use the pull request template and complete every item in the checklist. Small, single-purpose pull requests get reviewed faster than large mixed ones. Expect comments about wording, scope or missing verification; they are about the guide.

## Issues

- Bug or outdated command in an existing guide: describe the file and what is wrong.
- New guide: use the guide request template.
- Anything else, including questions: open an issue and say what you are trying to do.
