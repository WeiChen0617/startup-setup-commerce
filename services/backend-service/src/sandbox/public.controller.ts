import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import type { CreatePurchaseIntentInput } from "@startup-setup-commerce/sandbox-contract";
import { SandboxService } from "./sandbox.service";

@Controller("public")
export class PublicSandboxController {
  constructor(private readonly sandboxService: SandboxService) {}

  @Get("scenes")
  listPublicScenes() {
    return this.sandboxService.listPublicScenes();
  }

  @Get("scenes/:slug")
  getPublicScene(@Param("slug") slug: string) {
    return this.sandboxService.getPublicScene(slug);
  }

  @Get("products/:slug")
  getPublicProduct(@Param("slug") slug: string) {
    return this.sandboxService.getPublicProduct(slug);
  }

  @Post("purchase-intents")
  createPurchaseIntent(@Body() input: CreatePurchaseIntentInput) {
    return this.sandboxService.createPurchaseIntent(input);
  }
}
