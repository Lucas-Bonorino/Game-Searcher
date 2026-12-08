const multer=require('multer');
const sharp=require('sharp');
const appError=require('./appError');
const catchAsyncWrapper = require('./catchAsyncWrapper');
const fs=require('node:fs/promises');
const path=require('path');

const multerStorage=multer.memoryStorage();

const multerFilter=(req, file, cb)=>{
    if(file.mimetype.startsWith('image')){
        cb(null, true);
    }
    else{
        cb(new appError('Uploaded file must be an image', 400), false);
    }
}

const upload=multer({
    storage: multerStorage,
    fileFilter: multerFilter
})

const resizeImage=async (imageFile, filename, dims)=>{
    await sharp(imageFile).resize(dims).toFormat('jpeg').jpeg({quality: 90}).toFile(filename);
}

//Deletes files, should new files exist
const deleteOutdatedFiles = (resourceName, fieldNamePairs, idFieldLocation, id) =>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        //base path for files pertaining to the game
        let filePath = `public/img/${resourceName}/${req[idFieldLocation][id].toLowerCase().replaceAll(' ', '-')}`
        await Promise.all(fieldNamePairs.map(async (fieldNamePair) =>{
            //if there are new images and should delete old ones
            if(req.body[fieldNamePair.newImageField]){
                let imageName = req.body[fieldNamePair.oldImageField];
                //only tries to delete file if it exists
                if(imageName.length > 0){
                    try{
                        await fs.rm(path.join(filePath, imageName+'.jpeg'));
                    }
                    catch(err){
                        
                    }
                }
            }
        }))

        next(); 
    }));
}

const getFileNumDir=async(dirPath)=>{
    let numFiles;
    try{
        const files= await fs.readdir(path.join(__dirname, dirPath));
        numFiles=files.length;
    }
    catch(err){
        await fs.mkdir(path.join(__dirname, dirPath));
        numFiles=0;
    }

    return(numFiles);
}

//function to resize any images that might be uploaded on forms to the api
const resizeImages=(resourceName, fieldNames, dimList, idFieldLocation, id) =>{
    return(catchAsyncWrapper(async (req, res, next)=>{
        const dirPath=`public/img/${resourceName}/${req[idFieldLocation][id].toLowerCase().replaceAll(' ', '-')}`;
   
        let imageNum=await getFileNumDir('../'+dirPath)+1;
        //For each field that has an image
        await Promise.all(fieldNames.map(async (fieldName, index)=>{
            //If there are files in the file field 
            if(req.files[fieldName]){
                //create a field in the body to hold the file names
                req.body[fieldName]=[];
                //for each file
                const dims=dimList[index];
                await Promise.all (req.files[fieldName].map(async image=>{
                    const imageName=`${req[idFieldLocation][id].toLowerCase().replaceAll(' ', '-')}-img-${imageNum}`
                    const fileName=path.join(dirPath,imageName + '.jpeg');
                    //Resize it 
                    await resizeImage(image.buffer, fileName, dims);
                    //Put the name of the image on the list of names in the req body
                    req.body[fieldName].push(imageName);
                    imageNum+=1;
                }));
                if(req.files[fieldName].length===1){
                    req.body[fieldName]=req.body[fieldName][0];
                }
            }
            
            
        }));
        next(); 
    }));
}

module.exports={
    deleteOutdatedFiles,
    upload,
    resizeImages
}