"use client";

import React, { useState } from "react";

type SafeImageProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc: string;
};

export function SafeImage({
  src,
  fallbackSrc,
  onError,
  loading,
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <img
      {...rest}
      src={!src || failed ? fallbackSrc : src}
      loading={loading ?? "lazy"}
      onError={(e) => {
        if (!failed) setFailed(true);
        onError?.(e);
      }}
    />
  );
}
