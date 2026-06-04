package com.fpt.ibom.entity;

import com.fpt.ibom.entity.master.MasterSkills;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "profile_skills")
@NoArgsConstructor
@AllArgsConstructor
public class ProfileSkills {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Many profile skills belong to ONE profile
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", nullable = false)
    private Profile profile;

    // Many profile skills belong to ONE master skill
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "skill_id", nullable = false)
    private MasterSkills skill;
    
    @Column(name = "experience_years", nullable = false)
    private int experienceYears;

    @Column(name = "last_used", nullable = false)
    private String lastUsed;

    // Getters & Setters
    public Long getId() {
        return id;
    }
    public Profile getProfile() {
        return profile;
    }
    public void setProfile(Profile profile) {
        this.profile = profile;
    }

    public MasterSkills getSkill() {
        return skill;
    }
    public void setSkill(MasterSkills skill) {
        this.skill = skill;
    }

    public int getExperienceYears() {
        return experienceYears;
    }
    public void setExperienceYears(int experienceYears) {
        this.experienceYears = experienceYears;
    }

    public String getLastUsed() {
        return lastUsed;
    }
    public void setLastUsed(String lastUsed) {
        this.lastUsed = lastUsed;
    }
}
