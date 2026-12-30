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

      <p className="footer-copyright">© 2026 | Letters Social Mini</p>
    </footer>
  );
}

export default Footer;
