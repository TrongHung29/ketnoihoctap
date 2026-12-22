/**
 * Chuẩn hóa chuỗi tiếng Việt: bỏ dấu, chuyển chữ thường, xóa khoảng trắng thừa.
 * Dùng cho tìm kiếm không dấu trên toàn ứng dụng.
 */
export function normalizeVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

export function matchesVietnameseQuery(target: string, query: string): boolean {
  if (!query.trim()) return true;
  const normalizedTarget = normalizeVietnamese(target);
  const normalizedQuery = normalizeVietnamese(query);
  return normalizedTarget.includes(normalizedQuery);
}
