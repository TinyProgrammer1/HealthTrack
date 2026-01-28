function callBackend() {
    let steps = document.getElementById("steps").value;

    fetch("http://localhost:8080/hello")
        .then(response => response.text())
        .then(data => {
            document.getElementById("response").innerText = data;
        })
        .catch(error => {
            document.getElementById("response").innerText = "Error connecting to backend";
        });
}