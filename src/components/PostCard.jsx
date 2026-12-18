function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SceneIllustration({ scene = "peaks", compact = false }) {
  const palettes = {
    peaks: { bg: "#edf2fb", back: "#d6e0f5", front: "#c3d2f0", sun: "#cfd9ef" },
    hills: { bg: "#eef1fc", back: "#dcd7fa", front: "#c7c3f4", sun: "#d5d3f7" },
    sunset: { bg: "#edf4fb", back: "#d3e4f7", front: "#bcd4f2", sun: "#c9ddf5" },
    valley: { bg: "#f1effd", back: "#dfd8fb", front: "#ccc2f6", sun: "#d9d2fa" },
  };

  const c = palettes[scene] || palettes.peaks;

  return (
    <div className={compact ? "post-thumb" : "post-media"} aria-hidden="true">
      <svg
        viewBox={compact ? "0 0 80 64" : "0 0 320 128"}
        preserveAspectRatio="none"
      >
        <rect width="100%" height="100%" fill={c.bg} />
        {compact ? (
          <>
            <circle cx="54" cy="20" r="6" fill={c.sun} />
            <path d="M0 54 L26 28 L48 48 L62 34 L80 54 L80 64 L0 64 Z" fill={c.back} />
            <path d="M0 64 L32 36 L60 64 Z" fill={c.front} />
          </>
        ) : (
          <>
            <circle cx="186" cy="36" r="11" fill={c.sun} />
            <path
              d="M0 112 L78 52 L148 98 L226 42 L320 104 L320 128 L0 128 Z"
              fill={c.back}
            />
            <path
              d="M0 128 L98 62 L178 118 L244 74 L320 128 Z"
              fill={c.front}
            />
          </>
        )}
      </svg>
    </div>
  );
}

function PostCard({ post, onLike }) {
  console.log("Render PostCard:", post.id);
  const isCompact = post.variant === "compact";

  return (
    <article className={`post-card ${isCompact ? "is-compact" : ""}`}>
      <div className="post-card-top">
        <div className="post-meta">
          <div className="post-author-group">
            <span
              className="post-avatar"
              style={{
                backgroundColor: post.avatarBg || "#dbeafe",
                color: post.avatarColor || "#1d4ed8",
              }}
              aria-hidden="true"
            >
              {post.initials || getInitials(post.author)}
            </span>
            <div className="post-author-info">
              <div className="post-author-row">
                <strong>{post.author}</strong>
                {post.topic && (
                  <span className="topic-badge">{post.topic}</span>
                )}
              </div>
              <span>{post.time} · Hôm nay</span>
            </div>
          </div>

          <span className="post-more" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>

        {isCompact ? (
          <div className="post-compact-body">
            <SceneIllustration scene={post.scene} compact />
            <p className="post-content">{post.content}</p>
          </div>
        ) : (
          <>
            <SceneIllustration scene={post.scene} />
            <p className="post-content">{post.content}</p>
          </>
        )}
      </div>

      <div className="post-actions">
        <button
          type="button"
          className="action-like"
          onClick={() => onLike(post.id)}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M2 10.5A1.5 1.5 0 0 1 3.5 9H6v11H3.5A1.5 1.5 0 0 1 2 18.5v-8Zm6-1.4 3.4-5.7A1.6 1.6 0 0 1 14 4.2V8h5.2a2 2 0 0 1 2 2.4l-1.3 7.3A2.5 2.5 0 0 1 17.4 20H8V9.1Z" />
          </svg>
          <span>{post.likes} lượt thích</span>
        </button>

        <div className="action-comment" title="Bình luận">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8A2.5 2.5 0 0 1 17.5 16H11l-4.2 3.2A.75.75 0 0 1 5.6 18.6V16H6.5A2.5 2.5 0 0 1 4 13.5v-8Z" />
          </svg>
          <span>{post.comments ?? 0}</span>
        </div>

        <button
          type="button"
          className="action-share"
          aria-label={`Chia sẻ bài viết của ${post.author}`}
          title="Chia sẻ"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 5l7 7-7 7M21 12H10a6 6 0 0 0-6 6v1"
            />
          </svg>
        </button>
      </div>
    </article>
  );
}

export default PostCard;
