"use client";

import { forwardRef, useRef } from "react";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  AiSearchIcon,
  Calendar03Icon,
  File02Icon,
  FileSearchIcon,
  MedicalFileIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { AnimatedBeam } from "./ui/animated-beam";

const Node = forwardRef<
  HTMLDivElement,
  {
    icon: any;
    label?: string;
    className?: string;
  }
>(({ icon, label, className }, ref) => {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={ref}
        className={`z-10 flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white ${
          className ?? ""
        }`}
      >
        <HugeiconsIcon icon={icon} size={18} strokeWidth={1.6} />
      </div>

      {label ? (
        <span className="text-[10px] text-black/45">{label}</span>
      ) : null}
    </div>
  );
});

Node.displayName = "Node";

export function AiSearchBeam() {
  const containerRef = useRef<HTMLDivElement>(null);

  const notesRef = useRef<HTMLDivElement>(null);
  const appointmentsRef = useRef<HTMLDivElement>(null);
  const carePlanRef = useRef<HTMLDivElement>(null);
  const emergencyRef = useRef<HTMLDivElement>(null);

  const aiRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative mt-6 flex h-[220px] w-full items-center justify-center overflow-hidden"
    >
      <div className="flex w-full items-center justify-between px-6">
        {/* Sources */}
        <div className="flex flex-col gap-4">
          <Node ref={notesRef} icon={MedicalFileIcon} label="Care notes" />

          <Node
            ref={appointmentsRef}
            icon={Calendar03Icon}
            label="Appointments"
          />

          <Node ref={carePlanRef} icon={File02Icon} label="Care plan" />

          <Node
            ref={emergencyRef}
            icon={FileSearchIcon}
            label="Emergency info"
          />
        </div>

        {/* Guardian AI */}
        <Node
          ref={aiRef}
          icon={AiSearchIcon}
          label="Guardian AI"
          className="h-14 w-14"
        />

        {/* User */}
        <Node ref={userRef} icon={UserIcon} label="Relevant answer" />
      </div>

      {/* Beams into AI */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={notesRef}
        toRef={aiRef}
        duration={3}
      />

      <AnimatedBeam
        containerRef={containerRef}
        fromRef={appointmentsRef}
        toRef={aiRef}
        duration={3}
      />

      <AnimatedBeam
        containerRef={containerRef}
        fromRef={carePlanRef}
        toRef={aiRef}
        duration={3}
      />

      <AnimatedBeam
        containerRef={containerRef}
        fromRef={emergencyRef}
        toRef={aiRef}
        duration={3}
      />

      {/* AI to result */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={aiRef}
        toRef={userRef}
        duration={3}
      />
    </div>
  );
}
