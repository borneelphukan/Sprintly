# Guwahati Jobs

A comprehensive job board platform focused on the Guwahati region. This project is a monorepo containing a Next.js frontend, a NestJS backend, and shared UI libraries, managed with TurboRepo.

## 🚀 Tech Stack

### Frontend (`apps/frontend`)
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
guwahati-jobs/
├── apps/
│   ├── frontend/    # Next.js web application
│   ├── server/      # NestJS API server
│   └── storybook/   # UI component documentation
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
    cd guwahati-jobs
    ```

2.  Install dependencies:
    ```bash
    pnpm install
    ```

3.  Environment Setup:
    -   Create `.env` files in `apps/frontend` and `apps/server` based on their respective examples (if available) or required configurations.

### Running the Project

To run the entire development environment (frontend + backend) in parallel:

```bash
pnpm dev
```

This command uses TurboRepo to start all applications in development mode.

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
