export const gamePageMediaCanvasSetup = (gamePageMediaCanvas, GameScreenshots) =>{
    const CanvasContext = gamePageMediaCanvas.getContext("2d");

    if(GameScreenshots){
        CanvasContext.drawImage(GameScreenshots.firstChild.firstChild, 0, 0, gamePageMediaCanvas.width, gamePageMediaCanvas.height);

        for(const GameScreenshotDiv of GameScreenshots.children){
            const GameScreenshot = GameScreenshotDiv.firstChild;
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

export const clampFileList = (FileList)=>{
    let ClampedFileList = new DataTransfer();

    Array.from(FileList).slice(0,5).forEach((file) => {
        ClampedFileList.items.add(file);
    })

    return(ClampedFileList.files);
}

export const RemoveUploadedFile = (fileToRemove, FileList)=>{
    let ClampedFileList = new DataTransfer();

    Array.from(FileList).filter((value) => value.name !== fileToRemove).forEach((file) => {
        ClampedFileList.items.add(file);
    })

    return(ClampedFileList.files);
}

const exisistingScreenshotsCanvasSetup = (editGameScreenshotCanvas,editGameScreenshotFilePicker, screenshotListDiv, CanvasContext) =>{
    // If there is at least one screenshot
    if(screenshotListDiv.firstChild){
        //Draw it
        CanvasContext.drawImage(screenshotListDiv.firstChild.firstChild, 0, 0,editGameScreenshotCanvas.width, editGameScreenshotCanvas.height);

        //For each screenshot
        for(const GameScreenshotDiv of screenshotListDiv.children){
            const GameScreenshotImg = GameScreenshotDiv.children[0];
            const RemoveScreenshotButton = GameScreenshotDiv.children[1];

            //Add a listener to paint it to the canvas when it is clicked in the preview
            GameScreenshotImg.addEventListener('click', () =>{
                CanvasContext.reset();
                CanvasContext.drawImage(GameScreenshotImg, 0, 0, editGameScreenshotCanvas.width, editGameScreenshotCanvas.height);
            });

            //Add a listener to support removing it from the list of screenshots
            RemoveScreenshotButton.addEventListener('click', () => {
                screenshotListDiv.removeChild(GameScreenshotDiv);
                editGameScreenshotFilePicker.dataset.excludeList+=`${GameScreenshotImg.id} `;
                
                //if there are any screenshot left, paint the first one, otherwise, clear the canvas
                if(screenshotListDiv.firstChild){
                    CanvasContext.drawImage(screenshotListDiv.firstChild.firstChild, 0, 0,editGameScreenshotCanvas.width, editGameScreenshotCanvas.height);
                }
                else{
                    CanvasContext.reset();
                }
            });
        }
    }
}

const newScreenshotsCanvasSetup = (editGameScreenshotCanvas, editGameScreenshotFilePicker, screenshotListDiv, CanvasContext) =>{
    //Whenenever a new screenshot file is uploaded
    editGameScreenshotFilePicker.addEventListener('change', ()=>{
        if(editGameScreenshotFilePicker.files){
            //Clamp the file list so no more than 5 files being sent at a time
            editGameScreenshotFilePicker.files = clampFileList(editGameScreenshotFilePicker.files);

            //for each file
            for(const file of editGameScreenshotFilePicker.files){
                //Creates the elements needed for the preview 
                const screenshotImageContainer = document.createElement("div");
                screenshotImageContainer.className="screenshot-container";
                const removeImageButton = document.createElement("button");
                removeImageButton.className="delete-game-screenshot";

                //Adds the thumbnail preview
                const screenshotImageElement = new Image();
                screenshotImageElement.className = "game-screenshot";
                screenshotImageElement.src = URL.createObjectURL(file);
                
                //Add a listener to paint it to the canvas when it is clicked in the preview
                screenshotImageElement.addEventListener('click', ()=>{
                    CanvasContext.reset();
                    CanvasContext.drawImage(screenshotImageElement, 0, 0,editGameScreenshotCanvas.width, editGameScreenshotCanvas.height);
                });
                
                //Add a listener to support removing it from the list of screenshot uploads
                removeImageButton.addEventListener('click', ()=>{
                    screenshotListDiv.removeChild(screenshotImageContainer);
                    //remove it from the list of files to be sent
                    editGameScreenshotFilePicker.files = RemoveUploadedFile(file.name, editGameScreenshotFilePicker.files);

                    //if there are any screenshot left, paint the first one, otherwise, clear the canvas
                    if(screenshotListDiv.firstChild){
                        CanvasContext.drawImage(screenshotListDiv.firstChild.firstChild, 0, 0,editGameScreenshotCanvas.width, editGameScreenshotCanvas.height);
                    }
                    else{
                        CanvasContext.reset();
                    }
                });

                screenshotImageContainer.appendChild(screenshotImageElement);
                screenshotImageContainer.appendChild(removeImageButton);
                screenshotListDiv.appendChild(screenshotImageContainer);
            }
        }
    })
}

export const editGameScreenshotCanvasSetup = (editGameScreenshotCanvas, editGameScreenshotFilePicker, screenshotListDiv) =>{
    const CanvasContext = editGameScreenshotCanvas.getContext("2d");
    
    exisistingScreenshotsCanvasSetup(editGameScreenshotCanvas,editGameScreenshotFilePicker, screenshotListDiv, CanvasContext);
    
    newScreenshotsCanvasSetup(editGameScreenshotCanvas, editGameScreenshotFilePicker, screenshotListDiv, CanvasContext);
}

export const deleteAllChildren = (parentNode) => {
    const childNodes=parentNode.childNodes;

    //Iterate in reverse to avoid bugs(namely, some nodes are not removed if iteration is in )
    for (let nodeIndex = (childNodes.length - 1) ; nodeIndex >= 0; nodeIndex--) {
        let childNode = childNodes[nodeIndex];
        childNode.remove();
    }
}

export const insertChildNode = (parentNode, nodeType, nodeContent="", nodeClassName="", nodeID="") =>{
    const childNode = document.createElement(nodeType);
    childNode.className=nodeClassName;
    childNode.id = nodeID;

    const nodeContentElement = document.createTextNode(nodeContent);

    childNode.appendChild(nodeContentElement);
    parentNode.appendChild(childNode);
}
