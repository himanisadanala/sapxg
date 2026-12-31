const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
const contactForm = document.querySelector('#contact-form');
const careerForm = document.querySelector('#career-form');
const demoTrainingSelect = document.querySelector('#demo-training-code');
const registrationTrainingSelect = document.querySelector('#registration-training-code');
const formStatus = document.querySelector('#contact-form .form-status');
const registrationTrainingCode = new URLSearchParams(window.location.search).get('training_code') || '';

function closeMenu() {
  if (menuToggle && mainNav) {
    menuToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
    document.body.classList.remove('nav-open');
  }
}

function openMenu() {
  if (menuToggle && mainNav) {
    menuToggle.setAttribute('aria-expanded', 'true');
    mainNav.classList.add('is-open');
    document.body.classList.add('nav-open');
  }
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const isOpen = mainNav.classList.contains('is-open');
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (mainNav.classList.contains('is-open') && !mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
      closeMenu();
    }
  });

  // Close menu on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
      closeMenu();
      menuToggle.focus();
    }
  });
}

document.querySelectorAll('.main-nav a').forEach((link) => {
  link.addEventListener('click', () => {
    closeMenu();
  });
});

document.querySelectorAll('.training .training-row').forEach((row) => {
  const status = row.querySelector('strong, .training-registration-link');
  const isOpenForRegistration = status
    && status.textContent.trim().toLowerCase() === 'open for registration';

  row.classList.toggle('training-row-open', Boolean(isOpenForRegistration));
});


// ✅ PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL BELOW
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxL4yKMIO9Me92_FB_9l3se0TOM36w-B2yLa0_ufM00JbjZ5AokPuW4QWMbC_kp1hXYSQ/exec';
const GOOGLE_SHEET_TRAINING_REGISTRATION_URL = 'https://script.google.com/macros/s/AKfycbzXkIkt1kdDMxA_z9YqgVIOLCD6vnHN4rHqb7o9us9pnZql9RN_QP9-YEH56sP_VjTufw/exec';
const GOOGLE_SHEET_DEMO_URL = 'https://script.google.com/macros/s/AKfycbx2k74hm3bozOCmlT1_cs1KBE0pJg9Guphc0tT6UBrdabfuSBz5UoQsfgeTKhdmbII-5A/exec';
const TRAINING_REGISTRATION_CODES = [
  'BDCS_LO_2610 - SAP Business Data Cloud Core Skills (BDC) - Online',
  'BWDC_LO_2610 - SAP BW Modernization and SAP Business Data Cloud (BW Data Cloud)- Online',
  'DTSP_CO_2610 - SAP Datasphere Core Skills (Datasphere) - Corporate',
  'SACB_LO_2610 - SAP Analytics Cloud BI Core Skills (Analytics / BI) - Online',
  'SACP_CO_2610 - SAP Analytics Cloud Planning Core Skills (SAC Planning / Analytics) - Corporate',
  'HANA_LO_2610 - SAP HANA (HANA) - Online',
  'HOCS_LO_2610 - SAP HANA Cloud (HANA Cloud) - Online',
  'SACP-OP-B1 - SAP Analytics Cloud Planning Hands-on (SAC Planning / Analytics) - On premises',
  'SDSP-OP-B1 - SAP Datasphere Hands-on (Datasphere) - On premises',
  'SAPA-LO-2612',
  'SAPA-LO-2612- SAP Awareness Session - Online',
];
const isTrainingRegistrationCode = TRAINING_REGISTRATION_CODES.some(
  (code) => code.toLowerCase() === registrationTrainingCode.trim().toLowerCase()
);

function getRegistrationUrl(code) {
  const isTrainingCode = TRAINING_REGISTRATION_CODES.some(
    (trainingCode) => trainingCode.toLowerCase() === code.trim().toLowerCase()
  );
  const page = isTrainingCode ? 'training-registration.html' : 'demo-registration.html';
  return page + '?training_code=' + encodeURIComponent(code);
}

