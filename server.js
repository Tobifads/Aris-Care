const path = require('path');
const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT || 3001);

// JSON body parser for contact / callback endpoints
app.use(express.json({ limit: '256kb' }));

// 4MB cap so the form fits inside Vercel Hobby's 4.5MB request body limit.
// Local-only deploys can raise this without further changes.
const MAX_CV_BYTES = 4 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CV_BYTES }
});

const allowedMimeTypes = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]);

// Default destination inbox for everything submitted on the site.
// Override per-purpose by setting STAFFING_EMAIL / CONTACT_EMAIL / CALLBACK_EMAIL / CAREERS_EMAIL in .env.
const DEFAULT_INBOX = process.env.SITE_INBOX || 'info@ariscareltd.co.uk';

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function isValidEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });
}

function fromAddress() {
  return process.env.SITE_FROM || process.env.STAFFING_FROM || process.env.SMTP_USER;
}

// ---------------------------------------------------------------------------
// Staffing application (homepage embedded card) — preserved from before
// ---------------------------------------------------------------------------
app.post('/api/staffing/apply', upload.single('cv'), async (req, res) => {
  try {
    const { fullName, phone, email, role, clientExperience } = req.body;
    const cvFile = req.file;

    if (!fullName || !phone || !email || !role || !clientExperience) {
      return res.status(400).json({ error: 'Please complete all required fields.' });
    }

    if (!cvFile) {
      return res.status(400).json({ error: 'Please upload your CV.' });
    }

    const hasAllowedExtension = /\.(pdf|doc|docx)$/i.test(cvFile.originalname || '');
    if (!allowedMimeTypes.has(cvFile.mimetype) && !hasAllowedExtension) {
      return res.status(400).json({ error: 'CV must be PDF, DOC, or DOCX format.' });
    }

    const transporter = createTransporter();
    if (!transporter) {
      return res.status(500).json({
        error: 'Email service is not configured. Set SMTP environment variables.'
      });
    }

    const toEmail = process.env.STAFFING_EMAIL || DEFAULT_INBOX;
    const fromEmail = fromAddress();

    const safe = {
      name: escapeHtml(fullName),
      phone: escapeHtml(phone),
      email: escapeHtml(email),
      role: escapeHtml(role),
      experience: escapeHtml(clientExperience).replace(/\n/g, '<br>')
    };

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: `New Staffing Application: ${fullName}`,
      text:
        `New staffing application received.\n\n` +
        `Name: ${fullName}\n` +
        `Phone: ${phone}\n` +
        `Email: ${email}\n` +
        `Role: ${role}\n\n` +
        `Relevant customer/client interaction experience:\n${clientExperience}\n`,
      html:
        `<h2>New Staffing Application</h2>` +
        `<p><strong>Name:</strong> ${safe.name}</p>` +
        `<p><strong>Phone:</strong> ${safe.phone}</p>` +
        `<p><strong>Email:</strong> ${safe.email}</p>` +
        `<p><strong>Role:</strong> ${safe.role}</p>` +
        `<p><strong>Experience:</strong><br>${safe.experience}</p>`,
      attachments: [
        {
          filename: cvFile.originalname,
          content: cvFile.buffer,
          contentType: cvFile.mimetype
        }
      ]
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to submit application. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// Contact form ("Send a message" on the homepage)
// ---------------------------------------------------------------------------
app.post('/api/contact', async (req, res) => {
  try {
    const { name, phone, email, service, message } = req.body || {};

    if (!name || !phone || !email || !message) {
      return res.status(400).json({ error: 'Please complete all required fields.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const transporter = createTransporter();
    if (!transporter) {
      return res.status(500).json({
        error: 'Email service is not configured. Set SMTP environment variables.'
      });
    }

    const toEmail = process.env.CONTACT_EMAIL || DEFAULT_INBOX;
    const fromEmail = fromAddress();

    const safe = {
      name: escapeHtml(name),
      phone: escapeHtml(phone),
      email: escapeHtml(email),
      service: escapeHtml(service || 'Not specified'),
      message: escapeHtml(message).replace(/\n/g, '<br>')
    };

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: `New website enquiry: ${name}`,
      text:
        `New enquiry from the website contact form.\n\n` +
        `Name: ${name}\n` +
        `Phone: ${phone}\n` +
        `Email: ${email}\n` +
        `Service: ${service || 'Not specified'}\n\n` +
        `Message:\n${message}\n`,
      html:
        `<h2>New website enquiry</h2>` +
        `<p><strong>Name:</strong> ${safe.name}</p>` +
        `<p><strong>Phone:</strong> ${safe.phone}</p>` +
        `<p><strong>Email:</strong> ${safe.email}</p>` +
        `<p><strong>Service:</strong> ${safe.service}</p>` +
        `<p><strong>Message:</strong><br>${safe.message}</p>`
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to send your message. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// Callback request (modal on every page)
// ---------------------------------------------------------------------------
app.post('/api/callback', async (req, res) => {
  try {
    const { name, phone, time, topic } = req.body || {};

    if (!name || !phone) {
      return res.status(400).json({ error: 'Please provide name and phone number.' });
    }

    const transporter = createTransporter();
    if (!transporter) {
      return res.status(500).json({
        error: 'Email service is not configured. Set SMTP environment variables.'
      });
    }

    const toEmail = process.env.CALLBACK_EMAIL || DEFAULT_INBOX;
    const fromEmail = fromAddress();

    const safe = {
      name: escapeHtml(name),
      phone: escapeHtml(phone),
      time: escapeHtml(time || 'No preference'),
      topic: escapeHtml(topic || 'Not specified')
    };

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject: `Callback request: ${name}`,
      text:
        `New callback request.\n\n` +
        `Name: ${name}\n` +
        `Phone: ${phone}\n` +
        `Preferred time: ${time || 'No preference'}\n` +
        `Reason: ${topic || 'Not specified'}\n`,
      html:
        `<h2>New callback request</h2>` +
        `<p><strong>Name:</strong> ${safe.name}</p>` +
        `<p><strong>Phone:</strong> ${safe.phone}</p>` +
        `<p><strong>Preferred time:</strong> ${safe.time}</p>` +
        `<p><strong>Reason:</strong> ${safe.topic}</p>`
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to submit callback request. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// Careers application (the simplified careers.html form, with CV upload)
// ---------------------------------------------------------------------------
app.post('/api/careers/apply', upload.single('appCV'), async (req, res) => {
  try {
    const { appName, appEmail, appPhone, appMessage } = req.body || {};
    const cvFile = req.file;

    if (!appName || !appEmail || !appPhone) {
      return res.status(400).json({ error: 'Please complete all required fields.' });
    }
    if (!isValidEmail(appEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!cvFile) {
      return res.status(400).json({ error: 'Please upload your CV.' });
    }

    const hasAllowedExtension = /\.(pdf|doc|docx)$/i.test(cvFile.originalname || '');
    if (!allowedMimeTypes.has(cvFile.mimetype) && !hasAllowedExtension) {
      return res.status(400).json({ error: 'CV must be PDF, DOC, or DOCX format.' });
    }

    const transporter = createTransporter();
    if (!transporter) {
      return res.status(500).json({
        error: 'Email service is not configured. Set SMTP environment variables.'
      });
    }

    const toEmail = process.env.CAREERS_EMAIL || DEFAULT_INBOX;
    const fromEmail = fromAddress();

    const safe = {
      name: escapeHtml(appName),
      email: escapeHtml(appEmail),
      phone: escapeHtml(appPhone),
      message: escapeHtml(appMessage || '(none)').replace(/\n/g, '<br>')
    };

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      replyTo: appEmail,
      subject: `New Careers Application: ${appName}`,
      text:
        `New careers application received.\n\n` +
        `Name: ${appName}\n` +
        `Email: ${appEmail}\n` +
        `Phone: ${appPhone}\n\n` +
        `Message:\n${appMessage || '(none)'}\n`,
      html:
        `<h2>New Careers Application</h2>` +
        `<p><strong>Name:</strong> ${safe.name}</p>` +
        `<p><strong>Email:</strong> ${safe.email}</p>` +
        `<p><strong>Phone:</strong> ${safe.phone}</p>` +
        `<p><strong>Message:</strong><br>${safe.message}</p>`,
      attachments: [
        {
          filename: cvFile.originalname,
          content: cvFile.buffer,
          contentType: cvFile.mimetype
        }
      ]
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to submit application. Please try again.' });
  }
});

if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'CV file size must be 4MB or less.' });
  }
  return next(error);
});

// Run as a standalone server only when invoked directly (e.g. `node server.js`).
// When required as a module (e.g. by the Vercel serverless wrapper in /api/index.js),
// we just export the Express app.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Aris Care site API listening on port ${PORT} (default inbox: ${DEFAULT_INBOX})`);
  });
}

module.exports = app;
