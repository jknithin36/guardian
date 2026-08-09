import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ShieldUserIcon,
  StethoscopeIcon,
  UserIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { OrbitingCircles } from "@/components/ui/orbiting-circles";
import { AnimatedList } from "@/components/ui/animated-list";
import { AiSearchBeam } from "@/components/ai-search-beam";
import { WhyGuardian } from "@/components/why-guardian";
export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="h-19 bg-white">
        <div className="mx-auto flex h-full w-full max-w-[1240px] items-center justify-between px-5">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <Image
              src="/bat.png"
              alt="Guardian"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
              priority
            />

            <span className="text-[17px] font-medium tracking-[-0.02em] text-black">
              Guardian
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-8">
            <nav className="flex items-center gap-8">
              <Link href="#" className="text-[13px] text-black">
                About
              </Link>

              <Link href="#" className="text-[13px] text-black">
                Advisory Team
              </Link>

              <Link href="#" className="text-[13px] text-black">
                Portfolio
              </Link>

              <Link href="#" className="text-[13px] text-black">
                Sectors
              </Link>
            </nav>

            <Button className="text-[12px]">Raise your interest</Button>
          </div>
        </div>
      </header>

      {/* Top stripe band */}
      <div className="stripe-pattern h-17.5" />

      {/* Hero */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-310 px-5">
          <div className="relative grid h-130 grid-cols-2">
            {/* Corner marks */}
            <span className="pointer-events-none absolute -left-px -top-px z-10 h-3 w-3 border-l border-t border-black" />
            <span className="pointer-events-none absolute -right-px -top-px z-10 h-3 w-3 border-r border-t border-black" />
            <span className="pointer-events-none absolute -bottom-px -left-px z-10 h-3 w-3 border-b border-l border-black" />
            <span className="pointer-events-none absolute -bottom-px -right-px z-10 h-3 w-3 border-b border-r border-black" />

            {/* Left side */}
            <div className="border-l border-black/6 bg-white px-12 pt-36.25">
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className="rounded-full px-2.5 py-1 text-[11px] font-medium"
                >
                  Pediatric care operations
                </Badge>

                <span className="text-[11px] text-black/25">/</span>

                <Badge
                  variant="outline"
                  className="rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.08em]"
                >
                  AI Care Coordination
                </Badge>
              </div>

              <h1 className="mt-8 max-w-125 text-[58px] font-normal leading-[0.96] tracking-[-0.045em] text-neutral-900">
                Smarter care,
                <br />
                better coordination
              </h1>

              <p className="mt-6 max-w-107.5 text-[15px] leading-6 text-black/55">
                A unified workspace that helps pediatric care teams coordinate
                faster, surface critical context, and keep every handoff clear.
              </p>

              <div className="mt-8 flex items-center gap-3">
                <Button
                  className=" text-[12px]"
                  nativeButton={false}
                  render={<Link href="/login" />}
                >
                  View Live Demo
                </Button>

                <Button
                  className="text-[12px]"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="#" />}
                >
                  View on GitHub
                </Button>
              </div>
            </div>

            {/* Right side */}
            <div className="border-x border-black/[0.06] bg-[#fafafa] p-[48px]">
              <div
                className="h-full w-full rounded-[18px] bg-neutral-100 bg-cover bg-center"
                style={{
                  backgroundImage: "url('/o.jpeg')",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom stripe band */}
      <div className="stripe-pattern h-[70px]" />

      {/* Logo row placeholder */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-[1240px] px-5">
          <div className="relative border-x border-black/[0.06]">
            {/* Corner marks */}
            <span className="pointer-events-none absolute -left-px -top-px z-20 h-3 w-3 border-l border-t border-black" />
            <span className="pointer-events-none absolute -right-px -top-px z-20 h-3 w-3 border-r border-t border-black" />
            <span className="pointer-events-none absolute -bottom-px -left-px z-20 h-3 w-3 border-b border-l border-black" />
            <span className="pointer-events-none absolute -bottom-px -right-px z-20 h-3 w-3 border-b border-r border-black" />

            <div className="grid h-[96px] grid-cols-6">
              <div className="flex items-center justify-center border-r border-dashed border-black/[0.08]">
                <span className="text-[16px] font-medium text-black/55">
                  Next.js
                </span>
              </div>

              <div className="flex items-center justify-center border-r border-dashed border-black/[0.08]">
                <span className="text-[16px] font-medium text-black/55">
                  Tailwind CSS
                </span>
              </div>

              <div className="flex items-center justify-center border-r border-dashed border-black/[0.08]">
                <span className="text-[16px] font-medium text-black/55">
                  AI SDK
                </span>
              </div>

              <div className="flex items-center justify-center border-r border-dashed border-black/[0.08]">
                <span className="text-[16px] font-medium text-black/55">
                  Resend
                </span>
              </div>

              <div className="flex items-center justify-center border-r border-dashed border-black/[0.08]">
                <span className="text-[16px] font-medium text-black/55">
                  Neon
                </span>
              </div>

              <div className="flex items-center justify-center">
                <span className="text-[16px] font-medium text-black/55">
                  Better Auth
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Bento grid Feature */}
      <section className="bg-white">
        {/* Top transition band */}
        <div className="stripe-pattern h-17.5" />

        <div className="mx-auto w-full max-w-310 px-5">
          <div className="relative border-x border-black/[0.06] px-8 py-20">
            {/* Corner marks */}
            <span className="pointer-events-none absolute -left-px -top-px z-20 h-3 w-3 border-l border-t border-black" />
            <span className="pointer-events-none absolute -right-px -top-px z-20 h-3 w-3 border-r border-t border-black" />
            <span className="pointer-events-none absolute -bottom-px -left-px z-20 h-3 w-3 border-b border-l border-black" />
            <span className="pointer-events-none absolute -bottom-px -right-px z-20 h-3 w-3 border-b border-r border-black" />

            {/* Heading */}
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="outline">Built for coordinated care</Badge>

              <h2 className="mt-6 text-[48px] font-normal leading-[1] tracking-[-0.04em] text-neutral-900">
                One workspace.
                <br />
                Different responsibilities.
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-6 text-black/55">
                Guardian gives every person the information and tools they need,
                without adding more complexity to care.
              </p>
            </div>

            {/* Bento Grid */}
            <div className="mt-14 grid grid-cols-12 gap-4">
              {/* Role-based access */}
              <div className="col-span-7 min-h-[360px] rounded-3xl border border-black/[0.06] bg-white p-8">
                <div className="max-w-md">
                  <Badge variant="secondary">Role-based access</Badge>

                  <h3 className="mt-5 text-[28px] font-normal tracking-[-0.03em] text-neutral-900">
                    One platform, four distinct roles
                  </h3>

                  <p className="mt-3 text-[14px] leading-6 text-black/55">
                    Admins, Doctors, Patients, and Guardians each get access
                    tailored to their responsibilities.
                  </p>
                </div>

                <div className="relative mt-4 flex h-[180px] w-full items-center justify-center overflow-hidden">
                  <OrbitingCircles radius={58} duration={18}>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white">
                      <HugeiconsIcon
                        icon={ShieldUserIcon}
                        size={18}
                        strokeWidth={1.6}
                      />
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white">
                      <HugeiconsIcon
                        icon={StethoscopeIcon}
                        size={18}
                        strokeWidth={1.6}
                      />
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white">
                      <HugeiconsIcon
                        icon={UserIcon}
                        size={18}
                        strokeWidth={1.6}
                      />
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white">
                      <HugeiconsIcon
                        icon={UserGroupIcon}
                        size={18}
                        strokeWidth={1.6}
                      />
                    </div>
                  </OrbitingCircles>

                  <div className="absolute flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-white">
                    <Image
                      src="/bat.png"
                      alt="Guardian"
                      width={32}
                      height={32}
                      className="h-8 w-8 object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* Protected access */}
              <div className="col-span-5 min-h-[360px] rounded-3xl border border-black/[0.06] bg-[#fafafa] p-8">
                <div className="max-w-sm">
                  <Badge variant="secondary">Protected access</Badge>

                  <h3 className="mt-5 text-[28px] font-normal tracking-[-0.03em] text-neutral-900">
                    Sensitive information stays in the right hands
                  </h3>

                  <p className="mt-3 text-[14px] leading-6 text-black/55">
                    Access is scoped by role, so clinical and personal
                    information stays appropriately restricted.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-4 py-3">
                    <div>
                      <p className="text-[13px] font-medium text-neutral-900">
                        Medical records
                      </p>

                      <p className="mt-1 text-[11px] text-black/45">
                        Admin · Doctor
                      </p>
                    </div>

                    <Badge variant="outline">Restricted</Badge>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-4 py-3">
                    <div>
                      <p className="text-[13px] font-medium text-neutral-900">
                        Clinical notes
                      </p>

                      <p className="mt-1 text-[11px] text-black/45">Doctor</p>
                    </div>

                    <Badge variant="outline">Restricted</Badge>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-4 py-3">
                    <div>
                      <p className="text-[13px] font-medium text-neutral-900">
                        Care plan
                      </p>

                      <p className="mt-1 text-[11px] text-black/45">
                        Doctor · Patient · Guardian
                      </p>
                    </div>

                    <Badge variant="secondary">Shared</Badge>
                  </div>
                </div>
              </div>

              {/* Emergency contacts */}
              <div className="col-span-5 min-h-[320px] rounded-3xl border border-black/[0.06] bg-[#fafafa] p-8">
                <div className="max-w-sm">
                  <Badge variant="secondary">Emergency contacts</Badge>

                  <h3 className="mt-5 text-[28px] font-normal tracking-[-0.03em] text-neutral-900">
                    Reach the right person, faster
                  </h3>

                  <p className="mt-3 text-[14px] leading-6 text-black/55">
                    Keep important care contacts easy to find when patients and
                    families need support quickly.
                  </p>
                </div>

                <div className="mt-6">
                  <AnimatedList>
                    {[
                      {
                        name: "Dr. Maya Patel",
                        role: "Pediatrician",
                        status: "Available now",
                      },
                      {
                        name: "Sarah Chen",
                        role: "Care coordinator",
                        status: "On shift",
                      },
                      {
                        name: "Primary guardian",
                        role: "Emergency contact",
                        status: "Primary",
                      },
                    ].map((contact) => (
                      <div
                        key={contact.name}
                        className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-4 py-3"
                      >
                        <div>
                          <p className="text-[13px] font-medium text-neutral-900">
                            {contact.name}
                          </p>

                          <p className="mt-1 text-[11px] text-black/45">
                            {contact.role}
                          </p>
                        </div>

                        <Badge variant="outline">{contact.status}</Badge>
                      </div>
                    ))}
                  </AnimatedList>
                </div>
              </div>

              {/* AI-assisted search */}
              <div className="col-span-7 min-h-[320px] rounded-3xl border border-black/[0.06] bg-white p-8">
                <div className="max-w-md">
                  <Badge variant="secondary">AI-assisted search</Badge>

                  <h3 className="mt-5 text-[28px] font-normal tracking-[-0.03em] text-neutral-900">
                    Find relevant care information in seconds
                  </h3>

                  <p className="mt-3 text-[14px] leading-6 text-black/55">
                    Search across care information quickly while keeping medical
                    guidance and clinical decisions with the care team.
                  </p>
                </div>

                <AiSearchBeam />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom transition band */}
        <div className="stripe-pattern h-17.5" />
      </section>
      {/* Why Sction */}
      <WhyGuardian />
    </main>
  );
}
