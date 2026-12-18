import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, onLike, onAddComment, onResetPosts }) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <section className="feed">
      <div className="feed-header">
        <h2>Bảng tin ({posts.length} bài viết)</h2>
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

      {posts.length === 0 ? (
        <div className="feed-empty">
          Không tìm thấy bài viết phù hợp với từ khóa của bạn.
        </div>
      ) : (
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
      )}
    </section>
  );
}

export default NewsFeed;
