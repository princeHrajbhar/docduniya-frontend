import type { ComponentType, SVGProps } from "react";
import {
  BuildingIcon, CalendarIcon, ClipboardIcon, ClockIcon, DashboardIcon, FileTextIcon, HeartPulseIcon, IdCardIcon, LockIcon,
  SearchIcon, SettingsIcon, ShieldCheckIcon, StarIcon, StethoscopeIcon, UploadIcon, UserIcon, UsersIcon,
} from "@/shared/components/ui/icons";
import type { Role } from "@/shared/types/auth";

/** Sidebar links of every workspace. Add a menu item here. */

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
export type NavItem = { href: string; label: string; icon: Icon; permission?: string };
export type NavGroup = { label: string; icon: Icon; items: NavItem[] };
export type Area = { workspace: string; home: NavItem; groups: NavGroup[]; profile: string };

export const AREAS: Record<Role, Area> = {
  admin: {
    workspace: "Admin workspace",
    home: { href: "/admin/dashboard", label: "Overview", icon: DashboardIcon },
    profile: "/admin/settings",
    groups: [
      { label: "Verification", icon: ShieldCheckIcon, items: [
        { href: "/admin/doctors", label: "Doctors", icon: StethoscopeIcon, permission: "platform.admin" },
        { href: "/admin/organizations", label: "Organizations", icon: BuildingIcon, permission: "platform.admin" },
      ] },
      { label: "Patient Management", icon: HeartPulseIcon, items: [
        { href: "/admin/patients", label: "Patients", icon: HeartPulseIcon, permission: "platform.admin" },
        { href: "/admin/appointments", label: "Appointments", icon: CalendarIcon, permission: "platform.admin" },
        { href: "/admin/records", label: "Medical Records", icon: ClipboardIcon, permission: "platform.admin" },
        { href: "/admin/reviews", label: "Doctor Reviews", icon: StarIcon, permission: "platform.admin" },
      ] },
      { label: "User Management", icon: UsersIcon, items: [
        { href: "/admin/users", label: "Users & Profiles", icon: UsersIcon, permission: "users.manage" },
        { href: "/admin/roles", label: "Roles & Access", icon: IdCardIcon, permission: "roles.manage" },
      ] },
      { label: "File Management", icon: FileTextIcon, items: [
        { href: "/admin/media", label: "Media Library", icon: UploadIcon, permission: "assets.manage" },
      ] },
      { label: "Administration", icon: LockIcon, items: [
        { href: "/admin/security", label: "Security", icon: LockIcon, permission: "security.manage" },
        { href: "/admin/settings", label: "My Account", icon: SettingsIcon },
      ] },
    ],
  },
  doctor: {
    workspace: "Doctor workspace",
    home: { href: "/doctor/dashboard", label: "Overview", icon: DashboardIcon },
    profile: "/doctor/profile",
    groups: [
      { label: "Consultations", icon: CalendarIcon, items: [
        { href: "/doctor/appointments", label: "My Appointments", icon: CalendarIcon },
        { href: "/doctor/schedules", label: "My Schedules", icon: ClockIcon },
        { href: "/doctor/front-desk", label: "Front Desk", icon: UsersIcon },
      ] },
      { label: "Practice", icon: StethoscopeIcon, items: [
        { href: "/doctor/profile", label: "Profile & Verification", icon: ShieldCheckIcon },
        { href: "/doctor/organizations", label: "Organizations", icon: BuildingIcon },
        { href: "/doctor/reviews", label: "Patient Reviews", icon: StarIcon },
      ] },
      { label: "Account", icon: SettingsIcon, items: [{ href: "/doctor/settings", label: "Security", icon: LockIcon }] },
    ],
  },
  patient: {
    workspace: "Patient workspace",
    home: { href: "/patient/profile", label: "My Profile", icon: UserIcon },
    profile: "/patient/profile",
    groups: [
      { label: "Care", icon: HeartPulseIcon, items: [
        { href: "/patient/find", label: "Find a Doctor", icon: SearchIcon },
        { href: "/patient/appointments", label: "Appointments", icon: CalendarIcon },
        { href: "/patient/history", label: "Medical History", icon: ClipboardIcon },
      ] },
      { label: "Account", icon: SettingsIcon, items: [{ href: "/patient/settings", label: "Security", icon: LockIcon }] },
    ],
  },
};
