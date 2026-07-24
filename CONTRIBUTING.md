# 🤝 Contributing to MediVault AI

Thank you for your interest in contributing to MediVault AI! We welcome contributions to code, documentation, security audits, database configurations, and UI design.

## 🚀 Getting Started

1. **Fork the Repository**: Create a personal copy of this repository on GitHub.
2. **Clone Locally**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/medivault-ai.git
   cd medivault-ai
   ```
3. **Configure Environment**: Copy `.env.example` to `.env.local` and configure your database and API keys.
4. **Install Dependencies**:
   ```bash
   npm install
   npx prisma generate
   ```
5. **Run Dev Server**:
   ```bash
   npm run dev
   ```

## 📝 Contribution Guidelines

### Branching Strategy
- Create a feature branch for your changes:
  ```bash
  git checkout -b feat/your-feature-name
  ```
  or for bug fixes:
  ```bash
  git checkout -b fix/your-bug-name
  ```

### Code Style & Type Safety
- Ensure your changes contain no TypeScript errors by running:
  ```bash
  npx tsc --noEmit
  ```
- Ensure the project builds cleanly for production:
  ```bash
  npm run build
  ```

### Commit Style Guidelines
We use semantic commit prefixes to keep the history readable:
- `feat:` for new features (e.g., `feat: integrate emergency qr pass`)
- `fix:` for bug fixes (e.g., `fix: increase vision parser abort timeout`)
- `docs:` for documentation updates (e.g., `docs: update deployment architecture`)
- `refactor:` for code improvements that do not change external behavior (e.g., `refactor: prune unused chart component`)

## 🙋 Submitting Pull Requests
1. Push your branch to GitHub:
   ```bash
   git push origin feat/your-feature-name
   ```
2. Open a Pull Request from your branch to the `main` branch.
3. Fill out the provided Pull Request template and link any related issues.
4. Wait for the automated CI workflow to pass verification checks.