if (registrationTrainingCode) {
  const expectedPage = isTrainingRegistrationCode
    ? 'training-registration.html'
    : 'demo-registration.html';
  const currentPage = window.location.pathname.split('/').pop().toLowerCase();
  if (currentPage !== expectedPage) {
    window.location.replace(expectedPage + window.location.search);
  }
}

function loadDemoTrainingCodes(select, endpoint, statusMsg, selectedCode = '') {
  const callbackName = 'sapxgTrainingCodesCallback';
  const script = document.createElement('script');
  let finished = false;
  let timeoutId;

  const cleanup = () => {
    window.clearTimeout(timeoutId);
    script.remove();
    delete window[callbackName];
  };

  const renderTrainingCodes = (codes) => {
    const isDemoCodeSelector = select.id === 'demo-training-code';
    const configuredCodes = isDemoCodeSelector ? codes : TRAINING_REGISTRATION_CODES;
    const availableCodes = [...new Set(
      configuredCodes
        .map((code) => String(code || '').trim())
        .filter(Boolean)
    )];
    let selectedCodeFound = false;
    select.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.disabled = true;
    placeholder.selected = true;
    placeholder.textContent = availableCodes.length
      ? (isDemoCodeSelector ? 'Select the demo code' : 'Select a training code')
      : (isDemoCodeSelector ? 'No demo codes available' : 'No training codes available');
    select.appendChild(placeholder);

    availableCodes.forEach((code) => {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = code;
      option.selected = code.toLowerCase() === selectedCode.trim().toLowerCase();
      selectedCodeFound = selectedCodeFound || option.selected;
      select.appendChild(option);
    });

    if (selectedCodeFound) {
      placeholder.selected = false;
    }

    return availableCodes.length;
  };

  const showLoadError = (message) => {
    if (finished) return;
    finished = true;
    cleanup();
    renderTrainingCodes([]);
    statusMsg.textContent = message;
    statusMsg.style.color = select.id === 'demo-training-code' ? '#dc2626' : '#a16207';
  };

  window[callbackName] = (response) => {
    if (finished) return;
    finished = true;
    cleanup();

    if (!response || response.status !== 'success' || !Array.isArray(response.codes)) {
      renderTrainingCodes([]);
      statusMsg.textContent = select.id === 'demo-training-code'
        ? 'Could not load demo codes from the live list.'
        : 'Could not load training codes from the live list. Showing the configured codes.';
      statusMsg.style.color = select.id === 'demo-training-code' ? '#dc2626' : '#a16207';
      console.error('Training code list error:', response && response.message);
      return;
    }

    if (renderTrainingCodes(response.codes)) {
      statusMsg.textContent = '';
      statusMsg.style.color = '';
    } else {
      statusMsg.textContent = 'Add a demo code to the TrainingCodes sheet, then reload this page.';
      statusMsg.style.color = '#dc2626';
    }
  };

  script.onerror = () => {
    showLoadError('Could not load the live training-code list. Showing the configured codes.');
  };
  timeoutId = window.setTimeout(() => {
    showLoadError('Loading the live training-code list timed out. Showing the configured codes.');
  }, 10000);
  script.src = endpoint
    + '?action=listTrainingCodes&callback='
    + encodeURIComponent(callbackName)
    + '&_='
    + Date.now();
  document.head.appendChild(script);
}

if (demoTrainingSelect) {
  loadDemoTrainingCodes(
    demoTrainingSelect,
    GOOGLE_SHEET_DEMO_URL,
    document.querySelector('#demo-training-status')
  );

  demoTrainingSelect.addEventListener('change', () => {
    if (demoTrainingSelect.value) {
      window.location.href = getRegistrationUrl(demoTrainingSelect.value);
    }
  });
}

