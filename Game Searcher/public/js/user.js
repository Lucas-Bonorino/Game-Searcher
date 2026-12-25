export const changePassword = (password, passwordConfirmation) =>{
    const passwordChangeInfo = {password,  passwordConfirmation};

    fetch('/api/v1/users/updatePassword', {
        method: "PATCH",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify(passwordChangeInfo)})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                document.getElementById("password-change-error-field").textContent = response.message;
            }
            else {
                location.reload();
            }});
}

export const changeUserData = (email, name) =>{
    const userInfo = {email,  name};
    console.log(userInfo);

    fetch('/api/v1/users/updateMe', {
        method: "PATCH",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify(userInfo)})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                document.getElementById("identification-change-error-field").textContent = response.message;
            }
            else {
                location.reload();
            }});
}