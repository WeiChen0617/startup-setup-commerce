import Link from "next/link";
import { SceneCreateForm } from "@/components/SceneCreateForm";
import { listAdminScenes } from "@/lib/api";

export default async function ScenesPage() {
  const scenes = await listAdminScenes();

  return (
    <main style={{ margin: "0 auto", maxWidth: "960px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Scene write sandbox</p>
        <h1>Scenes</h1>
        <p>Create one test scene, then use IDs from backend data to compose bundles.</p>
      </header>

      <SceneCreateForm />

      <section aria-label="Scenes" style={{ marginTop: "24px" }}>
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
                <p>ID: {scene.id}</p>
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
