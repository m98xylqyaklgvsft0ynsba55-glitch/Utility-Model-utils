# Utility-Model-utils

Static browser model with an Entergy seed case. It includes consolidated, holdco, and utility-opco views, a parent cash bridge, a debt-by-instrument schedule, and embedded agency metric panels.

## Run

From `/Users/josh/Downloads/Utilities Model`:

```bash
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000`.

## What It Does

- Splits the seeded Entergy case into `ETR Holdco`, five utility opcos, and `SERI`.
- Shows `2023A`, `2024A`, `2025A`, `2026E`, `2027E`, and `2028E`.
- Seeds the year-end 2025 debt stack by instrument from the Entergy 2025 10-K.
- Preloads 2023A-2025A consolidated actual history from Entergy's fourth-quarter 2024 and fourth-quarter 2025 earnings releases.
- Seeds 2025 actual operating datapoints in `$mm` plus 2026-2028 starter regulatory assumptions from Entergy's February 12, 2026 presentation where available.
- Lets you edit assumptions directly in the browser and auto-saves them to `localStorage`.
- Shows formulas in tooltips so the model stays inspectable without cluttering the grid.
- Embeds agency panels on the entity pages instead of using a separate credit-metrics tab.
- Uses a Moody's key-indicator style corporate panel and an S&P-plus-Moody's utility panel, based on the local Entergy agency reports and Moody's workbooks.

## Simplifications

- `Rate base` is analyst-controlled by year instead of being fully rolled from gross plant / CWIP / ADIT. This keeps the model usable and avoids false precision.
- `Revenue` is a simplified utility revenue requirement proxy:
  - `Revenue = (Depreciation + Pre-tax equity return + Allowed debt return + Other revenue adders) / (1 - cash opex margin)`
- `EBITDA` is:
  - `Revenue - cash opex`
- `Cash flow from operations proxy` is:
  - `EBITDA - cash interest - cash taxes + other cash adjustments`
- Agency outputs are simplified proxies calibrated to public and locally supplied agency materials, not proprietary agency scorecards.

## Core Sources

- Entergy 2025 Form 10-K filed February 19, 2026:
  - https://d18rn0p25nwr6d.cloudfront.net/CIK-0000065984/ef18fbac-b98e-4f6d-849e-cb66d96792fb.pdf
- Entergy fourth-quarter 2025 presentation dated February 12, 2026:
  - https://s201.q4cdn.com/714390239/files/doc_financials/2025/q4/updated/4Q25-Presentation.pdf
- Entergy fourth-quarter 2025 earnings release with financials dated February 12, 2026:
  - https://s201.q4cdn.com/714390239/files/doc_financials/2025/q4/4Q25-Earnings-Release-w-financials.pdf
- Entergy fourth-quarter 2024 earnings release with financials dated February 13, 2025:
  - https://s201.q4cdn.com/714390239/files/doc_financials/2024/q4/4Q24-Earnings-Release.pdf
- Exelon investor material filed May 1, 2025 with public utility credit ratio definitions:
  - https://www.sec.gov/Archives/edgar/data/1109357/000110935725000110/exc-20250501ex992.htm
- Fitch corporate rating criteria published December 6, 2024:
  - https://assets.fitchratings.com/downloadFile?reportType=report&sfReport=false&slug=corporate-finance%2Fcorporate-rating-criteria-06-12-2024
- Public Moody's methodology copy on Illinois Commerce Commission docket:
  - https://icc.illinois.gov/docket/P2011-0282/documents/165516/files/292059.pdf
- Local agency files used to reshape the framework:
  - `RatingsDirect_EntergyLouisianaLLC_3046945_Aug-24-2023.pdf`
  - `RatingsDirect_TearSheet_EntergyLouisianaLLC'sCreditQualityUnaffectedByApprovalForAdditionalGenerationAndTransmissionResources_3433011_Aug-29-2025.pdf`
  - `Credit_Opinion-Entergy-Corporation-Update-to-13May2025-PBC_1443649.pdf`
  - `Credit_Opinion-Entergy-Louisiana-LLC-Update-22May2025-PBC_1446095.pdf`
  - `Credit_Opinion-Entergy-Texas-Inc-Update-to-11Jun2025-PBC_1449638.pdf`
  - `KeyIndicatorRpt for Entergy Corporation Annual.xlsx`
  - `KeyIndicatorRpt for Entergy Louisiana, LLC Annual.xlsx`

## Caution

Use this as a fast scenario tool, not as a final agency model. If you want rating-agency matching outputs, calibrate the adjustment rows to the specific company reports you rely on.

Historical note: the model now displays three actual years, but the exact instrument-by-instrument debt stack is still seeded from year-end 2025. Earlier actual debt history remains better represented in the consolidated actual summary and credit views than in the instrument schedule.
