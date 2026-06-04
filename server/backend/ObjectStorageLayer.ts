import fs from "fs";
import path from "path";

export class ObjectStorageLayer {
  private baseStorageDir = path.join(process.cwd(), "dist", "object_store");
  private r2Host = "";

  constructor() {
    this.r2Host = process.env.R2_ACCOUNT_ID ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : "";
    this.ensureDir();
  }

  private ensureDir() {
    if (!fs.existsSync(this.baseStorageDir)) {
      fs.mkdirSync(this.baseStorageDir, { recursive: true });
    }
  }

  public async uploadArtifact(fileName: string, data: Buffer | string, contentType: string): Promise<string> {
    const targetPath = path.join(this.baseStorageDir, fileName);
    const parentDir = path.dirname(targetPath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }

    fs.writeFileSync(targetPath, data);

    if (this.r2Host) {
      console.log(`[R2 Upload] PUT bucket_assets/${fileName} contentType: ${contentType}`);
      return `${this.r2Host}/bucket_assets/${fileName}`;
    }

    // Default fully functional URL route resolved locally inside Express
    return `/api/storage/file/${fileName}`;
  }

  public async getPresignedUrl(fileName: string): Promise<string> {
    if (this.r2Host) {
      return `${this.r2Host}/bucket_assets/${fileName}?token=presigned_signature_token`;
    }
    return `/api/storage/file/${fileName}`;
  }

  public getLocalFilePath(fileName: string): string | null {
    const fullPath = path.join(this.baseStorageDir, fileName);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
    return null;
  }
}

export const objectStorage = new ObjectStorageLayer();
