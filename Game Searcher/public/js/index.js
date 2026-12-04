import { Consult } from "./consult";
import { login, signup} from "./auth";

const searchButton = document.getElementById('search-button');

if(searchButton){
    searchButton.addEventListener('click', ()=> {
        let search_field = document.getElementById("search-field").value.trim();
        Consult(search_field);
    });
}

const loginButton = document.getElementById('login-submission');

if(loginButton){
    loginButton.addEventListener('click', ()=> {
        let email_field = document.getElementById("email-field").value.trim();
        let password_field = document.getElementById("password-field").value.trim();
        login(email_field, password_field);
    });
}

const signupButton = document.getElementById("signup-submission");

if(signupButton){
    signupButton.addEventListener('click', ()=> {
        let email_field = document.getElementById("email-field").value.trim();
        let password_field = document.getElementById("password-field").value.trim();
        let password_confirm_field = document.getElementById("password-confirm-field").value.trim();
        let name_field = document.getElementById("name-field").value.trim();
        signup(email_field, name_field, password_field, password_confirm_field);
    });
}