const catchAsyncWrapper = require("../utils/catchAsyncWrapper");
const gameController = require('./GameController')
const userController = require('./../Controllers/UserController');
const AuthModel = require('./../Models/authModel');
const {promisify} = require('util');
const jwt = require('jsonwebtoken');

const getResults=catchAsyncWrapper(async (req, res, next) =>{
    const games = await gameController.GetGamesWeb(req, res, next);
    const user = res.locals.user;
    
    res.status(200).render('searchResults', {games, user});
})

const getGamePage = catchAsyncWrapper(async (req, res, next) =>{
    const gameData = await gameController.GetGame(req, res, next);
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
    const gameData = await gameController.GetGame(req, res, next);

    res.status(200).render('updateGame', {gameData, user});
})

const getAdvancedSearchPage=(req, res, next)=>{
    const user = res.locals.user;

    res.status(200).render('advancedSearch', {user});
}

const isLogged=catchAsyncWrapper(async(req, res, next)=>{
    if(req.cookies.jwt){
        const decoded=promisify(jwt.verify)(req.cookies.jwt, process.env.JWT_SECRET);
        //Prepares for query 
        req.query.email=decoded.id;
        req.validCols=["name", "email", "role", "password_changed_at"];
        req.body.sendBack=true;

        const loggedUser= (await userController.GetUserWeb(req, res, next))[0];

        req.validCols=undefined;
        req.body.sendBack=undefined;

        if(!loggedUser)
            return(next());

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
    isLogged,
    getLoginPage,
    getSignupPage
};