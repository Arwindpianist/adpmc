import { Brain, HardDrive, Server, ShieldCheck } from "lucide-react"

const pillars = [
  { title: "Local AI", icon: Brain },
  { title: "Private Storage", icon: HardDrive },
  { title: "Virtual Servers", icon: Server },
  { title: "Security / Backup", icon: ShieldCheck },
] as const

export default function FourPillarDiagram() {
  return (
    <div
      className="grid grid-cols-2 gap-4 rounded-[20px] border border-border bg-card/80 p-5 md:gap-6 md:p-6"
      aria-hidden="true"
    >
      {pillars.map((pillar) => {
        const Icon = pillar.icon
        return (
          <div key={pillar.title} className="flex flex-col items-center gap-3 rounded-[16px] bg-secondary/60 px-3 py-5 text-center">
            <Icon className="h-6 w-6 text-primary" strokeWidth={1.75} />
            <p className="text-sm font-semibold text-heading">{pillar.title}</p>
          </div>
        )
      })}
    </div>
  )
}
