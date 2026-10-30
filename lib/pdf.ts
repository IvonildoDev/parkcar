import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** Gera um PDF a partir do HTML e abre o compartilhamento. Retorna false se o aparelho não compartilha. */
export async function shareHtmlAsPdf(html: string, fileName: string, dialogTitle: string): Promise<boolean> {
  // Grava na pasta de cache do app: o Sharing não lê o arquivo que o Print deixa em outro local
  const { base64 } = await Print.printToFileAsync({ html, base64: true });
  if (!base64) throw new Error('PDF vazio');

  const file = new File(Paths.cache, `${fileName.replace(/[^A-Za-z0-9-_]/g, '')}.pdf`);
  if (file.exists) file.delete();
  file.create();
  file.write(base64, { encoding: 'base64' });

  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', dialogTitle, UTI: 'com.adobe.pdf' });
  return true;
}
