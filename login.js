var user_username = "";
var user_password = "";
var currentMode = "login";
var countdownTimer = null;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobileRegex = /^\+?\d{10,15}$/;

function setMessage(text, color = "red") {
	const message = document.getElementById("message");
	message.style.color = color;
	message.textContent = text;
}

function setError(input, placeholder, clear = false) {
	if (!input) return;
	if (clear) input.value = "";
	input.classList.add("input-error");
	input.placeholder = placeholder;
}

function startRedirectCountdown() {
	clearInterval(countdownTimer);
	let seconds = 5;
	setMessage(`Login successful! Redirecting in ${seconds}...`, "green");

	countdownTimer = setInterval(() => {
		seconds--;
		if (seconds > 0) {
			setMessage(`Login successful! Redirecting in ${seconds}...`, "green");
		} else {
			clearInterval(countdownTimer);
			window.location.href = "Homepage.html";
		}
	}, 1000);
}

function login() {
	const usernameInput = document.getElementById("username");
	const passwordInput = document.getElementById("password");
	const confirmPasswordInput = document.getElementById("confirmPassword");
	const enteredUsername = usernameInput.value.trim();
	const enteredPassword = passwordInput.value;

	[usernameInput, passwordInput, confirmPasswordInput].forEach((input) => input?.classList.remove("input-error"));

	if (currentMode === "register" || currentMode === "forgot") {
		const isForgot = currentMode === "forgot";
		const confirmedPassword = confirmPasswordInput ? confirmPasswordInput.value : "";
		let hasError = false;

		if (!enteredUsername) {
			setError(usernameInput, "Cannot be Blank. Enter a Valid Email or Phone Number");
			hasError = true;
		} else if (!emailRegex.test(enteredUsername) && !mobileRegex.test(enteredUsername)) {
			setError(usernameInput, "Enter Valid Email or Phone Number", true);
			hasError = true;
		}

		if (!enteredPassword) {
			setError(passwordInput, isForgot ? "Cannot be Blank. Enter New Password" : "Cannot be Blank. Enter Password");
			hasError = true;
		}

		if (!confirmedPassword) {
			setError(confirmPasswordInput, isForgot ? "Cannot be Blank. Confirm New Password" : "Cannot be Blank. Confirm Password");
			hasError = true;
		} else if (enteredPassword && enteredPassword !== confirmedPassword) {
			setError(passwordInput, "Passwords do not match", true);
			setError(confirmPasswordInput, "Passwords do not match", true);
			setMessage((isForgot ? "Password Reset" : "Registration") + " Failed. Passwords do not match.");
			return;
		}

		if (hasError) {
			setMessage(
				!enteredUsername || !enteredPassword || !confirmedPassword
					? (isForgot ? "Password Reset" : "Registration") + " Failed. Please fill in all fields."
					: (isForgot ? "Password Reset" : "Registration") + " Failed. Enter a Valid Email or Phone Number."
			);
			return;
		}

		if (isForgot) {
			if (!user_username || enteredUsername !== user_username) {
				setError(usernameInput, "Account not found", true);
				setMessage("Password Reset Failed. Account not found.");
				return;
			}

			if (enteredPassword === user_password) {
				setError(passwordInput, "Password cannot be the same", true);
				setError(confirmPasswordInput, "Password cannot be the same", true);
				setMessage("Password Reset Failed. Password cannot be the same.");
				return;
			}

			user_password = enteredPassword;
			returnToLogin();
			setMessage("Password reset successful! You can now log in.", "green");
			return;
		}

		user_username = enteredUsername;
		user_password = enteredPassword;
		returnToLogin();
		setMessage("Registration successful! You can now log in.", "green");
		return;
	}

	if (!user_username || enteredUsername !== user_username) {
		clearInterval(countdownTimer);
		setError(usernameInput, "Account not found", true);
		setMessage("Login Failed. Account not found.");
	} else if (enteredPassword === user_password) {
		startRedirectCountdown();
	} else {
		clearInterval(countdownTimer);
		setError(passwordInput, "Invalid Password", true);
		setMessage("Login Failed. Invalid Password.");
	}
}

function setMode(mode) {
	clearInterval(countdownTimer);
	const usernameInput = document.getElementById("username");
	const passwordInput = document.getElementById("password");
	let confirmPasswordInput = document.getElementById("confirmPassword");
	const loginButton = document.getElementById("loginbutton");
	const welcome = document.querySelector(".welcome");
	const signupText = document.querySelector(".signup-text");
	const googleButton = document.querySelector(".google-btn");
	const forgotText = document.querySelector(".forgot");

	const needsConfirm = mode === "register" || mode === "forgot";

	if (needsConfirm && !confirmPasswordInput) {
		confirmPasswordInput = document.createElement("input");
		confirmPasswordInput.id = "confirmPassword";
		confirmPasswordInput.type = "password";
		passwordInput.insertAdjacentElement("afterend", confirmPasswordInput);
	} else if (!needsConfirm && confirmPasswordInput) {
		confirmPasswordInput.remove();
		confirmPasswordInput = null;
	}

	[usernameInput, passwordInput, confirmPasswordInput].forEach((input) => {
		if (!input) return;
		input.classList.remove("input-error");
		input.value = "";
	});

	if (mode === "register") {
		usernameInput.placeholder = "Enter Email or Mobile Number";
		passwordInput.placeholder = "Enter Password";
		confirmPasswordInput.placeholder = "Confirm Password";
		loginButton.textContent = "Register Account";
		welcome.textContent = "Register Account";
		signupText.textContent = "This will allow us to send you updates about your reports.";
	} else if (mode === "forgot") {
		usernameInput.placeholder = "Enter Registered Email or Mobile Number";
		passwordInput.placeholder = "Enter New Password";
		confirmPasswordInput.placeholder = "Confirm New Password";
		loginButton.textContent = "Reset Password";
		welcome.textContent = "Forgot Password";
		signupText.textContent = "Enter your registered email or mobile number to reset your password.";
	} else {
		usernameInput.placeholder = "Email or Mobile";
		passwordInput.placeholder = "Password";
		loginButton.textContent = "Login";
		welcome.textContent = "Welcome!";
		signupText.innerHTML = 'don\'t have an account? <a href="#" onclick="registration(); return false;">create a new account here</a>';
	}

	googleButton.textContent = mode === "login" ? "Login with Google" : "Return to Login Page";
	googleButton.onclick = mode === "login" ? null : returnToLogin;
	if (forgotText) forgotText.style.display = mode === "login" ? "" : "none";
	setMessage("");
	currentMode = mode;
}

function registration() {
	setMode("register");
}

function forgotPassword() {
	setMode("forgot");
}

function returnToLogin() {
	setMode("login");
}