export const gamePageMediaCanvasSetup = (gamePageMediaCanvas, GameScreenshots) =>{
    const CanvasContext = gamePageMediaCanvas.getContext("2d");

    if(GameScreenshots){
        CanvasContext.drawImage(GameScreenshots.firstChild, 0, 0, gamePageMediaCanvas.width, gamePageMediaCanvas.height);

        console.log(GameScreenshots.children);

        for(const GameScreenshot of GameScreenshots.children){
            GameScreenshot.addEventListener('click', () =>{
                CanvasContext.reset();
                CanvasContext.drawImage(GameScreenshot, 0, 0, gamePageMediaCanvas.width, gamePageMediaCanvas.height);
            });
        }
    }
}

export const editGamePageCoverSetup = (editGamePageCoverCanvas, newCoverFilePicker) =>{
    newCoverFilePicker.addEventListener('change', () =>{
        if(newCoverFilePicker.files){
            editGamePageCoverCanvas.src = URL.createObjectURL(newCoverFilePicker.files[0]);
        }
    });
}



export const editGameScreenshotCanvasSetup = (editGameScreenshotCanvas, editGameScreenshotFilePicker, screenshotListDiv) =>{
    const CanvasContext = editGameScreenshotCanvas.getContext("2d");
    
    if(screenshotListDiv.firstChild){
        CanvasContext.drawImage(screenshotListDiv.firstChild, 0, 0,editGameScreenshotCanvas.width, editGameScreenshotCanvas.height);
    }
    
    editGameScreenshotFilePicker.addEventListener('change', ()=>{
        if(editGameScreenshotFilePicker.files){
            let initialScreenshotLen = editGameScreenshotFilePicker.files.length;
            editGameScreenshotFilePicker.files.length = Math.min(5, initialScreenshotLen);
            for(file of editGameScreenshotFilePicker.files){
                const screenshotImageElement = new Image();
                screenshotImageElement.className = "game-screenshot";
                screenshotImageElement.src = URL.createObjectURL(file);
                
                screenshotImageElement.addEventListener('click', ()=>{
                    CanvasContext.reset();
                    CanvasContext.drawImage(screenshotImageElement, 0, 0,editGameScreenshotCanvas.width, editGameScreenshotCanvas.height);
                });
    
                screenshotListDiv.appendChild(screenshotImageElement);
        }}
    })
}
