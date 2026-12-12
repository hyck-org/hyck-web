"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import type { CommunityVideo } from "@/types";

interface VideoPlayerModalProps {
  video: CommunityVideo | null;
  onClose: () => void;
}

export function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 bg-zinc-950 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-video w-full bg-black">
          <video
            src={video.video_url}
            poster={video.thumbnail_url}
            controls
            autoPlay
            playsInline
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {video.creator_name}{" "}
              {video.creator_handle && (
                <span className="text-zinc-500">· {video.creator_handle}</span>
              )}
            </p>
            <h3 className="mt-0.5 text-base font-semibold text-white">
              {video.title}
            </h3>
            {video.caption && (
              <p className="mt-1 text-sm text-zinc-400">{video.caption}</p>
            )}
          </div>

          {video.product_name && (
            <Link
              href="/shop"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              Shop {video.product_name}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
