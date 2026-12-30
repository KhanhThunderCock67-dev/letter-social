import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import TrendingSidebar from "./components/TrendingSidebar";
import Footer from "./components/Footer";
import ChristmasEffects from "./components/ChristmasEffects";
import { TOPICS, initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

const STORAGE_KEY = "letters-social-posts-v4";

const LEFT_NAV_ITEMS = [
  {
    id: "feed",
    label: "Bảng tin",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 10.5 12 3l9 7.5M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"
        />
      </svg>
    ),
  },
  {
    id: "explore",
    label: "Khám phá",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinejoin="round" d="m15.5 8.5-2.1 5-5 2.1 2.1-5 5-2.1Z" />
      </svg>
    ),
  },
  {
    id: "saved",
    label: "Đã lưu",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5v16.3a.5.5 0 0 1-.8.4L12 17.5l-5.2 3.7a.5.5 0 0 1-.8-.4V4.5Z"
        />
      </svg>
    ),
  },
  {
    id: "profile",
    label: "Cá nhân",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="8.5" r="3.5" />
        <path strokeLinecap="round" d="M5.5 19.5c1.2-3.2 3.8-4.8 6.5-4.8s5.3 1.6 6.5 4.8" />
      </svg>
    ),
  },
  {
    id: "notifications",
    label: "Thông báo",
    badge: 3,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 17H5.5a1 1 0 0 1-.8-1.6l1.3-1.8V10a6 6 0 1 1 12 0v3.6l1.3 1.8a1 1 0 0 1-.8 1.6H15Zm-5 0a2 2 0 1 0 4 0"
        />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Cài đặt",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        />
      </svg>
    ),
  },
];

const NEW_POST_SCENES = [
  "react-laptop",
  "team-code",
  "coffee-code",
  "dual-monitor",
  "study-group",
];

function getCurrentTime() {
  return new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function loadSavedPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialPosts;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialPosts;
  } catch {
    return initialPosts;
  }
}

function mergeApiPosts(current, apiPosts) {
  const existingIds = new Set(current.map((p) => p.id));
  const freshApiPosts = apiPosts.filter((p) => !existingIds.has(p.id));
  return [...current, ...freshApiPosts];
}

