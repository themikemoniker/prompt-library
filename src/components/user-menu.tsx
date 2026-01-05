"use client";

import { signIn, signOut } from "next-auth/react";
import { useTransition } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

type UserMenuProps = {
  user?: {
    name?: string | null;
    image?: string | null;
  };
};

export function UserMenu({ user }: UserMenuProps) {
  const [pending, startTransition] = useTransition();

  if (!user) {
    return (
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          startTransition(() => {
            void signIn("github");
          });
        }}
        disabled={pending}
      >
        Sign in
      </Button>
    );
  }

  const initials = user.name?.slice(0, 2).toUpperCase() ?? "U";

  return (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src={user.image ?? ""} alt={user.name ?? ""} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          startTransition(() => {
            void signOut();
          });
        }}
        disabled={pending}
      >
        Sign out
      </Button>
    </div>
  );
}
