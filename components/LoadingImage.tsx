import React, { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

type LoadingState = 'loading' | 'loaded' | 'error';

interface LoadingImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  wrapperClassName?: string;
  avifSrcSet?: string;
  compactSrc?: string;
  compactSrcSet?: string;
}

export const LoadingImage: React.FC<LoadingImageProps> = ({
  src,
  alt = '',
  className = '',
  wrapperClassName = '',
  avifSrcSet,
  compactSrc,
  compactSrcSet,
  onLoad,
  onError,
  ...imageProps
}) => {
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [state, setState] = useState<LoadingState>('loading');

  useEffect(() => {
    setState('loading');
    const image = imageRef.current;
    if (image?.complete) {
      setState(image.naturalWidth > 0 ? 'loaded' : 'error');
    }
  }, [src, compactSrc]);

  return (
    <span
      className={`relative block overflow-hidden bg-zinc-900/40 ${wrapperClassName}`}
      aria-busy={state === 'loading'}
      data-image-state={state}
    >
      {state === 'loading' ? <span className="image-skeleton absolute inset-0" aria-hidden="true" /> : null}
      {state === 'error' ? (
        <span className="absolute inset-0 flex min-h-32 items-center justify-center gap-2 bg-zinc-900/70 px-4 text-xs text-zinc-500">
          <ImageOff className="h-4 w-4" aria-hidden="true" />
          Image unavailable
        </span>
      ) : null}
      <picture style={{ display: 'contents' }}>
        {compactSrc ? <source media="(max-width: 1899px)" srcSet={compactSrcSet ?? compactSrc} sizes={compactSrcSet ? imageProps.sizes : undefined} /> : null}
        {avifSrcSet ? <source type="image/avif" srcSet={avifSrcSet} sizes={imageProps.sizes} /> : null}
        <img
          decoding="async"
          {...imageProps}
          ref={imageRef}
          src={src}
          alt={alt}
          className={`${className} transition-opacity duration-500 ${state === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
          onLoad={(event) => {
            setState('loaded');
            onLoad?.(event);
          }}
          onError={(event) => {
            setState('error');
            onError?.(event);
          }}
        />
      </picture>
    </span>
  );
};
