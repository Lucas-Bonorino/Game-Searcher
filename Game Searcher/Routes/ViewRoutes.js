const express=require('express');
const Router=express.Router();
const Controller= require('../Controllers/ViewController');
const GameController = require('../Controllers/GameController');
const AuthController = require('../Controllers/AuthController')

Router.route('/').get(Controller.isLogged, Controller.getMainPage);
Router.route('/results').get(Controller.isLogged, GameController.GetNumPages, Controller.getResults);
Router.route('/addGame').get(Controller.isLogged, Controller.getAddGamePage);
Router.route('/advancedSearch').get(Controller.isLogged, Controller.getAdvancedSearchPage);
Router.route('/gamePage/:game').get(Controller.isLogged, GameController.GetGame, Controller.getGamePage);
Router.route('/updateGame/:game').get(AuthController.protect, GameController.GetGame, Controller.getUpdateGamePage);

Router.route('/login').get(Controller.getLoginPage);
Router.route('/signup').get(Controller.getSignupPage);
Router.route('/userPage').get(AuthController.protect, Controller.getUserPage);
Router.route('/forgottenPassword').get(Controller.getForgottenPasswordPage);
Router.route('/resetPage/:token').get(Controller.getResetPasswordPage);

module.exports=Router;