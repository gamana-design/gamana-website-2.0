import Image, { type ImageProps } from "next/image";

/**
 * next/image wrapper: external (admin-chosen) URLs render unoptimized so the
 * site never breaks on hosts that aren't whitelisted or networks without
 * egress; local paths under /public keep full optimization.
 */
export default function SmartImage({ src, unoptimized, ...rest }: ImageProps) {
  const external = typeof src === "string" && /^https?:\/\//i.test(src);
  return <Image src={src} unoptimized={external ? true : unoptimized} {...rest} />;
}
