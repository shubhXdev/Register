document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const loginSection = document.getElementById('login-section');
    const dashboardSection = document.getElementById('dashboard-section');
    const loginForm = document.getElementById('login-form');
    const userForm = document.getElementById('user-form');
    const logoutBtn = document.getElementById('logout-btn');
    const saveBtn = document.getElementById('save-local-btn');
    const generatePdfBtn = document.getElementById('generate-pdf-btn');
    const photoInput = document.getElementById('passport-photo');
    const photoPreview = document.getElementById('photo-preview');
    const attachmentInput = document.getElementById('attachment');

    // --- State ---
    let photoBase64 = '';
    let attachmentBase64 = '';

    // --- Login Logic ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Simple mock login - accept anything non-empty
        const user = document.getElementById('username').value;
        const pass = document.getElementById('password').value;

        if (user && pass) {
            alert(`Welcome to Shubham Verse, ${user}!`);
            toggleSection('dashboard');
            loadFormData(); // Load any saved data
        }
    });

    logoutBtn.addEventListener('click', () => {
        toggleSection('login');
        loginForm.reset();
    });

    function toggleSection(sectionName) {
        if (sectionName === 'dashboard') {
            loginSection.classList.add('hidden-section');
            loginSection.classList.remove('active-section');
            dashboardSection.classList.add('active-section');
            dashboardSection.classList.remove('hidden-section');
        } else {
            dashboardSection.classList.add('hidden-section');
            dashboardSection.classList.remove('active-section');
            loginSection.classList.add('active-section');
            loginSection.classList.remove('hidden-section');
        }
    }

    // --- File Handling (Base64) ---
    photoInput.addEventListener('change', function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                photoBase64 = e.target.result;
                photoPreview.innerHTML = `<img src="${photoBase64}" alt="Passport Photo">`;
            };
            reader.readAsDataURL(file);
        }
    });

    attachmentInput.addEventListener('change', function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                attachmentBase64 = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    // --- Local Storage Logic ---
    saveBtn.addEventListener('click', () => {
        const formData = getFormData();
        try {
            localStorage.setItem('shubhamVerseData', JSON.stringify(formData));
            alert('Data saved successfully to Local Storage!');
        } catch (e) {
            alert('Error saving to Local Storage. The file sizes might be too large.');
            console.error(e);
        }
    });

    function getFormData() {
        const data = {};
        const inputs = userForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (input.type !== 'file' && input.type !== 'submit' && input.type !== 'button') {
                data[input.name || input.id] = input.value;
            }
        });
        // Add files
        data.photo = photoBase64;
        data.attachment = attachmentBase64; // Note: This might be large
        return data;
    }

    function loadFormData() {
        const saved = localStorage.getItem('shubhamVerseData');
        if (saved) {
            const data = JSON.parse(saved);
            const inputs = userForm.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                const name = input.name || input.id;
                if (data[name] !== undefined) {
                    input.value = data[name];
                }
            });

            // Restore preview if photo exists
            if (data.photo) {
                photoBase64 = data.photo;
                photoPreview.innerHTML = `<img src="${photoBase64}" alt="Passport Photo">`;
            }
            if (data.attachment) {
                attachmentBase64 = data.attachment;
            }
        }
    }

    // --- PDF Generation Logic ---
    generatePdfBtn.addEventListener('click', () => {
        // ==========================================
        //  CUSTOMIZATION GUIDE
        // ==========================================
        //  1. Coordinates: (X, Y)
        //     - X starts from 0 (Left) to 210 (Right).
        //     - Y starts from 0 (Top) to 297 (Bottom).
        //     - Example: doc.text("Hello", 20, 30) -> 20mm from left, 30mm from top.
        //     
        //  2. Text: doc.text("String", x, y)
        //  3. Shapes: doc.rect(x, y, w, h, 'F') -> 'F' means Filled.
        //  4. Colors: use RGB values like [255, 0, 0] for Red.
        // ==========================================

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const data = getFormData();

        // --- Colors ---
        const oliveGreen = [128, 128, 0];
        const redAccent = [216, 0, 0];
        const darkGrey = [60, 60, 60];
        const lightGrey = [240, 240, 240];

        // --- Helper: Draw Section Header ---
        function drawSectionHeader(text, y) {
            doc.setFillColor(75, 83, 32);
            doc.rect(15, y, 5, 8, 'F'); // Little marker
            doc.setTextColor(...oliveGreen);
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text(text.toUpperCase(), 25, y + 6);
            doc.setDrawColor(200, 200, 200);
            doc.line(15, y + 10, 195, y + 10);
            return y + 20;
        }

        // --- Helper: Draw Field ---
        function drawField(label, value, x, y) {
            doc.setFontSize(9);
            doc.setTextColor(100, 100, 100); // Label color
            doc.setFont("helvetica", "normal");
            doc.text(label.toUpperCase(), x, y);

            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0); // Value color
            doc.setFont("helvetica", "bold");
            doc.text(value || "-", x, y + 5);
        }

        // --- Header Background ---
        doc.setFillColor(...oliveGreen);
        doc.rect(0, 0, 210, 40, 'F');

        // --- Branding ---
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.text("SHUBHAM VERSE", 20, 20);

        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text("User Profile Document", 20, 28);

        // --- Red Accent Line ---
        doc.setDrawColor(...redAccent);
        doc.setLineWidth(1);
        doc.line(20, 32, 80, 32);

        // --- Photo Styling ---
        const photoY = 50;
        if (photoBase64) {
            try {
                // Border for photo
                doc.setDrawColor(...oliveGreen);
                doc.setLineWidth(0.5);
                doc.rect(150, 15, 40, 50);
                // Image
                doc.addImage(photoBase64, 'JPEG', 151, 16, 38, 48);
            } catch (err) {
                console.error("Image loading error", err);
            }
        } else {
            // Placeholder
            doc.setFillColor(230, 230, 230);
            doc.rect(150, 15, 40, 50, 'F');
            doc.setTextColor(150, 150, 150);
            doc.setFontSize(10);
            doc.text("No Photo", 158, 45);
        }

        let currentY = 60;

        // --- Section 1: Personal Information ---
        currentY = drawSectionHeader("Personal Information", currentY);
        drawField("Full Name", data.field1, 20, currentY);
        drawField("Date of Birth", data.field4, 110, currentY);
        currentY += 15;
        drawField("Email Address", data.field2, 20, currentY);
        drawField("Phone Number", data.field3, 110, currentY);
        currentY += 15;
        drawField("Nationality", data.field11, 20, currentY);
        drawField("Marital Status", data.field18, 110, currentY);
        currentY += 20;

        // --- Section 2: Address Details ---
        currentY = drawSectionHeader("Address Details", currentY);
        drawField("Address Line 1", data.field5, 20, currentY);
        drawField("Address Line 2", data.field6, 110, currentY);
        currentY += 15;
        drawField("City", data.field7, 20, currentY);
        drawField("State", data.field8, 70, currentY);
        drawField("Zip Code", data.field9, 120, currentY);
        drawField("Country", data.field10, 160, currentY);
        currentY += 20;

        // --- Section 3: Professional & Education ---
        currentY = drawSectionHeader("Professional & Education", currentY);
        drawField("Occupation", data.field12, 20, currentY);
        drawField("Company Name", data.field13, 110, currentY);
        currentY += 15;
        drawField("Designation", data.field14, 20, currentY);
        drawField("Years of Exp", data.field15, 110, currentY);
        currentY += 15;
        drawField("Education", data.field16, 20, currentY);
        drawField("University", data.field17, 110, currentY);
        currentY += 20;

        // --- Section 4: Other ---
        currentY = drawSectionHeader("Other Details", currentY);
        drawField("Emergency Contact", data.field19, 20, currentY);
        currentY += 15;

        // Comments box
        doc.setFillColor(...lightGrey);
        doc.roundedRect(20, currentY, 170, 30, 3, 3, 'F');
        drawField("Comments", "", 25, currentY + 5);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(0, 0, 0);
        // Split text to fit
        const splitComments = doc.splitTextToSize(data.field20 || "No comments", 160);
        doc.text(splitComments, 25, currentY + 12);

        // --- Footer ---
        doc.setFillColor(...oliveGreen);
        doc.rect(0, 280, 210, 17, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.text("Generated by Shubham Verse System", 105, 290, { align: 'center' });

        // Save Logic
        const pdfOutput = doc.output('datauristring');
        try {
            localStorage.setItem('shubhamVersePDF', pdfOutput);
            alert('PDF Generated and saved to Local Storage!');
        } catch (e) {
            console.log(e);
            alert('PDF Generated (Storage Quota exceeded). Downloading file...');
        }

        doc.save('ShubhamVerse_Profile_Formatted.pdf');
    });
});
