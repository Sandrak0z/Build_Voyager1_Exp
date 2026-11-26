## Git commit messages

- Never commit automatically. Only create a commit when explicitly asked to, and never push without being asked.
- Use [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<optional scope>): <description>`
- Common types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Use the imperative mood in the subject line ("add login form", not "added" or "adds").
- Keep the subject line under 72 characters, with no trailing period.
- Keep commit messages concise and meaningful: explain *why*, not just *what*.
- Make small, atomic commits: one logical change per commit.
- Mark breaking changes with `!` after the type/scope or a `BREAKING CHANGE:` footer.

## Security guidelines

- Never commit secrets (API keys, passwords, tokens, private keys, connection strings, etc.).
- Store secrets in environment variables or a secrets manager, not in code or config files.
- Keep `.env` files out of version control (add them to `.gitignore`) and provide a `.env.example` with placeholders.
- Review the diff before every commit to check for secrets or sensitive data.
- If a secret is committed by accident, revoke or rotate it immediately and remove it from the git history.
- Never log sensitive values or paste them into commit messages, issues, or PRs.