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

- Standard training registrations are written to the `SHEET1` tab.
- Demo-code registrations are written to the `TRAINEESCONTACTFORM` tab.
- If that tab is missing, the demo registration script creates it with the expected columns.
- In the demo tab, `Current Technology` follows `Current Role`.
- Both registration scripts read accepted codes from the `TrainingCodes` tab.
- The general contact form uses its own endpoint.

Deploy `google_apps_script_register.js` to write standard registrations to `SHEET1`, and `google_apps_script_demo.js` to write demo registrations to `TRAINEESCONTACTFORM`. Both scripts use `TrainingCodes` for code validation. The website routes each registration based on whether its training code is a standard course code or a demo code.
