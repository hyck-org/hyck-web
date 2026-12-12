import { env, isBrevoConfigured } from "@/lib/env";
import { formatINR } from "@/lib/utils";
import type { Order } from "@/types";

interface SendEmailParams {
  to: Array<{ email: string; name?: string }>;
  subject: string;
  htmlContent: string;
}

export async function sendBrevoEmail(params: SendEmailParams): Promise<{
  sent: boolean;
  mode: "live" | "demo";
  messageId?: string;
  error?: string;
}> {
  if (!isBrevoConfigured()) {
    console.info("[HYCK Brevo Demo Mode] Email prepared:", {
      to: params.to,
      subject: params.subject,
    });
    return { sent: true, mode: "demo", messageId: `demo-${Date.now()}` };
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": env.brevoApiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: {
          email: env.brevoSenderEmail,
          name: env.brevoSenderName,
        },
        to: params.to,
        subject: params.subject,
        htmlContent: params.htmlContent,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      return {
        sent: false,
        mode: "live",
        error: `Brevo API error (${response.status}): ${errorBody}`,
      };
    }

    const data = (await response.json()) as { messageId?: string };
    return { sent: true, mode: "live", messageId: data.messageId };
  } catch (err) {
    return {
      sent: false,
      mode: "live",
      error: err instanceof Error ? err.message : "Failed to send Brevo email",
    };
  }
}

export function buildOrderConfirmationHtml(order: Order): string {
  const itemRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #ececec;font-size:14px;color:#111;">
          <strong>${item.name}</strong>
          ${item.size ? `<div style="color:#666;font-size:12px;">Size: ${item.size}</div>` : ""}
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #ececec;text-align:center;font-size:14px;color:#555;">x${item.quantity}</td>
        <td style="padding:12px 0;border-bottom:1px solid #ececec;text-align:right;font-size:14px;font-weight:600;color:#111;">${formatINR(item.price * item.quantity)}</td>
      </tr>`
    )
    .join("");

  return `
  <!doctype html>
  <html>
    <body style="margin:0;padding:24px;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e5e5;">
        <div style="background:#0a0a0a;color:#ffffff;padding:28px 32px;">
          <div style="font-size:20px;font-weight:800;letter-spacing:2px;">HYCK</div>
          <h1 style="margin:12px 0 4px;font-size:24px;font-weight:700;">Order Confirmed</h1>
          <p style="margin:0;color:#a3a3a3;font-size:14px;">Order #${order.order_number} &middot; Everyday Essentials</p>
        </div>
        <div style="padding:28px 32px;">
          <p style="margin:0 0 16px;font-size:15px;color:#262626;">Hi ${order.customer_name},</p>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#525252;">
            Thank you for shopping with <strong>HYCK</strong>. Your order has been received and is now being prepared for dispatch.
          </p>
          <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
            <thead>
              <tr>
                <th style="text-align:left;padding-bottom:8px;border-bottom:2px solid #111;font-size:12px;text-transform:uppercase;color:#737373;">Item</th>
                <th style="text-align:center;padding-bottom:8px;border-bottom:2px solid #111;font-size:12px;text-transform:uppercase;color:#737373;">Qty</th>
                <th style="text-align:right;padding-bottom:8px;border-bottom:2px solid #111;font-size:12px;text-transform:uppercase;color:#737373;">Total</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
          </table>
          <div style="background:#fafafa;border-radius:12px;padding:16px;margin-bottom:24px;">
            <div style="display:flex;justify-content:space-between;font-size:14px;color:#525252;margin-bottom:6px;">
              <span>Subtotal</span><span>${formatINR(order.subtotal)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:14px;color:#525252;margin-bottom:10px;">
              <span>Shipping</span><span>${order.shipping_fee === 0 ? "FREE" : formatINR(order.shipping_fee)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;color:#111;border-top:1px solid #e5e5e5;padding-top:10px;">
              <span>Total Paid</span><span>${formatINR(order.total)}</span>
            </div>
          </div>
          <div style="font-size:13px;color:#525252;line-height:1.6;">
            <strong>Shipping Address:</strong><br/>
            ${order.shipping_address.full_name}<br/>
            ${order.shipping_address.address_line1}${order.shipping_address.address_line2 ? `, ${order.shipping_address.address_line2}` : ""}<br/>
            ${order.shipping_address.city}, ${order.shipping_address.state} - ${order.shipping_address.postal_code}
          </div>
        </div>
        <div style="background:#fafafa;padding:20px 32px;text-align:center;font-size:12px;color:#737373;border-top:1px solid #ececec;">
          &copy; ${new Date().getFullYear()} HYCK Apparel. Apparel, Accessories and More &mdash; Designed for Your Lifestyle.
        </div>
      </div>
    </body>
  </html>`;
}

export async function sendOrderNotifications(order: Order) {
  const customerResult = await sendBrevoEmail({
    to: [{ email: order.customer_email, name: order.customer_name }],
    subject: `HYCK Order Confirmed — #${order.order_number}`,
    htmlContent: buildOrderConfirmationHtml(order),
  });

  const adminResult = await sendBrevoEmail({
    to: [{ email: env.adminNotificationEmail, name: "HYCK Admin" }],
    subject: `[New Order] #${order.order_number} — ${formatINR(order.total)}`,
    htmlContent: buildOrderConfirmationHtml(order),
  });

  return { customerResult, adminResult };
}

export async function sendOrderStatusUpdateEmail(order: Order) {
  return sendBrevoEmail({
    to: [{ email: order.customer_email, name: order.customer_name }],
    subject: `HYCK Order #${order.order_number} is now ${order.status.toUpperCase()}`,
    htmlContent: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e5e5;border-radius:12px;">
        <h2 style="margin:0 0 12px;color:#111;">HYCK Order Update</h2>
        <p style="color:#444;font-size:14px;">Hi ${order.customer_name},</p>
        <p style="color:#444;font-size:14px;">
          Your order <strong>#${order.order_number}</strong> status has been updated to:
          <strong style="text-transform:uppercase;color:#000;"> ${order.status}</strong>.
        </p>
        <p style="color:#666;font-size:13px;">Total: ${formatINR(order.total)}</p>
      </div>
    `,
  });
}
