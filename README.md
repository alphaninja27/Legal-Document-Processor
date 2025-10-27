# Legal Document Processor

A web-based tool that simplifies filling legal document templates through an intuitive, conversational interface. Upload your .docx templates with placeholders, and the app guides you through filling them one field at a time.

## ✨ Features

- 📄 **Upload .docx Documents** - Drag and drop or click to upload legal document templates
- 🔍 **Automatic Field Detection** - Identifies and categorizes placeholder fields (email, date, number, text)
- 💬 **Conversational Form Filling** - Chat-like interface guides you through filling each field
- 👁️ **Live Preview** - See both original template and completed document side-by-side
- ✏️ **Edit Responses** - Go back to any field to modify your answers
- 📥 **Download Results** - Save completed document as .txt file
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile
- 🎨 **Modern UI** - Clean, minimalistic design with smooth interactions

## 🚀 Quick Start

### Online (No Installation Required)
Visit: [Legal Document Processor](https://legal-document-processor.vercel.app)

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/legal-document-processor.git
cd legal-document-processor
```

2. **Open in browser**
```bash
# Option 1: Using Live Server (VS Code Extension)
# Right-click index.html → "Open with Live Server"

# Option 2: Using Python
python -m http.server 8000
# Then open: http://localhost:8000

# Option 3: Using Node.js
npx http-server
# Then open: http://localhost:8080
```

3. **Upload a document and start filling!**

## 📋 How to Use

### Step 1: Prepare Your Document
Create a .docx file with placeholder fields using one of these formats:
```
- {field_name}
- {{field_name}}
- [field_name]
```

### Step 2: Example Template
```
EMPLOYMENT AGREEMENT

This agreement is between {employee_name} and {company_name}.

Details:
- Start Date: {start_date}
- Salary: {salary}
- Email: {employee_email}
- Position: {job_title}
- Notes: {additional_notes}
```

### Step 3: Upload & Fill
1. Click the upload area or drag your .docx file
2. Review detected fields in the analysis screen
3. Answer each question conversationally
4. Preview the completed document
5. Download the result

## 🎯 Placeholder Detection

The app automatically detects and categorizes fields:

| Format | Example | Detection |
|--------|---------|-----------|
| Curly Braces | `{client_email}` | Detects as `email` |
| Double Braces | `{{contract_date}}` | Detects as `date` |
| Square Brackets | `[amount_due]` | Detects as `number` |
| Any Format | `{client_name}` | Defaults to `text` |

### Field Type Keywords

**Email**: email, e-mail, mail
**Date**: date, day, year, month, when, time
**Number**: amount, number, count, quantity, price, cost, value, sum
**Text**: everything else (default)

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Document Parsing**: JSZip (for .docx file handling)
- **Hosting**: Vercel (serverless deployment)
- **Version Control**: Git & GitHub

## 📁 Project Structure

```
legal-document-processor/
├── index.html              # Main HTML file with embedded JavaScript
├── css/
│   └── styles.css         # Standalone CSS (no dependencies)
├── README.md              # This file
└── .gitignore            # Git ignore rules
```


## 📝 Supported File Formats

- ✅ `.docx` (Microsoft Word)
- ❌ `.pdf` (not supported)
- ❌ `.doc` (legacy, not supported)
- ❌ `.txt` (plain text, not supported)

## 🐛 Known Limitations

- Only supports `.docx` format (Office Open XML)
- Downloaded files are `.txt` format (not .docx)
- Requires browser with JavaScript enabled
- File size limited to 10MB
- Complex .docx formatting is simplified (text only)

## 🚧 Future Enhancements

- [ ] Support for .pdf files
- [ ] Download as .docx (preserve formatting)
- [ ] Save and resume templates
- [ ] Field validation rules
- [ ] Email integration
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Batch document processing

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 💡 Tips & Best Practices

### For Document Creators
- Use clear, descriptive placeholder names
- Keep placeholder format consistent throughout document
- Test with the app before sharing templates
- Provide instructions to users about placeholder format

### For Users
- Review all fields before finalizing
- Use the "Edit Responses" button to correct answers
- Download before uploading a new document (browser tab refresh)
- Keep field responses concise and relevant


**Made with ❤️ | Last Updated: October 2025**
