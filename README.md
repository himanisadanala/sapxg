# SAPXG Tech Private Limited website

Responsive, static single-page website for SAPXG Tech Private Limited.

## Run locally

Open `index.html` directly, run `run.bat` (or `./serve.ps1`), or serve the folder with:

```powershell
# Option 1: Native Windows runner (no Python required)
.\serve.ps1

# Option 2: Python (if installed)
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Form destinations

- Standard training registrations are sent to the `TrainingREG` Apps Script endpoint.
- Demo-code registrations are sent to the separate `TraineesContactForm` endpoint.
- The general contact form uses its own endpoint.

Deploy `google_apps_script_register.js` for `TrainingREG` and `google_apps_script_demo.js` for `TraineesContactForm`. The website routes each registration based on whether its training code is a standard course code or a demo code.
