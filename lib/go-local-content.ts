/** Shared go-local copy, calculator presets, and illustrative packages. */

export const goLocalTopic = "go-local"

export const calculatorPresets = {
  10: {
    staff: 10,
    monthlyCloud: 2800,
    shareMoved: 65,
    oneTime: 14500,
    electricityBackup: 180,
    baseCare: 450,
    perStaffCare: 28,
  },
  20: {
    staff: 20,
    monthlyCloud: 5600,
    shareMoved: 70,
    oneTime: 22000,
    electricityBackup: 260,
    baseCare: 650,
    perStaffCare: 28,
  },
  50: {
    staff: 50,
    monthlyCloud: 14500,
    shareMoved: 72,
    oneTime: 48000,
    electricityBackup: 520,
    baseCare: 1200,
    perStaffCare: 26,
  },
} as const

export type CalculatorInputs = {
  staff: number
  monthlyCloud: number
  shareMoved: number
  oneTime: number
  electricityBackup: number
  baseCare: number
  perStaffCare: number
}

export const defaultCalculatorInputs: CalculatorInputs = { ...calculatorPresets[10] }

export type CalculatorResult = {
  cloud3y: number
  officeMonthly: number
  office3y: number
  monthlySavings: number
  net3y: number
  paybackMonths: number | null
  savingsPerStaff: number
  overCost: boolean
}

export function computeSavings(inputs: CalculatorInputs): CalculatorResult {
  const staff = Math.max(0, inputs.staff)
  const monthlyCloud = Math.max(0, inputs.monthlyCloud)
  const shareMoved = Math.min(100, Math.max(0, inputs.shareMoved))
  const oneTime = Math.max(0, inputs.oneTime)
  const electricityBackup = Math.max(0, inputs.electricityBackup)
  const baseCare = Math.max(0, inputs.baseCare)
  const perStaffCare = Math.max(0, inputs.perStaffCare)

  const cloud3y = monthlyCloud * 36
  const officeMonthly = monthlyCloud * (1 - shareMoved / 100) + electricityBackup + baseCare + perStaffCare * staff
  const office3y = oneTime + officeMonthly * 36
  const monthlySavings = monthlyCloud - officeMonthly
  const net3y = cloud3y - office3y
  const paybackMonths = monthlySavings > 0 ? oneTime / monthlySavings : null
  const savingsPerStaff = staff > 0 ? net3y / staff : 0

  return {
    cloud3y,
    officeMonthly,
    office3y,
    monthlySavings,
    net3y,
    paybackMonths,
    savingsPerStaff,
    overCost: net3y < 0,
  }
}

export function formatMyr(value: number): string {
  const rounded = Math.round(value)
  const sign = rounded < 0 ? "-" : ""
  return `${sign}MYR ${Math.abs(rounded).toLocaleString("en-MY")}`
}

