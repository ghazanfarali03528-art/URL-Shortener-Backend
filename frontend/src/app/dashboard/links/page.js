import { LinksExplorer } from "@/components/dashboard/links-explorer";

export const metadata = {
  title: "Links",
  description: "Manage your short links.",
};

export default function LinksPage() {
  return (
    <>
      <div>
        <p className="font-mono text-[0.65rem] tracking-wider text-muted-foreground uppercase">
          Links
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          Your links
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search, filter, and manage short links.
        </p>
      </div>

      <LinksExplorer />
    </>
  );
}
