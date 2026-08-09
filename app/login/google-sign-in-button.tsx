"use client";

import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function GoogleSignInButton() {
  return (
    <Button
      className="w-full"
      onClick={() =>
        signIn.social({
          provider: "google",
          callbackURL: "/dashboard",
          errorCallbackURL: "/login",
        })
      }
    >
      Continue with Google
    </Button>
  );
}
