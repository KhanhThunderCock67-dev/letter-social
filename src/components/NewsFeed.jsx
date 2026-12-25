import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  onLike,
  onReact,
  onToggleSave,
  onAddComment,
  onDeleteComment,
}) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  // Bài 1 (Buổi 7): Sử dụng câu lệnh if trước return khi bảng tin trống
  if (posts.length === 0) {
    return (
      <section className="news-feed">
        <p className="empty-feed">
          Chưa có bài viết nào. Hãy đăng bài đầu tiên!
        </p>
      </section>
    );
  }

  return (
    <section className="news-feed">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onReact={onReact}
          onToggleSave={onToggleSave}
          onAddComment={onAddComment}
          onDeleteComment={onDeleteComment}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
