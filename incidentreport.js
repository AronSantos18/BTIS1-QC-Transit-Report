
var countdownTimer = null;

const allowedImageTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/bmp",
    "image/heic",
    "image/heif"
];

const allowedImageExtensions = /\.(jpe?g|png|gif|webp|bmp|heic|heif)$/i;


function setMessage(text, color = "red") {
    let message = document.getElementById("message");

    if (!message) {
        message = document.createElement("p");
        message.id = "message";
        message.style.textAlign = "center";
        message.style.fontFamily = "'Poppins', sans-serif";

        const submitWrap = document.querySelector(".submit-wrap");

        if (submitWrap) {
            submitWrap.insertAdjacentElement("beforebegin", message);
        }
    }

    message.style.color = color;
    message.textContent = text;
}


function setError(input, placeholder, clear = false) {
    if (!input) return;

    if (clear) input.value = "";

    input.classList.add("input-error");

    if (placeholder && "placeholder" in input) {
        input.placeholder = placeholder;
    }
}


function isInvalidSelection(select) {
    if (!select) return false;

    const value = select.value.trim().toLowerCase();
    const selectedOption = select.options[select.selectedIndex];

    return (
        !value ||
        value === "default" ||
        value === "none" ||
        value === "select" ||
        (selectedOption && selectedOption.disabled)
    );
}


function isValidImageFile(file) {
    if (!file) return false;

    return (
        allowedImageTypes.includes(file.type) ||
        allowedImageExtensions.test(file.name)
    );
}


function getTodayDateTime() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}T23:59`;
}


function setMaxDate() {
    const incidentDate = document.getElementById("date_time");

    if (incidentDate) {
        incidentDate.max = getTodayDateTime();
    }
}


function startRedirectCountdown() {
    clearInterval(countdownTimer);

    let seconds = 5;

    setMessage(
        `Incident report submitted! Redirecting in ${seconds}...`,
        "green"
    );

    countdownTimer = setInterval(() => {
        seconds--;

        if (seconds > 0) {
            setMessage(
                `Incident report submitted! Redirecting in ${seconds}...`,
                "green"
            );
        } else {
            clearInterval(countdownTimer);
            window.location.href = "Homepage.html";
        }

    }, 1000);
}


function submitIncident(event) {
    if (event) event.preventDefault();

    const incidentType = document.getElementById("selection-type");
    const locationSelect = document.getElementById("location");
    const dateTimeInput = document.getElementById("date_time");
    const fileInput = document.getElementById("photo");
    const noPhotoCheckbox = document.getElementById("no-photo");
    const descriptionInput = document.querySelector("textarea");

    const inputs = [
        incidentType,
        locationSelect,
        dateTimeInput,
        fileInput,
        descriptionInput
    ];

    inputs.forEach(input => {
        input?.classList.remove("input-error");
    });

    let hasError = false;
    let invalidFileType = false;
    let invalidSelection = false;
    let futureDate = false;

    if (isInvalidSelection(incidentType)) {
        setError(incidentType);
        hasError = true;
        invalidSelection = true;
    }

    if (isInvalidSelection(locationSelect)) {
        setError(locationSelect);
        hasError = true;
        invalidSelection = true;
    }

    if (dateTimeInput) {
        if (!dateTimeInput.value) {
            setError(dateTimeInput);
            hasError = true;
        } else {
            const selectedDate = new Date(dateTimeInput.value);
            const today = new Date();

            if (selectedDate > today) {
                setError(dateTimeInput);
                hasError = true;
                futureDate = true;
            }
        }
    }

    const hasPhoto =
        fileInput && fileInput.files && fileInput.files.length > 0;

    const noPhotoChecked =
        noPhotoCheckbox && noPhotoCheckbox.checked;

    if (fileInput && !noPhotoChecked) {

        if (!hasPhoto) {
            setError(fileInput);
            hasError = true;

        } else if (!isValidImageFile(fileInput.files[0])) {
            setError(fileInput, null, true);
            hasError = true;
            invalidFileType = true;
        }
    }

    if (descriptionInput && !descriptionInput.value.trim()) {
        setError(
            descriptionInput,
            "Cannot be Blank. Please describe the incident."
        );

        hasError = true;
    }

    if (hasError) {
        clearInterval(countdownTimer);

        if (futureDate) {
            setMessage(
                "Submission Failed. Future incident dates are not allowed."
            );

        } else if (invalidFileType) {
            setMessage(
                "Submission Failed. Only photo files (JPG, PNG, GIF, WEBP, BMP, HEIC, HEIF) are allowed."
            );

        } else if (invalidSelection) {
            setMessage(
                "Submission Failed. Please select a valid incident type and location."
            );

        } else {
            setMessage(
                "Submission Failed. Please fill in all required fields."
            );
        }

        return;
    }

    startRedirectCountdown();
}


document.addEventListener("DOMContentLoaded", () => {

    const submitButton = document.querySelector(".submit");
    const fileInput = document.getElementById("photo");
    const noPhotoCheckbox = document.getElementById("no-photo");
    const dateTimeInput = document.getElementById("date_time");

    setMaxDate();

    if (fileInput) {

        fileInput.setAttribute("accept", "image/*");

        fileInput.addEventListener("change", () => {

            fileInput.classList.remove("input-error");

            if (
                fileInput.files.length > 0 &&
                !isValidImageFile(fileInput.files[0])
            ) {
                setError(fileInput, null, true);

                setMessage(
                    "Invalid file type. Only photo files are allowed."
                );

            } else {
                setMessage("");
            }
        });
    }

    if (noPhotoCheckbox && fileInput) {

        noPhotoCheckbox.addEventListener("change", () => {

            if (noPhotoCheckbox.checked) {
                fileInput.value = "";
                fileInput.disabled = true;
                fileInput.classList.remove("input-error");

            } else {
                fileInput.disabled = false;
            }
        });
    }

    if (dateTimeInput) {

        dateTimeInput.addEventListener("change", () => {

            dateTimeInput.classList.remove("input-error");

            if (
                dateTimeInput.value &&
                new Date(dateTimeInput.value) > new Date()
            ) {
                setError(dateTimeInput);

                setMessage(
                    "Future dates are not allowed. Please select today or an earlier date."
                );

            } else {
                setMessage("");
            }
        });
    }

    if (submitButton) {
        submitButton.addEventListener("click", submitIncident);
    }

});
