import { useState } from "react";

const MAX_CONTENT_LENGTH = 250;

// Hàm khử trùng và chuẩn hóa chuỗi đầu vào
function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "") // Loại bỏ thẻ HTML thô (vd: <script>, <b>)
    .replace(/[ \t]+/g, " ") // Gộp nhiều dấu cách liên tiếp thành 1 dấu cách
    .trim(); // Xóa khoảng trắng dư ở đầu và cuối
}

function CreatePostForm({ onAddPost }) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("React");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState({});

  function validateForm(cleanAuthor, cleanContent) {
    const nextErrors = {};

    if (!cleanAuthor) {
      nextErrors.author = "Vui lòng nhập tên tác giả.";
    } else if (cleanAuthor.length < 2) {
      nextErrors.author = "Tên tác giả phải có ít nhất 2 ký tự.";
    }

    if (!cleanContent) {
      nextErrors.content = "Nội dung bài viết không được để trống.";
    } else if (cleanContent.length < 5) {
      nextErrors.content = "Nội dung bài viết cần tối thiểu 5 ký tự.";
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
    }

    return nextErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Bước 1: Khử trùng dữ liệu trước khi kiểm tra
    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);

    // Bước 2: Xác thực dữ liệu sạch
    const validationErrors = validateForm(cleanAuthor, cleanContent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Bước 3: Truyền dữ liệu hợp lệ lên component cha (App)
    onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
    });

    // Bước 4: Đặt lại form về trạng thái ban đầu
    setAuthor("");
    setTopic("React");
    setContent("");
    setErrors({});
  }

  const isOverLimit = content.length > MAX_CONTENT_LENGTH;

  return (
    <section className="post-form-card">
      <div className="post-form-header">
        <div>
          <h2>Tạo bài viết mới</h2>
          <p className="post-form-subtitle">
            Chia sẻ ghi chú học tập với lớp Ứng dụng Web
          </p>
        </div>
        <span className="form-mode-pill">Controlled Form</span>
      </div>

      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="author">Tên tác giả</label>
            <input
              id="author"
              type="text"
              placeholder="Nhập họ tên của bạn..."
              value={author}
              className={errors.author ? "is-invalid" : ""}
              onChange={(e) => {
                setAuthor(e.target.value);
                if (errors.author) setErrors((prev) => ({ ...prev, author: "" }));
              }}
            />
            {errors.author && (
              <small className="error-text">{errors.author}</small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="topic">Chủ đề</label>
            <select
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="React">React</option>
              <option value="JavaScript">JavaScript</option>
              <option value="UI/UX">UI/UX</option>
              <option value="Chia sẻ học tập">Chia sẻ học tập</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="content">Nội dung bài viết</label>
            <span className={`char-counter ${isOverLimit ? "is-over" : ""}`}>
              {content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </div>
          <textarea
            id="content"
            rows="3"
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={content}
            className={errors.content ? "is-invalid" : ""}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content)
                setErrors((prev) => ({ ...prev, content: "" }));
            }}
          />
          {errors.content && (
            <small className="error-text">{errors.content}</small>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="submit-post-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
            </svg>
            <span>Đăng bài</span>
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePostForm;
