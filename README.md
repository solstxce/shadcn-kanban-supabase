# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

# Kanban Board with Supabase Authentication

A modern, drag-and-drop Kanban board built with React, TypeScript, Vite, and Supabase for authentication and data persistence.

## Features

- 🔐 **Authentication**: Email/password authentication with Supabase
- 📋 **Kanban Board**: Create, edit, delete columns and cards
- 🖱️ **Drag & Drop**: Move cards between columns with mouse or keyboard
- 💾 **Data Persistence**: All data saved to Supabase database
- 🎨 **Beautiful UI**: Built with shadcn/ui components and Tailwind CSS
- ♿ **Accessible**: Full keyboard navigation and screen reader support
- 📱 **Responsive**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: React, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui
- **Backend**: Supabase (Authentication + Database)
- **Package Manager**: Bun

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd shadcn-kanban-board
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Environment Variables

The environment variables are already set up in `.env.local`:

```env
VITE_SUPABASE_URL=https://qpfmgkdbsymqfngvhwdo.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwZm1na2Ric3ltcWZuZ3Zod2RvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwNTk0MTcsImV4cCI6MjA3MTYzNTQxN30.11Mja_-PE-PgXkbO860IPiFp72ffRSUDCbKewWlJZIg
```

### 4. Set Up Supabase Database

1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase-schema.sql` and run it

This will create:
- `columns` table for storing board columns
- `cards` table for storing cards
- Row Level Security (RLS) policies
- Indexes for performance
- Triggers for automatic timestamp updates

### 5. Run the Development Server

```bash
bun run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Usage

### Authentication

1. **Sign Up**: Create a new account with email and password
2. **Sign In**: Log in to your existing account
3. **Sign Out**: Use the sign out button in the top-right corner

### Kanban Board

1. **Create Columns**: Click the "+" button to add new columns
2. **Create Cards**: Click "New card" in any column to add cards
3. **Edit Items**: Click on any column title or card to edit
4. **Move Cards**: Drag and drop cards between columns
5. **Delete Items**: Use the delete buttons in the dropdown menus
6. **Keyboard Navigation**: Use Space to pick up cards, arrow keys to move, Space/Enter to drop, Escape to cancel

## Database Schema

### Tables

- **columns**: Stores column information (id, title, color, position, user_id)
- **cards**: Stores card information (id, title, column_id, position, user_id)

### Security

- Row Level Security (RLS) ensures users can only access their own data
- All operations are secured with authentication checks
- Foreign key constraints maintain data integrity

## Development

### Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # shadcn/ui components
│   ├── AuthForm.tsx    # Authentication form
│   ├── kanban.tsx      # Base kanban components
│   └── kanban-board-with-auth.tsx # Main kanban board
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
│   ├── supabase.ts     # Supabase client
│   └── utils.ts        # Utility functions
└── services/           # API services
    └── database.ts     # Database operations
```

### Available Scripts

- `bun run dev` - Start development server
- `bun run build` - Build for production
- `bun run preview` - Preview production build
- `bun run lint` - Run ESLint

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
