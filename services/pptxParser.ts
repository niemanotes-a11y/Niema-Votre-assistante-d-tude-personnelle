// This uses the jszip library loaded from the CDN in index.html
declare const JSZip: any;

export async function parsePptx(file: File): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      const zip = await JSZip.loadAsync(file);
      const slidePromises: Promise<string>[] = [];
      
      // Find all slide XML files
      zip.folder('ppt/slides').forEach((relativePath: string, file: any) => {
        if (relativePath.startsWith('slide') && relativePath.endsWith('.xml')) {
          slidePromises.push(file.async('string'));
        }
      });

      const slideXmls = await Promise.all(slidePromises);
      let fullText = '';

      const parser = new DOMParser();
      
      slideXmls.forEach(xmlContent => {
        const xmlDoc = parser.parseFromString(xmlContent, 'application/xml');
        // Text in a <p:txBody> tag is composed of <a:p> (paragraph) which contains <a:r> (run) which contains <a:t> (text)
        const textNodes = xmlDoc.getElementsByTagName('a:t');
        for (let i = 0; i < textNodes.length; i++) {
          if (textNodes[i].textContent) {
            fullText += textNodes[i].textContent + ' ';
          }
        }
        fullText += '\n\n'; // Add space between slides
      });

      // Also extract text from speaker notes
      const notePromises: Promise<string>[] = [];
      zip.folder('ppt/notesSlides').forEach((relativePath: string, file: any) => {
        if (relativePath.startsWith('notesSlide') && relativePath.endsWith('.xml')) {
          notePromises.push(file.async('string'));
        }
      });
      const noteXmls = await Promise.all(notePromises);
      noteXmls.forEach(xmlContent => {
        const xmlDoc = parser.parseFromString(xmlContent, 'application/xml');
        const textNodes = xmlDoc.getElementsByTagName('a:t');
        for (let i = 0; i < textNodes.length; i++) {
          if (textNodes[i].textContent) {
            fullText += textNodes[i].textContent + ' ';
          }
        }
        fullText += '\n\n';
      });

      resolve(fullText);

    } catch (error) {
      console.error("Erreur lors de l'analyse du PPTX :", error);
      reject(new Error("Le fichier PPTX est peut-être corrompu ou dans un format non pris en charge."));
    }
  });
}
