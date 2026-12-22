import { Link, useParams } from "react-router-dom";
import { useMeta } from "../lib";
import { INFO_PAGES } from "./infoContent";
import NotFound from "./NotFound";

export default function InfoPage() {
  const { page } = useParams();
  const info = INFO_PAGES.find((p) => p.slug === page);
  useMeta(info?.title ?? "", info?.description);
  if (!info) return <NotFound />;

  return (
    <div className="mx-auto max-w-page px-4 pt-8 md:grid md:grid-cols-[200px_1fr] md:gap-12 md:px-8 md:pt-12">
      <nav aria-label="Information" className="mb-8 md:mb-0 md:pt-3">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col">
          {INFO_PAGES.map((p) => (
            <li key={p.slug}>
              <Link
                to={`/info/${p.slug}`}
                aria-current={p.slug === info.slug ? "page" : undefined}
                className={p.slug === info.slug ? "font-medium underline underline-offset-4" : "text-taupe hover:text-charcoal"}
              >
                {p.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <article className="max-w-2xl">
        <h1 className="text-[32px] font-medium leading-tight tracking-tight md:text-[48px]">{info.title}</h1>
        <div className="mt-6 space-y-4">{info.body}</div>
      </article>
    </div>
  );
}
