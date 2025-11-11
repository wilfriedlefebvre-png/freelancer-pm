import { NextRequest, NextResponse } from "next/server";
import { stripe, isStripeEnabled } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const { customerEmail, amount, description } = await req.json();

    if (!customerEmail || !amount) {
      return NextResponse.json(
        { error: "Missing customerEmail or amount" },
        { status: 400 }
      );
    }

    if (isStripeEnabled && stripe) {
      // 1. Find or create Stripe customer
      const existing = await stripe.customers.list({
        email: customerEmail,
        limit: 1,
      });

      const customer =
        existing.data[0] ||
        (await stripe.customers.create({
          email: customerEmail,
          description: "Freelancer PM demo customer",
        }));

      // 2. Create invoice item
      await stripe.invoiceItems.create({
        customer: customer.id,
        amount: Math.round(Number(amount) * 100), // to cents
        currency: "eur",
        description: description || "Freelance services",
      });

      // 3. Create & finalize invoice
      const invoice = await stripe.invoices.create({
        customer: customer.id,
        collection_method: "send_invoice",
        days_until_due: 7,
      });

      const finalized = await stripe.invoices.finalizeInvoice(invoice.id);

      // 4. Send invoice email
      await stripe.invoices.sendInvoice(finalized.id);

      return NextResponse.json({
        invoiceId: finalized.id,
        invoiceNumber: finalized.number,
        hostedInvoiceUrl: finalized.hosted_invoice_url,
      });
    } else {
      // Mock invoice generation
      const mockInvoiceNumber = `INV-${Date.now().toString().slice(-8)}`;
      return NextResponse.json({
        invoiceId: `mock_${Date.now()}`,
        invoiceNumber: mockInvoiceNumber,
        hostedInvoiceUrl: null,
        message: "Mock invoice created (Stripe not configured)",
      });
    }
  } catch (error: any) {
    console.error("Stripe invoice error", error);
    return NextResponse.json(
      { error: error.message || "Invoice creation failed" },
      { status: 500 }
    );
  }
}

