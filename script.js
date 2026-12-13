document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "laqeetha_reports";

    // =========================================================
    // 1. دوال مساعدة (تنسيق الرقم الليبي + استرجاع/حفظ البلاغات)
    // =========================================================
    function formatLibyanPhone(rawPhone) {
        let cleaned = rawPhone.replace(/\D/g, ""); // إزالة أي رموز غير رقمية
        if (cleaned.startsWith("00218")) {
            cleaned = cleaned.slice(2);
        } else if (cleaned.startsWith("09")) {
            cleaned = "218" + cleaned.slice(1);
        } else if (cleaned.startsWith("9") && cleaned.length === 9) {
            cleaned = "218" + cleaned;
        }
        const localDisplay = cleaned.startsWith("218") ? "0" + cleaned.slice(3) : rawPhone;
        return { waNumber: cleaned, displayPhone: localDisplay };
    }

    function getSavedReports() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    function saveReport(report) {
        const reports = getSavedReports();
        reports.unshift(report); // إضافة البلاغ الجديد في المقدمة
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    }

    // =========================================================
    // 2. منطق صفحة تقديم البلاغ (page.html)
    // =========================================================
    const reportForm = document.getElementById("reportForm");

    if (reportForm) {
        const submitBtn = reportForm.querySelector('.abb button[type="button"]');
        const nameInput = document.getElementById("td");
        const descInput = document.getElementById("sss");
        const locInput = document.getElementById("xxx");
        const phoneInput = document.getElementById("vbbv");
        const imageInput = document.getElementById("item-image");

        // دالة لقراءة الصورة وتحويلها إلى Base64 وتصغيرها قليلاً لحفظها بسلاسة في localStorage
        function processImage(file) {
            return new Promise((resolve) => {
                if (!file) {
                    resolve("photo_2026-12-02_22-06-42.png"); // الصورة الافتراضية للمنصة
                    return;
                }
                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement("canvas");
                        const maxDim = 450;
                        let width = img.width;
                        let height = img.height;

                        if (width > height && width > maxDim) {
                            height *= maxDim / width;
                            width = maxDim;
                        } else if (height > maxDim) {
                            width *= maxDim / height;
                            height = maxDim;
                        }

                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext("2d");
                        ctx.drawImage(img, 0, 0, width, height);
                        resolve(canvas.toDataURL("image/jpeg", 0.8));
                    };
                    img.src = event.target.result;
                };
                reader.readAsDataURL(file);
            });
        }

        // تنفيذ الحفظ عند النقر على "تأكيد البلاغ" أو الضغط على Enter
        async function handleReportSubmit(e) {
            if (e) e.preventDefault();

            // التحقق من تعبئة الحقول المطلوبة
            if (!reportForm.checkValidity()) {
                reportForm.reportValidity();
                return;
            }

            const title = nameInput.value.trim();
            const description = descInput.value.trim();
            const location = locInput.value.trim();
            const rawPhone = phoneInput.value.trim();

            if (rawPhone.length < 9) {
                alert("يرجى إدخال رقم هاتف صحيح للتواصل.");
                phoneInput.focus();
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = "جاري الحفظ...";

            const { waNumber, displayPhone } = formatLibyanPhone(rawPhone);
            const imageData = await processImage(imageInput.files[0]);

            const newReport = {
                id: Date.now(),
                title,
                description,
                location,
                waNumber,
                displayPhone,
                image: imageData
            };

            saveReport(newReport);

            alert("تم تسجيل بلاغك بنجاح! سيتم نقلك إلى الصفحة الرئيسية لعرضه.");
            window.location.href = "index.html#goto";
        }

        if (submitBtn) {
            submitBtn.addEventListener("click", handleReportSubmit);
        }
        reportForm.addEventListener("submit", handleReportSubmit);
    }

    // =========================================================
    // 3. منطق الصفحة الرئيسية (index.html)
    // =========================================================
    const firstCardsRow = document.querySelector(".zz");
    const secondCardsRow = document.querySelector(".xm");
    const searchForm = document.querySelector("body > form");

    if (firstCardsRow && secondCardsRow) {
        // إنشاء حاوية خاصة بالبلاغات الجديدة بنفس تنسيق .zz و .xm تماماً
        const newReportsContainer = document.createElement("div");
        newReportsContainer.className = "zz dynamic-reports";
        firstCardsRow.parentNode.insertBefore(newReportsContainer, firstCardsRow);

        // عرض البلاغات المحفوظة في الصفحة
        function renderSavedReports() {
            const reports = getSavedReports();
            newReportsContainer.innerHTML = "";

            if (reports.length === 0) {
                newReportsContainer.style.display = "none";
                return;
            }

            newReportsContainer.style.display = "flex";

            reports.forEach((report) => {
                const card = document.createElement("section");
                card.className = "dynamic-card";

                const imgDiv = document.createElement("div");
                imgDiv.style.backgroundImage = `url("${report.image}")`;

                const h1 = document.createElement("h1");
                h1.textContent = report.title;

                const p = document.createElement("p");
                p.textContent = report.description;

                const h4 = document.createElement("h4");
                h4.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${report.location}`;

                const waLink = document.createElement("a");
                waLink.href = `https://wa.me/${report.waNumber}`;
                waLink.target = "_blank";
                waLink.rel = "noopener noreferrer";
                waLink.innerHTML = `تواصل <i class="fa-brands fa-whatsapp"></i>`;

                // محاكاة نفس تأثير إظهار الرقم عند التمرير (Hover) الموجود في CSS
                waLink.addEventListener("mouseenter", () => {
                    waLink.textContent = report.displayPhone;
                });
                waLink.addEventListener("mouseleave", () => {
                    waLink.innerHTML = `تواصل <i class="fa-brands fa-whatsapp"></i>`;
                });

                card.append(imgDiv, h1, p, h4, waLink);
                newReportsContainer.appendChild(card);
            });

            // تحديث عداد "إجمالي البلاغات المسجلة" في قسم الإحصائيات
            const totalStatSpan = document.querySelector(".dfd .vava span");
            if (totalStatSpan) {
                totalStatSpan.textContent = `+${3100 + reports.length}`;
            }
        }

        renderSavedReports();

        // =====================================================
        // 4. نظام البحث والفلترة الفوري في البلاغات
        // =====================================================
        if (searchForm) {
            const searchInput = searchForm.querySelector(".in");

            // إنشاء رسالة "لا توجد نتائج" وتنسيقها لتلائم ثيم المنصة
            const noResultsMsg = document.createElement("p");
            noResultsMsg.textContent = "عذراً، لم يتم العثور على بلاغات مطابقة لبحثك.";
            noResultsMsg.style.cssText = `
                display: none;
                text-align: center;
                color: #3DFF8B;
                font-size: 18px;
                font-weight: bold;
                margin: 30px auto;
                padding: 16px 24px;
                background: rgba(16, 28, 48, 0.85);
                border: 1px solid rgba(61, 255, 139, 0.35);
                border-radius: 16px;
                width: fit-content;
            `;
            secondCardsRow.parentNode.insertBefore(noResultsMsg, secondCardsRow.nextSibling);

            function filterCards(scrollToSection = false) {
                const query = searchInput.value.trim().toLowerCase();
                const allCards = document.querySelectorAll(".zz section, .xm section");
                let visibleCount = 0;

                allCards.forEach((card) => {
                    const cardText = card.textContent.toLowerCase();
                    if (query === "" || cardText.includes(query)) {
                        card.style.display = "flex";
                        visibleCount++;
                    } else {
                        card.style.display = "none";
                    }
                });

                // إظهار أو إخفاء رسالة عدم وجود نتائج
                noResultsMsg.style.display = visibleCount === 0 ? "block" : "none";

                if (scrollToSection) {
                    const reportsHeader = document.getElementById("goto");
                    if (reportsHeader) {
                        reportsHeader.scrollIntoView({ behavior: "smooth" });
                    }
                }
            }

            // البحث عند الضغط على زر "ابحث"
            searchForm.addEventListener("submit", (e) => {
                e.preventDefault();
                filterCards(true);
            });

            // البحث الفوري أثناء الكتابة أو عند مسح النص
            searchInput.addEventListener("input", () => {
                filterCards(false);
            });
        }
    }
});