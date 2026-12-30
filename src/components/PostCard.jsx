import { useEffect, useRef, useState } from "react";
import MapView from "./MapView";

const LONG_POST_THRESHOLD = 120;

const REACTIONS = [
  { id: "like", emoji: "👍", label: "Thích" },
  { id: "love", emoji: "❤️", label: "Yêu thích" },
  { id: "haha", emoji: "😄", label: "Haha" },
  { id: "wow", emoji: "😮", label: "Wow" },
  { id: "sad", emoji: "😢", label: "Buồn" },
];

function sanitizeComment(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

function PostArtwork({ scene = "react-laptop" }) {
  const themes = {
    "react-laptop": {
      bg1: "#0f172a",
      bg2: "#1e293b",
      accent: "#38bdf8",
      accent2: "#6366f1",
      label: "React 19 · Vite",
      sub: "Component & Conditional Rendering",
    },
    "team-code": {
      bg1: "#1e1b4b",
      bg2: "#312e81",
      accent: "#a5b4fc",
      accent2: "#38bdf8",
      label: "Component Architecture",
      sub: "Tái sử dụng giao diện linh hoạt",
    },
    "coffee-code": {
      bg1: "#1c1917",
      bg2: "#292524",
      accent: "#fbbf24",
      accent2: "#38bdf8",
      label: "Props & One-Way Flow",
      sub: "Truyền dữ liệu từ cha xuống con",
    },
    "dual-monitor": {
      bg1: "#170f2e",
      bg2: "#2e1065",
      accent: "#c084fc",
      accent2: "#60a5fa",
      label: "Immutable React State",
      sub: "useState · filter() · map()",
    },
    "study-group": {
      bg1: "#0f2942",
      bg2: "#1e3a8a",
      accent: "#60a5fa",
      accent2: "#34d399",
      label: "Letters Social Mini 3.0",
      sub: "Lớp Ứng dụng Web · Thực hành",
    },
  };

  const t = themes[scene] || themes["react-laptop"];

  return (
    <div className="post-artwork" aria-hidden="true">
      <svg viewBox="0 0 640 280" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`bg-${scene}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={t.bg1} />
            <stop offset="100%" stopColor={t.bg2} />
          </linearGradient>
        </defs>
        <rect width="640" height="280" fill={`url(#bg-${scene})`} />
        <circle cx="540" cy="48" r="110" fill={t.accent2} opacity="0.16" />
        <circle cx="95" cy="245" r="95" fill={t.accent} opacity="0.14" />

        {/* Stylized laptop / IDE frame */}
        <rect
          x="130"
          y="46"
          width="380"
          height="188"
          rx="14"
          fill="#0b1120"
          stroke={t.accent}
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <circle cx="152" cy="64" r="4.5" fill="#f87171" />
        <circle cx="167" cy="64" r="4.5" fill="#fbbf24" />
        <circle cx="182" cy="64" r="4.5" fill="#34d399" />

        {/* Atom / code accent */}
        <g transform="translate(215, 146)" stroke={t.accent} strokeWidth="2.2" fill="none">
          <circle cx="0" cy="0" r="6" fill={t.accent} stroke="none" />
          <ellipse cx="0" cy="0" rx="34" ry="13" />
          <ellipse cx="0" cy="0" rx="34" ry="13" transform="rotate(60)" />
          <ellipse cx="0" cy="0" rx="34" ry="13" transform="rotate(120)" />
        </g>

        {/* Code bars */}
        <rect x="275" y="108" width="160" height="10" rx="5" fill={t.accent} opacity="0.85" />
        <rect x="275" y="130" width="195" height="8" rx="4" fill="#e2e8f0" opacity="0.45" />
        <rect x="275" y="148" width="140" height="8" rx="4" fill={t.accent2} opacity="0.7" />
        <rect x="275" y="166" width="175" height="8" rx="4" fill="#94a3b8" opacity="0.4" />
        <rect x="275" y="186" width="96" height="20" rx="10" fill={t.accent} opacity="0.22" />
        <text
          x="320"
          y="258"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="13"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
          opacity="0.85"
        >
          {t.label} — {t.sub}
        </text>
      </svg>
    </div>
  );
}

function PostCard({
  post,
  onLike,
  onReact,
  onToggleSave,
  onAddComment,
  onDeleteComment,
}) {
  console.log("Render PostCard:", post.id);

  const commentsList = Array.isArray(post.comments) ? post.comments : [];
  const [expanded, setExpanded] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [showComments, setShowComments] = useState(commentsList.length > 0);
  const [showInteractiveMap, setShowInteractiveMap] = useState(false);
  const [staticMapFailed, setStaticMapFailed] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");

  const likeWrapRef = useRef(null);
  const hideTimerRef = useRef(null);
  const lastPointerTypeRef = useRef("mouse");

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showReactions) return undefined;
    function handleOutsidePointer(e) {
      if (likeWrapRef.current && !likeWrapRef.current.contains(e.target)) {
        setShowReactions(false);
      }
    }
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [showReactions]);

  function clearHideTimer() {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }

  function scheduleHide() {
    clearHideTimer();
    hideTimerRef.current = window.setTimeout(() => {
      setShowReactions(false);
    }, 200);
  }

  function handlePointerEnter(e) {
    if (e.pointerType === "mouse") {
      clearHideTimer();
      setShowReactions(true);
    }
  }

  function handlePointerLeave(e) {
    if (e.pointerType === "mouse") {
      scheduleHide();
    }
  }

  function handleLikeClick() {
    // Trên thiết bị cảm ứng (mobile): chạm lần đầu mở popup chọn cảm xúc; chạm lại để thích/bỏ thích
    if (lastPointerTypeRef.current !== "mouse") {
      if (!showReactions) {
        setShowReactions(true);
        return;
      }
      onLike(post.id);
      setShowReactions(false);
      return;
    }

    // Trên PC: click trực tiếp để thích/bỏ thích (hover sẽ hiện popup chọn cảm xúc)
    clearHideTimer();
    onLike(post.id);
    setShowReactions(false);
  }

  function handleReactionSelect(reactionId) {
    clearHideTimer();
    if (isLiked && post.reaction === reactionId) {
      onLike(post.id);
    } else {
      onReact?.(post.id, reactionId);
    }
    setShowReactions(false);
  }

  const isLiked = Boolean(post.liked);
  const isSaved = Boolean(post.saved);
  const isLongPost = post.content.length > LONG_POST_THRESHOLD;
  const activeReaction =
    REACTIONS.find((r) => r.id === post.reaction) || REACTIONS[0];

  const displayedContent =
    expanded || !isLongPost
      ? post.content
      : post.content.slice(0, LONG_POST_THRESHOLD) + "...";

  const mapToken = import.meta.env.VITE_MAPBOX_TOKEN?.trim() || "";
  const hasMapToken =
    Boolean(mapToken) && !mapToken.includes("DAN_TOKEN_PUBLIC_CUA_BAN");
  const staticMapUrl =
    post.location && hasMapToken
      ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-s+e63946(${post.location.lng},${post.location.lat})/${post.location.lng},${post.location.lat},13,0/640x240@2x?access_token=${mapToken}`
      : "";

  function handleCommentSubmit(e) {
    e.preventDefault();
    const cleanText = sanitizeComment(commentText);

    if (!cleanText) {
      setCommentError("Vui lòng nhập nội dung bình luận.");
      return;
    }

    onAddComment?.(post.id, {
      author: "Nguyễn Khánh",
      text: cleanText,
    });

    setCommentText("");
    setCommentError("");
    setShowComments(true);
  }

  return (
    <article className="post-card">
      <div className="post-card-head">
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

        <div className="post-head-info">
          <div className="post-head-row">
            <strong className="post-author">{post.author}</strong>
            {post.topic && <span className="topic-badge">{post.topic}</span>}
          </div>
          <span className="post-time">{post.time}</span>
        </div>
      </div>

      <p className="post-content">{displayedContent}</p>

      {isLongPost && (
        <button
          type="button"
          className="expand-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      {post.location && (
        <div className="post-map-card">
          <div className="post-map-card-head">
            <div className="post-map-label">
              <span aria-hidden="true">📍</span>
              <div>
                <strong>
                  {post.location.placeName || "Có vị trí đính kèm"}
                </strong>
                <span>
                  {post.location.lat.toFixed(5)}, {post.location.lng.toFixed(5)}
                </span>
              </div>
            </div>
            <button
              type="button"
              className={`post-map-toggle ${showInteractiveMap ? "is-open" : ""}`}
              onClick={() => setShowInteractiveMap((v) => !v)}
            >
              {showInteractiveMap ? "Thu gọn bản đồ" : "Bản đồ tương tác"}
            </button>
          </div>

          {showInteractiveMap ? (
            <MapView
              readOnly
              compact
              showGeocoder={false}
              initialCenter={[post.location.lng, post.location.lat]}
              initialZoom={14}
            />
          ) : (
            staticMapUrl &&
            !staticMapFailed && (
              <button
                type="button"
                className="post-static-map-btn"
                onClick={() => setShowInteractiveMap(true)}
                title="Nhấn để mở bản đồ Mapbox tương tác"
              >
                <img
                  src={staticMapUrl}
                  alt={`Bản đồ vị trí bài viết của ${post.author}`}
                  loading="lazy"
                  onError={() => setStaticMapFailed(true)}
                />
                <span className="post-static-map-hint">
                  Nhấn để phóng to / tương tác bản đồ
                </span>
              </button>
            )
          )}
        </div>
      )}

      {post.image ? (
        <div className="post-photo-wrap">
          <img
            className="post-photo"
            src={post.image}
            alt={`Hình ảnh bài viết của ${post.author}`}
          />
        </div>
      ) : (
        !post.location && <PostArtwork scene={post.scene} />
      )}

      <div className="post-actions-row">
        <div className="post-actions-left">
          {/* #4 & #5: Nút Thích có popup cảm xúc khi hover (PC) hoặc chạm (mobile) */}
          <div
            ref={likeWrapRef}
            className="like-popup-wrap"
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
          >
            {showReactions && (
              <div
                className="reaction-popup"
                role="menu"
                aria-label="Chọn cảm xúc"
              >
                {REACTIONS.map((item) => {
                  const selected = isLiked && post.reaction === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      className={`reaction-chip ${selected ? "is-selected" : ""}`}
                      onClick={() => handleReactionSelect(item.id)}
                      title={item.label}
                    >
                      <span className="reaction-emoji" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="reaction-label">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              className={`like-pill-btn ${isLiked ? "is-liked" : ""}`}
              onPointerDown={(e) => {
                lastPointerTypeRef.current = e.pointerType || "mouse";
              }}
              onClick={handleLikeClick}
              aria-pressed={isLiked}
              aria-haspopup="menu"
              aria-expanded={showReactions}
              title={
                isLiked
                  ? "Rê chuột để đổi cảm xúc · Nhấn để bỏ thích"
                  : "Rê chuột để chọn cảm xúc · Nhấn để thích"
              }
            >
              <span aria-hidden="true">
                {isLiked ? activeReaction.emoji : "♡"}
              </span>
              <span>
                {isLiked
                  ? post.reaction === "love" || !post.reaction
                    ? "Đã thích"
                    : activeReaction.label
                  : "Thích"}{" "}
                ({post.likes})
              </span>
            </button>
          </div>

          {/* #7: Nút mở bình luận */}
          <button
            type="button"
            className={`text-action-btn ${showComments ? "is-active" : ""}`}
            onClick={() => setShowComments((v) => !v)}
            aria-expanded={showComments}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 20c4.97 0 9-3.58 9-8s-4.03-8-9-8-9 3.58-9 8c0 2.02.84 3.87 2.22 5.28L4 21l3.9-.98C9.18 19.68 10.56 20 12 20Z"
              />
            </svg>
            <span>Bình luận {commentsList.length}</span>
          </button>

          <button type="button" className="text-action-btn" title="Chia sẻ">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"
              />
            </svg>
            <span>Chia sẻ</span>
          </button>
        </div>

        {/* #6: Nút lưu bài (Bookmark) */}
        <button
          type="button"
          className={`bookmark-btn ${isSaved ? "is-saved" : ""}`}
          onClick={() => onToggleSave?.(post.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
          title={isSaved ? "Đã lưu bài viết" : "Lưu bài viết"}
        >
          <svg
            viewBox="0 0 24 24"
            fill={isSaved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.9"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5v16.3a.5.5 0 0 1-.8.4L12 17.5l-5.2 3.7a.5.5 0 0 1-.8-.4V4.5Z"
            />
          </svg>
        </button>
      </div>

      {/* #7: Bình luận trực tiếp (Thêm và Xóa bình luận) */}
      {showComments && (
        <div className="comments-section">
          {commentsList.length > 0 && (
            <ul className="comments-list">
              {commentsList.map((comment) => (
                <li key={comment.id} className="comment-row">
                  <div className="comment-body">
                    <strong>{comment.author}</strong>
                    <p>{comment.text}</p>
                  </div>
                  <button
                    type="button"
                    className="delete-comment-btn"
                    onClick={() => onDeleteComment?.(post.id, comment.id)}
                    aria-label="Xóa bình luận"
                    title="Xóa bình luận"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                      />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={handleCommentSubmit}
            className="comment-inline-form"
            noValidate
          >
            <input
              type="text"
              placeholder="Viết bình luận..."
              value={commentText}
              className={commentError ? "is-invalid" : ""}
              onChange={(e) => {
                setCommentText(e.target.value);
                if (commentError) setCommentError("");
              }}
              aria-label="Viết bình luận"
            />
            <button
              type="submit"
              className="comment-send-btn"
              aria-label="Gửi bình luận"
              title="Gửi bình luận"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"
                />
              </svg>
            </button>
          </form>
          {commentError && (
            <small className="error-text">{commentError}</small>
          )}
        </div>
      )}
    </article>
  );
}

export default PostCard;
