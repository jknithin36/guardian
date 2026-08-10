"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  UserMultiple02Icon,
  MedicineBottle01Icon,
  Calendar03Icon,
  BubbleChatSparkIcon,
  Settings01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Overview", href: "/dashboard", icon: Home01Icon },
  { title: "Patients", href: "/dashboard/patients", icon: UserMultiple02Icon },
  {
    title: "Medications",
    href: "/dashboard/medications",
    icon: MedicineBottle01Icon,
  },
  {
    title: "Appointments",
    href: "/dashboard/appointments",
    icon: Calendar03Icon,
  },
  {
    title: "Assistant",
    href: "/dashboard/assistant",
    icon: BubbleChatSparkIcon,
  },
];

export function AppSidebar({ role }: { role?: string | null }) {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-3">
        <span className="text-lg font-semibold">Guardian</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={isActive}
                    >
                      <HugeiconsIcon
                        icon={item.icon}
                        className="size-4 shrink-0"
                        strokeWidth={1.5}
                      />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}

              {role === "admin" && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/dashboard/admin" />}
                    isActive={pathname.startsWith("/dashboard/admin")}
                  >
                    <HugeiconsIcon
                      icon={UserGroupIcon}
                      className="size-4 shrink-0"
                      strokeWidth={1.5}
                    />
                    <span>Manage Accounts</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-4 py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href="/dashboard/settings" />}>
              <HugeiconsIcon
                icon={Settings01Icon}
                className="size-4 shrink-0"
                strokeWidth={1.5}
              />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
