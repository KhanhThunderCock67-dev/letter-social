import { TOPICS } from "../data/posts";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

function TrendingSidebar({
  posts,
  selectedTopic,
  onSelectTopic,
  onResetPosts,
}) {
  const topPosts = [...posts]
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 3);

  return (
    <aside className="right-column" aria-label="Nổi bật và chủ đề lớp học">
      {/* Khối 1: Nổi bật */}
      <section className="side-card">
        <h2 className="side-card-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m3 17 6-6 4 4 8-8m0 0h-5m5 0v5" />
          </svg>
          <span>Nổi bật</span>
        </h2>

        <ul className="featured-list">
          {topPosts.map((post) => (
            <li key={post.id}>
              <button
                type="button"
                className="featured-item"
                onClick={() => onSelectTopic(post.topic || "Tất cả")}
              >
                <span
                  className="featured-avatar"
                  style={{
                    backgroundColor: post.avatarBg || "#dbeafe",
                    color: post.avatarColor || "#1d4ed8",
                  }}
                  aria-hidden="true"
                >
                  {post.initials || getInitials(post.author)}
                </span>
                <div className="featured-info">
                  <strong>{post.author}</strong>
                  <span>
                    {post.likes} lượt thích · {post.topic || "Chung"}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="explore-more-link"
          onClick={() => onSelectTopic("Tất cả")}
        >
          Khám phá thêm →
        </button>
      </section>

      {/* Khối 2: Chủ đề lớp học */}
      <section className="side-card">
        <h2 className="side-card-title">Chủ đề lớp học</h2>
        <div className="topic-cloud">
          {TOPICS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                className={`topic-chip ${active ? "is-active" : ""}`}
                onClick={() => onSelectTopic(active ? "Tất cả" : topic)}
              >
                {topic}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="reset-sample-btn"
          onClick={onResetPosts}
        >
          Khôi phục dữ liệu mẫu
        </button>
      </section>
    </aside>
  );
}

export default TrendingSidebar;
