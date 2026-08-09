"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

export function WhyGuardian() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from("[data-reveal]", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="bg-white">
      <div className="stripe-pattern h-17.5" />

      <div className="mx-auto w-full max-w-310 px-5">
        <div className="relative border-x border-black/[0.06] px-8 py-24">
          {/* Corner marks */}
          <span className="pointer-events-none absolute -left-px -top-px z-20 h-3 w-3 border-l border-t border-black" />
          <span className="pointer-events-none absolute -right-px -top-px z-20 h-3 w-3 border-r border-t border-black" />
          <span className="pointer-events-none absolute -bottom-px -left-px z-20 h-3 w-3 border-b border-l border-black" />
          <span className="pointer-events-none absolute -bottom-px -right-px z-20 h-3 w-3 border-b border-r border-black" />

          <div className="mx-auto max-w-3xl text-center">
            <div data-reveal>
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-black/40">
                Why Guardian
              </span>
            </div>

            <div className="mt-6 overflow-hidden">
              <h2
                data-reveal
                className="text-[52px] font-normal leading-[1] tracking-[-0.045em] text-neutral-900"
              >
                Not every question should
                <br />
                require another call.
              </h2>
            </div>

            <p
              data-reveal
              className="mx-auto mt-7 max-w-2xl text-[16px] leading-7 text-black/55"
            >
              Parents, guardians, and nurses often need to reach someone for
              simple updates, routine questions, contact details, or care
              information that already exists.
            </p>

            <p
              data-reveal
              className="mx-auto mt-5 max-w-2xl text-[16px] leading-7 text-black/75"
            >
              Guardian surfaces that information faster, helping families get
              answers sooner while clinicians stay focused on the decisions that
              truly need them.
            </p>
          </div>
        </div>
      </div>

      <div className="stripe-pattern h-17.5" />
    </section>
  );
}
