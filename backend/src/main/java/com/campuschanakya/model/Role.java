package com.campuschanakya.model;

/**
 * ============================================================================
 * ROLE ENUMERATION
 * ============================================================================
 * Defines strict authorization boundaries across the CampusChanakya ecosystem:
 * - STUDENT: Assessment taker, redemption applicant, job applicant
 * - ALUMNI: Mentorship project publisher, PR reviewer
 * - RECRUITER: Job posting creator, ATS applicant review
 * - ADMIN: System statistics, platform verification
 */
public enum Role {
    STUDENT,
    ALUMNI,
    RECRUITER,
    ADMIN
}
