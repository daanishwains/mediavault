import logoUrl from "@/assets/mediavault-logo.png";

type Props = { className?: string; size?: number };

/**
 * MediaVault brand logo — premium 3D MV monogram with download arrow.
 */
export function Logo({ className, size = 36 }: Props) {
  return (
    <img
      src={logoUrl}
      width={size}
      height={size}
      alt="MediaVault"
      className={className}
      style={{ objectFit: "contain" }}
    />
  );
}

export function LogoMark({ size = 36, className }: Props) {
  return <Logo size={size} className={className} />;
}
