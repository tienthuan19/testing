package com.fpt.ibom;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class IbomApplication {

	public static void main(String[] args) {
		SpringApplication.run(IbomApplication.class, args);
	}
}
