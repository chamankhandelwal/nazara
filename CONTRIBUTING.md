# Contributing to Nazara Stays

Thank you for helping improve Nazara Stays Jaipur.

## Workflow
1. Create a feature branch from `main`.
2. Install dependencies with `npm install`.
3. Follow the design tokens and component guidelines in `DESIGN_SYSTEM.md`.
4. Enforce server-side Zod validation and `requireRole()` / `requireStayAccess()` checks on any new API routes (`ROLES_AND_PERMISSIONS.md`).
5. Run checks before opening a pull request:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
6. Format code with `npm run format`.
