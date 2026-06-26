import { Body, Controller, Get, Param, Patch } from "@nestjs/common";
import { UpdateMockOrderStatusInput } from "@startup-setup-commerce/sandbox-contract";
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
}
