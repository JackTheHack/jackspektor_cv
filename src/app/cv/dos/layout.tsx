import { IBM_Plex_Mono } from 'next/font/google';
import { PropsWithChildren } from 'react';
import './cv-dos.css';

const dosMono = IBM_Plex_Mono({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-dos-mono',
  display: 'block',
});

export default function DosCvLayout({ children }: PropsWithChildren) {
  return (
    <div className={`cv-dos-wrapper ${dosMono.variable}`}>{children}</div>
  );
}