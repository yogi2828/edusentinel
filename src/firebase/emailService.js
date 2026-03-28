import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

let initialized = false;

function ensureInit() {
  if (!initialized && PUBLIC_KEY && PUBLIC_KEY !== 'YOUR_EMAILJS_PUBLIC_KEY') {
    emailjs.init(PUBLIC_KEY);
    initialized = true;
  }
}

/**
 * Sends an email notification using EmailJS (free tier: 200/month).
 * Falls back to console logging if EmailJS is not configured.
 */
export const sendEmailNotification = async (to, subject, text) => {
  ensureInit();

  if (!initialized) {
    console.log(`[Email Mock] To: ${to}, Subject: ${subject}, Body: ${text}`);
    return;
  }

  try {
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
      to_email: to,
      subject: subject,
      message: text,
    });
    console.log('Email sent successfully to:', to);
  } catch (error) {
    console.error('EmailJS error:', error);
  }
};
