# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Communication Guidelines

**IMPORTANT:** When working on this project:
- **Always respond in Brazilian Portuguese (pt-BR)** - All responses, explanations, and commit messages must be in Portuguese
- **Never use emojis** - Keep all communication professional and emoji-free

## Project Overview

**Guardar+** is a gamified personal finance tracker built with React, TypeScript, and Vite. It helps users track income, expenses, investments, and future financial goals with a dynamic color theme that evolves as users build wealth. The app includes a multi-user authentication system with an admin panel for user management.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

**Note:** The `.env.local` file should contain `GEMINI_API_KEY`, though it's currently not actively used in the codebase.

## Application Architecture

### Authentication Flow

The app uses a Context-based authentication system ([components/AuthContext.tsx](components/AuthContext.tsx)) with three main states:

1. **Unauthenticated** → Shows [Login.tsx](components/Login.tsx)
2. **Admin User** → Shows [AdminPanel.tsx](components/AdminPanel.tsx)
3. **Regular User** → Shows main UserApp interface

**Default Admin Credentials:**
- Username: `admin`
- Password: `82645440Mrc!` (hardcoded in [AuthContext.tsx:50](components/AuthContext.tsx#L50))

### Data Storage Architecture

All user data is stored in **localStorage** with user-specific isolation:

- **User list**: `guardar_users` (array of all users)
- **User session**: `guardar_session` (current user ID)
- **User data**: `guardar_data_${userId}` (transactions, investments, futuro)
- **Admin logs**: `guardar_admin_logs` (audit trail)
- **Dismissed examples**: `guardar_dismissed_${userId}` (educational cards user dismissed)

Each user's financial data (transactions, investments, future accounts) is completely isolated and only accessible when that user is logged in.

### Main App Structure

The UserApp component ([App.tsx:692](App.tsx#L692)) manages six primary screens via tab navigation:

1. **Início** (Dashboard) - Balance overview, donut chart of expenses, investment summary
2. **Extrato** (Statement) - Filterable transaction list with delete actions
3. **Calendário** (Calendar) - Month view with daily transactions (including recurring fixed expenses)
4. **Conquistas** (Achievements) - Gamification levels based on total wealth
5. **Fixos** (Fixed Monthly) - Recurring expenses management
6. **Investimentos** - Investment goals with progress tracking
7. **Futuro** (Future Accounts) - Planned future expenses (IPVA, school supplies, etc.)

### Gamification System

The app uses a dynamic color theme based on the user's total wealth (patrimônio total). The theme color changes as users reach different achievement levels:

**Achievement Levels** ([App.tsx:15-24](App.tsx#L15-L24)):
- R$ 100: "Primeira Economia" (Green #00FF88)
- R$ 1,000: "Investidor Iniciante" (Gold #FFD700)
- R$ 5,000: "Poupador Disciplinado" (Cyan #00D4FF)
- R$ 10,000: "Mestre das Finanças" (Magenta #FF00FF)
- R$ 50,000: "Milionário" (Orange #FF6B35)
- R$ 100,000: "Investidor Avançado" (Light Green #00FFA3)
- R$ 500,000: "Economia Máxima" (Purple #B24BF3)
- R$ 1,000,000: "Sem Dívidas" (Light Cyan #00E5FF)

The `getThemeColorAndLevel()` function ([App.tsx:26-33](App.tsx#L26-L33)) calculates the current theme based on `patrimonioTotal` (sum of investments + future accounts + positive balance).

**Important:** The dynamic theme color is used throughout the UI for positive values (income, investment progress), while expenses are always red (`#FF3366`).

### Transaction Types and Subtypes

Transactions have a two-level type system defined in [types.ts:7-8](types.ts#L7-L8):

**Primary Types** (`tipoPrincipal`):
- `ganho` / `entrada`: Income
- `gasto` / `saida`: Expense
- `investir`: Transfer to investment/future account (creates a `saida` transaction with `subTipo: 'investimento'`)

**Subtypes** (`subTipo`):
- `avista`: One-time payment
- `fixo`: Recurring monthly expense (appears every month in calendar)
- `parcelado`: Installment payment (tracks current/total parcels)
- `investimento`: Transfer to investment account (deducted from free balance)
- `estorno`: Refund/reversal

### Calendar Logic

The calendar ([App.tsx:58-241](App.tsx#L58-L241)) has special logic for recurring fixed expenses:

- **Fixed expenses** (`subTipo === 'fixo'` or `isFixoBase === true`) appear on the same day of every month, regardless of the original transaction date
- **Regular transactions** only appear in the month/year they were created
- Users can select a day to see all transactions for that date

### Financial Calculations

**Saldo (Free Balance):**
```
saldo = totalGanhos - totalGastos - saidasInvestimento
```

**Patrimônio Total (Total Wealth):**
```
patrimonioTotal = (saldo > 0 ? saldo : 0) + totalInvestido + totalFuturo
```

Note: Investment transfers (`subTipo: 'investimento'`) are expenses that reduce free balance but increase total wealth.

## Component Structure

### Reusable UI Components ([components/UI.tsx](components/UI.tsx))

- `Card`: Styled container with dark/light mode support
- `ProgressBar`: Animated progress indicator for goals
- `ButtonPrimary` / `ButtonSecondary`: Themed action buttons
- `EducationalCard`: Expandable cards with financial education content
- `ModalRegistrar`: Transaction entry modal with type selection
- `ModalCriarMeta`: Goal creation modal with preset templates

### Utility Functions ([components/UI.tsx:7-37](components/UI.tsx#L7-L37))

- `formatCurrency(value, isPrivacyMode)`: BRL currency formatting with privacy mode (shows `****`)
- `formatInputCurrency(value)`: Real-time currency input masking
- `parseCurrencyInput(value)`: Convert formatted string to number
- `formatDateInput(value)`: DD/MM/AA date masking

## Important Development Notes

### Date Handling

Dates are stored as strings in `DD/MM/YY` format. The `parseDate()` helper ([App.tsx:41-54](App.tsx#L41-L54)) converts these to Date objects, defaulting to current year if year is omitted (legacy data support).

### Privacy Mode

When `isPrivacyMode` is true, all financial values are replaced with `****`. This is purely a UI feature and does not affect data storage or calculations.

### Admin Panel Features

Admins can:
- Create users with auto-generated passwords and expiration dates
- Reset user passwords (forces password change on next login)
- Block/unblock user access
- Renew user subscriptions
- Delete users (also removes their data from localStorage)
- View user statistics (balance, investments, transaction count)
- View audit logs of all admin actions

### Educational Content

The app includes educational examples for investments and future accounts with financial literacy content. Users can dismiss these examples, which are tracked per-user in localStorage.

## Technology Stack

- **React 19.2** with TypeScript
- **Vite 6.2** for build tooling
- **lucide-react** for icons
- **Tailwind CSS** (via inline classes, no config file)
- **localStorage** for all persistence

## Code Conventions

- Brazilian Portuguese for UI text, comments, and variable names
- Component files use `.tsx` extension
- Inline Tailwind classes for styling with dynamic `style` props for theme colors
- Single-file components with co-located helper functions
- Context API for global auth state
- useMemo for expensive calculations
- Controlled form inputs with custom formatting

## Common Patterns

When adding new features:

1. **New transaction types**: Update `tipoPrincipal` or `subTipo` in [types.ts](types.ts), then handle in calculation functions
2. **New tabs**: Add to tab navigation in [Sidebar.tsx](components/Sidebar.tsx) and [MobileNav.tsx](components/MobileNav.tsx), create render case in `renderContent()` ([App.tsx:807](App.tsx#L807))
3. **New user data fields**: Update localStorage save/load effects ([App.tsx:706-743](App.tsx#L706-L743)) and ensure per-user isolation
4. **Theme color usage**: Use `themeColor` prop for positive/growth indicators, use `#FF3366` (RED_COLOR) for expenses
