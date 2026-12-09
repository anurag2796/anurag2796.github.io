import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { brandKalki, safeHttpsUrl } from "../utils";

export function MarkdownContent({ content }: { content: string }) {
  const branded = brandKalki(content);
  if (!branded.trim()) {
    return <p className="merlin-muted">No content yet.</p>;
  }

  return (
    <div className="merlin-markdown">
      <Markdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => safeHttpsUrl(url) ?? ""}
        components={{
          a: ({ href, children, node: _node, ...props }) => {
            const safeHref = safeHttpsUrl(href);
            if (!safeHref) {
              return <span>{children}</span>;
            }
            return (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                {...props}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {branded}
      </Markdown>
    </div>
  );
}
