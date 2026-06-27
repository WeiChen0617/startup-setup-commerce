import type {
  AdminProductDto,
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductInput,
  CreateSceneInput,
  MockOrderDto,
  RejectProductInput,
  SceneSummaryDto,
  UpdateMockOrderStatusInput,
  UpdateProductInput,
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

export function createProduct(input: CreateProductInput): Promise<AdminProductDto> {
  return fetchJson<AdminProductDto>("/admin/products", {
    body: JSON.stringify(input),
    method: "POST",
  });
}

export function listAdminProducts(params: {
  curationStatus?: string;
  status?: string;
} = {}): Promise<AdminProductDto[]> {
  const searchParams = new URLSearchParams();

  if (params.curationStatus) {
    searchParams.set("curationStatus", params.curationStatus);
  }
  if (params.status) {
    searchParams.set("status", params.status);
  }

  const query = searchParams.toString();

  return fetchJson<AdminProductDto[]>(`/admin/products${query ? `?${query}` : ""}`);
}

export function getAdminProduct(productId: string): Promise<AdminProductDto> {
  return fetchJson<AdminProductDto>(`/admin/products/${encodeURIComponent(productId)}`);
}

export function updateProduct(
  productId: string,
  input: UpdateProductInput,
): Promise<AdminProductDto> {
  return fetchJson<AdminProductDto>(`/admin/products/${encodeURIComponent(productId)}`, {
    body: JSON.stringify(input),
    method: "PATCH",
  });
}

export function approveProduct(productId: string): Promise<AdminProductDto> {
  return fetchJson<AdminProductDto>(
    `/admin/products/${encodeURIComponent(productId)}/approve`,
    {
      method: "POST",
    },
  );
}

export function rejectProduct(
  productId: string,
  input: RejectProductInput,
): Promise<AdminProductDto> {
  return fetchJson<AdminProductDto>(
    `/admin/products/${encodeURIComponent(productId)}/reject`,
    {
      body: JSON.stringify(input),
      method: "POST",
    },
  );
}

export function publishProduct(productId: string): Promise<AdminProductDto> {
  return fetchJson<AdminProductDto>(
    `/admin/products/${encodeURIComponent(productId)}/publish`,
    {
      method: "POST",
    },
  );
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
