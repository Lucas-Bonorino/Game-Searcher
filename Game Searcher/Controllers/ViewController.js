const catchAsyncWrapper = require("../utils/catchAsyncWrapper");
const gameController = require('./GameController')
const userController = require('./../Controllers/UserController');
const AuthModel = require('./../Models/authModel');
const {promisify} = require('util');
const jwt = require('jsonwebtoken');

const getResults=catchAsyncWrapper(async (req, res, next) =>{
    const games = (await gameController.GetGamesWeb(req, res, next)).data;
    const user = res.locals.user;

    const CurrentPage = req.query.page;
    const minPage = Math.max(CurrentPage - 5, 1);
    const maxPage = Math.min(CurrentPage + 10, req.ResAnswerData[0].get_num_pages);
    const numPages = Math.max(maxPage - minPage + 1,1);
    
    let resultPages = Array.from({ length: numPages }, (a, i) => minPage + i).slice(0, 10);

    let searchURL = req.originalUrl;

    if(!searchURL.includes('?')){
        searchURL += '?';
    }

    if(!searchURL.includes('&page=')){
        searchURL += '&page=1';
    }

    if(!searchURL.includes('&limit=')){
        searchURL += `&limit=${req.query.limit}`;
    }

    let resultLimit = parseInt(req.query.limit);

    res.status(200).render('searchResults', {games, user, resultPages, searchURL, resultLimit});
})

const getGamePage = catchAsyncWrapper(async (req, res, next) =>{
    const gameData = req.ResAnswerData[0];
    const user = res.locals.user;

    res.status(200).render('gamePage', {gameData, user});
})

const getMainPage=(req, res, next)=>{
    const user = res.locals.user;
    res.status(200).render('search', {user});
}

const getLoginPage=(req, res, next)=>{
    res.status(200).render('login');
}

const getSignupPage=(req, res, next)=>{
    res.status(200).render('signup');
}

const getAddGamePage=(req, res, next)=>{
    const user = res.locals.user;
    res.status(200).render('addGame', {user});
}

const getUpdateGamePage= catchAsyncWrapper(async(req, res, next)=>{
    const user = res.locals.user;
    const gameData = req.ResAnswerData[0];

    res.status(200).render('updateGame', {gameData, user});
})

const getAdvancedSearchPage=(req, res, next)=>{
    const user = res.locals.user;

    res.status(200).render('advancedSearch', {user});
}

const getUserPage = catchAsyncWrapper(async(req, res, next)=>{
    const user = req.user;

    res.status(200).render('userPage', {user});
})

const getForgottenPasswordPage = (req, res, next) =>{
    res.status(200).render('forgottenPassword')
}

const getResetPasswordPage = (req, res, next) =>{
    const resetToken = req.params.token;

    res.status(200).render('resetPassword', {resetToken});
}

const isLogged=catchAsyncWrapper(async(req, res, next)=>{
    if(req.cookies.jwt){
        const decoded=promisify(jwt.verify)(req.cookies.jwt, process.env.JWT_SECRET);
        //Prepares for query 
        req.query.email=decoded.id;
        req.validCols=["name", "email", "role", "password_changed_at"];
        req.body.sendBack=true;

        const loggedUserRes= (await userController.GetUserWeb(req, res, next));

        req.validCols=undefined;
        req.body.sendBack=undefined;

        if(!loggedUserRes.succeded)
            return(next());

        const loggedUser = loggedUserRes.data[0];
        
        //verify if password was recently changed
        const passwordChanged=AuthModel.changedPassword(decoded.iat, loggedUser.password_changed_at);

        if(passwordChanged)
            return(next());

        res.locals.user=loggedUser;
    }

    next();
})

module.exports={
    getAdvancedSearchPage,
    getMainPage,
    getGamePage,
    getResults,
    getAddGamePage,
    getUpdateGamePage,
    getForgottenPasswordPage,
    getResetPasswordPage,
    isLogged,
    getLoginPage,
    getSignupPage,
    getUserPage
};