import { useRef, useState } from "react";
import MapView from "./MapView";

function Footer({
  showMap = false,
  onToggleMap,
  selectedLocation = null,
  onLocationChange,
  onUseLocation,
}) {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");
  const [isError, setIsError] = useState(false);

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();

    if (!rawValue) {
      setIsError(true);
      setNotice("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }

    setIsError(false);
    setNotice(`Đã ghi nhận góp ý: "${rawValue}"`);
    feedbackRef.current.value = "";
  }

  return (
    <footer className="bottom-footer">
      {/* Buổi 9: Bản đồ cộng đồng Mapbox đặt trong Footer */}
      <section className="map-panel footer-map-panel">
        <div className="map-panel-header">
          <div>
            <h2>Bản đồ cộng đồng Letters Social Mini</h2>
            <p className="map-panel-sub">
              Chọn hoặc tìm địa điểm trên Mapbox để đính kèm vào bài viết
            </p>
          </div>
          {onToggleMap && (
            <button
              type="button"
              className={`footer-map-toggle ${showMap ? "is-open" : ""}`}
              onClick={onToggleMap}
            >
              <span aria-hidden="true">📍</span>
              <span>{showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}</span>
            </button>
          )}
        </div>

        {showMap && (
          <>
            <MapView onLocationChange={onLocationChange} />
            <div className="map-location-bar">
              {selectedLocation ? (
                <>
                  <p className="map-coords">
                    <strong>Đã chọn:</strong>{" "}
                    {selectedLocation.lat.toFixed(5)},{" "}
                    {selectedLocation.lng.toFixed(5)}
                    {selectedLocation.placeName && (
                      <span className="map-place-name">
                        {" "}
                        · {selectedLocation.placeName}
                      </span>
                    )}
                  </p>
                  {onUseLocation && (
                    <button
                      type="button"
                      className="use-location-btn"
                      onClick={onUseLocation}
                    >
                      Sử dụng vị trí này cho bài đăng
                    </button>
                  )}
                </>
              ) : (
                <p className="map-hint">
                  Nhấn vào bản đồ hoặc dùng ô tìm kiếm để chọn vị trí.
                </p>
              )}
            </div>
          </>
        )}
      </section>

      <form onSubmit={handleFeedbackSubmit} className="feedback-bar">
        <input
          ref={feedbackRef}
          type="text"
          placeholder="Góp ý nhanh cho lớp học..."
          aria-label="Góp ý nhanh cho lớp học"
        />
        <button type="submit">Gửi góp ý</button>
      </form>

      {notice && (
        <p className={`feedback-notice ${isError ? "is-error" : ""}`}>
          {notice}
        </p>
      )}

      <div className="footer-meta-bar">
        <p className="footer-copyright">© 2026 | Letters Social Mini</p>
        <span className="footer-meta-sep" aria-hidden="true">
          ·
        </span>
        <a
          href="https://github.com/KhanhThunderCock67-dev"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-github-link"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
          </svg>
          <span>Phát triển bởi: KhanhThunderCock67-dev</span>
        </a>
      </div>
    </footer>
  );
}

export default Footer;
