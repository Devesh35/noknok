// The NokNok mark: the brand artwork in public/brand (an open door with a
// crowd behind it and two knocks). The same PNG family serves the favicon,
// the manifest icons and the iOS home-screen icon.
export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static brand asset, images are unoptimized in this app
    <img
      src="/brand/logo.png"
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`select-none ${className}`}
    />
  );
}
