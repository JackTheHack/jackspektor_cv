import { PropsWithChildren } from 'react';
import './cv-dos.css';

export default function DosCvLayout({ children }: PropsWithChildren) {
  return <div className="cv-dos-wrapper">{children}</div>;
}
