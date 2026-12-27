import Image from "next/image"

import logoDark from "../public/logo-dark.png"
import logoLight from "../public/logo-light.png"
import { cn } from "@/lib/utils"

type BrandLogoProps = {
  className?: string
  priority?: boolean
}

export default function BrandLogo({ className, priority = false }: BrandLogoProps) {
  return (
    <span className={cn("relative inline-flex h-8 w-8 shrink-0", className)}>
      <Image
        src={logoLight}
        alt=""
        width={32}
        height={32}
        priority={priority}
        className="h-8 w-8 dark:hidden"
      />
      <Image
        src={logoDark}
        alt=""
        width={32}
        height={32}
        priority={priority}
        className="absolute inset-0 hidden h-8 w-8 dark:block"
      />
    </span>
  )
}
