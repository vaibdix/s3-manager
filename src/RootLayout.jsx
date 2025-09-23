import { ThemeProvider } from './components/theme-provider'

export function RootLayout({ children }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      {children}
    </ThemeProvider>
  )
}