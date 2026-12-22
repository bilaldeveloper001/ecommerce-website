import { Link } from "react-router-dom";
import { CATEGORY_LINKS, useMeta } from "../lib";

export default function NotFound() {
  useMeta("Page not found");
  return (
    <div className="mx-auto max-w-page px-4 py-16 md:px-8 md:py-24">
      <h1 className="text-[32px] font-medium leading-tight tracking-tight md:text-[48px]">We can’t find that page.</h1>
      <p className="mt-4 text-taupe">The link may be old, or the product may no longer be available. Try one of these instead:</p>
      <ul className="mt-8 flex flex-wrap gap-3">
        {CATEGORY_LINKS.map((c) => (
          <li key={c.slug}>
            <Link to={`/shop/${c.slug}`} className="inline-block rounded-sm border border-charcoal px-5 py-2.5 font-medium">
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
