# Document processing status: design

Approved 2026-12-25. Changes the backend and the frontend.

## Why

After an upload, the backend reads the PDF in the background and saves `processing`, `ready` or `failed`. The frontend ignores it. A student who asks a question too early sees "Document not found or not ready", and a PDF that could not be read looks normal.

## Goals

- Show on the document card and the document page that a PDF is still being read or could not be read.
- Update by itself when processing ends.
- Retry without uploading the file again.

Not included: a job queue, progress percentages, OCR for scans, notifications, status on the dashboard.

## Behaviour

| State | Card | Document page | Retry |
| --- | --- | --- | --- |
| `processing` | "Processing" | Read works; the other four tabs explain the wait | No |
| `failed`, unreadable | "Could not read this PDF" | Read works; the other four tabs explain the failure | Yes |
| `failed`, no text | "No readable text" | Read works; the other four tabs say it may be a scan | No |
| `ready` | As today | As today | No |

- Tabs stay clickable, so keyboard and screen reader users can also reach the reason.
- The frontend asks again every 3 seconds while a document it shows is processing, then stops.
- A document that has been processing for more than 10 minutes counts as failed and unreadable. The server reads PDFs in its own process, so a restart loses the work.
- Retry reads the PDF already stored in Cloudinary.
- A PDF with no text becomes failed. Documents saved as `ready` before this change stay as they are; the AI actions already explain that they have no text.
- Text in the interface is in English, like the rest of the app.

## Approaches

1. **Polling every 3 seconds (chosen).** Small, works with the current API and survives a server restart. The change can appear up to 3 seconds late.
2. **Server-sent events.** Instant, but needs open connections, reconnecting and authentication for a stream.
3. **Wait for processing during the upload.** No status needed, but a long PDF could time out and the student could not start reading.

## Left to the builder

- Exact look, within the "Calm teal" design and after the Stitch step in `.claude/rules/ui-design.md`.
- The server decides whether a document is stuck, so every client sees the same state.
- Two retries at once must start only one run, and an old run that finishes late must not overwrite a newer one.
