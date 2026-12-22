"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

/**
 * Wraps the app with `next-themes` so the theme toggle can switch between
 * light and dark mode. `attribute="class"` matches the `.dark` CSS variables
 * and `@custom-variant dark` rules in `app/globals.css`.
 */
export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
