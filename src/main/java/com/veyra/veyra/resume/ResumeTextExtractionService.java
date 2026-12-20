
package com.veyra.veyra.resume;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;

@Service
public class ResumeTextExtractionService {

    public String extractText(String filePath) throws IOException {

        File file = new File(filePath);

        if (!file.exists() || !file.isFile()) {
            throw new IOException("Resume PDF file not found.");
        }

        try (PDDocument document = Loader.loadPDF(file)) {

            PDFTextStripper textStripper = new PDFTextStripper();

            String extractedText = textStripper.getText(document);

            return extractedText == null ? "" : extractedText.trim();

//            return extractedText.trim();
        }
    }
}