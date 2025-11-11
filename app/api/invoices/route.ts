import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const { customerEmail, amount, description } = await req.json();

    if (!customerEmail || !amount) {
      return NextResponse.json(
        { error: "Missing customerEmail or amount" },
        { status: 400 }
      );
    }

    if (!stripe) {
      // Demo fallback so your app still works without real Stripe key
      return NextResponse.json({
        invoiceId: "demo-invoice-id",
        invoiceNumber: "DEMO-001",
        hostedInvoiceUrl: "https://example.com/demo-invoice",
        mock: true,
      });
    }

    const existing = await stripe.customers.list({ email: customerEmail, limit: 1 });
    const customer =
      existing.data[0] ||
      (await stripe.customers.create({
        email: customerEmail,
        description: "Freelancer PM demo customer",
      }));

    await stripe.invoiceItems.create({
      customer: customer.id,
      amount: Math.round(Number(amount) * 100),
      currency: "eur",
      description: description || "Freelance services",
    });

    const invoice = await stripe.invoices.create({
      customer: customer.id,
      collection_method: "send_invoice",
      days_until_due: 7,
    });

    const finalized = await stripe.invoices.finalizeInvoice(invoice.id);
    await stripe.invoices.sendInvoice(finalized.id);

    return NextResponse.json({
      invoiceId: finalized.id,
      invoiceNumber: finalized.number,
      hostedInvoiceUrl: finalized.hosted_invoice_url,
    });
  } catch (error: any) {
    console.error("Stripe invoice error", error);
    return NextResponse.json(
      { error: error.message || "Invoice creation failed" },
      { status: 500 }
    );
  }
}

