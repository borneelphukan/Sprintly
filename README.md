# Sprintly

A comprehensive job board platform focused on the Sprintly region. This project is a monorepo containing two Next.js frontend applications (one for talents, one for employers), a NestJS backend, and shared UI libraries, managed with TurboRepo.

## 🚀 Tech Stack

### Frontends (`apps/talents` & `apps/employers`)
-   **Framework:** [Next.js 15](https://nextjs.org/) (React 19)
-   **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
-   **Language:** TypeScript
-   **Authentication:** NextAuth.js
-   **State/UI:** `@dnd-kit`, `chart.js`, `Headless UI`
-   **Utilities:** `axios`, `jspdf`, `i18next`

### Backend (`apps/server`)
-   **Framework:** [NestJS](https://nestjs.com/)
-   **Language:** TypeScript
-   **Database:** PostgreSQL (`pg`)
-   **Authentication:** Passport.js (JWT)
-   **Validation:** `class-validator`, `class-transformer`
-   **Email:** Nodemailer with MJML templates

### Tools & DevOps
-   **Monorepo Manager:** [TurboRepo](https://turbo.build/)
-   **Package Manager:** [PNPM](https://pnpm.io/)
-   **Linting/Formatting:** ESLint, Prettier

## 📂 Project Structure

```text
sprintly/
├── apps/
│   ├── talents/     # Next.js web application for job seekers
│   ├── employers/   # Next.js web application for job providers
│   └── server/      # NestJS API server
├── packages/
│   └── ui/          # Shared UI components
├── turbo.json       # TurboRepo configuration
└── package.json     # Root dependencies and scripts
```

## 🛠️ Getting Started

### Prerequisites
-   Node.js (LTS recommended)
-   PNPM (`npm i -g pnpm`)
-   PostgreSQL database

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd sprintly
    ```

2.  Install dependencies:
    ```bash
    pnpm install
    ```

3.  Environment Setup:
    -   Create `.env` files in `apps/talents`, `apps/employers` and `apps/server` based on their respective examples (if available) or required configurations.

### Running the Project

To run the entire development environment (both frontends + backend) in parallel:

```bash
pnpm dev
```

This command uses TurboRepo to start all applications in development mode.
- `apps/talents` will run on port `3000`
- `apps/employers` will run on port `3001`
- `apps/server` will run on port `4000`

### Build

To build all apps and packages:

```bash
pnpm build
```

## 📜 Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start development servers for all apps |
| `pnpm build` | Build all apps and packages |
| `pnpm lint` | Run ESLint across the workspace |
| `pnpm format` | Format code using Prettier |
| `pnpm clean` | Clean `node_modules` |

## 🔒 License

This project is private and unlicensed.
