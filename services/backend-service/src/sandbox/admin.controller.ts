import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import type {
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductInput,
  CreateSceneInput,
  UpdateMockOrderStatusInput,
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

  @Post("products")
  createProduct(@Body() input: CreateProductInput) {
    return this.sandboxService.createProduct(input);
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
}
