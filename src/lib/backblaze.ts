import B2 from 'backblaze-b2';

const b2 = new B2({
  applicationKeyId: process.env.B2_APPLICATION_KEY_ID!,
  applicationKey: process.env.B2_APPLICATION_KEY!,
});

let authToken: string | null = null;
let uploadUrl: string | null = null;
let uploadAuthToken: string | null = null;

async function authorize() {
  if (!authToken) {
    const response = await b2.authorize();
    authToken = response.data.authorizationToken;
  }
  return authToken;
}

async function getUploadUrl() {
  if (!uploadUrl || !uploadAuthToken) {
    await authorize();
    const response = await b2.getUploadUrl({
      bucketId: process.env.B2_BUCKET_ID!,
    });
    uploadUrl = response.data.uploadUrl;
    uploadAuthToken = response.data.authorizationToken;
  }
  return { uploadUrl, uploadAuthToken };
}

export async function uploadImage(buffer: Buffer, fileName: string, contentType: string) {
  try {
    const { uploadUrl: url, uploadAuthToken: token } = await getUploadUrl();
    
    const response = await b2.uploadFile({
      uploadUrl: url!,
      uploadAuthToken: token!,
      fileName,
      data: buffer,
      hash: null,
      info: {
        'Content-Type': contentType,
      },
    });

    const fileUrl = `https://f${process.env.B2_BUCKET_ID!.slice(4)}.backblazeb2.com/file/${process.env.B2_BUCKET_NAME}/${fileName}`;
    
    return {
      fileId: response.data.fileId,
      fileName: response.data.fileName,
      url: fileUrl,
    };
  } catch (error) {
    console.error('Error uploading to Backblaze:', error);
    throw new Error('Failed to upload image to Backblaze');
  }
}

export async function deleteImage(fileId: string, fileName: string) {
  try {
    await authorize();
    await b2.deleteFileVersion({
      fileId,
      fileName,
    });
    return true;
  } catch (error) {
    console.error('Error deleting from Backblaze:', error);
    throw new Error('Failed to delete image from Backblaze');
  }
}