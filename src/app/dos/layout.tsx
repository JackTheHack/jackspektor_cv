import { IBM_Plex_Mono } from 'next/font/google';
import { PropsWithChildren } from 'react';
import './dos-site.css';

const dosMono = IBM_Plex_Mono({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-dos-mono',
  display: 'block',
});

export default function DosSiteLayout({ children }: PropsWithChildren) {
  return (
    <div className={`dos-site-wrapper ${dosMono.variable}`}>{children}</div>
  );
}
