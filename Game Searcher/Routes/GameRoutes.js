const express= require('express');
const Controller=require('./../Controllers/GameController');
const AuthController=require('./../Controllers/AuthController');
const Router=express.Router();

//É possível usar múltiplos handlers para uma mesma rota
Router.route("/")
    .post(AuthController.protect, Controller.uploadImages, Controller.checkBody, Controller.resizeImages, Controller.AddGame)
    .get(Controller.GetGames);

Router.use(AuthController.protect);

Router.route("/:game")
    .delete(AuthController.restrictTo('ADMIN'), Controller.deleteAllGameImages, Controller.DeleteGame)
    .patch(Controller.uploadImages, Controller.IncludeCurrentGameData, Controller.checkUpdates, Controller.resizeImages,Controller.deleteGameScreenshots, Controller.deleteOldImages, Controller.UpdateGame);

Router.route("/:game/Images")
    .get(Controller.GetGameImages);

module.exports=Router;