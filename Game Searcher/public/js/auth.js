export const login=(email, password)=>{
    fetch('/api/v1/users/login', {
        method: "POST",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify({email, password})})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                const resultMessageField = document.getElementById("login-result-message-field");
                resultMessageField.className= "error-field";
                resultMessageField.textContent = response.message;
            }
            else {
                location.assign("/");
            }});
}

export const logout=()=>{
    fetch('/api/v1/users/webLogout', {
        method: "GET"})
        .then(response=>location.assign("/"));
}

export const signup=(email, name, password, passwordConfirmation)=>{
    fetch('/api/v1/users/signup', {
        method: "POST",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify({email, name, password, passwordConfirmation})})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                const resultMessageField = document.getElementById("signup-result-message-field");
                resultMessageField.className= "error-field";
                resultMessageField.textContent = response.message;
            }
            else {
                location.assign("/");
            }});
}
