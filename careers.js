// Careers page — simple "send your details + CV" form
document.addEventListener('DOMContentLoaded', () => {
  // Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile menu toggle
  const hamburger = document.getElementById('hamburger');
  const mobilePanel = document.getElementById('mobilePanel');

  if (hamburger && mobilePanel) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobilePanel.classList.contains('show');
      mobilePanel.classList.toggle('show');
      hamburger.setAttribute('aria-expanded', !isOpen);
    });
  }

  // Callback modal
  const backdrop = document.getElementById('backdrop');
  const closeModal = document.getElementById('closeModal');
  const callbackBtnTop = document.getElementById('callbackBtnTop');

  if (callbackBtnTop && backdrop) {
    callbackBtnTop.addEventListener('click', () => {
      backdrop.style.display = 'flex';
      backdrop.setAttribute('aria-hidden', 'false');
    });
  }

  if (closeModal && backdrop) {
    closeModal.addEventListener('click', () => {
      backdrop.style.display = 'none';
      backdrop.setAttribute('aria-hidden', 'true');
    });

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.style.display = 'none';
        backdrop.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // Callback form validation
  const callbackForm = document.getElementById('callbackForm');
  const cbOk = document.getElementById('cbOk');
  const cbBad = document.getElementById('cbBad');
  const cbBadText = document.getElementById('cbBadText');

  if (callbackForm && cbOk && cbBad && cbBadText) {
    callbackForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('cbName').value.trim();
      const phone = document.getElementById('cbPhone').value.trim();

      cbOk.style.display = 'none';
      cbBad.style.display = 'none';

      if (!name) {
        cbBad.style.display = 'block';
        cbBadText.textContent = 'Please enter your name';
        return;
      }

      if (!phone) {
        cbBad.style.display = 'block';
        cbBadText.textContent = 'Please enter your phone number';
        return;
      }

      cbOk.style.display = 'block';
      callbackForm.reset();

      setTimeout(() => {
        if (backdrop) {
          backdrop.style.display = 'none';
          backdrop.setAttribute('aria-hidden', 'true');
        }
        cbOk.style.display = 'none';
      }, 2000);
    });
  }

  // Application form validation
  const applicationForm = document.getElementById('applicationForm');
  const appOk = document.getElementById('appOk');
  const appBad = document.getElementById('appBad');
  const appBadText = document.getElementById('appBadText');

  if (applicationForm && appOk && appBad && appBadText) {
    applicationForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('appName').value.trim();
      const email = document.getElementById('appEmail').value.trim();
      const phone = document.getElementById('appPhone').value.trim();
      const cvInput = document.getElementById('appCV');
      const cvFile = cvInput.files && cvInput.files[0];
      const consent = document.getElementById('appConsent').checked;
      const submitBtn = applicationForm.querySelector('button[type="submit"]');

      appOk.style.display = 'none';
      appBad.style.display = 'none';

      if (!name) {
        appBad.style.display = 'block';
        appBadText.textContent = 'Please enter your full name';
        return;
      }

      if (!email) {
        appBad.style.display = 'block';
        appBadText.textContent = 'Please enter your email address';
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        appBad.style.display = 'block';
        appBadText.textContent = 'Please enter a valid email address';
        return;
      }

      if (!phone) {
        appBad.style.display = 'block';
        appBadText.textContent = 'Please enter your phone number';
        return;
      }

      if (!cvFile) {
        appBad.style.display = 'block';
        appBadText.textContent = 'Please upload your CV';
        return;
      }

      const allowedExtensions = /\.(pdf|doc|docx)$/i;
      const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];

      if (!allowedExtensions.test(cvFile.name) && !allowedMimeTypes.includes(cvFile.type)) {
        appBad.style.display = 'block';
        appBadText.textContent = 'CV must be a PDF, DOC, or DOCX file';
        return;
      }

      if (cvFile.size > 8 * 1024 * 1024) {
        appBad.style.display = 'block';
        appBadText.textContent = 'CV file size must be 8MB or less';
        return;
      }

      if (!consent) {
        appBad.style.display = 'block';
        appBadText.textContent = 'Please consent to data storage to proceed';
        return;
      }

      const formData = new FormData(applicationForm);
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      try {
        const response = await fetch('/api/careers/apply', {
          method: 'POST',
          body: formData
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload.error || 'Unable to submit application right now');
        }

        appOk.style.display = 'block';
        applicationForm.reset();
        appOk.scrollIntoView({ behavior: 'smooth', block: 'center' });

        setTimeout(() => {
          appOk.style.display = 'none';
        }, 5000);
      } catch (error) {
        appBad.style.display = 'block';
        appBadText.textContent = error.message || 'Unable to submit application right now';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Application';
      }
    });
  }

  // Smooth scrolling for any in-page anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href !== '#' && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (mobilePanel && hamburger && mobilePanel.classList.contains('show')) {
            mobilePanel.classList.remove('show');
            hamburger.setAttribute('aria-expanded', 'false');
          }
        }
      }
    });
  });
});
