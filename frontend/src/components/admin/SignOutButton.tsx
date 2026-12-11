"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { LogOutIcon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import type { Locale } from "@/i18n/config";
import { adminPaths } from "@/lib/site";
import { useLogoutMutation } from "@/store/auth/authApi";

/** Sign out → back to sign-in. `compact` = icon button (sidebar footer). */
export function SignOutButton({ locale, label, compact = false }: { locale: Locale; label: string; compact?: boolean }) {
  const router = useRouter();
  const [logout, { isLoading }] = useLogoutMutation();
  const onClick = async () => {
    await logout();
    router.replace(adminPaths.signIn(locale));
  };
  if (compact) {
    return (
      <IconButton label={label} onClick={onClick} disabled={isLoading}>
        {isLoading ? <Spinner /> : <LogOutIcon size={18} />}
      </IconButton>
    );
  }
  return (
    <Button variant="secondary" size="md" disabled={isLoading} icon={isLoading ? <Spinner /> : undefined} onClick={onClick}>
      {label}
    </Button>
  );
}
