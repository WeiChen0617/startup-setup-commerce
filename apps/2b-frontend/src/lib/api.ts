import type {
  AdminBundleDto,
  AdminProductAlternativeDto,
  AdminProductDto,
  CreateAssetInput,
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductAlternativeInput,
  CreateProductInput,
  CreateSceneInput,
  MockOrderDto,
  PromptTemplateDto,
  RejectProductInput,
  RenderedPromptDto,
  RenderPromptInput,
  SandboxAssetDto,
  SceneSummaryDto,
  UpdateAssetInput,
  UpdateBundleInput,
  UpdateMockOrderFeedbackInput,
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

export async function fetchMaybeJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T | void> {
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

  if (response.status === 204) {
    return undefined;
  }

  const responseText = await response.text();

  return responseText ? (JSON.parse(responseText) as T) : undefined;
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

export function updateMockOrderFeedback(
  orderId: string,
  input: UpdateMockOrderFeedbackInput,
): Promise<MockOrderDto> {
  return fetchJson<MockOrderDto>(
    `/admin/mock-orders/${encodeURIComponent(orderId)}/operator-feedback`,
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

export function listAdminBundles(): Promise<AdminBundleDto[]> {
  return fetchJson<AdminBundleDto[]>("/admin/bundles");
}

export function updateBundle(
  bundleId: string,
  input: UpdateBundleInput,
): Promise<AdminBundleDto> {
  return fetchJson<AdminBundleDto>(`/admin/bundles/${encodeURIComponent(bundleId)}`, {
    body: JSON.stringify(input),
    method: "PATCH",
  });
}

export function createProductAlternative(
  input: CreateProductAlternativeInput,
): Promise<AdminProductAlternativeDto> {
  return fetchJson<AdminProductAlternativeDto>("/admin/product-alternatives", {
    body: JSON.stringify(input),
    method: "POST",
  });
}

export function deleteProductAlternative(
  alternativeId: string,
): Promise<void | unknown> {
  return fetchMaybeJson<unknown>(
    `/admin/product-alternatives/${encodeURIComponent(alternativeId)}`,
    {
      method: "DELETE",
    },
  );
}

export function createAsset(input: CreateAssetInput): Promise<SandboxAssetDto> {
  return fetchJson<SandboxAssetDto>("/admin/assets", {
    body: JSON.stringify(input),
    method: "POST",
  });
}

export function updateAsset(
  assetId: string,
  input: UpdateAssetInput,
): Promise<SandboxAssetDto> {
  return fetchJson<SandboxAssetDto>(`/admin/assets/${encodeURIComponent(assetId)}`, {
    body: JSON.stringify(input),
    method: "PATCH",
  });
}

export function deleteAsset(assetId: string): Promise<void | unknown> {
  return fetchMaybeJson<unknown>(`/admin/assets/${encodeURIComponent(assetId)}`, {
    method: "DELETE",
  });
}

export function listPromptTemplates(): Promise<PromptTemplateDto[]> {
  return fetchJson<PromptTemplateDto[]>("/admin/prompt-templates");
}

export function renderPrompt(
  templateId: string,
  input: RenderPromptInput,
): Promise<RenderedPromptDto> {
  return fetchJson<RenderedPromptDto>(
    `/admin/prompt-templates/${encodeURIComponent(templateId)}/render`,
    {
      body: JSON.stringify(input),
      method: "POST",
    },
  );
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
