import { PropsWithChildren } from 'react';

/** Route group marker; site chrome is applied in root SiteChrome by pathname. */
export default function SiteLayout({ children }: PropsWithChildren) {
  return <>{children}</>;
}