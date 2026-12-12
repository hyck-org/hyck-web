"use client";

import React, { useState } from "react";
import { Loader2, Play, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDeleteModal } from "@/components/ui/ConfirmDeleteModal";
import { MediaUploader, type UploadedMedia } from "@/components/ui/MediaUploader";
import { VideoPlayerModal } from "@/components/ui/VideoPlayerModal";
import {
  useCommunityVideos,
  useCreateCommunityVideo,
  useDeleteCommunityVideo,
} from "@/hooks/use-store-queries";
import type { CommunityVideo } from "@/types";

export default function AdminCommunityPage() {
  const { data: videos = [], isLoading } = useCommunityVideos(true);
  const createVideo = useCreateCommunityVideo();
  const deleteVideo = useDeleteCommunityVideo();

  const [modalOpen, setModalOpen] = useState(false);
  const [previewVideo, setPreviewVideo] = useState<CommunityVideo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CommunityVideo | null>(null);

  const [title, setTitle] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [creatorHandle, setCreatorHandle] = useState("");
  const [duration, setDuration] = useState("0:35");
  const [caption, setCaption] = useState("");
  const [videoMedia, setVideoMedia] = useState<UploadedMedia | null>(null);
  const [thumbMedia, setThumbMedia] = useState<UploadedMedia | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !creatorName.trim() || !videoMedia?.url || !thumbMedia?.url) {
      toast.error("Please provide title, creator, video file, and thumbnail");
      return;
    }

    try {
      await createVideo.mutateAsync({
        title: title.trim(),
        creator_name: creatorName.trim(),
        creator_handle: creatorHandle.trim(),
        duration: duration.trim() || "0:35",
        caption: caption.trim(),
        video_url: videoMedia.url,
        video_public_id: videoMedia.public_id || null,
        thumbnail_url: thumbMedia.url,
        thumbnail_public_id: thumbMedia.public_id || null,
        is_active: true,
        sort_order: videos.length + 1,
      });
      setModalOpen(false);
      setTitle("");
      setCreatorName("");
      setCreatorHandle("");
      setCaption("");
      setVideoMedia(null);
      setThumbMedia(null);
    } catch {
      // Handled by hook toast
    }
  };

  return (
    <AdminShell
      title="Community Videos"
      subtitle="Upload & manage 'Unboxed by HYCK Community' reels stored in Cloudinary."
      action={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" />
          Upload Video
        </button>
      }
    >
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <div
              key={video.id}
              className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xs"
            >
              <button
                type="button"
                onClick={() => setPreviewVideo(video)}
                className="group relative block aspect-[4/3] w-full bg-zinc-950"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={video.thumbnail_url}
                  alt={video.title}
                  className="h-full w-full object-cover opacity-90 transition group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
                <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/75 px-2 py-0.5 text-xs font-semibold text-white">
                  {video.duration}
                </span>
              </button>
              <div className="flex items-center justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-zinc-950">
                    {video.title}
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    {video.creator_name} {video.creator_handle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(video)}
                  aria-label="Delete video"
                  className="rounded-xl p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <h2 className="text-lg font-bold text-zinc-950">
                Add Community Unboxing Video
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                  Video Title *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="HYCK Core Tee Unboxing"
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Creator Name *
                  </label>
                  <input
                    required
                    value={creatorName}
                    onChange={(e) => setCreatorName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Handle
                  </label>
                  <input
                    value={creatorHandle}
                    onChange={(e) => setCreatorHandle(e.target.value)}
                    placeholder="@aarav.fits"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Duration
                  </label>
                  <input
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="0:42"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                  Caption
                </label>
                <input
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Short review quote..."
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <MediaUploader
                  label="Video File (Cloudinary) *"
                  folder="hyck/community-videos"
                  accept="video"
                  value={videoMedia}
                  onChange={setVideoMedia}
                />
                <MediaUploader
                  label="Thumbnail Image (Cloudinary) *"
                  folder="hyck/community-thumbs"
                  accept="image"
                  value={thumbMedia}
                  onChange={setThumbMedia}
                />
              </div>

              <div className="flex justify-end gap-2.5 border-t border-zinc-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createVideo.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
                >
                  {createVideo.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Publish Video
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <VideoPlayerModal
        video={previewVideo}
        onClose={() => setPreviewVideo(null)}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Community Video"
        itemName={deleteTarget?.title}
        description="This removes the video and deletes its media assets from Cloudinary."
        isLoading={deleteVideo.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteVideo.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </AdminShell>
  );
}
