import { useRef, useState } from "react";

function Footer() {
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
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-copy">
          <span>© 2026 | Letters Social Mini</span>
          <span className="footer-dot" aria-hidden="true">
            •
          </span>
          <span>Uncontrolled Form (useRef)</span>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="footer-feedback">
          <input
            ref={feedbackRef}
            type="text"
            placeholder="Góp ý nhanh cho lớp học..."
            aria-label="Góp ý nhanh cho lớp học"
          />
          <button type="submit">Gửi góp ý</button>
        </form>
      </div>

      {notice && (
        <p className={`footer-notice ${isError ? "is-error" : ""}`}>
          {notice}
        </p>
      )}
    </footer>
  );
}

export default Footer;
