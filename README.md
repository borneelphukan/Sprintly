# Sprintly

An AI-assisted job application copilot. Upload your draft CV and cover letter once, fetch matching jobs from public job APIs (Arbeitnow, Remotive, Jobicy), tailor your documents per role, and be redirected to the company's official application portal.

## Tech Stack

### Frontend (`apps/frontend`)
- **Framework:** [Next.js 15](https://nextjs.org/) (React 19, Pages Router)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Language:** TypeScript
- **UI:** `@sprintly/ui` (shared workspace package)
- **HTTP:** `axios`

### Backend (`apps/backend`)
- **Framework:** [NestJS](https://nestjs.com/)
- **Language:** TypeScript
- **Database:** PostgreSQL via Prisma (`@prisma/client` + `pg` adapter)
- **Authentication:** JWT (`jsonwebtoken`) + `bcrypt`
- **Validation:** `class-validator`, `class-transformer`
- **Email:** Nodemailer with MJML templates

### Tools & DevOps
- **Monorepo Manager:** [TurboRepo](https://turbo.build/)
- **Package Manager:** [PNPM](https://pnpm.io/)
- **Linting/Formatting:** ESLint, Prettier

## Project Structure

```text
sprintly/
├── apps/
│   ├── frontend/    # Next.js web application (candidate-facing)
│   └── backend/     # NestJS API server
├── packages/
│   └── ui/          # Shared UI components
├── turbo.json       # TurboRepo configuration
└── package.json     # Root dependencies and scripts
```

## Getting Started

### Prerequisites
- Node.js (LTS recommended)
- PNPM (`npm i -g pnpm`)
- PostgreSQL database

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd sprintly
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Environment Setup:
   - Create `.env` files in `apps/frontend` and `apps/backend` based on their required configurations.
   - Server expects at least: `DATABASE_URL`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `FRONTEND_URL`, `PORT` (optional, defaults to 4000).
   - For live job postings, set the keyless public API URLs in `apps/backend/.env`:
     `ARBEITNOW_API_URL`, `REMOTIVE_API_URL`, `JOBICY_API_URL` (see `apps/backend/.env` for defaults).
   - Frontend expects: `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:4000`).

### Running the Project

To run the development environment (frontend + backend) in parallel:

```bash
pnpm dev
```

- `apps/frontend` runs on port `3000`
- `apps/backend` runs on port `4000`

### Build

```bash
pnpm build
```

## Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start development servers for all apps |
| `pnpm build` | Build all apps and packages |
| `pnpm lint` | Run ESLint across the workspace |
| `pnpm format` | Format code using Prettier |
| `pnpm clean` | Clean `node_modules` |

## License

This project is private and unlicensed.
