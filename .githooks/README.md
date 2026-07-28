# Shikor git hooks

Install once after cloning:

```bash
git config core.hooksPath .githooks
```

Requires [gitleaks](https://github.com/gitleaks/gitleaks) (`brew install gitleaks` on macOS).

The `pre-commit` hook scans staged changes against `.gitleaks.toml` and blocks the commit if a Supabase anon / service_role JWT, Google OAuth secret, or Postgres connection string with embedded password is found. CI runs the same scan via `.github/workflows/gitleaks.yml`.
