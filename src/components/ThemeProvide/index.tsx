'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { useEffect, useState } from 'react';

const ThemeProvide = ({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) {
    return null;
  }
  // if (!mounted) {
  //   return <>{children}</>; // Render children without ThemeProvider during SSR
  // }
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
};

export default ThemeProvide;
