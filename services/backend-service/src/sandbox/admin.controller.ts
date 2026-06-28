import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from "@nestjs/common";
import type {
  CreateAssetInput,
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductAlternativeInput,
  CreateProductInput,
  CreateSceneInput,
  RejectProductInput,
  RenderPromptInput,
  UpdateAssetInput,
  UpdateBundleInput,
  UpdateMockOrderFeedbackInput,
  UpdateMockOrderStatusInput,
  UpdateProductInput,
} from "@startup-setup-commerce/sandbox-contract";
import { SandboxService } from "./sandbox.service";

@Controller("admin")
export class AdminSandboxController {
  constructor(private readonly sandboxService: SandboxService) {}

  @Get("mock-orders")
  listMockOrders() {
    return this.sandboxService.listMockOrders();
  }

  @Patch("mock-orders/:id/status")
  updateMockOrderStatus(@Param("id") id: string, @Body() input: UpdateMockOrderStatusInput) {
    return this.sandboxService.updateMockOrderStatus(id, input);
  }

  @Patch("mock-orders/:id/operator-feedback")
  updateMockOrderFeedback(@Param("id") id: string, @Body() input: UpdateMockOrderFeedbackInput) {
    return this.sandboxService.updateMockOrderFeedback(id, input);
  }

  @Get("products")
  listProducts(@Query("curationStatus") curationStatus?: string, @Query("status") status?: string) {
    return this.sandboxService.listAdminProducts({ curationStatus, status });
  }

  @Get("products/:id")
  getProduct(@Param("id") id: string) {
    return this.sandboxService.getAdminProduct(id);
  }

  @Post("products")
  createProduct(@Body() input: CreateProductInput) {
    return this.sandboxService.createProduct(input);
  }

  @Patch("products/:id")
  updateProduct(@Param("id") id: string, @Body() input: UpdateProductInput) {
    return this.sandboxService.updateProduct(id, input);
  }

  @Post("products/:id/approve")
  @HttpCode(200)
  approveProduct(@Param("id") id: string) {
    return this.sandboxService.approveProduct(id);
  }

  @Post("products/:id/reject")
  @HttpCode(200)
  rejectProduct(@Param("id") id: string, @Body() input: RejectProductInput) {
    return this.sandboxService.rejectProduct(id, input);
  }

  @Post("products/:id/publish")
  @HttpCode(200)
  publishProduct(@Param("id") id: string) {
    return this.sandboxService.publishProduct(id);
  }

  @Post("scenes")
  createScene(@Body() input: CreateSceneInput) {
    return this.sandboxService.createScene(input);
  }

  @Post("hotspots")
  createHotspot(@Body() input: CreateHotspotInput) {
    return this.sandboxService.createHotspot(input);
  }

  @Post("bundles")
  createBundle(@Body() input: CreateBundleInput) {
    return this.sandboxService.createBundle(input);
  }

  @Get("bundles")
  listBundles() {
    return this.sandboxService.listAdminBundles();
  }

  @Patch("bundles/:id")
  updateBundle(@Param("id") id: string, @Body() input: UpdateBundleInput) {
    return this.sandboxService.updateBundle(id, input);
  }

  @Post("product-alternatives")
  createProductAlternative(@Body() input: CreateProductAlternativeInput) {
    return this.sandboxService.createProductAlternative(input);
  }

  @Delete("product-alternatives/:id")
  deleteProductAlternative(@Param("id") id: string) {
    return this.sandboxService.deleteProductAlternative(id);
  }

  @Post("assets")
  createAsset(@Body() input: CreateAssetInput) {
    return this.sandboxService.createAsset(input);
  }

  @Patch("assets/:id")
  updateAsset(@Param("id") id: string, @Body() input: UpdateAssetInput) {
    return this.sandboxService.updateAsset(id, input);
  }

  @Delete("assets/:id")
  deleteAsset(@Param("id") id: string) {
    return this.sandboxService.deleteAsset(id);
  }

  @Get("prompt-templates")
  listPromptTemplates() {
    return this.sandboxService.listPromptTemplates();
  }

  @Post("prompt-templates/:id/render")
  @HttpCode(200)
  renderPromptTemplate(@Param("id") id: string, @Body() input: RenderPromptInput) {
    return this.sandboxService.renderPromptTemplate(id, input);
  }
}
