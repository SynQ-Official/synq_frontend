import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BRAND } from "@/lib/config/brand";
import { NO_INDEX } from "@/lib/config/site";
import "./family.css";

/** The parent portal: its own session (`/api/family-session`), never the patient shell. The template keeps the brand on child titles. */
export const metadata: Metadata = { title: { default: "SynQ Family", template: `%s | ${BRAND.name}` }, robots: NO_INDEX };

export default function FamilyLayout({ children }: { children: ReactNode }) {
  return children;
}
