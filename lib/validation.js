const CATEGORIES = ["Exam", "Event", "General"];
const PRIORITIES = ["Normal", "Urgent"];

export function validateNoticeInput(input) {
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const body = typeof input.body === "string" ? input.body.trim() : "";
  const category = typeof input.category === "string" ? input.category : "General";
  const priority = typeof input.priority === "string" ? input.priority : "Normal";
  const publishDateRaw =
    typeof input.publishDate === "string" ? input.publishDate.trim() : "";
  const imageUrl = typeof input.imageUrl === "string" ? input.imageUrl.trim() : "";
  const errors = {};

  if (!title) errors.title = "Title is required.";
  if (title.length > 120) errors.title = "Title must be 120 characters or less.";
  if (!body) errors.body = "Body is required.";
  if (!CATEGORIES.includes(category)) errors.category = "Choose a valid category.";
  if (!PRIORITIES.includes(priority)) errors.priority = "Choose a valid priority.";

  const publishDate = new Date(publishDateRaw);
  if (!publishDateRaw || Number.isNaN(publishDate.getTime())) {
    errors.publishDate = "Choose a valid publish date.";
  }

  let safeImageUrl = null;

  if (imageUrl) {
    try {
      const url = new URL(imageUrl);
      if (["http:", "https:"].includes(url.protocol)) {
        safeImageUrl = imageUrl;
      }
    } catch {
      safeImageUrl = null;
    }
  }

  return {
    data: {
      title,
      body,
      category,
      priority,
      publishDate,
      imageUrl: safeImageUrl
    },
    errors,
    isValid: Object.keys(errors).length === 0
  };
}

export function serializeNotice(notice) {
  return {
    ...notice,
    publishDate: notice.publishDate.toISOString(),
    createdAt: notice.createdAt.toISOString(),
    updatedAt: notice.updatedAt.toISOString()
  };
}
