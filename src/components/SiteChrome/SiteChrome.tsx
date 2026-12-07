'use client';

import { usePathname } from 'next/navigation';
import { PropsWithChildren } from 'react';
import { Header } from '@/components/Header/Header';
import { Footer } from '@/components/Footer/Footer';
import { Toaster } from 'react-hot-toast';

function hideSiteChrome(pathname: string | null): boolean {
  if (!pathname) {
    return false;
  }
  if (pathname === '/dos' || pathname.startsWith('/dos/')) {
    return true;
  }
  if (pathname === '/cv/dos' || pathname.startsWith('/cv/dos/')) {
    return true;
  }
  if (pathname.startsWith('/private/')) {
    return true;
  }
  return false;
}

export default function SiteChrome({ children }: PropsWithChildren) {
  const pathname = usePathname();

  if (hideSiteChrome(pathname)) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      {children}
      <Footer />
      <Toaster />
    </>
  );
}