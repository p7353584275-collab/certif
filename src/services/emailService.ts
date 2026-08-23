import emailjs from '@emailjs/browser';

export const emailConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY
};

export function isEmailConfigured() {
  return Boolean(emailConfig.serviceId && emailConfig.templateId && emailConfig.publicKey);
}

export async function sendCertificateLink(params: { to: string; name: string; id: string; url: string }) {
  if (!isEmailConfigured()) {
    throw new Error('Email service is not configured. Add the EmailJS configuration to your environment variables.');
  }
  const { serviceId, templateId, publicKey } = emailConfig;
  if (!serviceId || !templateId || !publicKey) {
    throw new Error('Email service is not configured. Add the EmailJS configuration to your environment variables.');
  }
  return emailjs.send(serviceId, templateId, {
    to_email: params.to,
    recipient_name: params.name,
    certificate_id: params.id,
    verification_url: params.url
  }, { publicKey });
}
