import {
  deleteNotice,
  getNotice,
  updateNotice
} from "../../../lib/noticesRepository";
import { getApiError } from "../../../lib/apiErrors";
import { validateNoticeInput } from "../../../lib/validation";

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export default async function handler(req, res) {
  try {
    const id = parseId(req.query.id);

    if (!id) {
      return res.status(400).json({ message: "Invalid notice id" });
    }

    if (req.method === "GET") {
      const notice = await getNotice(id);

      if (!notice) {
        return res.status(404).json({ message: "Notice not found" });
      }

      return res.status(200).json({ notice });
    }

    if (req.method === "PUT" || req.method === "PATCH") {
      const validation = validateNoticeInput(req.body || {});

      if (!validation.isValid) {
        return res.status(400).json({ errors: validation.errors });
      }

      const notice = await updateNotice(id, validation.data);

      if (!notice) {
        return res.status(404).json({ message: "Notice not found" });
      }

      return res.status(200).json({ notice });
    }

    if (req.method === "DELETE") {
      const deleted = await deleteNotice(id);

      if (!deleted) {
        return res.status(404).json({ message: "Notice not found" });
      }

      return res.status(204).end();
    }

    res.setHeader("Allow", ["GET", "PUT", "PATCH", "DELETE"]);
    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Notice not found" });
    }

    console.error(error);
    const apiError = getApiError(error);
    return res.status(apiError.status).json({ message: apiError.message });
  }
}
