import {deleteAllChildren, insertChildNode} from './elementManagement'

export const changePassword = (password, passwordConfirmation) =>{
    const passwordChangeInfo = {password,  passwordConfirmation};

    document.getElementById("password-change-result-message-field").className = "result-message-field";

    fetch('/api/v1/users/updatePassword', {
        method: "PATCH",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify(passwordChangeInfo)})
        .then(response=>response.json())
        .then(response=>{
            const resultMessageField = document.getElementById("password-change-result-message-field");
            if(response.status==="fail"){
                resultMessageField.textContent = response.message;
                resultMessageField.className= "error-field";
            }
            else {
                resultMessageField.textContent = "Password successfully changed"
                resultMessageField.className= "success-field";
            }});
}

export const changeUserData = (email, name) =>{
    const userInfo = {email,  name};

    document.getElementById("identification-change-result-message-field").className = "result-message-field";

    fetch('/api/v1/users/updateMe', {
        method: "PATCH",
        headers: {"Content-Type": "application/json"}, 
        body: JSON.stringify(userInfo)})
        .then(response=>response.json())
        .then(response=>{
            const resultMessageField = document.getElementById("identification-change-result-message-field");
            if(response.status==="fail"){
                resultMessageField.textContent = response.message;
                resultMessageField.className= "error-field";
            }
            else {
                resultMessageField.textContent = "Data successfully changed"
                resultMessageField.className = "success-field";

                if(name){
                    document.getElementById("name-change-field").dataset.currentValue = name;
                }

                if(email){
                    document.getElementById("email-change-field").dataset.currentValue = email;
                }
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
                const resultMessageField = document.getElementById("recovery-email-result-message-field");
                resultMessageField.textContent = response.message
                resultMessageField.className = "error-field";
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
                const resultMessageField = document.getElementById("password-reset-result-message-field");
                resultMessageField.textContent = response.message;
                resultMessageField.className = "error-field";
            }
            else{
                location.assign("/");
            }
        })
}