function App() {
  const [posts, setPosts] = useState(loadSavedPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [activeNav, setActiveNav] = useState("feed");
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState("light");
  const [christmasMode, setChristmasMode] = useState(true);

  // Buổi 8: State kết nối REST API (GET, POST, Reload riêng)
  const [loading, setLoading] = useState(true);
  const [reloadingApi, setReloadingApi] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  // Buổi 9: State Bản đồ Mapbox & gắn vị trí vào bài đăng
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);
  console.log("Render App");

  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => mergeApiPosts(current, apiPosts));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Không tải được bài viết");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadPosts();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch (error) {
      console.warn("Không thể lưu vào localStorage:", error);
    }
  }, [posts]);

  useEffect(() => {
    document.title = `Letters Social Mini - ${posts.length} bài viết`;
  }, [posts.length]);

  // Buổi 8 (Bài 7A): Tải lại từ API có loading riêng và chống trùng id
  async function handleReloadApi() {
    try {
      setReloadingApi(true);
      setError("");
      const apiPosts = await getPosts();
      setPosts((current) => mergeApiPosts(current, apiPosts));
    } catch (err) {
      setError(err.message || "Không tải được bài viết");
    } finally {
      setReloadingApi(false);
    }
  }

  // Buổi 8 (Bài 2 & 7B): Gửi POST JSON, chỉ reset & đóng Form khi gửi thành công
  async function handleAddPost(newPostData) {
    try {
      setSending(true);
      setSendError("");
      await sendPost(newPostData);
      const localPost = {
        id: `local-${Date.now()}`,
        author: newPostData.author,
        topic: newPostData.topic,
        time: `${getCurrentTime()} · Vừa đăng`,
        content: newPostData.content,
        image: newPostData.image || "",
        location: newPostData.location || attachedLocation || null,
        likes: 0,
        liked: false,
        reaction: "like",
        saved: false,
        comments: [],
        scene: NEW_POST_SCENES[posts.length % NEW_POST_SCENES.length],
      };

      setPosts((current) => [localPost, ...current]);
      setAttachedLocation(null);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setActiveNav("feed");
      return true;
    } catch (err) {
      setSendError(err.message || "Gửi bài viết thất bại");
      return false;
    } finally {
      setSending(false);
    }
  }

  // #4: Thích và bỏ thích
  function handleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: Math.max(0, post.likes + (post.liked ? -1 : 1)),
              reaction: !post.liked ? post.reaction || "love" : post.reaction,
            }
          : post
      )
    );
  }

  // #5: Đổi cảm xúc (nếu đã thích thì giữ nguyên tổng lượt)
  function handleReact(id, reactionId) {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== id) return post;
        return {
          ...post,
          liked: true,
          reaction: reactionId,
          likes: post.liked ? post.likes : post.likes + 1,
        };
      })
    );
  }

  // #6: Lưu / Bỏ lưu bài viết
  function handleToggleSave(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id ? { ...post, saved: !post.saved } : post
      )
    );
  }

  // #7: Thêm & xóa bình luận
  function handleAddComment(postId, commentData) {
    const newComment = {
      id: Date.now(),
      author: commentData.author,
      text: commentData.text,
      time: getCurrentTime(),
    };

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const currentComments = Array.isArray(post.comments)
          ? post.comments
          : [];
        return {
          ...post,
          comments: [...currentComments, newComment],
        };
      })
    );
  }

  function handleDeleteComment(postId, commentId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const currentComments = Array.isArray(post.comments)
          ? post.comments
          : [];
        return {
          ...post,
          comments: currentComments.filter((c) => c.id !== commentId),
        };
      })
    );
  }

  function handleClearFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearch("");
    if (activeNav === "saved") setActiveNav("feed");
  }

  function handleResetPosts() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Bỏ qua nếu bị chặn
    }
    setPosts(initialPosts);
    setActiveNav("feed");
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearch("");
  }

  const savedCount = posts.filter((p) => p.saved).length;
  const apiCount = posts.filter((p) => String(p.id).startsWith("api-")).length;
  const localCount = posts.length - apiCount;
  const savedOnly = activeNav === "saved";

  const keyword = search.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => {
    const matchTopic =
      selectedTopic === "Tất cả" || post.topic === selectedTopic;
    const matchLiked = !likedOnly || post.liked;
    const matchSaved = !savedOnly || post.saved;
    const matchSearch =
      !keyword ||
      post.author.toLowerCase().includes(keyword) ||
      post.content.toLowerCase().includes(keyword) ||
      (post.topic && post.topic.toLowerCase().includes(keyword));
    return matchTopic && matchLiked && matchSaved && matchSearch;
  });

  const hasActiveFilter =
    selectedTopic !== "Tất cả" || likedOnly || savedOnly || Boolean(keyword);

  return (
    <div className={`app-wrapper ${christmasMode ? "is-christmas" : ""}`}>
      {christmasMode && <ChristmasEffects />}

      {/* Thanh Header trên cùng */}
      <Header
        search={search}
        onSearchChange={setSearch}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        christmasMode={christmasMode}
        onToggleChristmas={() => setChristmasMode((v) => !v)}
        onGoHome={() => {
          setActiveNav("feed");
          setShowFeed(true);
        }}
      />

      {/* Bố cục 3 cột nổi: Trái (Navbar) | Giữa (Banner + Bài viết + Footer) | Phải (Nổi bật + Chủ đề + Điểm nổi bật) */}
      <div className="three-col-grid">
        {/* Cột trái */}
        <aside className="left-column" aria-label="Điều hướng chính">
          <nav className="left-nav-card">
            {LEFT_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              const badgeValue =
                item.id === "saved" && savedCount > 0 ? savedCount : item.badge;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`left-nav-item ${isActive ? "is-active" : ""}`}
                  onClick={() => {
                    setActiveNav(item.id);
                    setShowFeed(true);
                  }}
                >
                  <span className="left-nav-icon">{item.icon}</span>
                  <span className="left-nav-label">{item.label}</span>
                  {badgeValue ? (
                    <span className="left-nav-badge">{badgeValue}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Cột giữa */}
        <main className="center-column">
          {/* Banner Hero gradient + #1 Tạo bài viết */}
          <section className="hero-banner">
            <div className="hero-banner-copy">
              <span className="hero-kicker">
                {christmasMode
                  ? "🎄 GIÁNG SINH AN LÀNH · LỚP ỨNG DỤNG WEB"
                  : "LỚP ỨNG DỤNG WEB"}
              </span>
              <h1>
                Letters Social Mini {christmasMode && <span aria-hidden="true">❄️</span>}
              </h1>
            </div>

            <button
              type="button"
              className={`hero-create-btn ${showForm ? "is-open" : ""}`}
              onClick={() => setShowForm((v) => !v)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                {showForm ? (
                  <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                ) : (
                  <>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 20h9" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"
                    />
                  </>
                )}
              </svg>
              <span>{showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}</span>
            </button>
          </section>

          {/* Form đăng bài ẩn/hiện (#1) + Trạng thái POST Buổi 8 */}
          {showForm && (
            <div className="form-status-stack">
              {sending && (
                <p className="api-banner is-loading" role="status">
                  Đang gửi bài viết...
                </p>
              )}
              {sendError && (
                <p className="api-banner is-error" role="alert">
                  {sendError}
                </p>
              )}
              <CreatePostForm
                onAddPost={handleAddPost}
                sending={sending}
                location={attachedLocation}
                onLocationChange={setAttachedLocation}
              />
            </div>
          )}

          {/* Thanh tiêu đề Bảng tin & Bộ lọc (#2 & #3) */}
          <div className="feed-controls-wrap">
            <div className="feed-title-row">
              <div className="feed-title-left">
                <h2>{savedOnly ? "Bài viết đã lưu" : "Bảng tin"}</h2>
                {posts.length > 0 && (
                  <span className="source-count-pill">
                    Cục bộ: {localCount}
                    {apiCount > 0 && ` · API: ${apiCount}`}
                  </span>
                )}
              </div>

              <div className="feed-title-actions">
                <button
                  type="button"
                  className="reload-api-btn"
                  onClick={handleReloadApi}
                  disabled={loading || reloadingApi}
                >
                  {reloadingApi ? "Đang tải lại..." : "Tải lại từ API"}
                </button>
                <button
                  type="button"
                  className="toggle-feed-link"
                  onClick={() => setShowFeed((prev) => !prev)}
                >
                  {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
                </button>
              </div>
            </div>

            <div className="feed-filter-row">
              <div className="feed-filter-left">
                <select
                  id="topic-filter"
                  aria-label="Lọc theo chủ đề"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                >
                  <option value="Tất cả">Tất cả chủ đề</option>
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>

                <label className="liked-checkbox">
                  <input
                    type="checkbox"
                    checked={likedOnly}
                    onChange={(e) => setLikedOnly(e.target.checked)}
                  />
                  <span>Chỉ xem bài đã thích</span>
                </label>

                {hasActiveFilter && (
                  <button
                    type="button"
                    className="clear-filter-btn"
                    onClick={handleClearFilters}
                  >
                    Xóa bộ lọc
                  </button>
                )}
              </div>

              <span className="feed-counter">
                Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
              </span>
            </div>
          </div>

          {/* Trạng thái GET API (Loading / Error) */}
          {loading && (
            <p className="api-banner is-loading" role="status">
              Đang tải bài viết từ API...
            </p>
          )}
          {error && (
            <p className="api-banner is-error" role="alert">
              {error}. Đang dùng dữ liệu mẫu.
            </p>
          )}

          {/* Danh sách bài viết */}
          {showFeed ? (
            <NewsFeed
              posts={filteredPosts}
              onLike={handleLike}
              onReact={handleReact}
              onToggleSave={handleToggleSave}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
            />
          ) : (
            <div className="feed-hidden-state">
              <h3>Bảng tin đang tạm ẩn</h3>
              <p>
                Component <code>NewsFeed</code> đã được unmount. Nhấn{" "}
                <strong>Hiện bảng tin</strong> để hiển thị lại và quan sát{" "}
                <code>useEffect</code>.
              </p>
              <button
                type="button"
                className="show-feed-btn"
                onClick={() => setShowFeed(true)}
              >
                Hiện bảng tin
              </button>
            </div>
          )}

          {/* #8 & Buổi 9: Bản đồ Mapbox + Góp ý nhanh ở Footer */}
          <Footer
            showMap={showMap}
            onToggleMap={() => setShowMap((v) => !v)}
            selectedLocation={selectedLocation}
            onLocationChange={setSelectedLocation}
            onUseLocation={() => {
              if (!selectedLocation) return;
              setAttachedLocation(selectedLocation);
              setShowForm(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </main>

        {/* Cột phải */}
        <TrendingSidebar
          posts={posts}
          selectedTopic={selectedTopic}
          onSelectTopic={(topic) => {
            setSelectedTopic(topic);
            if (activeNav === "saved") setActiveNav("feed");
          }}
          onResetPosts={handleResetPosts}
        />
      </div>
    </div>
  );
}

export default App;
