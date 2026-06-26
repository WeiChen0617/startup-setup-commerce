import Link from "next/link";
import { listScenes } from "@/lib/api";

export default async function HomePage() {
  const scenes = await listScenes();

  return (
    <main style={{ margin: "0 auto", maxWidth: "960px", padding: "48px 20px" }}>
      <header>
        <p>Startup Setup Commerce</p>
        <h1>Browse scene-led setup ideas</h1>
        <p>
          Pick a scene, inspect the hotspots, add individual products or starter bundles, and
          submit a purchase intent for operator review.
        </p>
      </header>

      <section aria-label="Scenes">
        {scenes.length === 0 ? (
          <p>No public scenes are available yet.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gap: "16px",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            }}
          >
            {scenes.map((scene) => (
              <Link
                href={`/scenes/${scene.slug}`}
                key={scene.id}
                style={{
                  border: "1px solid #d4d4d8",
                  borderRadius: "14px",
                  color: "inherit",
                  display: "block",
                  overflow: "hidden",
                  textDecoration: "none",
                }}
              >
                <img
                  alt=""
                  src={scene.imageUrl}
                  style={{
                    aspectRatio: "16 / 10",
                    display: "block",
                    objectFit: "cover",
                    width: "100%",
                  }}
                />
                <div style={{ padding: "16px" }}>
                  <h2>{scene.title}</h2>
                  <p>{scene.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
