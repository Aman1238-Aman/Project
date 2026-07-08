import { createNotice, listNotices } from "../../../lib/noticesRepository";
import { getApiError } from "../../../lib/apiErrors";
import { validateNoticeInput } from "../../../lib/validation";

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const notices = await listNotices();
      return res.status(200).json({ notices });
    }

    if (req.method === "POST") {
      const validation = validateNoticeInput(req.body || {});

      if (!validation.isValid) {
        return res.status(400).json({ errors: validation.errors });
      }

      const notice = await createNotice(validation.data);

      return res.status(201).json({ notice });
    }

    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    console.error(error);
    const apiError = getApiError(error);
    return res.status(apiError.status).json({ message: apiError.message });
  }
}
