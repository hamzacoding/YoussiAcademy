/**
 * Email notification system using Nodemailer
 * Supports transactional emails for messages, payouts, and course updates
 */

import nodemailer from "nodemailer";

const EMAIL_SERVER = process.env.EMAIL_SERVER;
const EMAIL_FROM = process.env.EMAIL_FROM || "noreply@aestheticacademy.com";

// Create reusable transporter
let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    if (!EMAIL_SERVER) {
      console.warn("EMAIL_SERVER not configured. Emails will be logged to console.");
      // Return a mock transporter for development
      return {
        sendMail: async (options: any) => {
          console.log("📧 [EMAIL MOCK]", options);
          return { messageId: "mock-id" };
        },
      };
    }

    transporter = nodemailer.createTransport(EMAIL_SERVER);
  }
  return transporter;
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send an email
 */
export async function sendEmail({ to, subject, html, text }: EmailOptions) {
  try {
    const transporter = getTransporter();

    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ""), // Strip HTML for text version
    });

    console.log("✉️ Email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Email error:", error);
    return { success: false, error };
  }
}

/**
 * Send new message notification
 */
export async function sendNewMessageNotification({
  recipientEmail,
  recipientName,
  senderName,
  subject,
  messagePreview,
  messageUrl,
}: {
  recipientEmail: string;
  recipientName: string;
  senderName: string;
  subject: string;
  messagePreview: string;
  messageUrl: string;
}) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #D4AF7C 0%, #C4A777 100%);
      padding: 30px;
      text-align: center;
      border-radius: 8px 8px 0 0;
    }
    .header h1 {
      color: white;
      margin: 0;
      font-size: 24px;
    }
    .content {
      background: #fff;
      padding: 30px;
      border: 1px solid #e5e5e5;
      border-top: none;
    }
    .message-box {
      background: #f9f9f9;
      border-left: 4px solid #D4AF7C;
      padding: 15px;
      margin: 20px 0;
    }
    .button {
      display: inline-block;
      background: #D4AF7C;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
    }
    .footer {
      text-align: center;
      color: #999;
      font-size: 12px;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e5e5;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>💎 Aesthetic Academy</h1>
  </div>
  <div class="content">
    <h2>Bonjour ${recipientName},</h2>
    <p>Vous avez reçu un nouveau message de <strong>${senderName}</strong>.</p>

    <div class="message-box">
      <strong>Sujet :</strong> ${subject}<br>
      <p>${messagePreview}</p>
    </div>

    <a href="${messageUrl}" class="button">Lire le message</a>

    <p>Cordialement,<br>L'équipe Aesthetic Academy</p>
  </div>
  <div class="footer">
    <p>© 2025 Aesthetic Academy. Tous droits réservés.</p>
    <p>Vous recevez cet email car vous êtes inscrit sur notre plateforme.</p>
  </div>
</body>
</html>
  `;

  return sendEmail({
    to: recipientEmail,
    subject: `💬 Nouveau message de ${senderName}`,
    html,
  });
}

/**
 * Send payout status update notification
 */
export async function sendPayoutStatusNotification({
  instructorEmail,
  instructorName,
  amount,
  currency,
  status,
  payoutUrl,
}: {
  instructorEmail: string;
  instructorName: string;
  amount: number;
  currency: string;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  payoutUrl: string;
}) {
  const statusMessages = {
    PROCESSING: {
      title: "🔄 Votre retrait est en cours de traitement",
      message: "Votre demande de retrait est en cours de traitement. Vous recevrez le virement sous 3-5 jours ouvrables.",
      color: "#3b82f6",
    },
    COMPLETED: {
      title: "✅ Votre retrait a été effectué",
      message: "Votre retrait a été traité avec succès. Le montant devrait apparaître sur votre compte bancaire sous peu.",
      color: "#10b981",
    },
    FAILED: {
      title: "❌ Votre retrait a échoué",
      message: "Votre demande de retrait n'a pas pu être traitée. Veuillez vérifier vos coordonnées bancaires et réessayer.",
      color: "#ef4444",
    },
  };

  const statusInfo = statusMessages[status];

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #D4AF7C 0%, #C4A777 100%);
      padding: 30px;
      text-align: center;
      border-radius: 8px 8px 0 0;
    }
    .header h1 {
      color: white;
      margin: 0;
      font-size: 24px;
    }
    .content {
      background: #fff;
      padding: 30px;
      border: 1px solid #e5e5e5;
      border-top: none;
    }
    .status-box {
      background: #f9f9f9;
      border-left: 4px solid ${statusInfo.color};
      padding: 15px;
      margin: 20px 0;
    }
    .amount {
      font-size: 32px;
      font-weight: bold;
      color: ${statusInfo.color};
      text-align: center;
      margin: 20px 0;
    }
    .button {
      display: inline-block;
      background: #D4AF7C;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
    }
    .footer {
      text-align: center;
      color: #999;
      font-size: 12px;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e5e5;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>💎 Aesthetic Academy</h1>
  </div>
  <div class="content">
    <h2>${statusInfo.title}</h2>
    <p>Bonjour ${instructorName},</p>

    <div class="amount">${amount.toFixed(2)} ${currency}</div>

    <div class="status-box">
      <p>${statusInfo.message}</p>
    </div>

    <a href="${payoutUrl}" class="button">Voir les détails</a>

    <p>Cordialement,<br>L'équipe Aesthetic Academy</p>
  </div>
  <div class="footer">
    <p>© 2025 Aesthetic Academy. Tous droits réservés.</p>
  </div>
</body>
</html>
  `;

  return sendEmail({
    to: instructorEmail,
    subject: statusInfo.title,
    html,
  });
}

