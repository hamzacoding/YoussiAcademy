import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { sendEnrollmentConfirmation } from "@/lib/email";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// POST /api/webhooks/stripe - Handle Stripe webhooks
export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = headers().get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "No signature provided" },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      return NextResponse.json(
        { error: "Webhook signature verification failed" },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "checkout.session.expired":
        await handleCheckoutExpired(event.data.object as Stripe.Checkout.Session);
        break;

      case "payment_intent.succeeded":
        console.log("PaymentIntent succeeded:", event.data.object);
        break;

      case "payment_intent.payment_failed":
        await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  try {
    const { courseId, userId } = session.metadata!;

    // Update payment record
    await prisma.payment.updateMany({
      where: {
        stripePaymentId: session.id,
      },
      data: {
        status: "COMPLETED",
      },
    });

    // Create enrollment
    const enrollment = await prisma.enrollment.create({
      data: {
        userId: userId,
        courseId: courseId,
      },
    });

    // Update course enrollment count
    await prisma.course.update({
      where: { id: courseId },
      data: {
        enrollmentCount: {
          increment: 1,
        },
      },
    });

    // Send enrollment confirmation email
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        instructor: {
          select: { name: true },
        },
      },
    });

    if (user?.email && course) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
      const courseUrl = `${appUrl}/learn/${course.slug}`;

      sendEnrollmentConfirmation({
        studentEmail: user.email,
        studentName: user.name || user.email,
        courseTitle: course.title,
        instructorName: course.instructor.name || "Formateur",
        courseUrl,
      }).catch(error => {
        console.error("Failed to send enrollment confirmation email:", error);
      });
    }

    console.log("Enrollment created:", enrollment.id);
  } catch (error) {
    console.error("Error handling checkout completed:", error);
    throw error;
  }
}

async function handleCheckoutExpired(session: Stripe.Checkout.Session) {
  try {
    // Update payment record to failed
    await prisma.payment.updateMany({
      where: {
        stripePaymentId: session.id,
      },
      data: {
        status: "FAILED",
      },
    });

    console.log("Checkout session expired:", session.id);
  } catch (error) {
    console.error("Error handling checkout expired:", error);
    throw error;
  }
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  try {
    // Find payment by metadata or payment intent ID
    const payment = await prisma.payment.findFirst({
      where: {
        stripePaymentId: paymentIntent.id,
      },
    });

    if (payment) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
        },
      });
    }

    console.log("Payment failed:", paymentIntent.id);
  } catch (error) {
    console.error("Error handling payment failed:", error);
    throw error;
  }
}
