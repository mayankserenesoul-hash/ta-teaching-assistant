"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AvatarPreview from "@/components/AvatarPreview";
import type { AvatarConfig } from "@/lib/avatar/data";
import { loadAvatar } from "@/lib/avatar/storage";

export default function AvatarPanel({ href }: { href: string }) {
  const [avatar, setAvatar] = useState<AvatarConfig | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAvatar(loadAvatar());
    setReady(true);
  }, []);

  return (
    <div className="glass flex items-center gap-5 rounded-3xl p-5">
      {avatar ? (
        <AvatarPreview config={avatar} size={72} />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-dashed border-white/25 text-2xl text-slate-500"
        >
          {ready ? "?" : ""}
        </div>
      )}
      <div className="min-w-0">
        <p className="font-display font-semibold text-white">
          {avatar ? "Your avatar" : "No avatar yet"}
        </p>
        <p className="text-sm text-slate-400">
          {avatar
            ? "Looking good! You can change it any time."
            : "Optional: create a learning buddy."}
        </p>
        <Link
          href={href}
          className="mt-1 inline-block text-sm font-semibold text-cyan-300 hover:underline"
        >
          {avatar ? "Customize →" : "Create avatar →"}
        </Link>
      </div>
    </div>
  );
}