/**
 * Send course status update notification
 */
export async function sendCourseStatusNotification({
  instructorEmail,
  instructorName,
  courseTitle,
  status,
  courseUrl,
  rejectionReason,
}: {
  instructorEmail: string;
  instructorName: string;
  courseTitle: string;
  status: "PUBLISHED" | "PENDING_REVIEW";
  courseUrl: string;
  rejectionReason?: string;
}) {
  const statusMessages = {
    PUBLISHED: {
      title: "🎉 Votre formation a été approuvée !",
      message: `Félicitations ! Votre formation "${courseTitle}" a été approuvée et est maintenant publiée sur la plateforme. Les étudiants peuvent désormais s'inscrire.`,
      color: "#10b981",
    },
    PENDING_REVIEW: {
      title: "📋 Votre formation est en cours de révision",
      message: `Votre formation "${courseTitle}" a été soumise pour révision. Notre équipe l'examinera dans les prochaines 48 heures.`,
      color: "#f59e0b",
    },
  };

  const statusInfo = statusMessages[status];

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #D4AF7C 0%, #C4A777 100%);
      padding: 30px;
      text-align: center;
      border-radius: 8px 8px 0 0;
    }
    .header h1 {
      color: white;
      margin: 0;
      font-size: 24px;
    }
    .content {
      background: #fff;
      padding: 30px;
      border: 1px solid #e5e5e5;
      border-top: none;
    }
    .status-box {
      background: #f9f9f9;
      border-left: 4px solid ${statusInfo.color};
      padding: 15px;
      margin: 20px 0;
    }
    .course-title {
      font-size: 20px;
      font-weight: bold;
      color: #D4AF7C;
      text-align: center;
      margin: 20px 0;
    }
    .button {
      display: inline-block;
      background: #D4AF7C;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
    }
    .footer {
      text-align: center;
      color: #999;
      font-size: 12px;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e5e5;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>💎 Aesthetic Academy</h1>
  </div>
  <div class="content">
    <h2>${statusInfo.title}</h2>
    <p>Bonjour ${instructorName},</p>

    <div class="course-title">${courseTitle}</div>

    <div class="status-box">
      <p>${statusInfo.message}</p>
      ${rejectionReason ? `<p><strong>Raison :</strong> ${rejectionReason}</p>` : ""}
    </div>

    <a href="${courseUrl}" class="button">Voir la formation</a>

    <p>Cordialement,<br>L'équipe Aesthetic Academy</p>
  </div>
  <div class="footer">
    <p>© 2025 Aesthetic Academy. Tous droits réservés.</p>
  </div>
</body>
</html>
  `;

  return sendEmail({
    to: instructorEmail,
    subject: statusInfo.title,
    html,
  });
}

/**
 * Send enrollment confirmation
 */
export async function sendEnrollmentConfirmation({
  studentEmail,
  studentName,
  courseTitle,
  instructorName,
  courseUrl,
}: {
  studentEmail: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  courseUrl: string;
}) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #D4AF7C 0%, #C4A777 100%);
      padding: 30px;
      text-align: center;
      border-radius: 8px 8px 0 0;
    }
    .header h1 {
      color: white;
      margin: 0;
      font-size: 24px;
    }
    .content {
      background: #fff;
      padding: 30px;
      border: 1px solid #e5e5e5;
      border-top: none;
    }
    .course-box {
      background: #f9f9f9;
      border-left: 4px solid #D4AF7C;
      padding: 15px;
      margin: 20px 0;
    }
    .button {
      display: inline-block;
      background: #D4AF7C;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
    }
    .footer {
      text-align: center;
      color: #999;
      font-size: 12px;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e5e5;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>💎 Aesthetic Academy</h1>
  </div>
  <div class="content">
    <h2>🎉 Inscription confirmée !</h2>
    <p>Bonjour ${studentName},</p>

    <p>Félicitations ! Vous êtes maintenant inscrit à la formation :</p>

    <div class="course-box">
      <h3 style="margin: 0 0 10px 0;">${courseTitle}</h3>
      <p style="margin: 0;"><strong>Formateur :</strong> ${instructorName}</p>
    </div>

    <p>Vous pouvez commencer à apprendre dès maintenant en cliquant sur le bouton ci-dessous.</p>

    <a href="${courseUrl}" class="button">Commencer la formation</a>

    <p>Bon apprentissage !<br>L'équipe Aesthetic Academy</p>
  </div>
  <div class="footer">
    <p>© 2025 Aesthetic Academy. Tous droits réservés.</p>
  </div>
</body>
</html>
  `;

  return sendEmail({
    to: studentEmail,
    subject: `🎉 Inscription confirmée : ${courseTitle}`,
    html,
  });
}
