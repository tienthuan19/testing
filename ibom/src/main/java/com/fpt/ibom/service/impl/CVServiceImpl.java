package com.fpt.ibom.service.impl;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.STMerge;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import org.xhtmlrenderer.pdf.ITextRenderer;

import com.fpt.ibom.dto.response.CVResponse;
import com.fpt.ibom.dto.response.CertificateResponse;
import com.fpt.ibom.dto.response.DownloadResponse;
import com.fpt.ibom.dto.response.EducationResponse;
import com.fpt.ibom.dto.response.ProfileLanguageResponse;
import com.fpt.ibom.dto.response.ProfileSkillsResponse;
import com.fpt.ibom.dto.response.ProjectProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.ProjectResponse;
import com.fpt.ibom.dto.response.ProjectToolsResponse;
import com.fpt.ibom.dto.response.ViewProfileResponse;
import com.fpt.ibom.entity.Profile;
import com.fpt.ibom.entity.master.FileFormats;
import com.fpt.ibom.exception.FieldValidationException;
import com.fpt.ibom.mapper.ProfileMapper;
import com.fpt.ibom.repository.MasterFileFormatsRepository;
import com.fpt.ibom.repository.ProfileRepository;
import com.fpt.ibom.service.interfaces.CVService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CVServiceImpl implements CVService {

    private final TemplateEngine templateEngine;
    private final ProfileRepository profileRepository;
    private final MasterFileFormatsRepository fileFormatRepository;

    public CVResponse buildProfile(UUID profileId){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));
        
        ViewProfileResponse cv = ProfileMapper.mapToResponse(profile);
    
        return CVResponse.builder()
                .response(cv)
                .build();
    }

    @Override
    public byte[] generatePdf(UUID profileId) {

        CVResponse profile = buildProfile(profileId);

        String html = buildHtml(profile);

        return convertHtmlToPdf(html);
    }

    @Override
    public byte[] preview(UUID profileId){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));
        profile.setHasPreviewed(true);
        profileRepository.save(profile);
        return generatePdf(profileId);
    }

    private String buildHtml(CVResponse profile) {
        Context context = new Context();
        context.setVariable("profile", profile);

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

    @Override
    public byte[] generateDocx(UUID profileId) {
        CVResponse profile = buildProfile(profileId);

        try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            addHeader(doc, profile);
            addSummary(doc, profile);
            addSkills(doc, profile);
            addLanguages(doc, profile);
            addEducation(doc, profile);
            addCertificates(doc, profile);
            addProjects(doc, profile);

            doc.write(out);
            return out.toByteArray();

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Error generating DOCX", e);
        }
    }

    private void addHeader(XWPFDocument doc, CVResponse profile) {
        ViewProfileResponse p = profile.getResponse();

        XWPFParagraph name = doc.createParagraph();
        XWPFRun run = name.createRun();
        run.setBold(true);
        run.setFontSize(16);
        run.setText(p.getFirstname() + " " + p.getLastname());

        XWPFParagraph title = doc.createParagraph();
        title.createRun().setText(p.getTitle());

        XWPFParagraph exp = doc.createParagraph();
        exp.createRun().setText("Experience: " + p.getYearsOfExperience() + " years");
    }
    
    private void addSummary(XWPFDocument doc, CVResponse profile) {

        createSectionTitle(doc, "Summary");

        ViewProfileResponse p = profile.getResponse();

        XWPFParagraph p1 = doc.createParagraph();
        p1.createRun().setText(p.getCharacteristicDescription());

        XWPFParagraph p2 = doc.createParagraph();
        p2.createRun().setText(p.getTechnicalDescription());
    }

    private void addLanguages(XWPFDocument doc, CVResponse profile) {

        createSectionTitle(doc, "Languages");

        
        XWPFTable table = doc.createTable(1, 2);

        XWPFTableRow header = table.getRow(0);
        header.getCell(0).setText("Name");
        header.getCell(1).setText("Level");


        for (ProfileLanguageResponse l : profile.getResponse().getLanguages()) {
            XWPFTableRow row = table.createRow();
            row.getCell(0).setText(l.getName());
            row.getCell(1).setText(l.getLevel());
        }
        setTableWidth(table, 4000, 4000);
    }

    private void addCertificates(XWPFDocument doc, CVResponse profile) {

        createSectionTitle(doc, "Certificates");

        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        
        XWPFTable table = doc.createTable(1, 2);

        XWPFTableRow header = table.getRow(0);
        header.getCell(0).setText("Name");
        header.getCell(1).setText("Issue Date");


        for (CertificateResponse c : profile.getResponse().getCertificates()) {
            XWPFTableRow row = table.createRow();
            row.getCell(0).setText(c.getName());
            row.getCell(1).setText(formatDate(c.getIssueDate(), fmt));
        }
        setTableWidth(table, 5000, 3000);
    }

    private void addSkills(XWPFDocument doc, CVResponse profile) {

        createSectionTitle(doc, "Skills");

        XWPFTable table = doc.createTable(1, 3);

        XWPFTableRow header = table.getRow(0);
        header.getCell(0).setText("Name");
        header.getCell(1).setText("Experience (years)");
        header.getCell(2).setText("Last Used");

        for (ProfileSkillsResponse s : profile.getResponse().getSkills()) {
            XWPFTableRow row = table.createRow();

            while (row.getTableCells().size() < 3) {
                row.addNewTableCell();
            }

            row.getCell(0).setText(s.getSkillName());
            row.getCell(1).setText(String.valueOf(s.getExperienceYears()));
            row.getCell(2).setText(s.getLastUsed());
        }
        setTableWidth(table, 3500, 2000, 3500);
    }
    private void addEducation(XWPFDocument doc, CVResponse profile) {

        createSectionTitle(doc, "Education");

        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        
        XWPFTable table = doc.createTable(1, 5);

        XWPFTableRow header = table.getRow(0);
        header.getCell(0).setText("School");
        header.getCell(1).setText("Degree");
        header.getCell(2).setText("Field");
        header.getCell(3).setText("Duration");
        header.getCell(4).setText("Status");


        for (EducationResponse e : profile.getResponse().getEducations()) {
            XWPFTableRow row = table.createRow();

            row.getCell(0).setText(e.getSchoolname());
            row.getCell(1).setText(e.getDegree());
            row.getCell(2).setText(e.getFieldOfStudy());

            String duration = formatDate(e.getStartDate(), fmt)
                    + " - " + formatDate(e.getEndDate(), fmt);

            row.getCell(3).setText(duration);
            row.getCell(4).setText(e.isCompleted() ? "Completed" : "In Progress");
        }
        setTableWidth(table, 3000, 2000, 2500, 2500, 1500);
    }

    private void addProjects(XWPFDocument doc, CVResponse profile) {
        createSectionTitle(doc, "Projects");

            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");

            List<ProjectResponse> projects = profile.getResponse().getProjects();
            if (projects == null || projects.isEmpty()) return;

            for (ProjectResponse p : projects) {

                // ✅ Create table with EXACTLY 2 columns
                XWPFTable table = doc.createTable(1, 2);

                // ✅ Header row (Project Name)
                XWPFTableRow nameRow = table.getRow(0);

                // ensure cells exist
                while (nameRow.getTableCells().size() < 2) {
                    nameRow.addNewTableCell();
                }

                XWPFTableCell cell = nameRow.getCell(0);
                cell.setText(p.getName() != null ? p.getName() : "");
                cell.setColor("D9E1F2"); // optional highlight

                // ✅ Merge AFTER structure is stable
                mergeCellHorizontally(table, 0, 0, 1);

                // ✅ Add rows
                addRow(table, "Team Size", String.valueOf(p.getTeamSize()));

                addRow(table, "Duration",
                        formatDate(p.getStartDate(), fmt) + " - "
                                + formatDate(p.getEndDate(), fmt));

                addRow(table, "Status",
                        p.getIsCompleted() != null && p.getIsCompleted()
                                ? "Completed"
                                : "Ongoing");

                addRow(table, "Position", p.getPosition());
                addRow(table, "Responsibilities", p.getResponsibilities());
                addRow(table, "Description", p.getDescription());

                addRow(table, "Tech Stack", buildTechStack(p));
                
                setTableWidth(table, 2500, 6000);

                // ✅ spacing between projects
                XWPFParagraph space = doc.createParagraph();
                space.createRun().addBreak();
            }
            
    }

    
    private void createSectionTitle(XWPFDocument doc, String title) {
        XWPFParagraph p = doc.createParagraph();
        p.setSpacingBefore(300);

        XWPFRun run = p.createRun();
        run.setBold(true);
        run.setFontSize(14);
        run.setText(title.toUpperCase());
    }


    
    private void addRow(XWPFTable table, String label, String value) {

        XWPFTableRow row = table.createRow();

        // ✅ ALWAYS ensure 2 cells exist
        while (row.getTableCells().size() < 2) {
            row.addNewTableCell();
        }

        // ✅ safe write
        row.getCell(0).setText(label != null ? label : "");
        row.getCell(1).setText(value != null ? value : "");
    }

    
    private void mergeCellHorizontally(XWPFTable table, int row, int fromCol, int toCol) {

        XWPFTableRow tableRow = table.getRow(row);

        for (int col = fromCol; col <= toCol; col++) {

            XWPFTableCell cell = tableRow.getCell(col);

            if (cell == null) continue;

            if (col == fromCol) {
                cell.getCTTc().addNewTcPr()
                    .addNewHMerge().setVal(STMerge.RESTART);
            } else {
                cell.getCTTc().addNewTcPr()
                    .addNewHMerge().setVal(STMerge.CONTINUE);
            }
        }
    }


    private String buildTechStack(ProjectResponse p) {

        List<String> result = new ArrayList<>();

        if (p.getProgrammingLanguages() != null) {
            result.addAll(
                p.getProgrammingLanguages()
                .stream()
                .map(ProjectProgrammingLanguagesResponse::getName)
                .toList()
            );
        }

        if (p.getTools() != null) {
            result.addAll(
                p.getTools()
                .stream()
                .map(ProjectToolsResponse::getName)
                .toList()
            );
        }

        return String.join(", ", result);
    }

    private String formatDate(LocalDate date, DateTimeFormatter fmt) {
        return date != null ? date.format(fmt) : "";
    }
    private void setTableWidth(XWPFTable table, int... widths) {
        table.setWidth("100%");

        for (XWPFTableRow row : table.getRows()) {

            for (int i = 0; i < widths.length; i++) {
                if (row.getCell(i) == null) continue;

                row.getCell(i)
                .getCTTc()
                .addNewTcPr()
                .addNewTcW()
                .setW(Long.valueOf(widths[i]));
            }
        }
    }


    @Override
    public DownloadResponse download(UUID profileId, String format, Long fileFormatId){
        
        Profile profile = profileRepository.findById(profileId)
                    .orElseThrow(() -> new RuntimeException("Profile not found"));

            if (!profile.getHasPreviewed()) {
                throw new IllegalStateException("You must preview the CV before exporting.");
            }
        ViewProfileResponse p = ProfileMapper.mapToResponse(profile);
            
        FileFormats formatEntity = fileFormatRepository.findById(fileFormatId)
            .orElseThrow(() -> new RuntimeException("Format not found"));

        
   
        validatePlaceholders(formatEntity.getNameFormat(), p);

        // ✅ AC3 filename
        String fileName = generateFileName(formatEntity.getNameFormat(), p, format);

        // ✅ generate file
        byte[] file = switch (format.toLowerCase()) {
            case "pdf" -> generatePdf(profileId);
            case "docx" -> generateDocx(profileId);
            default -> throw new IllegalArgumentException("Invalid format");
        };

        // ✅ update export date
        return new DownloadResponse(file, fileName);
    }

    private boolean isEmpty(String s) {
        return s == null || s.trim().isEmpty();
    }

    private String safe(String s) {
        if (s == null) return "";
        return s.trim().replaceAll("[^a-zA-Z0-9]", "_");
    }
    
    private String getErrorMessage(String field) {
        return switch (field) {
            case "Role" -> "Job Title is required for the selected file name format.";
            case "FirstName" -> "First Name is required.";
            case "LastName" -> "Last Name is required.";
            default -> "Invalid field.";
        };
    }

    private void validatePlaceholders(String pattern, ViewProfileResponse p) {
        Map<String, String> values = Map.of(
                "Name", (p.getLastname()+p.getFirstname()).trim(),
                "LastName", p.getLastname(),
                "FirstName", p.getFirstname(),
                "Role", p.getTitle()
        );
        for (Map.Entry<String, String> entry : values.entrySet()) {

            if (pattern.contains(entry.getKey()) && isEmpty(entry.getValue())) {
                throw new FieldValidationException(
                        entry.getKey(),
                        getErrorMessage(entry.getKey())
                );
            }
        }
    }

    private String generateFileName(String pattern,
                                ViewProfileResponse p,
                                String ext) {

        Map<String, String> values = Map.of(
                "Name", safe(p.getLastname()+p.getFirstname()).trim(),
                "LastName", safe(p.getLastname()),
                "FirstName", safe(p.getFirstname()),
                "Role", safe(p.getTitle()),
                "Date", LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
        );

        String result = pattern;

        for (Map.Entry<String, String> entry : values.entrySet()) {
            result = result.replace(entry.getKey(), entry.getValue());
        }

        return result + "." + ext;
    }
}