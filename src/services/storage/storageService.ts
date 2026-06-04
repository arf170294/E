import { supabase } from '../../lib/supabase';

export class StorageService {
  async uploadFile(bucket: string, path: string, file: File | Blob) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        upsert: true,
      });
    return { data, error };
  }

  async getDownloadUrl(bucket: string, path: string) {
    const { data } = await supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    return data.publicUrl;
  }

  async deleteFile(bucket: string, path: string) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .remove([path]);
    return { data, error };
  }

  async listFiles(bucket: string, path: string) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(path);
    return { data, error };
  }
}

export const storageService = new StorageService();
