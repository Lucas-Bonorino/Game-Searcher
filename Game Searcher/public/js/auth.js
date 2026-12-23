export const login=(email, password)=>{
    fetch('/api/v1/users/login', {
        method: "POST",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify({email, password})})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                console.log(response.message);
            }
            else {
                location.assign("/");
            }});
}

export const logout=()=>{
    fetch('/api/v1/users/webLogout', {
        method: "GET"})
        .then(response=>{
            location.reload("/");
        });
}

export const signup=(email, name, password, passwordConfirmation)=>{
    fetch('/api/v1/users/signup', {
        method: "POST",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify({email, name, password, passwordConfirmation})})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                console.log(response.message);
            }
            else {
                location.assign("/");
            }});
}
