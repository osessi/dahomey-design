/** Names that must never appear in shipped or site content (kept encoded so the list itself stays unreadable). */
export const PRIVATE_NAMES = new RegExp(Buffer.from("d2lubmVyfHdvcmtib3RzfHplcm9hZHN8a29kZXh8bWMyYXx2ZXJ0cHJvfHdlbWE=", "base64").toString("utf8"), "i");