export const offerPackages = [
  {
    id: "audit",
    name: "Audit",
    priceFrom: "from MYR 1,800",
    summary:
      "A written office picture: files, backups, remote access, power, and the monthly cloud bills you already pay. No hardware is sold until you ask for a follow-on proposal.",
    timeline:
      "Typically 1–2 weeks from booking to written findings, including a Klang Valley visit or a remote walkthrough when the office can show the current setup.",
    deliverables: [
      "Inventory of shared folders, laptops, cloud seats, backup jobs, and AI tools staff already paste documents into.",
      "Map of current monthly cloud and SaaS bills, split into tools that should stay rented and files that could live in the office.",
      "Backup and restore notes: where the working copy lives, whether a second copy exists, and when a restore was last tried.",
      "Remote-access and account notes: named users, shared passwords, and what happens when someone leaves.",
      "Power and internet notes: UPS, clean shutdown, and what still works during a fibre or power cut.",
      "Written findings with a recommended next package, or a clear “do not buy hardware yet” if the office is not ready.",
    ],
    included: [
      "Illustrative starting fee from MYR 1,800 for a Klang Valley office visit and written findings.",
      "Paid discovery call (MYR 100) can be credited toward this audit.",
      "A plain comparison of current bills versus a possible office stack. Figures stay estimates.",
    ],
    outOfScope: [
      "Does not include installing a NAS, UPS, virtual servers, or a private AI machine.",
      "Does not include ongoing monitoring or after-hours support.",
      "Does not certify PDPA compliance.",
    ],
    handover: [
      "Findings document the owner can share with a partner or accountant.",
      "List of questions still open before any hardware quote.",
      "No bill of materials unless you request a follow-on proposal.",
    ],
  },
  {
    id: "storage-vm",
    name: "Storage & VM Box",
    priceFrom: "from MYR 9,500",
    summary:
      "Shared office files plus local virtual servers on hardware you can inspect. Working files and backups stay on separate disks, with named accounts for staff.",
    timeline:
      "Typically 2–4 weeks after the audit, depending on file volume, existing network, and whether the office already has a usable rack, UPS, and switch.",
    deliverables: [
      "Office storage sized from staff count and file volume, with role-based folders instead of one shared password.",
      "A backup copy that is not the same disk as the working files, plus a scheduled restore test.",
      "Local virtual servers for line-of-business apps that should not live only on one staff laptop.",
      "Named remote access that can be revoked when someone leaves.",
      "UPS sizing for a clean shutdown, and a simple plan for fibre or power cuts.",
      "Staff briefing: where files live, how to request access, and who to call when a disk fills up.",
    ],
    included: [
      "Illustrative hardware and setup starting from MYR 9,500 for a small office.",
      "TrueNAS or equivalent file storage, Proxmox or equivalent virtualization, Ubuntu guests, and Docker where an app needs it.",
      "Dell or HPE class hardware quoted after the audit. Final BOM depends on staff count, file volume, and existing network.",
    ],
    outOfScope: [
      "Does not replace email or accounting SaaS.",
      "Does not include private AI hardware.",
      "Restore testing is scheduled; it is not assumed from a green backup icon.",
    ],
    handover: [
      "As-built notes: host names, share names, backup jobs, and who owns each account.",
      "Restore-test record and the next restore date.",
      "Warranty and support path for the quoted hardware.",
    ],
  },
  {
    id: "local-ai",
    name: "Local AI Full Stack",
    priceFrom: "from MYR 22,000",
    summary:
      "Office storage, backup, and local virtual servers, plus a private AI machine for documents that should stay in-house. Cloud models can remain an optional fallback.",
    timeline: "Typically 3–6 weeks after the audit, once power, cooling, and who will operate the machine are clear.",
    deliverables: [
      "Everything in Storage & VM Box, sized for the same office.",
      "A local AI host for drafting and search over in-house documents, using open-weight models where they fit the work.",
      "Document ingest rules: which folders the model may read, and which stay out of AI entirely.",
      "Staff guidance: what the local model is for, and when a cloud model is still the better tool.",
      "Fallback path so the office is not stuck if the local machine is down or the task needs a larger model.",
    ],
    included: [
      "Illustrative starting range from MYR 22,000 depending on storage size and AI hardware.",
      "Cloud models can remain an optional fallback beside the local setup.",
      "Care after handover is quoted separately as Managed Care, not bundled into this project price.",
    ],
    outOfScope: [
      "Does not promise that every public AI task can run locally.",
      "Does not include custom model training.",
      "Does not claim local hosting equals PDPA compliance.",
    ],
    handover: [
      "Model and folder map: what is local, what still goes to a cloud fallback, and who can change that.",
      "As-built notes for storage, virtual servers, backup, and the AI host.",
      "Operator notes for restart, disk health, and who is called when the machine is unreachable.",
    ],
  },
  {
    id: "managed-care",
    name: "Managed Care",
    priceFrom: "From MYR 1,500 / month (illustrative)",
    summary:
      "An ongoing monthly retainer after handover: backup checks, disk health, account changes, and a person to call when a drive fails. This is care, not a one-time hardware project.",
    timeline:
      "Starts after handover, or after an audit if the office already has hardware that only needs watching. First month includes an onboarding review of backup jobs and named owners.",
    deliverables: [
      "Scheduled backup checks and a restore test on an agreed cadence.",
      "Disk, storage, and virtual-server health review.",
      "Staff joiners and leavers: named accounts added or revoked.",
      "A contact path when a drive fails, a share is unreachable, or a backup job stops.",
      "Notes after each care visit so the owner can see what changed.",
    ],
    included: [
      "Illustrative retainer from MYR 1,500 / month. Final care scope follows the audit and the hardware actually in the office.",
      "Calculator care amounts remain planning figures, not this retainer quote.",
      "Email and specialist SaaS can stay in the cloud while we watch the office stack.",
    ],
    outOfScope: [
      "Does not include buying or replacing the original hardware project.",
      "Does not include 24/7 on-site staffing.",
      "Does not invent savings; any 3-year comparison stays an estimate until measured.",
    ],
    handover: [
      "Care calendar: backup checks, restore tests, and who receives the notes.",
      "Named owners for files, backups, and remote access.",
      "Escalation path for hardware failure and warranty claims.",
    ],
  },
] as const

