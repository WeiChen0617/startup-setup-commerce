import type {
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductInput,
  CreateSceneInput,
  MockOrderDto,
  ProductDto,
  SceneSummaryDto,
  UpdateMockOrderStatusInput,
} from "@startup-setup-commerce/sandbox-contract";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export async function fetchJson<T>(path: string, init: RequestInit = {}): Promise<T> {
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

export function listAdminScenes(): Promise<SceneSummaryDto[]> {
  return fetchJson<SceneSummaryDto[]>("/public/scenes");
}

export function listMockOrders(): Promise<MockOrderDto[]> {
  return fetchJson<MockOrderDto[]>("/admin/mock-orders");
}

export function updateMockOrderStatus(
  orderId: string,
  input: UpdateMockOrderStatusInput,
): Promise<MockOrderDto> {
  return fetchJson<MockOrderDto>(
    `/admin/mock-orders/${encodeURIComponent(orderId)}/status`,
    {
      body: JSON.stringify(input),
      method: "PATCH",
    },
  );
}

export function createProduct(input: CreateProductInput): Promise<ProductDto> {
  return fetchJson<ProductDto>("/admin/products", {
    body: JSON.stringify(input),
    method: "POST",
  });
}

export function createScene(input: CreateSceneInput): Promise<SceneSummaryDto> {
  return fetchJson<SceneSummaryDto>("/admin/scenes", {
    body: JSON.stringify(input),
    method: "POST",
  });
}

export function createHotspot(input: CreateHotspotInput): Promise<unknown> {
  return fetchJson<unknown>("/admin/hotspots", {
    body: JSON.stringify(input),
    method: "POST",
  });
}

export function createBundle(input: CreateBundleInput): Promise<unknown> {
  return fetchJson<unknown>("/admin/bundles", {
    body: JSON.stringify(input),
    method: "POST",
  });
}
