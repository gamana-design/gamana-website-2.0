import type { Metadata } from "next";
import { Suspense } from "react";
import TrackClient from "@/components/TrackClient";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your GAMANA order.",
};

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl animate-pulse px-4 py-24 sm:px-6">
          <div className="h-10 w-1/2 rounded bg-ink/10" />
          <div className="mt-6 h-12 rounded bg-ink/10" />
        </div>
      }
    >
      <TrackClient />
    </Suspense>
  );
}
