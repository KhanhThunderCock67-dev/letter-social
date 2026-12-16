function Header({
  search = "",
  onSearchChange,
  showFeed = true,
  onToggleFeed,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <label className="search-box" aria-label="Tìm kiếm bài viết">
          <svg
            className="search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Tìm kiếm bài viết, tác giả..."
          />
          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange?.("")}
              aria-label="Xóa từ khóa tìm kiếm"
            >
              ×
            </button>
          )}
        </label>
      </div>

      <div className="topbar-right">
        <div className="brand-copy">
          <h1>Letters Social Mini</h1>
          <p>Bảng tin lớp Ứng dụng Web</p>
        </div>

        {onToggleFeed && (
          <button
            type="button"
            className={`toggle-feed-btn ${showFeed ? "is-open" : ""}`}
            onClick={onToggleFeed}
          >
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
        )}

        <div className="user-ring" title="Tài khoản lớp Ứng dụng Web">
          <div className="user-avatar">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="9" r="3.6" fill="#1e3a8a" />
              <path
                d="M5.5 19.5c1.1-3.3 3.7-5 6.5-5s5.4 1.7 6.5 5"
                fill="#1e3a8a"
              />
            </svg>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