export type OfferPackageId = (typeof offerPackages)[number]["id"]

export function getOfferPackageById(id: string) {
  return offerPackages.find((item) => item.id === id)
}

export const officeStackLayers = [
  {
    id: "local-ai",
    title: "Local AI",
    summary:
      "Draft and search over in-house documents on office hardware, so staff are not pasting client files into a public AI seat by default.",
    replaces: [
      "Per-seat public AI subscriptions that grow even when headcount does not.",
      "USD invoices for document chat tools used on contracts, scans, and internal notes.",
      "Ad-hoc cloud AI spend that nobody can map to a named owner.",
    ],
    dayToDay:
      "Staff open the local assistant for first drafts, clause search, and summaries of files that already live on office storage. When a task needs a larger public model, cloud AI stays an optional fallback. The local machine is for work that should stay in the building.",
    protections: [
      "Named accounts; leavers lose access with the rest of the office stack.",
      "Folder rules decide which documents the model may read.",
      "The AI host sits behind the same backup and UPS plan as the file store.",
    ],
    stack: ["Open-weight models", "Ubuntu", "Docker", "Dell or HPE GPU-capable host where the audit justifies it"],
  },
  {
    id: "private-storage",
    title: "Private File Storage",
    summary:
      "Staff folders, scans, drawings, and client files live on office hardware with named accounts, not only on laptops or personal cloud drives.",
    replaces: [
      "Per-user cloud storage seats and surprise overage bills.",
      "Personal Google Drive or Dropbox folders that leave with a staff member.",
      "USB copies that become the only surviving version of a drawing or scan.",
    ],
    dayToDay:
      "Staff save to the shared office folders they already use: client files, scans, drawings, and admin documents. Permissions follow job roles. Remote staff open the same folders through named accounts instead of a shared password.",
    protections: [
      "Working files are not the only copy; backup is a separate job.",
      "Leavers are revoked without waiting for a personal cloud account to be recovered.",
      "The owner can see where the files sit and who can open them.",
    ],
    stack: ["TrueNAS or equivalent NAS", "Dell or HPE storage host", "Named SMB or equivalent shares", "Office switch and UPS"],
  },
  {
    id: "virtual-servers",
    title: "Local Virtual Servers",
    summary:
      "Line-of-business apps and internal tools run as virtual machines in the office, instead of renting another cloud VM for every small workload.",
    replaces: [
      "Monthly cloud VM or hosted-server bills for apps that only the office uses.",
      "A single ageing PC that is secretly the company server.",
      "Per-app hosting invoices that are hard to retire when a tool is unused.",
    ],
    dayToDay:
      "Staff keep using the same internal apps. Those apps run as guests on an office hypervisor, so a laptop failure does not take the workflow with it. Updates and snapshots are planned, not improvised on someone’s desktop.",
    protections: [
      "Snapshots and backups sit beside the VM host, not only inside one guest.",
      "Each guest can be restored without rebuilding the whole office.",
      "Remote admin uses named accounts, not a shared hypervisor password.",
    ],
    stack: ["Proxmox", "Ubuntu guests", "Docker where an app needs it", "Dell or HPE host"],
  },
  {
    id: "security-backup",
    title: "Security / Backup Foundation",
    summary:
      "A second copy, tested restore, named remote access, UPS, and a care path. Local files only help if the office can recover them.",
    replaces: [
      "Cloud backup seats that nobody has restored from.",
      "A second USB disk sitting next to the same failing PC.",
      "Shared VPN or remote-desktop passwords that cannot be revoked cleanly.",
    ],
    dayToDay:
      "Staff work as usual. Backup runs on a schedule. When someone leaves, their account is closed. If a disk dies or a file is overwritten, the office restores from a copy that is not the same disk as the working files.",
    protections: [
      "Working copy and backup copy are separate, preferably with an off-site or offline copy.",
      "Restore is tried on a schedule; a green icon is not treated as proof.",
      "UPS for a clean shutdown, plus a plan for fibre or power cuts.",
      "Named remote access and a person to call when hardware fails.",
    ],
    stack: ["Separate backup target", "UPS", "Named accounts and remote access", "Optional off-site or offline copy"],
  },
] as const

export const moveSteps = [
  {
    title: "List what the office actually uses",
    body: "Cloud seats, shared folders, backups, remote access, and any AI tools staff already paste documents into.",
  },
  {
    title: "Decide what can stay in the cloud",
    body: "Email, accounting, and specialist SaaS can stay. The move is about everyday files, backups, and optional private AI.",
  },
  {
    title: "Size the office stack",
    body: "Storage, backup, UPS, and care are sized from staff count and file volume, not from a generic bundle.",
  },
  {
    title: "Move in stages",
    body: "Copy files, confirm permissions, test restore, then retire the cloud folders that are no longer needed.",
  },
  {
    title: "Hand over with a care plan",
    body: "Named owners, backup checks, and a contact path. Email and specialist SaaS can remain in the cloud.",
  },
] as const

