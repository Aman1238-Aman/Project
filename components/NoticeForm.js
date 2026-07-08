import { useRouter } from "next/router";
import { useState } from "react";

const emptyNotice = {
  title: "",
  body: "",
  category: "General",
  priority: "Normal",
  publishDate: new Date().toISOString().slice(0, 10),
  imageUrl: ""
};

export default function NoticeForm({ mode = "create", initialNotice = emptyNotice }) {
  const router = useRouter();
  const [values, setValues] = useState({
    ...emptyNotice,
    ...initialNotice,
    publishDate: initialNotice.publishDate
      ? new Date(initialNotice.publishDate).toISOString().slice(0, 10)
      : emptyNotice.publishDate
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setStatus("");
    setErrors({});

    const endpoint =
      mode === "edit" ? `/api/notices/${initialNotice.id}` : "/api/notices";
    const method = mode === "edit" ? "PUT" : "POST";

    let response;

    try {
      response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
    } catch {
      setStatus("Could not reach the server. Please try again.");
      setIsSaving(false);
      return;
    }

    if (!response.ok) {
      const result = await response.json().catch(async () => ({
        message: await response.text().catch(() => "")
      }));
      setErrors(result.errors || {});
      setStatus(result.message || "Please check the form and try again.");
      setIsSaving(false);
      return;
    }

    router.push("/");
  }

  return (
    <form className="notice-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label className="field span-2">
          <span>Title</span>
          <input
            name="title"
            value={values.title}
            onChange={updateField}
            maxLength={120}
            placeholder="Mid-term examination schedule"
            required
          />
          {errors.title && <small>{errors.title}</small>}
        </label>

        <label className="field span-2">
          <span>Notice body</span>
          <textarea
            name="body"
            value={values.body}
            onChange={updateField}
            rows={7}
            placeholder="Write the complete notice details here..."
            required
          />
          {errors.body && <small>{errors.body}</small>}
        </label>

        <label className="field">
          <span>Category</span>
          <select name="category" value={values.category} onChange={updateField}>
            <option value="Exam">Exam</option>
            <option value="Event">Event</option>
            <option value="General">General</option>
          </select>
          {errors.category && <small>{errors.category}</small>}
        </label>

        <label className="field">
          <span>Priority</span>
          <select name="priority" value={values.priority} onChange={updateField}>
            <option value="Normal">Normal</option>
            <option value="Urgent">Urgent</option>
          </select>
          {errors.priority && <small>{errors.priority}</small>}
        </label>

        <label className="field">
          <span>Publish date</span>
          <input
            type="date"
            name="publishDate"
            value={values.publishDate}
            onChange={updateField}
            required
          />
          {errors.publishDate && <small>{errors.publishDate}</small>}
        </label>

        <label className="field">
          <span>Image URL</span>
          <input
            name="imageUrl"
            value={values.imageUrl || ""}
            onChange={updateField}
            placeholder="https://..."
          />
          {errors.imageUrl && <small>{errors.imageUrl}</small>}
        </label>
      </div>

      {status && <p className="form-status">{status}</p>}

      <div className="form-actions">
        <button className="ghost-button" type="button" onClick={() => router.push("/")}>
          Cancel
        </button>
        <button className="primary-button" type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : mode === "edit" ? "Update notice" : "Create notice"}
        </button>
      </div>
    </form>
  );
}
