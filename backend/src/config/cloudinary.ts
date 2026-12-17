import { v2 as cloudinary } from "cloudinary";
import { currentCloudinaryCredentials } from "../services/cloudinary-settings.service";

const configureCloudinary = () => {
  const credentials = currentCloudinaryCredentials();
  const cloudName = credentials.cloudName;
  const apiKey = credentials.apiKey;
  const apiSecret = credentials.apiSecret;

  if (
    !cloudName ||
    !apiKey ||
    !apiSecret
  ) {
    throw new Error(
      "Cloudinary credentials are not configured in Admin integrations."
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
};

export default configureCloudinary;
