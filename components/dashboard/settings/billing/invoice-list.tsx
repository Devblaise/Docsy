import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Invoice } from "@/lib/dashboard/placeholder-data"
import { formatCents, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

const statusLabels: Record<Invoice["status"], string> = {
  paid: "Paid",
  open: "Due",
  void: "Void",
}

function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  return (
    <Card className="gap-0 pb-0 [--card-spacing:--spacing(6)]">
      <CardHeader className="border-b">
        <CardTitle id="invoices-title" className="text-lg font-semibold">
          Invoices
        </CardTitle>
      </CardHeader>
      {invoices.length === 0 ? (
        <p className="px-6 py-5 text-sm text-muted-foreground">
          No invoices yet.
        </p>
      ) : (
        <Table aria-labelledby="invoices-title">
          {/* The mockup has no column headings; screen readers still get them. */}
          <TableHeader className="sr-only">
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Invoice</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id} className="hover:bg-transparent">
                <TableCell className="w-full py-4 pl-6 text-[15px]">
                  <time dateTime={invoice.issuedAt.toISOString()}>
                    {formatDate(invoice.issuedAt)}
                  </time>
                </TableCell>
                <TableCell className="text-right text-muted-foreground tabular-nums">
                  {formatCents(invoice.amountCents)}
                </TableCell>
                <TableCell>
                  <Badge
                    className={cn(
                      "rounded-md font-mono uppercase",
                      invoice.status === "paid"
                        ? "bg-brand/15 text-brand"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {statusLabels[invoice.status]}
                  </Badge>
                </TableCell>
                <TableCell className="pr-6 text-right">
                  {/* Links to the provider's PDF once billing is connected. */}
                  <Button
                    variant="link"
                    className="h-auto px-0 text-foreground"
                    disabled={!invoice.pdfUrl}
                    aria-label={`Download invoice from ${formatDate(invoice.issuedAt)}`}
                  >
                    Download
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  )
}

export { InvoiceList }
