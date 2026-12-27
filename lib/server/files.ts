import "server-only";
import { DeleteObjectsCommand, GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

/* Private file storage: any S3-compatible bucket (Railway's in production, a local container in development). */
let client: S3Client | undefined;
const s3 = () => (client ??= new S3Client({
  endpoint: process.env.S3_ENDPOINT, region: process.env.S3_REGION ?? "auto", forcePathStyle: process.env.S3_PATH_STYLE === "1",
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "", secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "" },
  requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED", // Amazon-only extras
}));
const Bucket = () => process.env.S3_BUCKET;

export const putFile = (Key: string, Body: Buffer, ContentType: string) => s3().send(new PutObjectCommand({ Bucket: Bucket(), Key, Body, ContentType }));
/** null when there is no such file. */
export async function getFile(Key: string) {
  try { return (await s3().send(new GetObjectCommand({ Bucket: Bucket(), Key }))).Body?.transformToWebStream() ?? null; }
  catch (e) { if (e instanceof NoSuchKey) return null; throw e; }
}
export async function deleteFiles(keys: string[]) {
  for (let i = 0; i < keys.length; i += 1000) {
    const { Errors } = await s3().send(new DeleteObjectsCommand({ Bucket: Bucket(), Delete: { Quiet: true, Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })) } }));
    if (Errors?.length) throw new Error(`Could not delete ${Errors.length} files: ${Errors[0].Code}`);
  }
}
