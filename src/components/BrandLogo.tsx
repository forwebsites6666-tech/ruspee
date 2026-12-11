import React from 'react';
import { OFFICIAL_LOGO_URL } from '../data/defaultSiteData.ts';
import { SmartImage } from './SmartImage.tsx';

interface BrandLogoProps {
  src: string | null | undefined;
  alt: string;
  circleClassName?: string;
  customClassName?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  src,
  alt,
  circleClassName = 'h-10 w-10',
  customClassName = 'h-10 w-auto max-w-[140px] object-contain',
}) => {
  if (!src) return null;

  if (src === OFFICIAL_LOGO_URL) {
    return (
      <span
        className={`inline-flex items-center justify-center overflow-hidden rounded-full shrink-0 shadow-sm ${circleClassName}`}
      >
        <img
          src={OFFICIAL_LOGO_URL}
          alt={alt}
          className="h-full w-full object-cover object-center scale-[1.14]"
        />
      </span>
    );
  }

  return <SmartImage src={src} alt={alt} className={`${customClassName} shrink-0`} />;
};
