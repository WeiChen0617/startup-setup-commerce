import Link from "next/link";
import { MockOrderList } from "@/components/MockOrderList";
import { listMockOrders } from "@/lib/api";

export default async function OrdersPage() {
  const orders = await listMockOrders();

  return (
    <main style={{ margin: "0 auto", maxWidth: "1040px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Mock order operations</p>
        <h1>Purchase intent queue</h1>
        <p>
          Inspect submitted sandbox orders and update the lightweight internal status used by the
          operator workflow.
        </p>
      </header>

      <MockOrderList initialOrders={orders} />
    </main>
  );
}