export const industries = [
  {
    id: "clinics",
    title: "Clinics",
    summary:
      "Appointment notes, scans, and staff files that should not live only in a personal cloud drive or on the front-desk PC.",
    costLeaks: [
      "Per-seat cloud storage and backup for scans that the clinic already holds on site.",
      "A practice PC that is also the file server, with no tested restore.",
      "Public AI seats used to draft letters from patient notes.",
    ],
    dayInLife:
      "Front desk saves appointment notes and scans to named clinic folders. The doctor opens the same files from a consulting room. Backup runs after hours. If the internet drops, the day’s files are still in the clinic. A local AI host, if scoped, drafts from in-house templates without sending the folder to a public model.",
    privacy:
      "Local hosting makes it easier to see where patient files sit, who can open them, and how a lost laptop is handled. It does not by itself equal PDPA compliance. Policies, access reviews, and breach process still apply.",
  },
  {
    id: "advisory",
    title: "Accounting / Legal / Advisory",
    summary:
      "Client documents, working papers, and partner files need a calmer backup story than a shared drive and a personal cloud folder.",
    costLeaks: [
      "Cloud seats for every associate, including leavers who still hold a copy.",
      "USD AI subscriptions used on client contracts and financial packs.",
      "Emergency recovery spend when a laptop dies and nobody can find the latest working papers.",
    ],
    dayInLife:
      "Staff save client files to role-based office folders. Partners review from the office or through named remote access. Backup is separate from the working copy. When someone leaves, the account is revoked the same day. Email and accounting SaaS can stay in the cloud.",
    privacy:
      "A readable map of client files, named access, and a tested restore supports PDPA duties. Local storage is not a compliance certificate. Confidentiality still depends on process, not only on where the disk sits.",
  },
  {
    id: "training",
    title: "Training & Consulting",
    summary:
      "Course materials, cohort files, and admin documents that several trainers open every day, often across classrooms and remote sessions.",
    costLeaks: [
      "Cloud storage and video-adjacent seats that grow with every new cohort folder.",
      "A trainer laptop that holds the only copy of a course pack.",
      "Hosted VMs left running for a lab that only runs a few days a month.",
    ],
    dayInLife:
      "Trainers open course packs from office storage. Admin files stay in named folders. Lab or demo environments can run as local virtual servers for the days they are needed. Backup covers the packs before a cohort starts, not after a laptop is lost.",
    privacy:
      "Participant lists and assessment files stay easier to inventory when they live on office hardware with named accounts. Local hosting helps inspection. PDPA duties still need a DPO path and breach process where they apply.",
  },
  {
    id: "property",
    title: "Property / JMBs",
    summary:
      "Drawings, inspection photos, contractor folders, and resident records shared across a small management office.",
    costLeaks: [
      "Cloud photo and drawing storage that grows every inspection cycle.",
      "USB copies passed between contractors because the office share is unreliable.",
      "A single PC that holds accounts, notices, and the only scan of a contract.",
    ],
    dayInLife:
      "The management office saves drawings, photos, and contractor packs to shared folders. Committee members receive only what they need. Backup is separate. If fibre drops during a meeting, the latest drawings are still on site.",
    privacy:
      "Resident and contractor files are easier to locate and revoke when they are not scattered across personal phones and drives. Local hosting supports a clearer PDPA map. It does not replace notices, access rules, or breach handling.",
  },
  {
    id: "engineering",
    title: "Engineering / SMEs",
    summary:
      "Drawings, project folders, and line-of-business apps for owner-managed firms that want a readable IT setup without an enterprise programme.",
    costLeaks: [
      "Cloud file and VM bills for CAD exports, project archives, and small internal tools.",
      "A workstation that is also the unofficial server.",
      "Emergency call-out cost when a disk fails and the last backup was never restored.",
    ],
    dayInLife:
      "Project folders live on office storage. Internal tools run as local virtual servers. Engineers open files from the office or through named remote access. Backup and restore are scheduled. Specialist design SaaS can stay in the cloud if it earns its keep.",
    privacy:
      "Client drawings and staff files are easier to inventory with named accounts and a known restore path. Local hosting can support PDPA inspection. It does not, by itself, make the firm compliant.",
  },
] as const
