import Link from "next/link";

export default function BundlesPage() {
  return (
    <main style={{ margin: "0 auto", maxWidth: "820px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Bundle strategy</p>
        <h1>Starter bundles as psychological anchors</h1>
        <p>
          Bundles are currently read-only concept anchors in the operator console. They help
          shoppers understand a complete setup and compare individual product choices against a
          more opinionated baseline.
        </p>
      </header>

      <section>
        <h2>Task 8 writable flow</h2>
        <p>
          The future writable bundle flow should let operators compose products, set sort order,
          and enable or disable each bundle after reviewing the scene context. Until then, bundle
          writes stay out of this console so mock order status remains the only 2B mutation.
        </p>
      </section>
    </main>
  );
}
