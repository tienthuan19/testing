package com.fpt.ibom.controller;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

import com.fpt.ibom.service.interfaces.CVService;

@RestController
@RequestMapping("/api/cv")
@RequiredArgsConstructor
public class CVController {

    private final CVService cvService;

    // ✅ 1. Preview PDF (inline)
    @GetMapping("/preview/{profileId}")
    public ResponseEntity<byte[]> preview(@PathVariable UUID profileId) {

        byte[] pdf = cvService.generatePdf(profileId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=cv-preview.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    // ✅ 2. Download (PDF or DOCX)
    @GetMapping("/download/{profileId}")
    public ResponseEntity<byte[]> download(
            @PathVariable UUID profileId,
            @RequestParam String format,
            @RequestParam(required = false) Long fileNameFormatId
    ) {

        byte[] file;
        String filename;

        if ("pdf".equalsIgnoreCase(format)) {

            file = cvService.generatePdf(profileId);
            filename = buildFileName(profileId, "pdf", fileNameFormatId);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(file);

        } else if ("docx".equalsIgnoreCase(format)) {

            file = cvService.generateDocx(profileId);
            filename = buildFileName(profileId, "docx", fileNameFormatId);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                    .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"))
                    .body(file);
        }

        throw new IllegalArgumentException("Invalid format: " + format);
    }

    // ✅ File naming strategy (simple version)
    private String buildFileName(UUID profileId, String format, Long fileNameFormatId) {
        return "CV_" + profileId + "." + format;
    }
}