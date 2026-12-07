'use client';

import React from 'react';
import toast from 'react-hot-toast';
import { twMerge } from 'tailwind-merge';
import { buttonVariants } from '../Button/Button';

type DosPdfDownloadButtonProps = {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
};

export default function DosPdfDownloadButton({
  size = 'lg',
  className,
  children = 'DOS CV',
}: DosPdfDownloadButtonProps) {
  return (
    <a
      onClick={() => toast('Downloading DOS CV...')}
      href="/api/pdf-dos"
      className={twMerge(buttonVariants({ size }), className)}
      download="JackSpektorCV-DOS.pdf"
    >
      {children}
    </a>
  );
}