function youtubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const m = u.pathname.match(/^\/(embed|shorts)\/([\w-]+)/);
      return m ? m[2] : null;
    }
  } catch { /* not a valid URL */ }
  return null;
}

export default function VideoPlayer({ file, url, title }) {
  if (file) {
    return (
      <video controls preload="metadata" className="w-100 rounded" aria-label={title}>
        <source src={file} />
        Your browser cannot play this video.
      </video>
    );
  }
  const id = url && youtubeId(url);
  if (id) {
    return (
      <div className="ratio ratio-16x9">
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={title} allowFullScreen loading="lazy" />
      </div>
    );
  }
  if (url) return <a href={url} target="_blank" rel="noopener noreferrer">Watch the video</a>;
  return <p className="text-muted small mb-0">Video coming soon.</p>;
}
