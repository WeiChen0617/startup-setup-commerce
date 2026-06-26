import Link from "next/link";
import { listAdminScenes } from "@/lib/api";

export default async function ScenesPage() {
  const scenes = await listAdminScenes();

  return (
    <main style={{ margin: "0 auto", maxWidth: "960px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Scene inventory</p>
        <h1>Public sandbox scenes</h1>
        <p>Review the scene records currently exposed by the sandbox public API.</p>
      </header>

      <section aria-label="Scenes">
        {scenes.length === 0 ? (
          <p>No public scenes are available yet.</p>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {scenes.map((scene) => (
              <article
                key={scene.id}
                style={{
                  border: "1px solid #d4d4d8",
                  borderRadius: "14px",
                  padding: "18px",
                }}
              >
                <p>Slug: {scene.slug}</p>
                <h2>{scene.title}</h2>
                <p>{scene.description}</p>
                <p>
                  Status: <strong>{scene.status}</strong>
                </p>
                <p>Sort order: {scene.sortOrder}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
