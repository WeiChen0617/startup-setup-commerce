import { Module } from "@nestjs/common";
import { SandboxModule } from "./sandbox/sandbox.module";

@Module({
  imports: [SandboxModule],
})
export class AppModule {}
