function Header({
  search = "",
  onSearchChange,
  theme = "light",
  onToggleTheme,
  christmasMode = true,
  onToggleChristmas,
  onGoHome,
}) {
  return (
    <header className="top-navbar">
      <div className="top-navbar-inner">
        <button
          type="button"
          className="top-brand"
          onClick={onGoHome}
          title="Về trang chủ Letters Social Mini"
        >
          <span className="top-brand-circle" aria-hidden="true">
            {christmasMode && (
              <svg
                className="santa-hat-svg"
                viewBox="0 0 36 28"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 21C8 10 17 4 27 8c2.5 1 4.2 3 5 5.2-4.2-1.4-8.2-.7-12 2.4-4 3.2-9 5.4-14 5.4Z"
                  fill="#dc2626"
                />
                <rect x="3" y="19" width="23" height="5.5" rx="2.75" fill="#ffffff" />
                <circle cx="32" cy="14" r="3.4" fill="#ffffff" />
              </svg>
            )}
            L
          </span>
          <span className="top-brand-title">Letters</span>
        </button>

        <label className="top-search" aria-label="Tìm kiếm bài viết">
          <svg
            className="top-search-icon"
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
            placeholder="Tìm bài viết, tác giả, #hashtag"
          />
          {search && (
            <button
              type="button"
              className="top-search-clear"
              onClick={() => onSearchChange?.("")}
              aria-label="Xóa từ khóa tìm kiếm"
            >
              ×
            </button>
          )}
        </label>

        <div className="top-profile">
          <button
            type="button"
            className={`xmas-toggle-btn ${christmasMode ? "is-on" : ""}`}
            onClick={onToggleChristmas}
            aria-pressed={christmasMode}
            title={
              christmasMode
                ? "Tắt hiệu ứng Giáng sinh"
                : "Bật hiệu ứng Giáng sinh"
            }
          >
            <span aria-hidden="true">{christmasMode ? "🎄" : "❄️"}</span>
            <span className="xmas-toggle-label">Noel</span>
          </button>

          <button
            type="button"
            className="theme-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
            }
            title={theme === "dark" ? "Giao diện sáng" : "Giao diện tối"}
          >
            {theme === "dark" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="12" cy="12" r="4" />
                <path
                  strokeLinecap="round"
                  d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
                />
              </svg>
            )}
          </button>

          <span className="top-username">Nguyễn Khánh</span>
          <span className="top-avatar" aria-hidden="true">
            NK
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
