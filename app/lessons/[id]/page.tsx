"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import VaultGate from "@/app/components/VaultGate";
import { supabase } from "@/app/lib/supabase";

type Lesson = { id: string; title: string; summary: string | null; content: string | null; video_url: string | null; file_url: string | null; thumbnail_url: string | null };

// Turns a YouTube or Vimeo link into an embeddable address. Anything else is shown as a link.
function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (yt) return "https://www.youtube.com/embed/" + yt[1];
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return "https://player.vimeo.com/video/" + vm[1];
  return null;
}

function One({ id }: { id: string }) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  useEffect(() => {
    supabase
      .from("lessons")
      .select("id,title,summary,content,video_url,file_url,thumbnail_url")
      .eq("id", id)
      .eq("published", true)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setLesson(data as Lesson);
          setState("ok");
        } else setState("missing");
      });
  }, [id]);

  if (state === "loading") return <p className="px-6 py-16 text-center text-[#b9a778]">Loading...</p>;
  if (state === "missing" || !lesson) return <p className="px-6 py-16 text-center">This lesson could not be found.</p>;
  const embed = lesson.video_url ? embedUrl(lesson.video_url) : null;

  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <Link href="/lessons" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; All lessons</Link>
      <h1 className="font-display gold-text mt-4 text-4xl font-semibold">{lesson.title}</h1>
      <div className="rule mt-6 !mx-0" aria-hidden="true" />
      {lesson.thumbnail_url && !embed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={lesson.thumbnail_url} alt="" width={640} height={860} className="mx-auto mt-6 h-auto w-[min(300px,70vw)] rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,.6)]" />
      )}
      {embed && (
        <div className="mt-6 aspect-video overflow-hidden rounded-xl border border-[#d8b259]/30">
          <iframe src={embed} className="h-full w-full" allow="fullscreen; picture-in-picture" allowFullScreen title={lesson.title} />
        </div>
      )}
      {!embed && lesson.video_url && (
        <p className="mt-6">
          <a href={lesson.video_url} target="_blank" rel="noopener noreferrer" className="text-[#f4de9c] underline-offset-4 hover:underline">Watch the video</a>
        </p>
      )}
      {lesson.file_url && (
        <p className="mt-6">
          {lesson.file_url.startsWith("/books/") ? (
            <Link href={"/read?file=" + encodeURIComponent(lesson.file_url) + "&title=" + encodeURIComponent(lesson.title)} className="btn btn-gold">Open the guide</Link>
          ) : (
            <a href={lesson.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-gold">Open the guide</a>
          )}
        </p>
      )}
      {!lesson.content && !lesson.video_url && !lesson.file_url && (
        <p className="mt-6 rounded-xl border border-[#d8b259]/30 p-5 text-[#b9a778]">The content for this guide is being added. Please check back soon.</p>
      )}
      {lesson.content && <div className="mt-6 whitespace-pre-wrap text-base leading-8">{lesson.content}</div>}
    </main>
  );
}

export default function LessonPage() {
  const params = useParams<{ id: string }>();
  return <VaultGate>{() => <One id={String(params.id)} />}</VaultGate>;
}
