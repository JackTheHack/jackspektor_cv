'use client';

import Image from 'next/image';

type DosImageModalProps = {
  src: string | null;
  alt: string;
  onClose: () => void;
};

export default function DosImageModal({
  src,
  alt,
  onClose,
}: DosImageModalProps) {
  if (!src) {
    return null;
  }

  return (
    <div
      className="dos-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
    >
      <div className="dos-modal-frame">
        <div className="dos-modal-title dos-tone-dt">View — {alt}</div>
        <div className="dos-modal-body">
          <Image
            src={src}
            alt={alt}
            width={640}
            height={480}
            className="dos-modal-img"
            unoptimized
          />
        </div>
        <div className="dos-modal-actions">
          <button
            type="button"
            className="dos-fn-key"
            onClick={onClose}
            autoFocus
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
