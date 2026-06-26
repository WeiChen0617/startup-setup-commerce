import Link from "next/link";

const consoleSections = [
  {
    href: "/products",
    title: "Products",
    description: "Inspect the seeded product catalogue placeholder and scene-linked price anchors.",
  },
  {
    href: "/scenes",
    title: "Scenes",
    description: "Review public sandbox scenes and their current publication status.",
  },
  {
    href: "/bundles",
    title: "Bundles",
    description: "Understand how starter bundles will anchor setup choices before Task 8 writes.",
  },
  {
    href: "/orders",
    title: "Mock Orders",
    description: "Inspect mock purchase intents and update their internal sandbox status.",
  },
];

export default function OperatorHomePage() {
  return (
    <main style={{ margin: "0 auto", maxWidth: "960px", padding: "48px 20px" }}>
      <header>
        <p>2B operator console</p>
        <h1>Sandbox operations dashboard</h1>
        <p>
          Read scene-led commerce data and move mock orders through lightweight operator
          statuses while the writable admin flows are still being built.
        </p>
      </header>

      <nav aria-label="Operator console sections">
        <div
          style={{
            display: "grid",
            gap: "16px",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          }}
        >
          {consoleSections.map((section) => (
            <Link
              href={section.href}
              key={section.href}
              style={{
                border: "1px solid #d4d4d8",
                borderRadius: "14px",
                color: "inherit",
                display: "block",
                padding: "18px",
                textDecoration: "none",
              }}
            >
              <h2>{section.title}</h2>
              <p>{section.description}</p>
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
