import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Footer from '@/components/app/footer';
import { FirebaseClientProvider } from '@/firebase';
import ChatAssistant from '@/components/app/chat/chat-assistant';
import { ThemeProvider } from '@/components/app/theme-provider';
import { AnimationProvider } from '@/components/app/animation-provider';
import { ReadingModeProvider } from '@/components/app/reading-mode-provider';
import { UserProvider } from '@/context/user-provider';

export const metadata: Metadata = {
  title: 'Zirvə Yoldaşı',
  description: 'Azərbaycanın dağlarına təhlükəsiz bələdçiniz.',
  icons: {
    icon: 'data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22hsl(142.1%2076.2%25%2036.3%25)%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m8%203%204%208%205-5%205%2015H2L8%203z%22%3E%3C/path%3E%3C/svg%3E',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased flex flex-col min-h-screen bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseClientProvider>
            <UserProvider>
              <AnimationProvider>
                <ReadingModeProvider>
                  <div className="flex-grow">
                    {children}
                  </div>
                  <ChatAssistant />
                  <Footer />
                  <Toaster />
                </ReadingModeProvider>
              </AnimationProvider>
            </UserProvider>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

    