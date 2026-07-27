// Toggle section (accordion functionality)
function toggleSection(sectionId) {
    const content = document.getElementById(sectionId);
    const header = content.previousElementSibling;
    
    if (content.classList.contains('active')) {
        content.classList.remove('active');
        header.classList.remove('active');
    } else {
        // Close all other sections
        document.querySelectorAll('.section-content.active').forEach(sec => {
            sec.classList.remove('active');
            sec.previousElementSibling.classList.remove('active');
        });
        
        // Open clicked section
        content.classList.add('active');
        header.classList.add('active');
    }
}

// Convert time from 24h to 12h format with ص/م
function convertTo12Hour(time24) {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const min = parseInt(minutes);
    const period = hour >= 12 ? 'م' : 'ص';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${min.toString().padStart(2, '0')}${period}`;
}

// Format date to YYYY/MM/DD
function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}/${month}/${day}`;
}

// Calculate end time from start time and duration (hours)
function calculateEndTime(startTime, durationHours) {
    if (!startTime) return null;
    const [hours, minutes] = startTime.split(':');
    const startDate = new Date();
    startDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    const endDate = new Date(startDate.getTime() + (durationHours * 60 * 60 * 1000));
    
    const endHours = endDate.getHours();
    const endMinutes = endDate.getMinutes();
    
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
}


// Toggle time field for manual adjustment
function toggleDateTimeFields() {
    const dateTimeFields = document.getElementById('dateTimeFields');
    const toggleIcon = document.getElementById('toggleDateTime');
    const isVisible = dateTimeFields.style.display !== 'none';
    
    if (isVisible) {
        dateTimeFields.style.display = 'none';
        toggleIcon.classList.remove('active');
        // Clear the manual value to use automatic time
        document.getElementById('leaveStartTime').value = '';
    } else {
        dateTimeFields.style.display = 'block';
        toggleIcon.classList.add('active');
        // Set current time + 5 minutes as default when showing
        const now = new Date();
        now.setMinutes(now.getMinutes() + 5);
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        
        document.getElementById('leaveStartTime').value = `${hours}:${minutes}`;
    }
}

// Auto-calculate remaining hours for leave
document.getElementById('leaveHours').addEventListener('input', function() {
    const hours = parseFloat(this.value) || 0;
    const remainingInput = document.getElementById('leaveRemaining');
    const currentRemaining = parseFloat(remainingInput.value) || 0;
    
    // If there's a value in remaining, subtract hours from it
    if (remainingInput.value && currentRemaining > 0) {
        // Get the original remaining value if it exists, or use current
        const originalRemaining = parseFloat(remainingInput.dataset.original || currentRemaining);
        const newRemaining = Math.max(0, originalRemaining - hours);
        remainingInput.value = newRemaining.toFixed(0);
    }
});

// Store original remaining value when user types it
document.getElementById('leaveRemaining').addEventListener('input', function() {
    // Store original value if not already stored or if user changes it
    if (!this.dataset.original || parseFloat(this.value) !== parseFloat(this.dataset.original)) {
        this.dataset.original = this.value;
    }
});

function updateResignInvoiceVisibility() {
    const typeEl = document.getElementById('resignType');
    const invoiceGroup = document.getElementById('resignInvoiceGroup');
    if (!typeEl || !invoiceGroup) return;
    invoiceGroup.style.display = (typeEl.value === 'متدرب' || typeEl.value === '1') ? 'block' : 'none';
}

// Show/hide invoice link for resignation (متدرب + مستوى 1)
document.getElementById('resignType').addEventListener('change', updateResignInvoiceVisibility);
updateResignInvoiceVisibility();

// Copy to clipboard function
function copyToClipboard(text, callback) {
    navigator.clipboard.writeText(text).then(function() {
        showCopySuccess();
        if (callback) callback();
    }).catch(function(err) {
        console.error('Failed to copy:', err);
        alert('فشل النسخ. يرجى المحاولة مرة أخرى.');
    });
}

function showCopySuccess() {
    const successMsg = document.createElement('div');
    successMsg.className = 'copy-success';
    successMsg.textContent = 'تم النسخ بنجاح! ✓';
    document.body.appendChild(successMsg);
    
    setTimeout(() => {
        successMsg.remove();
    }, 2000);
}

