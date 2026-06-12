package com.fpt.ibom.service.impl;

import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.xhtmlrenderer.pdf.ITextRenderer;

import java.util.UUID;
import java.io.ByteArrayOutputStream;
import com.fpt.ibom.service.interfaces.CVService;
import org.thymeleaf.context.Context;
import lombok.RequiredArgsConstructor;

@Service
public class CVServiceImpl implements CVService {

    private final TemplateEngine templateEngine;

    public CVServiceImpl(TemplateEngine templateEngine) {
        this.templateEngine = templateEngine;
    }

    @Override
    public byte[] generatePdf(UUID profileId) {
            String html = buildHtml(profileId);
            return convertHtmlToPdf(html);
        }
    
    @Override
    public byte[] generateDocx(UUID profileId) {
        // Apache POI logic
        return new byte[0];
    }

    private String buildHtml(UUID profileId) {
        Context context = new Context();

        // fetch + map data
        context.setVariable("profile", "Demo Profile");

        return templateEngine.process("cv-template", context);
    }

    private byte[] convertHtmlToPdf(String html) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            ITextRenderer renderer = new ITextRenderer();
            renderer.setDocumentFromString(html);
            renderer.layout();
            renderer.createPDF(out);

            return out.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("PDF generation failed", e);
        }
    }

}
