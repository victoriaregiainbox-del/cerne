import { NovaTrilhaFlow } from "@/components/tracks/nova-trilha-flow";

export const metadata = {
  title: "Nova trilha — Cerne",
};

export default function NovaTrilhaPage() {
  return (
    <main className="flex flex-1 justify-center bg-bg-subtle px-4 py-6 sm:py-12">
      <NovaTrilhaFlow />
    </main>
  );
}
