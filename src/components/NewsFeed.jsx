import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, totalPosts, onLike, onAddComment, onResetPosts }) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  // Bài 1 (Buổi 7): Sử dụng câu lệnh if trước return khi bảng tin trống
  if (posts.length === 0) {
    return (
      <section className="feed news-feed">
        <div className="feed-header">
          <h2>
            Bảng tin (Đang hiển thị 0/{totalPosts ?? 0} bài viết)
          </h2>
          <div className="feed-header-actions">
            <span className="feed-pill">Lưu cục bộ</span>
            {onResetPosts && (
              <button
                type="button"
                className="feed-reset-btn"
                onClick={onResetPosts}
                title="Xóa dữ liệu đã lưu và khôi phục 5 bài viết mẫu"
              >
                Đặt lại mẫu
              </button>
            )}
          </div>
        </div>
        <p className="empty-feed">
          Chưa có bài viết nào. Hãy đăng bài đầu tiên!
        </p>
      </section>
    );
  }

  return (
    <section className="feed news-feed">
      <div className="feed-header">
        <h2>
          Bảng tin (Đang hiển thị {posts.length}/{totalPosts ?? posts.length} bài viết)
        </h2>
        <div className="feed-header-actions">
          <span className="feed-pill">Lưu cục bộ</span>
          {onResetPosts && (
            <button
              type="button"
              className="feed-reset-btn"
              onClick={onResetPosts}
              title="Xóa dữ liệu đã lưu và khôi phục 5 bài viết mẫu"
            >
              Đặt lại mẫu
            </button>
          )}
        </div>
      </div>

      <div className="feed-grid">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLike={onLike}
            onAddComment={onAddComment}
          />
        ))}
      </div>
    </section>
  );
}

export default NewsFeed;
