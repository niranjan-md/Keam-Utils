document.addEventListener('DOMContentLoaded', () => {
    const shiftSelect = document.getElementById('shift-select');
    const htmlPasteArea = document.getElementById('html-paste');
    const fileUpload = document.getElementById('file-upload');
    const fileNameDisplay = document.getElementById('file-name-display');
    const calculateBtn = document.getElementById('calculate-btn');
    const clearBtn = document.getElementById('clear-btn');
    const printBtn = document.getElementById('print-btn');
    const copyBtn = document.getElementById('copy-btn');
    const btnText = document.querySelector('.btn-text');
    
    const resultsContainer = document.getElementById('results-container');
    const resultsBody = document.getElementById('results-body');
    const searchInput = document.getElementById('search-qno');
    const backToTopBtn = document.getElementById('back-to-top');

    const elTotal = document.getElementById('total-score');
    const elCorrect = document.getElementById('total-correct');
    const elIncorrect = document.getElementById('total-incorrect');
    const elSkipped = document.getElementById('total-skipped');
    const elCancelled = document.getElementById('total-cancelled');
    const elAccuracy = document.getElementById('total-accuracy');

    try {
        const savedShift = localStorage.getItem('keamSelectedShift');
        if (savedShift && ANSWER_KEYS[savedShift]) {
            shiftSelect.value = savedShift;
        }
    } catch (e) {
        console.warn("Local storage is disabled, skipping preferences.");
    }

    shiftSelect.addEventListener('change', (e) => {
        try {
            localStorage.setItem('keamSelectedShift', e.target.value);
        } catch (err) {}
    });

    htmlPasteArea.addEventListener('input', () => {
        if(htmlPasteArea.value.trim() !== "") {
            fileUpload.value = ""; 
            fileNameDisplay.innerText = "Click to browse or drag file";
            fileNameDisplay.style.color = "var(--text-muted)";
        }
    });

    fileUpload.addEventListener('change', () => {
        if(fileUpload.files.length > 0) {
            htmlPasteArea.value = "";
            fileNameDisplay.innerText = fileUpload.files[0].name;
            fileNameDisplay.style.color = "var(--accent-blue)";
        }
    });

    calculateBtn.addEventListener('click', () => {
        try {
            const selectedShift = shiftSelect.value;
            if (!selectedShift) {
                alert("⚠️ Please select your Exam & Shift first.");
                return;
            }

            const masterKey = ANSWER_KEYS[selectedShift];
            if (!masterKey || Object.keys(masterKey).length === 0) {
                alert("⚠️ The Answer key for this shift is not yet loaded into the database.");
                return;
            }

            if (htmlPasteArea.value.trim() === "" && fileUpload.files.length === 0) {
                alert("⚠️ Please either paste your HTML code or upload your HTML file.");
                return;
            }

            calculateBtn.disabled = true;
            btnText.innerText = "Processing Data...";
            resultsContainer.classList.add('hidden');

            setTimeout(() => {
                if (htmlPasteArea.value.trim() !== "") {
                    extractAndCalculate(htmlPasteArea.value, masterKey);
                } else if (fileUpload.files.length > 0) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        extractAndCalculate(e.target.result, masterKey);
                    };
                    reader.onerror = () => {
                        alert("❌ Error reading file. Please try pasting the code instead.");
                        resetButton();
                    }
                    reader.readAsText(fileUpload.files[0]);
                }
            }, 500);
            
        } catch (error) {
            console.error(error);
            alert("❌ An unexpected error occurred. Check the console for details.");
            resetButton();
        }
    });

    clearBtn.addEventListener('click', () => {
        htmlPasteArea.value = "";
        fileUpload.value = "";
        searchInput.value = "";
        fileNameDisplay.innerText = "Click to browse or drag file";
        fileNameDisplay.style.color = "var(--text-muted)";
        resultsContainer.classList.add('hidden');
        resultsContainer.classList.remove('slide-up');
    });

    printBtn.addEventListener('click', () => {
        window.print();
    });

    copyBtn.addEventListener('click', () => {
        const shiftName = shiftSelect.options[shiftSelect.selectedIndex].text;
        const textToCopy = `🎯 My KEAM 2026 Score\n\n📌 Shift: ${shiftName}\n🏆 Total Score: ${elTotal.innerText}\n\n✅ Correct: ${elCorrect.innerText}\n❌ Incorrect: ${elIncorrect.innerText}\n⏭️ Skipped: ${elSkipped.innerText}\n🎯 Accuracy: ${elAccuracy.innerText}%\n\nCheck your score here: https://keam.nimd.me/2026/calculator`;
        
        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalContent = copyBtn.innerHTML;
            copyBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!`;
            copyBtn.style.color = 'var(--success)';
            
            setTimeout(() => { 
                copyBtn.innerHTML = originalContent; 
                copyBtn.style.color = '';
            }, 2500);
        }).catch(() => {
            alert("Failed to copy text. Please manually copy or take a screenshot.");
        });
    });

    // Question Search Filter
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.trim();
        const rows = resultsBody.querySelectorAll('tr');
        
        rows.forEach(row => {
            const qNoCell = row.querySelector('td:first-child');
            if (qNoCell) {
                if (term === "" || qNoCell.innerText === term) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            }
        });
    });

    // Scroll to Top Logic
    window.addEventListener('scroll', () => {
        backToTopBtn.classList.toggle('hidden', window.scrollY < 400);
    });
    backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    function resetButton() {
        calculateBtn.disabled = false;
        btnText.innerText = "Calculate My Score";
    }

    function extractAndCalculate(htmlString, masterKey) {
        try {
            if (!htmlString.toLowerCase().includes("<table") && !htmlString.toLowerCase().includes("<tbody")) {
                alert("❌ It looks like you pasted regular text. Please make sure you copy the raw 'View Source' HTML code.");
                resetButton();
                return;
            }

            const parser = new DOMParser();
            const doc = parser.parseFromString(htmlString, 'text/html');
            
            const rows = doc.querySelectorAll('tbody tr');
            const studentResponses = {};

            rows.forEach(row => {
                const cols = row.querySelectorAll('td');
                if (cols.length === 2) {
                    const qNo = cols[0].innerText.trim();
                    const ans = cols[1].innerText.trim().toUpperCase();
                    
                    if (/^\d+$/.test(qNo)) {
                        studentResponses[qNo] = ans; 
                    }
                }
            });

            if (Object.keys(studentResponses).length === 0) {
                alert("❌ Could not find any answers. Please ensure you copied the exact 'View Source' HTML from the CEE Candidate Response page.");
                resetButton();
                return;
            }

            let score = 0, correct = 0, incorrect = 0, skipped = 0, cancelled = 0;
            let tableRowsHTML = "";
            const skippedVariants = ["", "-", "--", "NOT ANSWERED", "UNANSWERED", "BLANK"];

            for (const [qNo, officialAns] of Object.entries(masterKey)) {
                const studentAns = studentResponses[qNo] !== undefined ? studentResponses[qNo] : "";
                
                let status = "", marksAwarded = 0, badgeClass = "";

                if (officialAns === "Cancelled" || officialAns === "X") {
                    status = "Grace (+4)";
                    marksAwarded = 4; score += 4; cancelled++;
                    badgeClass = "badge badge-cancelled";
                } else if (skippedVariants.includes(studentAns)) {
                    status = "Skipped";
                    marksAwarded = 0; skipped++;
                    badgeClass = "badge badge-skipped";
                } else if (studentAns === officialAns) {
                    status = "Correct";
                    marksAwarded = 4; correct++; score += 4;
                    badgeClass = "badge badge-correct";
                } else {
                    status = "Incorrect";
                    marksAwarded = -1; incorrect++; score -= 1;
                    badgeClass = "badge badge-incorrect";
                }

                tableRowsHTML += `
                    <tr>
                        <td><strong>${qNo}</strong></td>
                        <td>${studentAns || '-'}</td>
                        <td>${officialAns === "X" ? "Cancelled" : officialAns}</td>
                        <td><span class="${badgeClass}">${status}</span></td>
                        <td style="color: ${marksAwarded > 0 ? 'var(--success)' : (marksAwarded < 0 ? 'var(--danger)' : 'var(--text-muted)')}; font-weight: 600;">
                            ${marksAwarded > 0 ? '+' + marksAwarded : marksAwarded}
                        </td>
                    </tr>
                `;
            }

            const accuracy = (correct + incorrect) > 0 ? (correct / (correct + incorrect)) * 100 : 0;

            animateValue(elTotal, 0, score, 800);
            animateValue(elCorrect, 0, correct, 600);
            animateValue(elIncorrect, 0, incorrect, 600);
            animateValue(elSkipped, 0, skipped, 600);
            animateValue(elCancelled, 0, cancelled, 600);
            animateValue(elAccuracy, 0, accuracy, 600);
            
            resultsBody.innerHTML = tableRowsHTML;
            
            searchInput.value = "";
            resetButton();

            resultsContainer.classList.remove('hidden');
            resultsContainer.classList.add('slide-up');
            
            setTimeout(() => {
                resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 50);

        } catch (error) {
            console.error("Extraction Error: ", error);
            alert("❌ An error occurred while parsing the answers. Please check your HTML input.");
            resetButton();
        }
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.round(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
});