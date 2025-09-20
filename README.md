# S3 Manager

A modern S3 file manager built with React 19, Vite 7, and Tailwind CSS v4.

## Features

- **S3 File Management**: Browse, upload, download, rename, delete, and move files
- **Connection Profiles**: Save and manage multiple S3 configurations with auto-reconnect
- **File Preview**: Syntax highlighting for code files, signed URL sharing
- **Batch Operations**: Multi-select files and folders for bulk actions
- **Performance**: Virtualized lists for large file sets, optimized builds

## Tech Stack

- React 19 (canary) with React Compiler
- Vite 7 (Rolldown experimental)
- Tailwind CSS v4
- shadcn/ui components
- Zustand for state management
- AWS SDK v3

## Getting Started

```bash
# Install dependencies (pnpm recommended)
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Lint code
pnpm lint
```

## Configuration

1. Launch the app and enter your AWS credentials:
   - Access Key ID
   - Secret Access Key
   - Region
   - Bucket Name

2. Optionally save as a profile for quick reconnection

## Project Structure

```
src/
├── components/     # React components (FileBrowser, modals, etc.)
├── hooks/          # Custom React hooks
├── services/       # S3Service, ShikiService
├── store/          # Zustand stores (connectionStore, authStore)
├── utils/          # Helpers, validators, formatters
└── App.jsx         # Main application entry
```


## Screenshots

<table>
  <tr>
    <td width="50%">
      <h3 align="center">Connection Setup</h3>
      <img src="./public/connect.png" alt="Connection Setup" />
    </td>
    <td width="50%">
      <h3 align="center">File Browser</h3>
      <img src="./public/home.png" alt="File Browser" />
    </td>
  </tr>
</table>