import { useRef, useState } from "react";
import { TOPICS } from "../data/posts";
import MapView from "./MapView";

const MAX_CONTENT_LENGTH = 250;
const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_WIDTH = 960;
const IMAGE_QUALITY = 0.78;

// Hàm khử trùng và chuẩn hóa chuỗi đầu vào
function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "") // Loại bỏ thẻ HTML thô (vd: <script>, <b>)
    .replace(/[ \t]+/g, " ") // Gộp nhiều dấu cách liên tiếp thành 1 dấu cách
    .trim(); // Xóa khoảng trắng dư ở đầu và cuối
}

// Thu gọn và nén ảnh trước khi lưu để tiết kiệm dung lượng localStorage
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh."));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        reject(new Error("Dữ liệu ảnh không hợp lệ."));
        return;
      }

      if (file.type === "image/gif" || file.type === "image/svg+xml") {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale =
          img.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", IMAGE_QUALITY);
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function CreatePostForm({
  onAddPost,
  sending = false,
  location = null,
  onLocationChange,
}) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("React");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [imageName, setImageName] = useState("");
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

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

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        image: "Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WebP, GIF...).",
      }));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: `Kích thước ảnh không được vượt quá ${MAX_IMAGE_SIZE_MB}MB.`,
      }));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    try {
      const optimizedDataUrl = await compressImage(file);
      setImage(optimizedDataUrl);
      setImageName(file.name);
      setErrors((prev) => ({ ...prev, image: "" }));
    } catch {
      setErrors((prev) => ({
        ...prev,
        image: "Không thể xử lý tệp ảnh này. Vui lòng thử ảnh khác.",
      }));
    }
  }

  function handleRemoveImage() {
    setImage("");
    setImageName("");
    setErrors((prev) => ({ ...prev, image: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);

    const validationErrors = validateForm(cleanAuthor, cleanContent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Chờ POST hoàn tất; chỉ reset khi gửi thành công
    const isSuccess = await onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
      image,
      location,
    });

    if (isSuccess !== false) {
      setAuthor("");
      setTopic("React");
      setContent("");
      setImage("");
      setImageName("");
      setShowMapPicker(false);
      setErrors({});
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const isOverLimit = content.length > MAX_CONTENT_LENGTH;

  return (
    <section className="post-form-card">
      <div className="post-form-header">
        <div>
          <h2>Tạo bài viết mới</h2>
          <p className="post-form-subtitle">
            Chia sẻ ghi chú, hình ảnh và vị trí Mapbox với lớp Ứng dụng Web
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
              {TOPICS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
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

        {location && (
          <div className="attached-location-banner">
            <span>
              📍 <strong>Vị trí đính kèm:</strong>{" "}
              {location.placeName
                ? `${location.placeName} (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})`
                : `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`}
            </span>
            <button
              type="button"
              className="remove-location-btn"
              onClick={() => onLocationChange?.(null)}
            >
              Bỏ vị trí
            </button>
          </div>
        )}

        {showMapPicker && (
          <div className="form-map-picker">
            <div className="form-map-picker-head">
              <span>Nhấn vào bản đồ hoặc tìm địa điểm để gắn vào bài viết</span>
              <button
                type="button"
                className="form-map-done-btn"
                onClick={() => setShowMapPicker(false)}
              >
                Xong
              </button>
            </div>
            <MapView
              compact
              initialCenter={
                location ? [location.lng, location.lat] : undefined
              }
              initialZoom={location ? 13 : 11}
              onLocationChange={(loc) => onLocationChange?.(loc)}
            />
          </div>
        )}

        {image && (
          <div className="image-preview">
            <img src={image} alt={`Xem trước ${imageName}`} />
            <div className="image-preview-bar">
              <span>{imageName}</span>
              <button
                type="button"
                className="remove-image-btn"
                onClick={handleRemoveImage}
              >
                Xóa ảnh
              </button>
            </div>
          </div>
        )}

        {errors.image && <small className="error-text">{errors.image}</small>}

        <div className="form-actions">
          <div className="form-media-actions">
            <div className="upload-trigger-wrap">
              <input
                ref={fileInputRef}
                id="post-image"
                type="file"
                accept="image/*"
                className="sr-only-input"
                onChange={handleImageChange}
              />
              <label htmlFor="post-image" className="upload-image-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="16" rx="3" />
                  <circle cx="8.5" cy="9.5" r="1.5" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 15-4.5-4.5L7 20" />
                </svg>
                <span>{image ? "Đổi hình ảnh" : "Thêm hình ảnh"}</span>
              </label>
            </div>

            <button
              type="button"
              className={`attach-map-btn ${showMapPicker || location ? "is-active" : ""}`}
              onClick={() => setShowMapPicker((v) => !v)}
            >
              <span aria-hidden="true">📍</span>
              <span>
                {showMapPicker
                  ? "Ẩn bản đồ"
                  : location
                    ? "Đổi vị trí"
                    : "Thêm vị trí"}
              </span>
            </button>
          </div>

          <button type="submit" className="submit-post-btn" disabled={sending}>
            <span>{sending ? "Đang gửi..." : "Đăng bài"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePostForm;
