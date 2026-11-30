function login() {
	const username = document.getElementById("username").value;
	const password = document.getElementById("password").value;
	const message = document.getElementById("message");

	if (username === "test" && password === "1234") 
	{
		message.style.color = "green";
		message.textContent = "Login succesful"
	}
	else {
		message.style.color = "red";
		message.textContent = "Login Failed. Invalid Username or Password"
	}
}