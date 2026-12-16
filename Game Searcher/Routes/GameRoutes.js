const express= require('express');
const Controller=require('./../Controllers/GameController');
const AuthController=require('./../Controllers/AuthController');
const Factory = require('../Controllers/handlerFactory');
const Router=express.Router();

//É possível usar múltiplos handlers para uma mesma rota
Router.route("/")
    .post(AuthController.protect, Controller.uploadImages, Controller.checkBody, Controller.nameGameImages, Controller.AddGame, Controller.resizeImages, Factory.sendResponse)
    .get(Controller.GetGames, Factory.sendResponse);


Router.route("/:game")
    .delete(AuthController.protect, AuthController.restrictTo('ADMIN'), Controller.DeleteGame,  Controller.deleteAllGameImages, Factory.sendResponse)
    .patch(AuthController.protect, Controller.uploadImages, Controller.GetGame, Controller.IncludeCurrentGameData, Controller.checkUpdates, Controller.nameGameUpdateImages, Controller.UpdateGame, Controller.deleteGameScreenshots, Controller.deleteOldImages,Controller.resizeImages, Factory.sendResponse)
    .get(Controller.GetGame, Factory.sendResponse);

module.exports=Router;