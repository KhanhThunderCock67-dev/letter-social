import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, onLike }) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <section className="feed">
      <div className="feed-header">
        <h2>Bảng tin ({posts.length} bài viết)</h2>
        <span className="feed-pill">Mới nhất</span>
      </div>

      {posts.length === 0 ? (
        <div className="feed-empty">
          Không tìm thấy bài viết phù hợp với từ khóa của bạn.
        </div>
      ) : (
        <div className="feed-masonry">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onLike={onLike} />
          ))}
        </div>
      )}
    </section>
  );
}

export default NewsFeed;
