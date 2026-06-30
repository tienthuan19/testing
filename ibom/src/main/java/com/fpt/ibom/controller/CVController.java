package com.fpt.ibom.controller;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fpt.ibom.dto.response.DownloadResponse;
import com.fpt.ibom.service.interfaces.CVService;

import lombok.RequiredArgsConstructor;


@RestController
@RequestMapping("/api/cv")
@CrossOrigin(
    origins = {"http://localhost:4200"},
    allowCredentials = "true",
    exposedHeaders = {"Content-Disposition"}
)
@RequiredArgsConstructor

public class CVController {

    private final CVService cvService;

    private MediaType resolveContentType(String format) {
        return switch (format.toLowerCase()) {
            case "pdf" -> MediaType.APPLICATION_PDF;
            case "docx" -> MediaType.APPLICATION_OCTET_STREAM;
            default -> throw new IllegalArgumentException("Unsupported format");
        };
    }

    @GetMapping(value = "/preview/{profileId}", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> preview(@PathVariable UUID profileId) {

        byte[] pdf = cvService.preview(profileId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=cv.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
    
    @GetMapping("/download/{profileId}")
    public ResponseEntity<byte[]> downloadCV(
            @PathVariable UUID profileId,
            @RequestParam String format,
            @RequestParam(required = false) Long fileNameFormatId
    ) {

        DownloadResponse result = cvService.download(profileId, format, fileNameFormatId);

        
    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION,
            "attachment; filename=\"" + result.getFileName() + "\"; filename*=UTF-8''" +
            URLEncoder.encode(result.getFileName(), StandardCharsets.UTF_8))
        .contentType(resolveContentType(format))
        .body(result.getFile());
        }
}