// Generate Leave
function generateLeave() {
    const leaveFor = document.getElementById('leaveFor').value;
    const copyId = document.getElementById('leaveCopyId').value;
    const hours = document.getElementById('leaveHours').value;
    const remaining = document.getElementById('leaveRemaining').value;
    
    if (!copyId || !hours) {
        alert('يرجى إدخال جميع الحقول المطلوبة');
        return;
    }
    
    // Check if manual time field is visible and has value
    const dateTimeFields = document.getElementById('dateTimeFields');
    const manualTime = document.getElementById('leaveStartTime').value;
    const useManual = dateTimeFields.style.display !== 'none' && manualTime;
    
    // Always use today's date
    const today = new Date();
    const startDate = today.toISOString().split('T')[0]; // YYYY-MM-DD
    
    let startTime, endDate, endTime;
    
    if (useManual) {
        // Use manually entered time
        startTime = manualTime;
        
        // Calculate end time based on manual start time and duration
        endTime = calculateEndTime(startTime, parseFloat(hours));
        
        // Create date objects for proper end date calculation (might be next day if time passes midnight)
        const startDateTime = new Date(startDate + 'T' + startTime);
        const endDateTime = new Date(startDateTime.getTime() + (parseFloat(hours) * 60 * 60 * 1000));
        endDate = endDateTime.toISOString().split('T')[0];
    } else {
        // Get current time + 5 minutes
        const now = new Date();
        now.setMinutes(now.getMinutes() + 5);
        
        // Format start time
        const startHours = String(now.getHours()).padStart(2, '0');
        const startMinutes = String(now.getMinutes()).padStart(2, '0');
        startTime = `${startHours}:${startMinutes}`;
        
        // Calculate end time based on duration
        endTime = calculateEndTime(startTime, parseFloat(hours));
        const endDateObj = new Date(now.getTime() + (parseFloat(hours) * 60 * 60 * 1000));
        endDate = endDateObj.toISOString().split('T')[0]; // YYYY-MM-DD
    }
    
    // Format dates and times
    const formattedStartDate = formatDate(startDate);
    const formattedEndDate = formatDate(endDate);
    const formattedStartTime = convertTo12Hour(startTime);
    const formattedEndTime = convertTo12Hour(endTime);
    
    // Create Discord mention format (@copyId)
    const mention = copyId.startsWith('<@') ? copyId : `<@${copyId}>`;
    
    // Calculate remaining after subtracting duration
    let finalRemaining = '';
    if (remaining) {
        const remainingValue = parseFloat(remaining);
        const hoursValue = parseFloat(hours);
        if (!isNaN(remainingValue) && !isNaN(hoursValue)) {
            const calculatedRemaining = Math.max(0, remainingValue - hoursValue);
            finalRemaining = calculatedRemaining.toFixed(0);
        } else {
            finalRemaining = remaining;
        }
    }
    
    let message = `***\` إجازة داخلية \`***\n\n`;
    if (leaveFor === 'مشرف') {
        message += `***\`المشرف المحترم :\`***  ${mention}\n\n`;
    } else {
        message += `***\`الفني المحترم :\`***  ${mention}\n\n`;
    }
    message += `***\`المــــدة :\` ${hours} ساعة***\n\n`;
    if (finalRemaining) {
        message += `***\`الرصيد المتبقي :\` ${finalRemaining} ساعة***\n\n`;
    }
    message += `***من تاريخ ${formattedStartDate}| ${formattedStartTime} ***\n`;
    message += `***الى تاريخ ${formattedEndDate}| ${formattedEndTime} ***\n\n`;
    message += `***\`ملاحظة :\`***\n`;
    message += `***تنتهي اجازتك بنفس التوقيت اللي بترجع فيه .***\n\n`;
    message += `***\`تنويهات هامة يجب قرائتها :\`***\n\n`;
    message += `***01/ تبدأ الإجازة الخاصة بك في وقتها المحدد، ويُمنع تغيير الوظيفة قبل المدة المحددة لبدء الإجازة.***\n\n`;
    message += `***02/ يجب العودة من الإجازة قبل انتهاء مدتها وتغيير الوظيفة إلى قطاع الميكانيك.***\n`;
    message += `\n\n<@&1404535896044343488>`;
    
    const resultDiv = document.getElementById('leaveResult');
    resultDiv.textContent = message;
    resultDiv.classList.add('show');
    window.leaveResult = message;
}

