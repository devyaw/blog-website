import cloudinary from '../helpers/cloudinaryHelper.ts';



const uploadToCloudinary = (filePath: string,) => {
    const result = cloudinary.uploader.upload(filePath)
    return result;
}

const deleteFromCloudinary = (publicId: string) => {
    const result = cloudinary.uploader.destroy(publicId)
    return result;
}

export { uploadToCloudinary, deleteFromCloudinary }