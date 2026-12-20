const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
const contactForm = document.querySelector('#contact-form');
const careerForm = document.querySelector('#career-form');
const demoTrainingSelect = document.querySelector('#demo-training-code');
const formStatus = document.querySelector('.form-status');

function closeMenu() {
  if (menuToggle && mainNav) {
    menuToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
    document.body.classList.remove('nav-open');    const GOOGLE_SHEET_CAREER_URL = 'https://script.google.com/macros/library/d/1pE-c8Mv-yS2YckrwWQWbd-793BU6KysSjc2yw-VJ-NcGEZcK7xuyCOje/1';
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
  const status = row.querySelector('strong');
  const isOpenForRegistration = status
    && status.textContent.trim().toLowerCase() === 'open for registration';

  row.classList.toggle('training-row-open', Boolean(isOpenForRegistration));
});


// ✅ PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL BELOW
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxL4yKMIO9Me92_FB_9l3se0TOM36w-B2yLa0_ufM00JbjZ5AokPuW4QWMbC_kp1hXYSQ/exec';
const GOOGLE_SHEET_CAREER_URL = 'https://script.google.com/macros/s/AKfycbzVZ0sxXTy-vP9uRwus1x1FX_DRb65S2RVPoYMZUIXZyRT9toqDTZH8aioYfuJRlB0HDg/exec';
const GOOGLE_SHEET_DEMO_URL = 'https://script.google.com/macros/s/AKfycbz8RxvhXT_oNYtWlAJqm2dHyTnc4EpKhB9JtZwcALYplLqGh5BX9E547WRlg5Psv3d-bQ/exec';

function loadDemoTrainingCodes(select, endpoint, statusMsg) {
  const callbackName = 'sapxgTrainingCodesCallback';
  const script = document.createElement('script');
  let finished = false;
  let timeoutId;

  const cleanup = () => {
    window.clearTimeout(timeoutId);
    script.remove();
    delete window[callbackName];
  };

  const showLoadError = (message) => {
    if (finished) return;
    finished = true;
    cleanup();
    select.innerHTML = '<option value="" disabled selected>Training codes unavailable</option>';
    statusMsg.textContent = message;
    statusMsg.style.color = '#dc2626';
  };

  window[callbackName] = (response) => {
    if (finished) return;
    finished = true;
    cleanup();

    if (!response || response.status !== 'success' || !Array.isArray(response.codes)) {
      select.innerHTML = '<option value="" disabled selected>Training codes unavailable</option>';
      statusMsg.textContent = 'Could not load training codes. Please try again later.';
      statusMsg.style.color = '#dc2626';
      console.error('Training code list error:', response && response.message);
      return;
    }

    select.innerHTML = '';
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.disabled = true;
    placeholder.selected = true;
    placeholder.textContent = response.codes.length
      ? 'Select a training code'
      : 'No training codes found';
    select.appendChild(placeholder);

    response.codes.forEach((code) => {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = code;
      select.appendChild(option);
    });

    if (response.codes.length) {
      statusMsg.textContent = '';
      statusMsg.style.color = '';
    } else {
      statusMsg.textContent = 'Add a training code to the TrainingCodes sheet, then reload this page.';
      statusMsg.style.color = '#dc2626';
    }
  };

  script.onerror = () => {
    showLoadError('Could not load training codes. Please try again later.');
  };
  timeoutId = window.setTimeout(() => {
    showLoadError('Loading training codes timed out. Please refresh and try again.');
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
      window.location.href = 'demo-registration.html?training_code='
        + encodeURIComponent(demoTrainingSelect.value);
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

  careerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitBtn = careerForm.querySelector('button[type="submit"]');
    const statusMsg = careerForm.querySelector('.form-status');
    const originalText = submitBtn.innerHTML;

    const endpoint = careerForm.dataset.demoForm === 'true'
      ? GOOGLE_SHEET_DEMO_URL
      : GOOGLE_SHEET_CAREER_URL;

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
      training_code: trainingSelect
        ? (trainingSelect.disabled
          ? careerForm.querySelector('input[name="training_code"]').value
          : trainingSelect.value)
        : (trainingCodeInput ? trainingCodeInput.value.trim() : ''),
      education: careerForm.querySelector('[name="education"]').value,
      current_role: careerForm.querySelector('[name="current_role"]').value,
      technology_experience_years: careerForm.querySelector('[name="technology_experience_years"]').value,
      work_location: careerForm.querySelector('[name="work_location"]').value,
      training_preference: careerForm.querySelector('[name="training_preference"]').value,
      already_working: careerForm.querySelector('[name="already_working"]').value,
      brief: careerForm.querySelector('[name="brief"]').value,
      status: careerForm.querySelector('[name="status"]').value,
      remarks: careerForm.querySelector('[name="remarks"]').value,
    };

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
