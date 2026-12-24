/** Tài liệu Cinema 4D tách mỗi đối tượng thành nhiều tab, đường dẫn dạng MÃ-TAB.html. Gộp các tab về trang mẹ để đếm chủ đề thật. */
export const topicKey = (p: string) => p.startsWith("html/") && !/[+]/.test(p) ? p.replace(/^(html\/[A-Za-z0-9_]+)-.*\.html$/, "$1.html") : p;