if (registrationTrainingSelect) {
  const trainingCodeSelector = document.querySelector('#training-code-selector');
  const selectedTrainingCodeField = document.querySelector('#selected-training-code-field');
  const selectedTrainingCodeDisplay = document.querySelector('#selected-training-code-display');
  const selectedTrainingCodeInput = document.querySelector('#selected-training-code');
  const selectedTrainingBanner = document.querySelector('#selected-training-banner');
  const selectedTrainingBannerCode = document.querySelector('#selected-training-banner-code');

  if (registrationTrainingCode) {
    registrationTrainingSelect.name = '_training_code';
    registrationTrainingSelect.required = false;
    registrationTrainingSelect.disabled = true;
    selectedTrainingCodeInput.value = registrationTrainingCode;
    selectedTrainingBanner.hidden = false;
    selectedTrainingBannerCode.textContent = registrationTrainingCode;
    trainingCodeSelector.hidden = true;
    selectedTrainingCodeField.hidden = false;
    selectedTrainingCodeDisplay.value = registrationTrainingCode;

    if (!isTrainingRegistrationCode) {
      document.querySelector('#registration-form-label').lastChild.textContent = ' Demo Form';
      document.querySelector('#registration-form-heading').textContent = 'Demo Form';
      document.title = 'Demo Form | SAPXG Tech Private Limited';
    }
  }

  loadDemoTrainingCodes(
    registrationTrainingSelect,
    GOOGLE_SHEET_DEMO_URL,
    document.querySelector('#registration-training-status'),
    registrationTrainingCode
  );

  registrationTrainingSelect.addEventListener('change', () => {
    if (registrationTrainingSelect.value) {
      window.location.href = getRegistrationUrl(registrationTrainingSelect.value);
    }
  });
}

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    // Collect form data as JSON
    const countryCode = contactForm.querySelector('[name="country_code"]').value;
    const phoneNumber = contactForm.querySelector('[name="phone"]').value;
    const formData = {
      name: contactForm.querySelector('[name="name"]').value,
      email: contactForm.querySelector('[name="email"]').value,
      phone: "'" + countryCode + '  ' + phoneNumber,
      service: contactForm.querySelector('[name="service"]').value,
      message: contactForm.querySelector('[name="message"]').value,
    };

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Sending… <span>⏳</span>';
    formStatus.textContent = '';
    formStatus.style.color = '';

    try {
      // Use text/plain (CORS-safelisted) with JSON body — Apps Script still parses it correctly
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(formData),
      });

      formStatus.textContent = '✅ Thank you! Your inquiry has been submitted successfully.';
      formStatus.style.color = '#16804c';
      contactForm.reset();
    } catch (error) {
      formStatus.textContent = '❌ Something went wrong. Please try again or email us directly.';
      formStatus.style.color = '#dc2626';
      console.error('Form submission error:', error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}

if (careerForm) {
  // ── Auto-select course from URL parameter ──
  const urlParams = new URLSearchParams(window.location.search);
  const courseParam = urlParams.get('course');
  const trainingSelect = careerForm.querySelector('select[name="training_code"]');
  const trainingCodeInput = careerForm.querySelector('input[name="training_code"]');
  const selectedCourseBadge = document.getElementById('selected-course');
  const isDemoForm = careerForm.dataset.demoForm === 'true';
  const isDemoCodeForm = isDemoForm && Boolean(registrationTrainingCode) && !isTrainingRegistrationCode;
  const demoSpecificFields = document.querySelector('#demo-specific-fields');

  if (demoSpecificFields) {
    demoSpecificFields.hidden = !isDemoCodeForm;
    demoSpecificFields.querySelectorAll('input, select, textarea').forEach((field) => {
      field.disabled = !isDemoCodeForm;
    });
  }

  if (courseParam && trainingSelect && !isDemoForm) {
    // Find the option whose value starts with the course code
    const matchingOption = Array.from(trainingSelect.options).find(
      opt => opt.value.startsWith(courseParam)
    );
    if (matchingOption) {
      trainingSelect.value = matchingOption.value;
      // Lock the dropdown so the user can't change it
      trainingSelect.disabled = true;
      // Add a hidden input so the value is still sent on submit
      const hiddenInput = document.createElement('input');
      hiddenInput.type = 'hidden';
      hiddenInput.name = 'training_code';
      hiddenInput.value = matchingOption.value;
      careerForm.appendChild(hiddenInput);
      // Show the course name in the header badge
      if (selectedCourseBadge) {
        selectedCourseBadge.textContent = '📌 ' + matchingOption.value;
      }
    }
  }

  if (registrationTrainingCode) {
    const positionRegistrationForm = () => {
      const header = document.querySelector('.site-header');
      const availableHeight = window.innerHeight - (header ? header.offsetHeight : 0);
      careerForm.scrollIntoView({
        block: careerForm.offsetHeight <= availableHeight ? 'center' : 'start',
        behavior: 'auto',
      });
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(positionRegistrationForm);
    } else {
      window.requestAnimationFrame(positionRegistrationForm);
    }
  }

  careerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitBtn = careerForm.querySelector('button[type="submit"]');
    const statusMsg = careerForm.querySelector('.form-status');
    const originalText = submitBtn.innerHTML;

    const endpoint = isDemoCodeForm
      ? GOOGLE_SHEET_DEMO_URL
      : GOOGLE_SHEET_TRAINING_REGISTRATION_URL;

    if (!endpoint) {
      statusMsg.textContent = 'This form is not connected yet. Configure its Google Sheets web app URL first.';
      statusMsg.style.color = '#dc2626';
      return;
    }

    // Collect form data as JSON
    const countryCodeField = careerForm.querySelector('[name="country_code"]');
    const phoneNumber = careerForm.querySelector('[name="phone"]').value;
    const formData = {
      name: careerForm.querySelector('[name="name"]').value,
      email: careerForm.querySelector('[name="email"]').value,
      phone: countryCodeField
        ? "'" + countryCodeField.value + '  ' + phoneNumber
        : phoneNumber,
      brief: careerForm.querySelector('[name="brief"]').value,
    };

    if (isDemoCodeForm) {
      Object.assign(formData, {
        education: careerForm.querySelector('[name="education"]').value,
        current_role: careerForm.querySelector('[name="current_role"]').value,
        current_technology: careerForm.querySelector('[name="current_technology"]').value,
        technology_experience_years: careerForm.querySelector('[name="technology_experience_years"]').value,
        work_location: careerForm.querySelector('[name="work_location"]').value,
        training_preference: careerForm.querySelector('[name="training_preference"]').value,
        already_working: careerForm.querySelector('[name="already_working"]').value,
      });
    }

    formData.training_code = trainingSelect
      ? (trainingSelect.disabled
        ? careerForm.querySelector('input[name="training_code"]').value
        : trainingSelect.value)
      : (trainingCodeInput ? trainingCodeInput.value.trim() : '');

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Sending… <span>⏳</span>';
    statusMsg.textContent = '';
    statusMsg.style.color = '';

    try {
      // Use text/plain (CORS-safelisted) with JSON body
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(formData),
      });

      statusMsg.textContent = 'Submission request sent. Check the target Google Sheet to confirm it arrived.';
      statusMsg.style.color = '#16804c';
      careerForm.reset();
      // If course was locked via URL, re-apply after reset
      if (courseParam && trainingSelect) {
        const reMatch = Array.from(trainingSelect.options).find(
          opt => opt.value.startsWith(courseParam)
        );
        if (reMatch) {
          trainingSelect.value = reMatch.value;
        }
      }
    } catch (error) {
      statusMsg.textContent = '❌ Something went wrong. Please try again.';
      statusMsg.style.color = '#dc2626';
      console.error('Form submission error:', error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => {
  element.style.animationPlayState = 'paused';
  revealObserver.observe(element);
});
