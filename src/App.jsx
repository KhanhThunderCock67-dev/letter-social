import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

const STORAGE_KEY = "letters-social-posts-v3";

const TOPIC_OPTIONS = [
  "Tất cả",
  "React",
  "JavaScript",
  "UI/UX",
  "Chia sẻ học tập",
];

const NAV_ITEMS = [
  {
    id: "home",
    label: "Bảng tin",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M11.3 3.3a1 1 0 0 1 1.4 0l7.5 7a1 1 0 0 1-.7 1.7H18v7a1 1 0 0 1-1 1h-3.5v-5.5h-3V20H7a1 1 0 0 1-1-1v-7H4.5a1 1 0 0 1-.7-1.7l7.5-7Z" />
      </svg>
    ),
  },
  {
    id: "explore",
    label: "Khám phá",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path strokeLinejoin="round" d="m15.5 8.5-2.1 5-5 2.1 2.1-5 5-2.1Z" />
      </svg>
    ),
  },
  {
    id: "notifications",
    label: "Thông báo",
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
    id: "profile",
    label: "Hồ sơ",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="8.5" r="3.5" />
        <path strokeLinecap="round" d="M5.5 19.5c1.2-3.2 3.8-4.8 6.5-4.8s5.3 1.6 6.5 4.8" />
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

const NEW_POST_SCENES = ["hills", "peaks", "valley", "sunset"];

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

function App() {
  const [posts, setPosts] = useState(loadSavedPosts);
  const [showFeed, setShowFeed] = useState(true);
  // Bài 2, 4, 5 (Buổi 7): Conditional Rendering states
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [activeNav, setActiveNav] = useState("home");
  console.log("Render App");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch (error) {
      console.warn(
        "Không thể lưu bài viết vào localStorage (bộ nhớ trình duyệt có thể đã đầy):",
        error
      );
    }
  }, [posts]);

  function handleAddPost(newPostData) {
    const newPost = {
      id: Date.now(),
      author: newPostData.author,
      topic: newPostData.topic,
      time: getCurrentTime(),
      content: newPostData.content,
      image: newPostData.image || "",
      likes: 0,
      liked: false,
      comments: [],
      variant: "featured",
      scene: NEW_POST_SCENES[posts.length % NEW_POST_SCENES.length],
    };

    // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến
    setPosts((prev) => [newPost, ...prev]);
  }

  function handleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: Math.max(0, post.likes + (post.liked ? -1 : 1)),
            }
          : post
      )
    );
  }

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

  function handleClearFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearch("");
  }

  function handleResetPosts() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
    setPosts(initialPosts);
    handleClearFilters();
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  const keyword = search.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => {
    const matchTopic =
      selectedTopic === "Tất cả" || post.topic === selectedTopic;
    const matchLiked = !likedOnly || post.liked;
    const matchSearch =
      !keyword ||
      post.author.toLowerCase().includes(keyword) ||
      post.content.toLowerCase().includes(keyword) ||
      (post.topic && post.topic.toLowerCase().includes(keyword));
    return matchTopic && matchLiked && matchSearch;
  });

  const hasActiveFilter =
    selectedTopic !== "Tất cả" || likedOnly || Boolean(keyword);

  return (
    <div className="canvas">
      <div className="canvas-blob blob-left" aria-hidden="true" />
      <div className="canvas-blob blob-right" aria-hidden="true" />
      <div className="canvas-spark spark-1" aria-hidden="true" />
      <div className="canvas-spark spark-2" aria-hidden="true" />
      <div className="canvas-spark spark-3" aria-hidden="true" />

      <div className="app-shell">
        <aside className="sidebar" aria-label="Thanh điều hướng">
          <div className="sidebar-brand" title="Letters Social Mini">
            <span className="brand-drop" />
          </div>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-btn ${activeNav === item.id ? "is-active" : ""}`}
                onClick={() => setActiveNav(item.id)}
                aria-label={item.label}
                title={item.label}
              >
                {item.icon}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="sidebar-btn sidebar-bottom"
            onClick={() => setShowFeed((prev) => !prev)}
            aria-label={showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
            title={showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"
              />
            </svg>
          </button>
        </aside>

        <div className="app-content">
          <Header
            search={search}
            onSearchChange={setSearch}
            showFeed={showFeed}
            onToggleFeed={() => setShowFeed((prev) => !prev)}
          />

          <main className="page">
            <div className="controls-bar">
              <button
                type="button"
                className={`create-toggle-btn ${showForm ? "is-open" : ""}`}
                onClick={() => setShowForm((v) => !v)}
              >
                {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
              </button>

              <div className="filter-group">
                <div className="topic-filter-wrap">
                  <label htmlFor="topic-filter">Chủ đề:</label>
                  <select
                    id="topic-filter"
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                  >
                    {TOPIC_OPTIONS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="liked-filter">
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
            </div>

            {showForm && <CreatePostForm onAddPost={handleAddPost} />}

            {showFeed ? (
              <NewsFeed
                posts={filteredPosts}
                totalPosts={posts.length}
                onLike={handleLike}
                onAddComment={handleAddComment}
                onResetPosts={handleResetPosts}
              />
            ) : (
              <div className="feed-hidden-state">
                <div className="hidden-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10.7 10.7 0 0 1 12 4.9c4.7 0 8.6 3.1 9.8 7.1a11 11 0 0 1-2.5 4.2M6.3 6.3A10.6 10.6 0 0 0 2.2 12c1.2 4 5.1 7.1 9.8 7.1 1.6 0 3.1-.4 4.5-1"
                    />
                  </svg>
                </div>
                <h2>Bảng tin đang tạm ẩn</h2>
                <p>
                  Component <code>NewsFeed</code> đã được unmount. Nhấn nút bên dưới để hiển thị lại bảng tin và quan sát vòng đời <code>useEffect</code>.
                </p>
                <button
                  type="button"
                  className="toggle-feed-btn"
                  onClick={() => setShowFeed(true)}
                >
                  Hiện bảng tin
                </button>
              </div>
            )}
          </main>

          <Footer />
        </div>
      </div>
    </div>
  );
}

export default App;
