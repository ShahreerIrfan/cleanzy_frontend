import Image from "next/image";

type Icon = "user" | "sparkles" | "shield-check" | "menu" | "mail" | "lock" | "leaf" |
  "house-sparkles" | "heading-underline" | "eye" | "eye-off" | "calendar" | "arrow-right";

export default function SignInIcon({ name, className, width = 24, height = width }: {
  name: Icon;
  className?: string;
  width?: number;
  height?: number;
}) {
  return <Image src={`/cleenzy/login/${name}.svg`} className={className} width={width} height={height} alt="" />;
}
