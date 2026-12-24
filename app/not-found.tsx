import Link from "next/link";
export default function NotFound() {
  return (
    <main className="shell detail-shell">
      <section className="panel state">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p>That page does not exist.</p>
        <Link href="/">Return to applications</Link>
      </section>
    </main>
  );
}
