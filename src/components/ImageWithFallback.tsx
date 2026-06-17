import { useEffect, useState } from "react";

const PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23e5ddd4'/><text x='100' y='105' text-anchor='middle' fill='%236b625b' font-family='sans-serif' font-size='14'>No image</text></svg>";

type Props = React.ImgHTMLAttributes<HTMLImageElement>;

export function ImageWithFallback({ src, alt, ...rest }: Props) {
  const [failed, setFailed] = useState(false);

  // Reset on src change so a new image isn't stuck on the placeholder.
  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <img
      {...rest}
      src={failed ? PLACEHOLDER : src}
      alt={alt}
      onError={() => setFailed(true)}
    />
  );
}
