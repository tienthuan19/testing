package com.fpt.ibom.service.impl;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.fpt.ibom.service.interfaces.DatabaseBackupService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;


@Slf4j
@Service
@RequiredArgsConstructor
public class DatabaseBackupServiceImpl implements DatabaseBackupService{
    
    @Value("${dataSourceBackUp.directory}")
    private String backupDirectory;

    @Value("${spring.datasource.username}")
    private String username;

    @Value("${spring.datasource.password}")
    private String password;

    @Value("${database.name}")
    private String databaseName;

    @Override
    @Scheduled(cron = "0 0 0 */3 * *") //Database Backup every 3-days
    public void backUpDatabase() {
        try {
            Path backupPath = Paths.get(backupDirectory);
            Files.createDirectories(backupPath);

            String fileName = databaseName + "_" + "backup_"
                    + java.time.LocalDate.now()
                    + ".sql";

            Path backupFile = backupPath.resolve(fileName);

            
            ProcessBuilder processBuilder = new ProcessBuilder(
                    "mysqldump",
                    "-u",
                    username,
                    "-p" + password,
                    databaseName
            );

            

            processBuilder.redirectOutput(backupFile.toFile());

            Process process = processBuilder.start();

            int exitCode = process.waitFor();
            
            log.info("Exit code: {}", exitCode);
            log.info("Backup file: {}", backupFile.toAbsolutePath());

            if (exitCode == 0) {
                log.info("Database backup successful: {}", backupFile);
            } else {
                log.error("Database backup failed. Exit code: {}", exitCode);
            }

        } catch (Exception e) {
            log.error("Database backup error", e);
        }
    }

}
