import nodemailer from "nodemailer";

function isEmailConfigured() {
  return Boolean(
    process.env.EMAIL_SERVER_HOST &&
      process.env.EMAIL_SERVER_USER &&
      process.env.EMAIL_SERVER_PASSWORD
  );
}

function getTransport() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST,
    port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
    secure: Number(process.env.EMAIL_SERVER_PORT) === 465,
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
  });
}

export async function sendTransactionalEmail(options: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; reason?: string }> {
  if (!isEmailConfigured()) {
    console.warn(
      `[e-mail] Envio ignorado (SMTP não configurado). Destinatário: ${options.to}, assunto: "${options.subject}".`
    );
    return { sent: false, reason: "smtp_nao_configurado" };
  }

  try {
    await getTransport().sendMail({
      from: process.env.EMAIL_FROM ?? "Cerne <naoresponda@cerne.app>",
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    return { sent: true };
  } catch (error) {
    console.error("[e-mail] Falha ao enviar:", error);
    return { sent: false, reason: "falha_no_envio" };
  }
}

export function buildPasswordResetEmailHtml(resetUrl: string) {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
      <h1 style="font-size: 20px;">Redefinir sua senha no Cerne</h1>
      <p>Clique no botão abaixo para escolher uma nova senha. Este link expira em 1 hora.</p>
      <p>
        <a href="${resetUrl}"
           style="display:inline-block;padding:12px 20px;background:#1a1a1a;color:#fff;text-decoration:none;border-radius:8px;">
          Redefinir senha
        </a>
      </p>
      <p>Se você não pediu essa alteração, pode ignorar esta mensagem — sua senha continua a mesma.</p>
    </div>
  `;
}

export function buildNotificationEmailHtml(titulo: string, corpo: string, urlDestino?: string) {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
      <h1 style="font-size: 20px;">${titulo}</h1>
      <p>${corpo}</p>
      ${
        urlDestino
          ? `<p>
        <a href="${urlDestino}"
           style="display:inline-block;padding:12px 20px;background:#1a1a1a;color:#fff;text-decoration:none;border-radius:8px;">
          Abrir no Cerne
        </a>
      </p>`
          : ""
      }
    </div>
  `;
}

export function buildVerificationEmailHtml(verificationUrl: string) {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
      <h1 style="font-size: 20px;">Confirme seu e-mail no Cerne</h1>
      <p>Clique no botão abaixo para confirmar seu e-mail e ativar sua conta.</p>
      <p>
        <a href="${verificationUrl}"
           style="display:inline-block;padding:12px 20px;background:#1a1a1a;color:#fff;text-decoration:none;border-radius:8px;">
          Confirmar e-mail
        </a>
      </p>
      <p>Se você não criou uma conta no Cerne, pode ignorar esta mensagem.</p>
    </div>
  `;
}
