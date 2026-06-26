import { Module } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AdminSandboxController } from "./admin.controller";
import { PublicSandboxController } from "./public.controller";
import { SandboxService } from "./sandbox.service";

@Module({
  controllers: [PublicSandboxController, AdminSandboxController],
  providers: [PrismaService, SandboxService],
})
export class SandboxModule {}
