import type {
  CreatePurchaseIntentInput,
  MockOrderDto,
  ProductDetailDto,
  SceneDetailDto,
  SceneSummaryDto,
} from "@startup-setup-commerce/sandbox-contract";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function fetchJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  if (!response.ok) {
    const responseText = await response.text().catch(() => "");
    const details = responseText ? ` ${responseText}` : "";

    throw new Error(`Request failed with ${response.status}.${details}`);
  }

  return (await response.json()) as T;
}

export function listScenes(): Promise<SceneSummaryDto[]> {
  return fetchJson<SceneSummaryDto[]>("/public/scenes");
}

export function getScene(slug: string): Promise<SceneDetailDto> {
  return fetchJson<SceneDetailDto>(`/public/scenes/${encodeURIComponent(slug)}`);
}

export function getProduct(slug: string): Promise<ProductDetailDto> {
  return fetchJson<ProductDetailDto>(`/public/products/${encodeURIComponent(slug)}`);
}

export function submitPurchaseIntent(input: CreatePurchaseIntentInput): Promise<MockOrderDto> {
  return fetchJson<MockOrderDto>("/public/purchase-intents", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
