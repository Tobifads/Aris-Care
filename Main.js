// Service content data
const serviceData = {
    dailyLiving: {
      title: 'Daily Living Care Services',
      subtitle: 'Practical day-to-day support delivered with dignity',
      description: 'We provide daily living care services that focus on daily living support, companionship, meal preparation, medication reminders, and help around the home. Every support plan is shaped around the person and how they prefer to live.'
    },
    staffing: {
      title: 'Temporary Staffing Agency',
      subtitle: 'Reliable shift cover for planned and urgent needs',
      description: 'Our temporary staffing agency supports care providers with short-notice and planned rota cover. We supply dependable, vetted workers to help maintain service continuity, protect quality, and reduce pressure on core teams.'
    }
  };
  
  // Initialize the page
  document.addEventListener('DOMContentLoaded', () => {
    // Set current year
    const yearEl = document.getElementById('year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  
    // Service tabs functionality
    const servicePanel = document.getElementById('servicePanel');
    const tabs = document.querySelectorAll('.tab');
  
    function updateServicePanel(tabType) {
      const data = serviceData[tabType];
      servicePanel.innerHTML = `
        <h3>${data.title}</h3>
        <p class="muted" style="font-size: 14px; margin: 4px 0 0;">${data.subtitle}</p>
        <p style="margin: 12px 0 0;">${data.description}</p>
      `;
    }
  
    if (servicePanel && tabs.length > 0) {
      // Initialize with first tab
      updateServicePanel('dailyLiving');

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          tabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
          });
          tab.classList.add('active');
          tab.setAttribute('aria-selected', 'true');
          updateServicePanel(tab.dataset.tab);
        });
      });

      // Dropdown menu service links
      const dropdownLinks = document.querySelectorAll('.dropdown-menu a[data-service]');
      dropdownLinks.forEach(link => {
        link.addEventListener('click', () => {
          const serviceType = link.dataset.service;
          
          // Update active tab
          tabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
          });
          
          const targetTab = document.querySelector(`[data-tab="${serviceType}"]`);
          if (targetTab) {
            targetTab.classList.add('active');
            targetTab.setAttribute('aria-selected', 'true');
            updateServicePanel(serviceType);
          }
        });
      });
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
    const callbackBtns = [
      document.getElementById('callbackBtnTop'),
      document.getElementById('callbackBtnStories'),
      document.getElementById('callbackBtnCareers'),
      document.getElementById('callbackBtnContact')
    ];
  
    callbackBtns.forEach(btn => {
      if (btn) {
        btn.addEventListener('click', () => {
          backdrop.style.display = 'flex';
          backdrop.setAttribute('aria-hidden', 'false');
        });
      }
    });
  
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
      callbackForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('cbName').value.trim();
        const phone = document.getElementById('cbPhone').value.trim();
        const time = document.getElementById('cbTime').value;
        const topic = document.getElementById('cbTopic').value;
        const submitBtn = callbackForm.querySelector('button[type="submit"]');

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

        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
          const response = await fetch('/api/callback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, time, topic })
          });
          const payload = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw new Error(payload.error || 'Unable to submit callback request right now');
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
        } catch (error) {
          cbBad.style.display = 'block';
          cbBadText.textContent = error.message || 'Unable to submit callback request right now';
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Request callback';
        }
      });
    }
  
    // Contact form validation
    const contactForm = document.getElementById('contactForm');
    const okAlert = document.getElementById('okAlert');
    const badAlert = document.getElementById('badAlert');
    const badText = document.getElementById('badText');
  
    if (contactForm && okAlert && badAlert && badText) {
      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const email = document.getElementById('email').value.trim();
        const service = document.getElementById('service').value;
        const message = document.getElementById('message').value.trim();
        const submitBtn = contactForm.querySelector('button[type="submit"]');

        okAlert.style.display = 'none';
        badAlert.style.display = 'none';

        if (!name) {
          badAlert.style.display = 'block';
          badText.textContent = 'Please enter your name';
          return;
        }

        if (!phone) {
          badAlert.style.display = 'block';
          badText.textContent = 'Please enter your phone number';
          return;
        }

        if (!email) {
          badAlert.style.display = 'block';
          badText.textContent = 'Please enter your email';
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          badAlert.style.display = 'block';
          badText.textContent = 'Please enter a valid email address';
          return;
        }

        if (!message) {
          badAlert.style.display = 'block';
          badText.textContent = 'Please enter a message';
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
          const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, email, service, message })
          });
          const payload = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw new Error(payload.error || 'Unable to send your message right now');
          }

          okAlert.style.display = 'block';
          contactForm.reset();

          setTimeout(() => {
            okAlert.style.display = 'none';
          }, 5000);
        } catch (error) {
          badAlert.style.display = 'block';
          badText.textContent = error.message || 'Unable to send your message right now';
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send message';
        }
      });
    }

    // Staffing application form
    const staffingForm = document.getElementById('staffingForm');
    const staffOk = document.getElementById('staffOk');
    const staffBad = document.getElementById('staffBad');
    const staffBadText = document.getElementById('staffBadText');

    if (staffingForm) {
      staffingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const fullName = document.getElementById('staffName').value.trim();
        const phone = document.getElementById('staffPhone').value.trim();
        const email = document.getElementById('staffEmail').value.trim();
        const role = document.getElementById('staffRole').value;
        const clientExperience = document.getElementById('staffExperience').value.trim();
        const cvInput = document.getElementById('staffCv');
        const cvFile = cvInput.files && cvInput.files[0];
        const submitBtn = staffingForm.querySelector('button[type="submit"]');

        staffOk.style.display = 'none';
        staffBad.style.display = 'none';

        if (!fullName) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'Please enter your full name';
          return;
        }

        if (!phone) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'Please enter your phone number';
          return;
        }

        if (!email) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'Please enter your email address';
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'Please enter a valid email address';
          return;
        }

        if (!role) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'Please select a role of interest';
          return;
        }

        if (!clientExperience) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'Please include your relevant customer/client interaction experience';
          return;
        }

        if (!cvFile) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'Please upload your CV';
          return;
        }

        const allowedExtensions = /\.(pdf|doc|docx)$/i;
        const allowedMimeTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        if (!allowedExtensions.test(cvFile.name) && !allowedMimeTypes.includes(cvFile.type)) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'CV must be a PDF, DOC, or DOCX file';
          return;
        }

        if (cvFile.size > 4 * 1024 * 1024) {
          staffBad.style.display = 'block';
          staffBadText.textContent = 'CV file size must be 4MB or less';
          return;
        }

        const formData = new FormData(staffingForm);
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';

        try {
          const response = await fetch('/api/staffing/apply', {
            method: 'POST',
            body: formData
          });

          const payload = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw new Error(payload.error || 'Unable to submit application right now');
          }

          staffOk.style.display = 'block';
          staffingForm.reset();
        } catch (error) {
          staffBad.style.display = 'block';
          staffBadText.textContent = error.message || 'Unable to submit application right now';
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit staffing application';
        }
      });
    }
  
    // Assessment buttons
    const assessmentBtns = [
      document.getElementById('assessmentBtn'),
      document.getElementById('assessmentBtnMobile'),
      document.getElementById('bookAssessmentHero')
    ];
  
    assessmentBtns.forEach(btn => {
      if (btn) {
        btn.addEventListener('click', () => {
          backdrop.style.display = 'flex';
          backdrop.setAttribute('aria-hidden', 'false');
        });
      }
    });
  
    // Brochure download functionality
    const downloadBrochureBtns = [
      document.getElementById('downloadBrochure'),
      document.getElementById('downloadBrochureHero')
    ];
  
    downloadBrochureBtns.forEach(btn => {
      if (btn) {
        btn.addEventListener('click', async () => {
          btn.textContent = 'Generating...';
          btn.disabled = true;
  
          try {
            // Create a simple text brochure
            const brochureContent = `
  ARIS CARE
  Daily Living Care Services & Temporary Staffing
  
  ABOUT US
  --------
  Aris Care provides daily living care services and temporary staffing support.
  We deliver practical support with compassion, consistency, and respect.
  
  OUR SERVICES
  -----------
  
  Daily Living Care Services:
  • Daily living support
  • Companionship
  • Medication reminders
  • Meal preparation
  • Light housekeeping
  
  Temporary Staffing Agency:
  • Emergency shift cover
  • Planned leave cover
  • Consistent staff matching
  • Flexible short-notice placements
  
  CONTACT US
  ----------
  Phone: +44 7000 000000
  Email: hello@ariscare.example
  Hours: Mon to Sun, 8am to 8pm
  
  We provide free consultations and tailored support plans.
  
  © ${new Date().getFullYear()} Aris Care. All rights reserved.
            `.trim();
  
            // Create and download the file
            const blob = new Blob([brochureContent], { type: 'text/plain' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'aris-care-brochure.txt';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
  
            btn.textContent = 'Downloaded!';
            setTimeout(() => {
              btn.textContent = 'Download brochure';
              btn.disabled = false;
            }, 2000);
          } catch (error) {
            btn.textContent = 'Error - Try again';
            setTimeout(() => {
              btn.textContent = 'Download brochure';
              btn.disabled = false;
            }, 2000);
          }
        });
      }
    });
  
    // Request brochure button
    const requestBrochureBtn = document.getElementById('requestBrochure');
    if (requestBrochureBtn) {
      requestBrochureBtn.addEventListener('click', () => {
        backdrop.style.display = 'flex';
        backdrop.setAttribute('aria-hidden', 'false');
      });
    }
  
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href.startsWith('#')) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });
            // Close mobile menu if open
            if (mobilePanel && hamburger && mobilePanel.classList.contains('show')) {
              mobilePanel.classList.remove('show');
              hamburger.setAttribute('aria-expanded', 'false');
            }
          }
        }
      });
    });
  });
