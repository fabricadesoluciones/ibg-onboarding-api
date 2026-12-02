const { randomUUID } = require("crypto");
const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const client = new S3Client({ region: process.env.AWS_REGION || "us-east-1" });
const bucket = () => {
  if (!process.env.AWS_S3_SUPPLIER_DOCS_BUCKET) throw new Error("AWS_S3_SUPPLIER_DOCS_BUCKET no configurado");
  return process.env.AWS_S3_SUPPLIER_DOCS_BUCKET;
};

async function saveFile(file) {
  const key = `${randomUUID()}.pdf`;
  await client.send(new PutObjectCommand({ Bucket: bucket(), Key: `onboarding/${key}`, Body: file.buffer, ContentType: "application/pdf" }));
  return `/api/v1/onboarding/files/${key}`;
}

async function signedFileUrl(key) {
  return getSignedUrl(client, new GetObjectCommand({ Bucket: bucket(), Key: `onboarding/${key}` }), { expiresIn: 60 });
}

module.exports = { saveFile, signedFileUrl };
