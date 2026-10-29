import { getInterviewHtml, getInterviewSlugs } from "@/lib/interviews";

// Prerender one route per HTML file in /interviews at build time.
export async function generateStaticParams() {
  const slugs = await getInterviewSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  ctx: RouteContext<"/cv/interviews/[slug]">,
) {
  const { slug } = await ctx.params;
  const slugs = await getInterviewSlugs();
  if (!slugs.includes(slug)) {
    return new Response("Not Found", { status: 404 });
  }

  const html = await getInterviewHtml(slug);
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
