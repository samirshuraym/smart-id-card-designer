# Smart ID Card Designer — User Manual (English)

Smart ID Card Designer is a browser-only tool for creating single-sided student ID cards. Your student data is processed locally and is never uploaded.

## 1. First launch and privacy

1. Open the application.
2. Read the privacy notice. It explains that names, IDs, images, and organization details stay in your browser.
3. Click **I understand — continue**.
4. On the setup screen, either:
   - enter your organization details now and click **Finish setup**, or
   - click **I will set it up later** and complete setup later in **Organization Settings**.

The privacy acknowledgement and setup flag are remembered separately from your actual data. Student and organization data are **not** saved unless you turn on **Remember on this device**.

## 2. Organization Settings

Open **Organization Settings** from the navigation.

### Branding

- Enter the organization's full name in Arabic and English.
- Enter director and supervisor names if your templates use them.
- Choose primary and secondary brand colors using the color picker or by typing a hex value.
- Upload a logo, signature, and/or stamp. Accepted formats: PNG, JPG, and SVG, up to 2 MB each.
  - SVG files are sanitized before display. Scripts, external references, and unsafe CSS are removed.
  - Transparent PNG works best for signatures and stamps.

### Contact and officials

Add address, phone, email, and website as needed. These fields are optional, but some templates print them.

### Language settings

- **Interface language**: English or العربية. Changing this switches the whole interface between LTR and RTL.
- **Card language mode**: Arabic, English, or Bilingual. This controls which name/field values are drawn on the card.

### Local data

- **Remember on this device** is off by default. With it off, data exists only until you close/reload the browser session.
- With it on, settings, students, and custom templates are saved in this browser's `localStorage`. Do not use this option on a shared computer unless you clear it afterward.
- Click **Clear all local data** and confirm in the dialog to delete saved data and reset the current session.

The **Brand preview** and **Live preview** panels update as you type.

## 3. Students

Open **Students** from the navigation.

### Add or edit a student

1. Click **Add student**.
2. Fill at least the student ID and one name (Arabic or English).
3. Add department, course/program, supervisor, dates, status, and notes as needed. Notes are stored but never printed on cards.
4. Click **Save**. The form blocks duplicate student IDs (case-insensitive) and invalid dates.

Use **Edit** in a table row to change a student, and **Delete** to remove one. Deletion asks for confirmation.

### Search and filter

- Use **Search** to match names, IDs, department, course, or supervisor.
- Use **Status** to filter by Active, Expired, or Suspended.
- Use **Department** to filter by a single department.
- Use **Select all visible** / **Clear selection** for batch work.

### Sample data

Click **Load removable sample students** to add clearly labelled demo rows. They are not added automatically. You can delete them individually at any time.

### Export CSV

Click **Export CSV** to download the currently filtered students as a UTF-8 CSV with a byte-order mark, suitable for Excel.

## 4. Import students

1. On **Students**, click **Import**.
2. Click **Choose a CSV or XLSX file** and select your file (maximum 10 MB).
3. Review the preview table:
   - The app detects English and Arabic column headers.
   - Each row shows its original spreadsheet row number.
   - Rows with problems are disabled and list the exact reason, such as missing name, duplicate ID in the file, duplicate existing ID, invalid date, or invalid status.
4. Click **Download sample CSV** if you need a template.
5. Select the rows you want and click **Import N valid rows**. Invalid rows are never imported.

### Accepted columns

Required: `student_id` / `id` / `رقم الطالب`

Common optional headers: `name_ar`, `name_en`, `department`, `course`, `supervisor`, `enrollment_date`, `membership_expiry_date`, `membership_status`, `notes`. Arabic aliases such as `الاسم بالعربية` and `حالة العضوية` are also recognized.

Dates should use `YYYY-MM-DD`. Excel serial dates and `YYYY/MM/DD` are normalized. Status values may be `active`, `expired`, `suspended`, or their Arabic equivalents.

## 5. Card Designer

Open **Card Designer** from the navigation.

### Card settings

- **Template**: choose one of the six built-in layouts or a custom template.
- **Orientation**: Landscape or Portrait.
- **Width / Height (mm)**: set custom physical dimensions. The default is 85.6 × 54 mm.
- **Student to preview**: choose which student appears in the live card.
- **Include QR code**: when enabled, the QR contains only `studentId|organizationName`. It does not contain a URL or personal notes.
- **Bleed**: choose No bleed or 3 mm bleed.
- **Crop marks (requires bleed)**: available only when bleed is enabled.
- **Adjust template**: duplicates a built-in template into a local custom copy and opens the editor.

### Live preview

The preview is the same canvas used for export. Text is shaped with Cairo/Inter fonts, right-to-left where appropriate, and long names are shrunk or truncated to fit their boxes.

Use the **Rendering checks** buttons to preview:

- **Long name**
- **Mixed Arabic + English**
- **Diacritics**
- **Use selected student** to return to the chosen student

### Batch selection

Tick students in the **Batch selection** list to enable batch PDF and ZIP export.

### Export

- **Export PNG (300 DPI)** — downloads the previewed card with 300 DPI PNG metadata.
- **Export PDF** — downloads one card at the exact physical card size.
- **Export selected as ZIP** — downloads one 300 DPI PNG per selected student.
- **Export selected as PDF** — downloads a PDF with one card page per selected student.

All exports are generated in the browser. No file is uploaded.

## 6. Templates

Open **Templates** from the navigation.

Each card shows a preview and the buttons:

- **Use** — apply the template and go to the designer.
- **Duplicate** — create a local editable copy.
- **Adjust** — edit a custom copy (field position/size, font size, alignment, visibility, labels, colors).
- **Delete** — remove a custom template after confirmation. Built-in templates cannot be deleted.

Custom templates are saved only if **Remember on this device** is enabled.

## 7. Help

The **Help** page contains a quick start, import and printing notes, privacy guidance, FAQs, and links to this manual and the Arabic manual.

## 8. Troubleshooting

| Problem | What to do |
|---|---|
| Arabic text looks disconnected or missing | Confirm the page finished loading; Cairo is bundled locally. Reload once if fonts were still loading. |
| A name is cut off on the card | Use the long-name rendering check, then reduce font size or increase the field width in a duplicated template. |
| Import preview shows many rows with shifted values | Make sure the file has one header row and that every data row has the same number of columns as the header. |
| Duplicate ID error | Student IDs are compared case-insensitively after trimming spaces. Change the ID. |
| Exports are empty | Add at least one student and choose a template before exporting. Batch buttons stay disabled until students are selected. |
| Data disappeared after reload | Enable **Remember on this device** before closing the browser, or keep the tab open until you have exported. |
| CSV opens incorrectly in Excel | Use the exported UTF-8 CSV with BOM, or import the CSV into Excel using Data → From Text/CSV with UTF-8 encoding. |

## 9. Privacy reminder

This app has no server. If you do not enable local saving, closing the tab discards your work. If you do enable it, use **Clear all local data** when you are finished, especially on a shared computer.
