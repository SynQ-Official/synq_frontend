import type { Metadata } from "next";
import DioramaViewer from "@/components/diorama/DioramaViewer";

export const metadata: Metadata = {
  title: "3D workspace",
  description: "An explorable 3D miniature of a SynQ developer workspace.",
  robots: { index: false, follow: false },
};

export default function DioramaPage() {
  return <DioramaViewer />;
}
