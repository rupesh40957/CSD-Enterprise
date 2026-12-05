import React from "react";

interface JsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[] | null | undefined;
}

export default function JsonLd({ data }: JsonLdProps) {
  if (!data) return null;
  const serialized = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
