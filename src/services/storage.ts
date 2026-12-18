import pb from '../lib/pocketbase.ts';

async function uploadThumbnail(presentationId: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append('thumbnail', file);
  const record = await pb.collection('presentations').update(presentationId, formData);
  return pb.files.getURL(record, record.thumbnail);
}

export { uploadThumbnail };