function copyLeaveResult() {
    if (window.leaveResult) {
        copyToClipboard(window.leaveResult);
    } else {
        alert('يرجى إنشاء الإجازة أولاً');
    }
}

function formatAssignmentDate(d) {
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

function formatDaysArabic(n) {
    if (n === 1) return 'يوم';
    if (n === 2) return 'يومين';
    if (n >= 3 && n <= 10) return `${n} أيام`;
    return `${n} يوم`;
}

function copyIdToMention(raw) {
    const s = String(raw).trim();
    if (!s) return '';
    if (/^<@/.test(s) && s.endsWith('>')) return s;
    const digits = s.replace(/\D/g, '');
    if (digits) return `<@${digits}>`;
    return '';
}

// Generate Assignment
function generateAssignment() {
    const copyId = document.getElementById('assignCopyId').value;
    const sector = document.getElementById('assignSector').value;
    const days = document.getElementById('assignDays').value;

    if (!copyId || !days) {
        alert('يرجى إدخال جميع الحقول المطلوبة');
        return;
    }

    const mention = copyIdToMention(copyId);
    if (!mention) {
        alert('يرجى إدخال كوبي ايدي صحيح (أرقام)');
        return;
    }

    const numDays = parseInt(days, 10);
    if (Number.isNaN(numDays) || numDays < 1) {
        alert('يرجى إدخال عدد أيام صحيح (رقم موجب)');
        return;
    }

    const from = new Date();
    from.setHours(0, 0, 0, 0);
    const to = new Date(from);
    to.setDate(to.getDate() + numDays);

    const dateFromStr = formatAssignmentDate(from);
    const dateToStr = formatAssignmentDate(to);

    const daysArabic = formatDaysArabic(numDays);
    const assignFor = document.getElementById('assignFor').value;

    const iso = '\u2068\u2068\u2068';
    const isoEnd = '\u2069\u2069\u2069';

    const honorificLabel = assignFor === 'فني' ? 'الفني المحترم :' : 'المشرف المحترم :';

    let message = '';
    message += `***${iso}\` أنتداب  \`${isoEnd}***\n\n`;
    message += `***${iso}\`${honorificLabel}\`${isoEnd}    ${mention} ***   \n\n`;
    message += `***${iso}\`عدد الايام :\`${isoEnd} ${daysArabic}***\n\n`;
    message += `***${iso}\`القطاع  :\`${isoEnd} ${sector}***\n\n`;
    message += `***من تاريخ : ${dateFromStr} ***\n`;
    message += `***إلى تاريخ : ${dateToStr}***\n\n`;
    message += `***${iso}\`ملاحظة :\`${isoEnd}***\n`;
    message += `***ينتهي انتدابك بنفس التوقيت اللي بترجع فيه .***\n\n`;
    message += `***${iso}\`تنويهات هامة يجب قرائتها :\`${isoEnd}***\n\n`;
    message += `***  عند انتهاء انتدابك او قطع الانتداب الرجاء تغير وظيفتك وابلاغنا عبر تيكت بالعودة.***\n\n\n`;
    message += `<@&1404535896044343488>`;

    const resultDiv = document.getElementById('assignResult');
    resultDiv.textContent = message;
    resultDiv.classList.add('show');
    window.assignResult = message;
}

function copyAssignResult() {
    if (window.assignResult) {
        copyToClipboard(window.assignResult);
    } else {
        alert('يرجى إنشاء الانتداب أولاً');
    }
}

/** @username style: @name or <@id> → @id */
function toAtStyle(raw) {
    const s = String(raw).trim();
    if (!s) return '';
    if (s.startsWith('@')) return s;
    if (s.startsWith('<@') && s.endsWith('>')) {
        return '@' + s.slice(2, -1).replace(/^!/, '');
    }
    return '@' + s;
}

function toAngleAt(raw) {
    const s = String(raw).trim();
    if (!s) return '';
    if (s.startsWith('<') && s.endsWith('@>')) return s;
    const digits = s.replace(/\D/g, '');
    if (digits) return `<${digits}@>`;
    return `<${s}@>`;
}

function toDiscordMention(raw) {
    const s = String(raw).trim();
    if (!s) return '';
    if (s.startsWith('<@') && s.endsWith('>')) return s;
    const digits = s.replace(/\D/g, '');
    if (digits) return `<@${digits}>`;
    return '';
}

// Generate Resignation
function generateResignation() {
    const type = document.getElementById('resignType').value;
    const copyId = document.getElementById('resignCopyId').value;
    const level = document.getElementById('resignLevel').value;
    const name = document.getElementById('resignName').value;
    const invoiceLinkEl = document.getElementById('resignInvoiceLink');
    const invoiceLink = invoiceLinkEl ? invoiceLinkEl.value.trim() : '';
    const signId = document.getElementById('resignSignId').value;
    
    if (!copyId || !name) {
        alert('يرجى إدخال جميع الحقول المطلوبة');
        return;
    }
    
    // Create Discord mention format
    const mention = copyId.startsWith('<@') ? copyId : `<@${copyId}>`;
    const signMention = signId ? (signId.startsWith('<@') ? signId : `<@${signId}>`) : '';
    // Use default commander ID automatically
    const commanderMention = `<@1448697691889729753>`;
    
    let message = '';
    
    // Template for متدرب level
    if (type === 'متدرب') {
        message = `▬▬▬ ﷽ ▬▬\n`;
        message += `\`\`\`diff\n\n`;
        message += `-الموضوع : قرار انهاء خدمات\n`;
        message += `\`\`\`\n`;
        message += `\`\`\`cs\n`;
        message += `# بعد الاطلاع على نظام التوظيف والترقيات وانهاء الخدمة الصادر من إدارة الكراج قررنا مايلي \n \n`;
        message += `اولًا: تنهى خدمات الفني ادناه اعتبارا من تاريخه\n`;
        message += `ثانيًا : منع توظيف 14 يوم\n`;
        message += `ثالثًا : غرامه مالية قدرها 1,000,000 تسلم الى خزينة الكراج\n`;
        message += `\`\`\`\n\n`;

        const mentionStd = toDiscordMention(copyId);
        const signStd = toDiscordMention(signId);
        message += `${mentionStd}\n`;
        message += `${name}\n\n`;

        message += `\`\`\`وذلك بسبب : استقالة برتبة مستوى (متدرب) \`\`\`\n\n`;

        if (invoiceLink) {
            message += `\`نوع السحب : \`  [فاتورة](${invoiceLink})\n\n`;
        } else {
            message += `\`نوع السحب : \`  [فاتورة](رابط الفاتورة)\n\n`;
        }

        message += `\`اعتماد:\`${signStd}\n\n`;
        message += `\n\`نسخه الى \`\n`;
        message += `@قائد كراج الميكانيك \n\n`;
        message += `يرسل الاصل الى : \n`;
        message += `<@&1404535896044343488>   `;
    } else if (type === '1') {
        const mentionStd = toDiscordMention(copyId);
        const signStd = toDiscordMention(signId);
        const levelUsed = (level && level.trim()) ? level.trim() : '1';

        message = `▬▬▬ ﷽ ▬▬\n`;
        message += `\`\`\`diff\n\n`;
        message += `-الموضوع : قرار انهاء خدمات\n`;
        message += `\`\`\`\n`;
        message += `\`\`\`cs\n`;
        message += `# بعد الاطلاع على نظام التوظيف والترقيات وانهاء الخدمة الصادر من إدارة الكراج قررنا مايلي \n \n`;
        message += `اولًا: تنهى خدمات الفني ادناه اعتبارا من تاريخه\n`;
        message += `ثانيًا : منع توظيف 7 ايام\n`;
        message += `ثالثًا : غرامه مالية قدرها 500,000 تسلم إلى خزينة الكراج\n`;
        message += `\`\`\`\n\n`;

        message += `${mentionStd}\n`;
        message += `${name}\n\n`;

        message += `\`\`\`وذلك بسبب : استقالة برتبة مستوى (${levelUsed}) \`\`\`\n\n`;

        if (invoiceLink) {
            message += `\`نوع السحب : \`  [فاتورة](${invoiceLink})\n\n`;
        } else {
            message += `\`نوع السحب : \`  [فاتورة](رابط الفاتورة)\n\n`;
        }

        message += `\`اعتماد:\`${signStd}\n\n`;
        message += `\n\`نسخه الى \`\n`;
        message += `@قائد كراج الميكانيك \n\n`;
        message += `يرسل الاصل الى : \n`;
        message += `<@&1404535896044343488>   `;
    } else if (type === '2' || type === '3' || type === '4') {
        const levelNumber = type;

        message = `\`\`\`\n▬▬▬ ﷽ ▬▬\n\`\`\`\n`;
        message += `\`\`\`diff\n`;
        message += `-الموضوع : قرار انهاء خدمات\n`;
        message += `\`\`\`\n\n`;

        let mainContent = `# بعد الاطلاع على نظام التوظيف والترقيات وانهاء الخدمة الصادر من ادارة الكراج قررنا مايلي \n\n`;
        mainContent += `اولاً: تنهى خدمات الفني ادناه اعتبارا من تاريخه\n\n\n`;

        message += `\`\`\`\n${mainContent}\`\`\`\n\n`;

        message += `${mention}\n`;
        message += `${name}\n\n`;

        message += `\`\`\`\nوذلك بسبب : استقالة برتبة مستوى (${levelNumber}) بناءاً على طلبه \n\n\n\`\`\`\n`;

        if (signMention) {
            message += `توقيع واعتماد:\n${signMention}\n\n`;
        } else {
            message += `توقيع واعتماد:\n<@0>\n\n`;
        }

        message += `يرسل الاصل الى : @قائد كراج الميكانيك`;
    } else if (type === 'مشرف') {
        // Template for supervisor levels 4-6
        const supervisorLevel = level || '5'; // Default to 5 if not provided
        
        message = `*** ▬▬▬ ﷽ ▬▬\n`;
        message += `\`\`\`diff\n`;
        message += `-الموضوع : قرار انهاء خدمات\n`;
        message += `\`\`\`\n`;
        message += `\`\`\`cs\n`;
        message += `# بعد الاطلاع على نظام التوظيف والترقيات وانهاء الخدمة الصادر من ادارة الكراج قررنا مايلي \n\n`;
        message += `أولاً:  تنهى خدمات المشرف ادناه اعتبارا من تاريخه\n`;
        message += `\`\`\`\n\n`;
        
        // Mention and name outside code block (so it works in Discord)
        message += `${mention}\n`;
        message += `${name}\n\n`;
        
        // Thank you message
        message += `**نشكر جهوده المبذوله وما قدمه للقطاع ونتمنى له التوفيق**\n\n`;
        
        // Reason in code block
        message += `\`\`\`\nوذلك بسبب : استقالة برتبة مستوى (${supervisorLevel}) بناءاً على طلبه \n\`\`\`\n\n`;
        
        // Signature and approval
        if (signMention) {
            message += `توقيع واعتماد:\n${signMention}\n\n`;
        } else {
            message += `توقيع واعتماد:\n<@0>\n\n`;
        }
        
        // Recipient
        message += `يرسل الاصل الى : @قائد كراج الميكانيك`;
    } else if (type === 'تقاعد') {
        // Template for retirement levels 7-9
        const retirementLevel = level || '8'; // Default to 8 if not provided
        
        message = `*** ▬▬▬ ﷽ ▬▬\n`;
        message += `\`\`\`diff\n\n`;
        message += `-الموضوع : قرار احالة الى التقاعد بناءاً على طلبه\n`;
        message += `\`\`\`\n`;
        message += `\`\`\`cs\n`;
        message += `# بعد الاطلاع على نظام التوظيف والترقيات وانهاء الخدمة الصادر من ادارة الكراج قررنا مايلي \n\n`;
        message += `أولاً: تنهى خدمات المشرف ادناه بناءاً على طلبه اعتبارا من تاريخه \n`;
        message += `\`\`\`\n\n`;
        
        // Mention and name outside code block (so it works in Discord)
        message += `${mention}\n`;
        message += `${name}\n\n`;
        
        // Thank you message
        message += `**نشكر جهوده المبذوله وما قدمه للقطاع ونتمنى له التوفيق**\n\n`;
        
        // Reason in code block
        message += `\`\`\`وذلك احالة الى التقاعد برتبة مستوى (${retirementLevel}) بناءاً على طلبه \`\`\`\n\n`;
        
        // Signature and approval
        if (signMention) {
            message += `توقيع واعتماد:\n${signMention}\n\n`;
        } else {
            message += `توقيع واعتماد:\n<@0>\n\n`;
        }
        
        // Recipient
        message += `يرسل الاصل الى : @قائد كراج الميكانيك`;
    } else {
        // Keep old format for other types
        message = `طلب استقالة\n\n`;
        message += `نوع الاستقالة: ${type}\n`;
        message += `الكوبي ايدي: ${copyId}\n`;
        if (level) message += `رقم المستوى: ${level}\n`;
        message += `اسم و كود: ${name}\n`;
        if (signId) message += `كوبي ايدي التوقيع: ${signId}\n`;
    }
    
    const resultDiv = document.getElementById('resignResult');
    resultDiv.textContent = message;
    resultDiv.classList.add('show');
    window.resignResult = message;
}

function copyResignResult() {
    if (window.resignResult) {
        copyToClipboard(window.resignResult);
    } else {
        alert('يرجى إنشاء الرسالة أولاً');
    }
}

// Toggle fine input: شفهي → checkbox؛ غير ذلك → غرامة إلزامية
function toggleFineInput() {
    const warning = document.getElementById('violationWarning').value;
    const hasFineGroup = document.getElementById('violationHasFineGroup');
    const hasFineCheckbox = document.getElementById('violationHasFine');
    const fineGroup = document.getElementById('violationFineGroup');
    const fineInput = document.getElementById('violationFine');

    const needsFine = warning === 'اول' || warning === 'ثاني' || warning === 'نهائي';
    const isVerbal = warning === 'شفهي';

    if (needsFine) {
        if (hasFineGroup) hasFineGroup.style.display = 'none';
        if (hasFineCheckbox) hasFineCheckbox.checked = false;
        fineGroup.style.display = 'block';
        fineInput.required = true;
        return;
    }

    fineInput.required = false;

    if (isVerbal) {
        if (hasFineGroup) hasFineGroup.style.display = 'block';
        const hasFine = hasFineCheckbox ? hasFineCheckbox.checked : false;
        fineGroup.style.display = hasFine ? 'block' : 'none';
        if (!hasFine) fineInput.value = '';
        return;
    }

    if (hasFineGroup) hasFineGroup.style.display = 'none';
    if (hasFineCheckbox) hasFineCheckbox.checked = false;
    fineGroup.style.display = 'none';
    fineInput.value = '';
}

// Generate Violation
function generateViolation() {
    const copyId = document.getElementById('violationCopyId').value;
    const nameCode = document.getElementById('violationNameCode').value;
    const warning = document.getElementById('violationWarning').value;
    const supervisor = document.getElementById('violationSupervisor').value;
    const fine = document.getElementById('violationFine').value.trim();
    const violationDetails = document.getElementById('violationDetails').value;
    const hasFineCheckbox = document.getElementById('violationHasFine');
    const hasFine = hasFineCheckbox ? hasFineCheckbox.checked : false;

    if (!copyId || !warning || !violationDetails) {
        alert('يرجى إدخال جميع الحقول المطلوبة');
        return;
    }

    const needsFine =
        warning === 'اول' || warning === 'ثاني' || warning === 'نهائي' ||
        (warning === 'شفهي' && hasFine);

    if (needsFine && !fine) {
        alert('يرجى إدخال قيمة الغرامة');
        return;
    }

    const mention = copyId.startsWith('<@') ? copyId : `<@${copyId}>`;
    const supervisorMention = supervisor
        ? (supervisor.startsWith('<@') ? supervisor : `<@${supervisor}>`)
        : '';

    const hasFineInOutput = !!fine;
    const subjectLine = hasFineInOutput ? 'انذار و غرامة مالية' : 'انذار وظيفي';

    let message = `▬▬▬ ﷽ ▬▬\n`;
    message += `\`\`\`diff\n\n`;
    message += `-الموضوع : ${subjectLine}\n`;
    message += `\`\`\`\n`;
    message += `\`\`\`cs\n`;
    message += `# بعد الاطلاع على نظام المخالفات والعقوبات الصادر من ادارة الكراج قررنا مايلي \n \n`;
    message += `اولاً : إنذار (${warning})`;
    if (hasFineInOutput) {
        message += `\nثانياً : غرامه مالية قدرها ${fine} تسلم الى خزينة الكراج`;
    }
    message += `\`\`\`\n\n`;

    message += `${mention}\n`;
    if (nameCode) {
        message += `${nameCode}\n`;
    }
    message += `\n`;
    message += `\`\`\`\nوذلك بسبب : ${violationDetails} \n\`\`\`\n\n`;
    message += `\`اعتماد:\` ${supervisorMention}\n\n`;
    message += `\`نسخه إلى : \` <@&1404535896044343488>`;

    const resultDiv = document.getElementById('violationResult');
    resultDiv.textContent = message;
    resultDiv.classList.add('show');
    window.violationResult = message;
}

function copyViolationResult() {
    if (window.violationResult) {
        copyToClipboard(window.violationResult);
    } else {
        alert('يرجى إنشاء الإنذار أولاً');
    }
}

function generatePendingViolation() {
    const copyId = document.getElementById('pendingCopyId').value.trim();
    const summonReason = document.getElementById('pendingSummonReason').value.trim();
    const fineAmount = document.getElementById('pendingFineAmount').value.trim();
    const warning = document.getElementById('pendingWarning').value;
    const notReason = document.getElementById('pendingNotViolationReason').value.trim();
    const link = document.getElementById('pendingViolationLink').value.trim();

    if (!copyId || !summonReason || !fineAmount || !notReason || !link) {
        alert('يرجى تعبئة الحقول المطلوبة');
        return;
    }

    const mention = copyIdToMention(copyId);
    if (!mention) {
        alert('يرجى إدخال كوبي ايدي صحيح');
        return;
    }

    let message = '';
    message += `***\`  نموذج إستدعاء للفني الذي لم يحضر  \`***\n\n`;
    message += `***\`اسم الفني\`***  (  ${mention} ) \n\n`;
    message += `***\`سبب الاستدعاء \`   (${summonReason})***\n\n`;
    message += `***\`قيمة المخالفة\` ${fineAmount}***\n\n`;
    message += `***\` الانذار المستحق ؟ : \` (${warning})***\n\n`;
    message += `***\`لم تتم مخالفته بسبب\` (${notReason})***\n\n`;
    message += `***تمت مخالفته فقط اسحب رسوم المخالفه***\n`;
    message += `${link}***\n\n`;
    message += `***نسخه الى***\n`;
    message += `||@اشراف منطقة|| ||@اشراف عام||`;

    const resultDiv = document.getElementById('pendingViolationResult');
    resultDiv.textContent = message;
    resultDiv.classList.add('show');
    window.pendingViolationResult = message;
}

function copyPendingViolationResult() {
    if (window.pendingViolationResult) {
        copyToClipboard(window.pendingViolationResult);
    } else {
        alert('يرجى إنشاء النموذج أولاً');
    }
}

// Generate Call
function generateCall() {
    const copyId = document.getElementById('callCopyId').value;
    const reason = document.getElementById('callReason').value;
    const fine = document.getElementById('callFine').value;
    const warning = document.getElementById('callWarning').value;
    const reasonText = document.getElementById('callReasonText').value;
    
    if (!copyId || !reason) {
        alert('يرجى إدخال جميع الحقول المطلوبة');
        return;
    }
    
    let message = `استدعاء فني لم يحضر\n\n`;
    message += `الكوبي ايدي: ${copyId}\n`;
    message += `سبب الاستدعاء: ${reason}\n`;
    if (fine) message += `قيمة المخالفة: ${fine}\n`;
    message += `الإنذار المستحق: ${warning}\n`;
    if (reasonText) message += `السبب: ${reasonText}\n`;
    
    const resultDiv = document.getElementById('callResult');
    resultDiv.textContent = message;
    resultDiv.classList.add('show');
    window.callResult = message;
}

function copyCallResult() {
    if (window.callResult) {
        copyToClipboard(window.callResult);
    } else {
        alert('يرجى إنشاء الرسالة أولاً');
    }
}

// Generate External Leave
function generateExtLeave() {
    const type = document.getElementById('extLeaveType').value;
    const leaveFor = document.getElementById('extLeaveFor').value;
    const copyId = document.getElementById('extLeaveCopyId').value;
    const days = document.getElementById('extLeaveDays').value;
    
    if (!copyId || !days) {
        alert('يرجى إدخال جميع الحقول المطلوبة');
        return;
    }
    
    // Create Discord mention format
    const mention = copyId.startsWith('<@') ? copyId : `<@${copyId}>`;
    
    // Calculate dates automatically
    const today = new Date();
    today.setMinutes(today.getMinutes() + 5); // Add 5 minutes
    const startDate = today.toISOString().split('T')[0];
    
    // Calculate end date
    const endDateObj = new Date(today);
    endDateObj.setDate(endDateObj.getDate() + parseInt(days));
    const endDate = endDateObj.toISOString().split('T')[0];
    
    // Format dates to YYYY/MM/DD
    const formattedStartDate = formatDate(startDate);
    const formattedEndDate = formatDate(endDate);
    
    // Determine recipient title based on leaveFor
    const recipientTitle = leaveFor === 'فني' ? 'الفني المحترم' : 'المشرف المحترم';
    
    let message = `***\`  إجازة خارجية  \`***\n\n`;
    message += `***\`${recipientTitle} :\`***    ${mention}\n\n`;
    message += `***\`المــــدة :\` ***\n\n`;
    message += `***من تاريخ ${formattedStartDate}*** \n`;
    message += `*** الى تاريخ ${formattedEndDate}*** \n\n`;
    message += `***\`ملاحظة :\`***\n\n`;
    message += `***تنتهي اجازتك الخارجية في نفس يوم انتهاء الاجازة.***\n\n`;
    message += `***\`تنويهات هامة يجب قرائتها :\`***\n\n`;
    message += `***01/ في حال بدت الاجازة يمنع منعا باتا دخولك للمقاطعة. من يخالف ذلك سيُعتبر تهرباً وظيفياً وستتم محاسبته من قِبل إدارة الكراج.***\n\n`;
    message += `***02/ في حال انتهاء الاجازة او اردت قطعها يجب فتح تكت اجازة وطلب قطعها او انهائها ويمنع المباشرة حتى ازالة رول اجازة وظيفية***\n\n`;
    message += `<@&1404535896044343488>`;
    
    const resultDiv = document.getElementById('extLeaveResult');
    resultDiv.textContent = message;
    resultDiv.classList.add('show');
    window.extLeaveResult = message;
}

function copyExtLeaveResult() {
    if (window.extLeaveResult) {
        copyToClipboard(window.extLeaveResult);
    } else {
        alert('يرجى إنشاء الرسالة أولاً');
    }
}

// Generate Role Request
function generateRoleRequest() {
    const copyId = document.getElementById('roleCopyId').value;
    const reason = document.getElementById('roleReason').value;
    
    // Get all checked checkboxes
    const checkedBoxes = document.querySelectorAll('.checkbox-item input[type="checkbox"]:checked');
    const selectedTypes = Array.from(checkedBoxes).map(cb => cb.value);
    
    if (!copyId || selectedTypes.length === 0) {
        alert('يرجى إدخال الكوبي ايدي واختيار نوع واحد على الأقل');
        return;
    }
    
    // Create Discord mention format
    const mention = copyId.startsWith('<@') ? copyId : `<@${copyId}>`;
    
    let message = `***السلام عليكم ورحمة الله وبركاته ,,***\n\n`;
    message += `***\`القيادة الموقرة نطلب منكم للفني : \` ( ${mention} ) ***\n\n`;
    message += `***نوع الطلب : ( ${selectedTypes.join(' , ')} ) ***\n\n`;
    if (reason) {
        message += `***\`وذلك بسبب :\` ( ${reason} ) ***\n\n`;
    } else {
        message += `***\`وذلك بسبب :\` ( ) ***\n\n`;
    }
    message += `*** للعلم مع التحية /***\n`;
    message += `<@قائد كراج الميكانيك>\n`;
    message += `<@نائب قائد كراج الميكانيك >\n`;
    message += `<@مساعد قائد كراج الميكانيك>\n`;
    message += `<@نائب مساعد قائد كراج الميكانيك>`;
    
    const resultDiv = document.getElementById('roleResult');
    resultDiv.textContent = message;
    resultDiv.classList.add('show');
    window.roleResult = message;
}

function copyRoleResult() {
    if (window.roleResult) {
        copyToClipboard(window.roleResult);
    } else {
        alert('يرجى إنشاء الطلب أولاً');
    }
}

// Generate Ticket

toggleFineInput();

