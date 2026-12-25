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
    <footer className="bottom-footer">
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
