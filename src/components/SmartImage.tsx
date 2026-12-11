import React from 'react';

interface SmartImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | null | undefined;
}

export const SmartImage: React.FC<SmartImageProps> = ({ src, alt = '', className = '', ...rest }) => {
  if (!src) return null;
  return <img src={src} alt={alt} className={className} {...rest} />;
};
