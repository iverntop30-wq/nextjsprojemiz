"use client";

import { createClient } from "@/lib/supabase/client";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export function LogoutButton({
  children = "Logout",
  ...buttonProps
}: ButtonProps & { children?: ReactNode }) {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <Button onClick={logout} {...buttonProps}>
      {children}
    </Button>
  );
}
