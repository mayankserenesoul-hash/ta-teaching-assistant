import type { Stream } from "./types";

function query(stream?: Stream, topic?: string): string {
  const params = new URLSearchParams();
  if (stream) params.set("stream", stream);
  if (topic) params.set("topic", topic);
  const text = params.toString();
  return text ? `?${text}` : "";
}

/** Example: /learn/9/physics */
export function subjectLink(
  classNum: number,
  subjectId: string,
  stream?: Stream,
): string {
  return `/learn/${classNum}/${subjectId}${query(stream)}`;
}

/** Example: /learn/9/physics/mode?topic=Sound  (or .../mode/tutor?topic=Sound) */
export function modeLink(
  classNum: number,
  subjectId: string,
  stream: Stream | undefined,
  topic: string | undefined,
  slug?: string,
): string {
  const base = `/learn/${classNum}/${subjectId}/mode${slug ? `/${slug}` : ""}`;
  return `${base}${query(stream, topic)}`;
}
