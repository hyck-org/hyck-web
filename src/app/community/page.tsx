"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { VideoPlayerModal } from "@/components/ui/VideoPlayerModal";
import { useCommunityVideos } from "@/hooks/use-store-queries";
import type { CommunityVideo } from "@/types";

export default function CommunityPage() {
  const { data: videos = [], isLoading } = useCommunityVideos();
  const [selectedVideo, setSelectedVideo] = useState<CommunityVideo | null>(
    null
  );

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-[32px] bg-[#0F0F0F] p-8 text-white sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-400">
            Real Reviews · Real Style
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Unboxed by HYCK Community
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
            Watch authentic unboxings, fit checks, and first impressions from
            the HYCK community across India.
          </p>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="aspect-[4/3] animate-pulse rounded-3xl bg-zinc-100"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="group overflow-hidden rounded-3xl border border-zinc-200 bg-white transition hover:shadow-xl"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedVideo(video)}
                    className="relative block aspect-[4/3] w-full overflow-hidden bg-zinc-900"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={video.thumbnail_url}
                      alt={video.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/60 bg-black/45 text-white backdrop-blur-md transition group-hover:scale-110 group-hover:bg-white group-hover:text-zinc-950">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                    </div>
                    <span className="absolute bottom-3 right-3 rounded-lg bg-black/75 px-2 py-0.5 text-xs font-semibold text-white">
                      {video.duration}
                    </span>
                  </button>

                  <div className="p-5">
                    <p className="text-xs font-semibold text-zinc-500">
                      {video.creator_name}{" "}
                      {video.creator_handle && (
                        <span className="font-normal text-zinc-400">
                          · {video.creator_handle}
                        </span>
                      )}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-zinc-950">
                      {video.title}
                    </h2>
                    {video.caption && (
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                        {video.caption}
                      </p>
                    )}
                    <Link
                      href="/shop"
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-zinc-950 hover:underline"
                    >
                      Shop Featured Essentials
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <VideoPlayerModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </StorefrontShell>
  );
}
