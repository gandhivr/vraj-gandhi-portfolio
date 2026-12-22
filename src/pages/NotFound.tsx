import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { notFoundMeta } from "../lib/routeMeta";
import { Action } from "../components/ui/Action";

export default function NotFound() {
  useDocumentMeta(notFoundMeta());
  return (
    <section className="container-x flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 text-5xl font-semibold text-steel-50 md:text-6xl">This page doesn&rsquo;t exist.</h1>
      <p className="mt-4 max-w-md text-steel-400">The link may be outdated. Everything is reachable from the home page.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Action href="/professional" variant="primary" leadingIcon="arrowLeft">
          Back to home
        </Action>
        <Action href="/professional#work" variant="secondary">
          See projects
        </Action>
      </div>
    </section>
  );
}
