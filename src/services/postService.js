const API_URL = "https://jsonplaceholder.typicode.com/posts";

const API_SCENES = [
  "react-laptop",
  "team-code",
  "coffee-code",
  "dual-monitor",
  "study-group",
];

const API_AVATARS = [
  { bg: "#dbeafe", color: "#1d4ed8" },
  { bg: "#e0e7ff", color: "#4338ca" },
  { bg: "#e0f2fe", color: "#0369a1" },
  { bg: "#fae8ff", color: "#a21caf" },
  { bg: "#ede9fe", color: "#6d28d9" },
];

export async function getPosts(signal) {
  const response = await fetch(API_URL + "?_limit=5", { signal });
  if (!response.ok) throw new Error("Không tải được bài viết");
  const data = await response.json();

  // Ánh xạ dữ liệu API về đúng cấu trúc PostCard hiện có
  return data.map((item, idx) => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    initials: `T${item.userId}`,
    avatarBg: API_AVATARS[idx % API_AVATARS.length].bg,
    avatarColor: API_AVATARS[idx % API_AVATARS.length].color,
    topic: "Công nghệ",
    time: "API · JSONPlaceholder",
    content: item.body,
    likes: 0,
    liked: false,
    reaction: "like",
    saved: false,
    image: "",
    comments: [],
    scene: API_SCENES[idx % API_SCENES.length],
  }));
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  });
  if (!response.ok) throw new Error("Gửi bài viết thất bại");
  return response.json();
}
