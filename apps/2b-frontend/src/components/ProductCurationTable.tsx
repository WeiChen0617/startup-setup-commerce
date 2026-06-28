import Link from "next/link";
import type { AdminProductDto } from "@startup-setup-commerce/sandbox-contract";
import { formatGbp } from "@/lib/money";

interface ProductCurationTableProps {
  products: AdminProductDto[];
}

export function ProductCurationTable({ products }: ProductCurationTableProps) {
  if (products.length === 0) {
    return <p>No products are in the curation pool yet.</p>;
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ borderCollapse: "collapse", minWidth: "960px", width: "100%" }}>
        <thead>
          <tr>
            <th style={headerCellStyle}>Product</th>
            <th style={headerCellStyle}>Curation status</th>
            <th style={headerCellStyle}>Status</th>
            <th style={headerCellStyle}>Display price</th>
            <th style={headerCellStyle}>Estimated cost</th>
            <th style={headerCellStyle}>UK reference price</th>
            <th style={headerCellStyle}>Supplier confidence</th>
            <th style={headerCellStyle}>Detail</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td style={bodyCellStyle}>
                <strong>{product.displayNameEn}</strong>
                <br />
                <span>{product.name}</span>
              </td>
              <td style={bodyCellStyle}>{product.curationStatus}</td>
              <td style={bodyCellStyle}>{product.status}</td>
              <td style={bodyCellStyle}>{formatGbp(product.displayPricePence)}</td>
              <td style={bodyCellStyle}>{formatGbp(product.estimatedCostPence)}</td>
              <td style={bodyCellStyle}>{formatGbp(product.ukReferencePricePence)}</td>
              <td style={bodyCellStyle}>{product.supplierConfidence}</td>
              <td style={bodyCellStyle}>
                <Link href={`/products/${product.id}`}>View {product.displayNameEn}</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const headerCellStyle = {
  borderBottom: "1px solid #d4d4d8",
  padding: "10px",
  textAlign: "left",
} satisfies React.CSSProperties;

const bodyCellStyle = {
  borderBottom: "1px solid #e4e4e7",
  padding: "10px",
  verticalAlign: "top",
} satisfies React.CSSProperties;
