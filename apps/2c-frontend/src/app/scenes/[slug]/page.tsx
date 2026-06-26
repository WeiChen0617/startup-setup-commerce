import { SceneSandboxClient } from "@/components/SceneSandboxClient";
import { getScene } from "@/lib/api";

interface ScenePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ScenePage({ params }: ScenePageProps) {
  const { slug } = await params;
  const scene = await getScene(slug);

  return <SceneSandboxClient scene={scene} />;
}
