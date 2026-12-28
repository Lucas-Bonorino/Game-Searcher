import {deleteAllChildren, insertChildNode} from './elementManagement'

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
                location.assign("/");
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

export const requirePasswordReset = (email) => {
    fetch('/api/v1/users/forgotPassword',{
        method: "POST",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify({email})})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                document.getElementById("recovery-email-error-field").textContent = response.message;
            }
            else {
                const forgottenPasswordSection = document.getElementById("forgotten-password-body-section");
                
                deleteAllChildren(forgottenPasswordSection);
                insertChildNode(
                    forgottenPasswordSection, 
                    "pre", 
                    `A password reset email has been sent to ${email}.\n\nCheck your email for further instructions`,
                    "password-reset-pre",
                    "password-reset-message");
            }});
}

export const resetPassword = (password, passwordConfirmation, resetToken) => {
    const passwordData = {password, passwordConfirmation};

    fetch(`/api/v1/users/resetPassword/${resetToken}`,{
        method: "PATCH",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify(passwordData)})
        .then(response=>response.json())
        .then(response=>{
            if(response.status==="fail"){
                document.getElementById("password-reset-error-field").textContent = response.message;
            }
            else{
                location.assign("/");
            }
        })
}