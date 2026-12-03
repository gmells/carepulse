"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { verifyAdminPasskey } from "@/lib/actions/admin.actions";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./ui/input-otp";

// The passkey is checked on the server, which sets an httpOnly cookie;
// nothing secret is stored in the browser.
export const PasskeyModal = () => {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(true);
  const [passkey, setPasskey] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const closeModal = () => {
    setOpen(false);
    router.push("/");
  };

  const validatePasskey = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setChecking(true);
    setError("");
    const result = await verifyAdminPasskey(passkey);
    if ("ok" in result) {
      setOpen(false);
      router.push("/admin");
      if (path === "/admin") router.refresh();
    } else {
      setError(result.error);
    }
    setChecking(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && closeModal()}>
      <DialogContent className="shad-alert-dialog" hideClose>
        <DialogHeader>
          <DialogTitle className="flex items-start justify-between">
            Admin Access Verification
            <Image
              src="/assets/icons/close.svg"
              alt="close"
              width={20}
              height={20}
              onClick={closeModal}
              className="cursor-pointer"
            />
          </DialogTitle>
          <DialogDescription>To access the admin page, please enter the passkey.</DialogDescription>
        </DialogHeader>
        <div>
          <InputOTP maxLength={6} value={passkey} onChange={setPasskey}>
            <InputOTPGroup className="shad-otp">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <InputOTPSlot key={i} className="shad-otp-slot" index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {error && <p className="shad-error text-14-regular mt-4 flex justify-center">{error}</p>}
        </div>
        <Button
          onClick={validatePasskey}
          disabled={passkey.length < 6 || checking}
          className="shad-primary-btn w-full"
        >
          Enter Admin Passkey
        </Button>
      </DialogContent>
    </Dialog>
  );
};
