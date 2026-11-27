import type { Metadata } from "next";
import { PageTransition } from "@/components/PageTransition";
import { WaitlistView } from "@/views/WaitlistView";

export const metadata: Metadata = {
  title: "Join the waitlist",
  description: "Get in first when NokNok launches.",
};

export default function Page() {
  return (
    <PageTransition>
      <WaitlistView />
    </PageTransition>
  );
}
