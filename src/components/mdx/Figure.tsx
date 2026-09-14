import Image from "next/image";

export default function Figure({
  src,
  alt,
  caption,
  width = 1400,
  height = 880,
  bleed = false,
}: {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  /** Let the image push past the reading column on wide screens. */
  bleed?: boolean;
}) {
  return (
    <figure className={`my-9 ${bleed ? "lg:-mx-16" : ""}`}>
      <div className="overflow-hidden rounded-2xl bg-ink">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="(max-width: 768px) 100vw, 720px"
          className="h-auto w-full"
        />
      </div>
      {caption && (
        <figcaption className="mt-3 text-center text-sm text-ivory-faint">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
