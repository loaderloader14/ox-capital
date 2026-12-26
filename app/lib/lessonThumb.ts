// A cover picture for a lesson: the one you set, else the YouTube thumbnail, else none.
export function lessonThumb(thumbnail_url: string | null, video_url: string | null): string | null {
  if (thumbnail_url && thumbnail_url.trim()) return thumbnail_url.trim();
  if (video_url) {
    const yt = video_url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
    if (yt) return "https://img.youtube.com/vi/" + yt[1] + "/hqdefault.jpg";
  }
  return null;
}
