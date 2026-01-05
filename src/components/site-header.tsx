import Link from "next/link";

import { UserMenu } from "@/components/user-menu";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  user?: {
    name?: string | null;
    image?: string | null;
  };
};

const links = [
  { href: "/", label: "Explore" },
  { href: "/submit", label: "Submit", auth: true },
  { href: "/me", label: "My Prompts", auth: true },
];

export function SiteHeader({ user }: SiteHeaderProps) {
  return (
    <header className="border-b bg-card">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-semibold">
          Prompt Library
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          {links.map((link) => {
            if (link.auth && !user) {
              return null;
            }
            return (
              <Link key={link.href} href={link.href} className="text-muted-foreground hover:text-foreground">
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-4">
          {user && (
            <Link href="/submit" className={cn(buttonVariants({ size: "sm" }))}>
              Share a prompt
            </Link>
          )}
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}
