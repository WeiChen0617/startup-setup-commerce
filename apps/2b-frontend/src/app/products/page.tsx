import Link from "next/link";
import { listAdminScenes } from "@/lib/api";
import { formatGbp } from "@/lib/money";

export default async function ProductsPage() {
  const scenes = await listAdminScenes();

  return (
    <main style={{ margin: "0 auto", maxWidth: "960px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Read-only catalogue</p>
        <h1>Seeded products</h1>
        <p>
          Product editing is intentionally out of scope for this sandbox console. Operators can
          use this page to verify that product pricing anchors are visible alongside the scenes
          that currently expose seeded products.
        </p>
      </header>

      <section aria-label="Seed product placeholder">
        <article
          style={{
            border: "1px solid #d4d4d8",
            borderRadius: "14px",
            marginBlockEnd: "16px",
            padding: "18px",
          }}
        >
          <h2>Scene-linked product seed</h2>
          <p>
            Example display price anchor: <strong>{formatGbp(4999)}</strong>
          </p>
          <p>
            Missing upstream prices should remain explicit to operators:{" "}
            <strong>{formatGbp(null)}</strong>.
          </p>
        </article>

        <h2>Scenes exposing seeded products</h2>
        {scenes.length === 0 ? (
          <p>No public scenes are available yet.</p>
        ) : (
          <ul>
            {scenes.map((scene) => (
              <li key={scene.id}>
                {scene.title} — status: {scene.status}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
